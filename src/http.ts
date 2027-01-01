import axios, { AxiosError, AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { AraraError, AraraErrorParams, AuthenticationError, PlanFeatureLockedError } from './errors';

export const DEFAULT_MAX_RETRIES = 3;

const BASE_RETRY_DELAY_MS = 500;
const MAX_RETRY_DELAY_MS = 30000;
const NETWORK_ERROR_CODE = 'NETWORK_ERROR';
const UNKNOWN_ERROR_CODE = 'UNKNOWN_ERROR';
const RATE_LIMIT_STATUS = 429;
const SERVER_ERROR_THRESHOLD = 500;
const UNAUTHORIZED_STATUS = 401;
const FORBIDDEN_STATUS = 403;
const PLAN_FEATURE_LOCKED_CODE = 'PLAN_FEATURE_LOCKED';
const IDEMPOTENCY_KEY_HEADER = 'Idempotency-Key';
const SAFE_METHODS = new Set(['get', 'head', 'options', 'put', 'delete']);
const KEYED_REPLAY_METHOD = 'post';
const ERROR_CODE_SHAPE = /^[A-Za-z0-9_.-]+$/;
const MARKETING_FREQUENCY_CODE = 'MARKETING_FREQUENCY_EXCEEDED';
const RESOURCE_FORBIDDEN_CODE = 'RESOURCE_FORBIDDEN';
const MESSAGE_BY_ID_PATH = /^(?:https?:\/\/[^/]+)?(?:\/api)?\/v1\/messages\/[^/?]+(?:\?.*)?$/;

interface ErrorEnvelopeBody {
    code?: string;
    message?: string;
    details?: Record<string, unknown>;
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === 'object' && value !== null;
}

function isErrorEnvelope(data: unknown): data is { error: ErrorEnvelopeBody } {
    return isRecord(data) && isRecord(data.error);
}

/**
 * Shapes with `error` as text: `{ error: "text" }`, `{ error: "code", message: "text" }` and the
 * authentication filter body `{ timestamp, status, error: "Forbidden", path }`.
 */
function parseTextError(data: unknown): ErrorEnvelopeBody {
    if (!isRecord(data) || typeof data.error !== 'string' || data.error === '') {
        return {};
    }
    if (isAuthFilterBody(data)) {
        return { message: data.error };
    }
    return {
        code: ERROR_CODE_SHAPE.test(data.error) ? data.error : undefined,
        message: typeof data.message === 'string' ? data.message : data.error
    };
}

function isAuthFilterBody(data: unknown): boolean {
    return isRecord(data) && typeof data.status === 'number' && typeof data.path === 'string';
}

function parseErrorEnvelope(data: unknown): ErrorEnvelopeBody {
    if (!isErrorEnvelope(data)) {
        return parseTextError(data);
    }

    const error = data.error;
    return {
        code: error.code?.length ? error.code : undefined,
        message: error.message,
        details: error.details
    };
}

export function parseRetryAfterSeconds(header: unknown): number | undefined {
    if (typeof header !== 'string' || header.trim() === '') {
        return undefined;
    }
    const seconds = Number(header);
    if (Number.isFinite(seconds) && seconds >= 0) {
        return seconds;
    }
    const dateMs = Date.parse(header);
    if (Number.isNaN(dateMs)) {
        return undefined;
    }
    return Math.max(0, Math.ceil((dateMs - Date.now()) / 1000));
}

export function toAraraError(error: AxiosError): AraraError {
    const response = error.response;
    if (!response) {
        return new AraraError({
            code: NETWORK_ERROR_CODE,
            message: error.message || 'Network error while calling the Arara API'
        });
    }
    const envelope = parseErrorEnvelope(response.data);
    if (isForeignMessageLookup(error, response.status, response.data)) {
        return new AraraError({
            statusCode: response.status,
            code: RESOURCE_FORBIDDEN_CODE,
            message: 'This message belongs to another user of the organization.'
        });
    }
    return buildTypedError({
        statusCode: response.status,
        code: envelope.code ?? UNKNOWN_ERROR_CODE,
        message: envelope.message ?? error.message ?? `Request failed with status ${response.status}`,
        details: envelope.details,
        retryAfter: parseRetryAfterSeconds(response.headers?.['retry-after'])
    }, isKeyRejection(response.status, response.data, envelope));
}

/**
 * GET /v1/messages/{id} answers 403 with an empty body when the message belongs to another
 * user. The key was accepted, so this is not an authentication failure.
 */
function isForeignMessageLookup(error: AxiosError, status: number, data: unknown): boolean {
    const method = (error.config?.method ?? 'get').toLowerCase();
    const isEmptyBody = data === undefined || data === null || data === '';
    return status === FORBIDDEN_STATUS
        && method === 'get'
        && isEmptyBody
        && MESSAGE_BY_ID_PATH.test(error.config?.url ?? '');
}

/** A 403 is about the key when no handler wrote it: the filter body, or a body with no error at all. */
function isKeyRejection(status: number, data: unknown, parsed: ErrorEnvelopeBody): boolean {
    if (status !== FORBIDDEN_STATUS || parsed.code !== undefined) {
        return false;
    }
    return isAuthFilterBody(data) || parsed.message === undefined;
}

function buildTypedError(params: AraraErrorParams, keyRejected: boolean): AraraError {
    if (params.statusCode === FORBIDDEN_STATUS && params.code === PLAN_FEATURE_LOCKED_CODE) {
        return new PlanFeatureLockedError(params);
    }
    if (params.statusCode === UNAUTHORIZED_STATUS || keyRejected) {
        return new AuthenticationError(params);
    }
    return new AraraError(params);
}

function hasIdempotencyKey(headers: unknown): boolean {
    if (!isRecord(headers)) {
        return false;
    }
    const getter = (headers as { get?: unknown }).get;
    const value = typeof getter === 'function'
        ? (getter as (name: string) => unknown).call(headers, IDEMPOTENCY_KEY_HEADER)
        : headers[IDEMPOTENCY_KEY_HEADER];
    return typeof value === 'string' && value.trim() !== '';
}

/**
 * A request may be replayed only when repeating it cannot duplicate side effects:
 * idempotent HTTP methods, or a POST carrying an Idempotency-Key. PATCH is never replayed.
 */
export function isReplayableRequest(config: InternalAxiosRequestConfig): boolean {
    const method = (config.method ?? 'get').toLowerCase();
    if (SAFE_METHODS.has(method)) {
        return true;
    }
    return method === KEYED_REPLAY_METHOD && hasIdempotencyKey(config.headers);
}

export function isRetryableError(error: AxiosError): boolean {
    if (error.code === AxiosError.ERR_CANCELED) {
        return false;
    }
    if (!error.response) {
        return true;
    }
    const status = error.response.status;
    if (status === RATE_LIMIT_STATUS) {
        return isShortRateLimit(error.response);
    }
    return status >= SERVER_ERROR_THRESHOLD;
}

/** Limits that last hours, or that only a human should decide to repeat, go back to the caller. */
function isShortRateLimit(response: AxiosResponse): boolean {
    if (parseErrorEnvelope(response.data).code === MARKETING_FREQUENCY_CODE) {
        return false;
    }
    const retryAfter = parseRetryAfterSeconds(response.headers?.['retry-after']);
    return retryAfter === undefined || retryAfter * 1000 <= MAX_RETRY_DELAY_MS;
}

export function computeRetryDelayMs(attempt: number, retryAfterSeconds?: number): number {
    if (retryAfterSeconds !== undefined) {
        return Math.min(retryAfterSeconds * 1000, MAX_RETRY_DELAY_MS);
    }
    return Math.min(BASE_RETRY_DELAY_MS * 2 ** attempt, MAX_RETRY_DELAY_MS);
}

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function setupInterceptors(client: AxiosInstance, maxRetries: number): void {
    client.interceptors.response.use(undefined, async (error: unknown) => {
        if (!axios.isAxiosError(error)) {
            throw error;
        }
        const config = error.config;
        if (config && isRetryableError(error) && isReplayableRequest(config)) {
            // @ts-expect-error retryCount is an internal property managed by the SDK.
            const attempt = config.retryCount ?? 0;
            if (attempt < maxRetries) {
                // @ts-expect-error retryCount is an internal property managed by the SDK.
                config.retryCount = attempt + 1;
                const retryAfterSeconds = parseRetryAfterSeconds(error.response?.headers?.['retry-after']);
                await sleep(computeRetryDelayMs(attempt, retryAfterSeconds));
                return client.request(config);
            }
        }
        throw toAraraError(error);
    });
}
