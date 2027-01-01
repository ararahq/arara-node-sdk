import { createHmac, timingSafeEqual } from 'crypto';
import { AraraWebhookEvent, MessageStatusWebhookEvent, InboundMessageWebhookEvent } from '../types';

const MESSAGE_STATUS_EVENT = 'message.status_updated';
const INBOUND_MESSAGE_EVENT = 'message.received';
const KNOWN_EVENTS = new Set<string>([
    MESSAGE_STATUS_EVENT,
    INBOUND_MESSAGE_EVENT,
    'message.echo',
    'message.flow_reply',
    'message.link_clicked',
    'template.updated',
    'template.category_changed',
    'template.quality_updated',
    'number.status',
    'number.tier_updated',
    'number.name_status',
    'account.review',
    'account.capability',
    'charge.pending',
    'charge.paid',
    'charge.failed',
    'charge.canceled',
    'charge.expired',
    'charge.sent',
    'campaign.completed',
    'conversation.needs_human',
    'attendance.closed',
    'attendance.reopened',
    'webhook.test'
]);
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
     * Returns the payload typed when its event is one the API emits, otherwise null
     */
    static parseEvent(payload: WebhookPayload): AraraWebhookEvent | null {
        return KNOWN_EVENTS.has(payload.event) ? (payload as AraraWebhookEvent) : null;
    }
}
