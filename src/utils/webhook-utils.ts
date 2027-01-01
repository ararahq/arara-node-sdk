import { createHmac, timingSafeEqual } from 'crypto';
import { AraraWebhookEvent, RevenueRecoveryWebhookEvent, MessageStatusWebhookEvent, InboundMessageWebhookEvent } from '../types';

const REVENUE_RECOVERY_EVENTS = new Set<string>([
    'cart.abandoned',
    'payment.failed',
    'pix.created',
    'boleto.due'
]);
const MESSAGE_STATUS_EVENT = 'message.status_updated';
const INBOUND_MESSAGE_EVENT = 'message.received';

const SIGNATURE_PREFIX = 'sha256=';
const DEFAULT_TOLERANCE_SECONDS = 300;

export interface WebhookSignatureInput {
    /** The request body exactly as received, before any JSON parsing. */
    payload: string | Uint8Array;
    /** `X-Arara-Signature` header. */
    signature: string | undefined;
    /** `X-Arara-Timestamp` header. */
    timestamp: string | undefined;
    /** Webhook secret from the dashboard, including the `whsec_` prefix. */
    secret: string;
    /** Maximum age of the delivery attempt (default 300). `0` disables the check. */
    toleranceSeconds?: number;
}

function isFresh(timestamp: string, toleranceSeconds: number): boolean {
    return toleranceSeconds === 0 || Math.abs(Date.now() / 1000 - Number(timestamp)) <= toleranceSeconds;
}

interface WebhookPayload {
    event: string;
}

export class WebhookUtils {
    /**
     * Checks that a delivery was signed with your secret. Call it before parsing the body.
     */
    static verifySignature(input: WebhookSignatureInput): boolean {
        const { payload, signature, timestamp, secret } = input;
        if (!secret || !signature || !timestamp || !/^\d+$/.test(timestamp)) {
            return false;
        }
        const digest = createHmac('sha256', secret).update(`${timestamp}.`).update(payload).digest('hex');
        const expected = Buffer.from(`${SIGNATURE_PREFIX}${digest}`);
        const received = Buffer.from(signature);
        return received.length === expected.length
            && timingSafeEqual(received, expected)
            && isFresh(timestamp, input.toleranceSeconds ?? DEFAULT_TOLERANCE_SECONDS);
    }

    /**
     * Checks if the payload is a Revenue Recovery event (e.g. Abandoned Cart)
     */
    static isRevenueRecoveryEvent(payload: WebhookPayload): payload is RevenueRecoveryWebhookEvent {
        return REVENUE_RECOVERY_EVENTS.has(payload.event);
    }

    /**
     * Checks if the payload is a Message Status event
     */
    static isMessageStatusEvent(payload: WebhookPayload): payload is MessageStatusWebhookEvent {
        return payload.event === MESSAGE_STATUS_EVENT;
    }

    /**
     * Checks if the payload is an Inbound Message event
     */
    static isInboundMessageEvent(payload: WebhookPayload): payload is InboundMessageWebhookEvent {
        return payload.event === INBOUND_MESSAGE_EVENT;
    }

    /**
     * Attempts to identify the event type or returns null if unknown
     */
    static parseEvent(payload: WebhookPayload): AraraWebhookEvent | null {
        if (this.isRevenueRecoveryEvent(payload)) return payload;
        if (this.isMessageStatusEvent(payload)) return payload;
        if (this.isInboundMessageEvent(payload)) return payload;
        return null;
    }
}
