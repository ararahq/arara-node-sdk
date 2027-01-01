export interface SendMessageRequest {
    /** Accepts `whatsapp:+5511...`, `+5511...` or digits only. */
    receiver: string;
    sender?: string;
    /** `whatsapp` when omitted. `sms` takes only `body`; `email` takes `body` or `html`. */
    channel?: 'whatsapp' | 'sms' | 'email';
    /** Email only. */
    subject?: string;
    /** Email only. Counts as the body. */
    html?: string;
    /** Email only. */
    replyToEmail?: string;
    type?: string;
    templateName?: string;
    templateVariables?: string[];
    /** Alias of templateVariables. */
    variables?: string[];
    body?: string;
    interactive?: Record<string, unknown>;
    location?: Record<string, unknown>;
    reaction?: Record<string, unknown>;
    charge?: Record<string, unknown>;
    replyTo?: string;
    smartLinkParam?: string;
    smartLinkUrl?: string;
    mode?: string;
    /** Media of a free-form message; `body` is the caption and is required with it. */
    mediaUrl?: string;
    /** Same field as mediaUrl. */
    media_url?: string;
    /** ISO-8601. Template messages only. */
    scheduledAt?: string;
    /** Same field as scheduledAt. */
    scheduled_at?: string;
}

export type MessageStatus =
    | 'PENDING'
    | 'SCHEDULED'
    | 'PROCESSING'
    | 'SENT'
    | 'DELIVERED'
    | 'READ'
    | 'FAILED'
    | 'CANCELED'
    | 'WAITING_BALANCE'
    | 'WAITING_LIMIT'
    | (string & {});

export interface MessageTimes {
    createdAt: string | null;
    sentAt: string | null;
    deliveredAt: string | null;
    readAt: string | null;
    failedAt: string | null;
    receivedAt: string | null;
}

export interface SendMessageOptions {
    /**
     * Sent as the Idempotency-Key header. When omitted the SDK generates a UUID v4
     * per call and reuses it on every retry of that call.
     */
    idempotencyKey?: string;
}

export interface MessageResponse {
    /** Message id; null when the API could not assign one (e.g. rejected before persistence). */
    id: string | null;
    status: MessageStatus;
    mode: string;
    channel: 'WHATSAPP' | 'SMS' | 'EMAIL';
    /** Empty while the send is only queued. */
    sender: string;
    receiver: string;
    body: string | null;
    cost: number | null;
    reason: string | null;
    providerErrorCode: string | null;
    /** Null for queued and held answers. */
    times: MessageTimes | null;
}

export interface BatchMessageItem {
    receiver: string;
    templateVariables?: string[];
    /** Alias of templateVariables. */
    variables?: string[];
    smartLinkParam?: string;
    smartLinkUrl?: string;
    mediaUrl?: string;
}

export interface BatchMessageItemResponse {
    id: string | null;
    receiver: string;
    status: string;
    cost: number | null;
}

export interface BatchMessageRequest {
    templateName: string;
    sender?: string;
    /** At most 1000 items per batch. */
    messages: BatchMessageItem[];
}

export interface BatchMessageResponse {
    batchId: string;
    templateName: string;
    total: number;
    accepted: number;
    totalCost: number;
    messages: BatchMessageItemResponse[];
}
