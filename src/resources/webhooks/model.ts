export interface AraraWebhookEnvelope<T> {
    event: string;
    apiVersion: string;
    data: T;
    timestamp: string;
    organizationId: string;
}

export type OtherWebhookEventName =
    | 'message.echo'
    | 'message.flow_reply'
    | 'message.link_clicked'
    | 'template.updated'
    | 'template.category_changed'
    | 'template.quality_updated'
    | 'number.status'
    | 'number.tier_updated'
    | 'number.name_status'
    | 'account.review'
    | 'account.capability'
    | 'charge.pending'
    | 'charge.paid'
    | 'charge.failed'
    | 'charge.canceled'
    | 'charge.expired'
    | 'charge.sent'
    | 'campaign.completed'
    | 'conversation.needs_human'
    | 'attendance.closed'
    | 'attendance.reopened'
    | 'webhook.test';

export interface MessageStatusData {
    /** `ara_msg_...`, the same value as internalId. */
    id: string | null;
    internalId: string | null;
    status:
        | 'queued'
        | 'scheduled'
        | 'processing'
        | 'sent'
        | 'delivered'
        | 'read'
        | 'failed'
        | 'canceled'
        | 'waiting_balance'
        | 'waiting_limit';
    /** True for conversations of a confidential queue: only id, internalId and status are sent. */
    confidential?: boolean;
    messageId?: string | null;
    providerSid?: string | null;
    receiver?: string;
    sender?: string;
    /** Absent when the send failed before becoming a message. */
    channel?: 'WHATSAPP' | 'SMS' | 'EMAIL';
    errorDetails?: string | Record<string, unknown> | null;
    providerErrorCode?: string | null;
}

/** A confidential conversation only carries id, conversationId and confidential. */
export interface InboundMessageData {
    /** Provider message id. */
    id: string;
    confidential?: boolean;
    conversationId?: string;
    from?: string;
    to?: string;
    body?: string;
    type?: 'text' | 'media';
    media_url?: string;
    media_type?: 'text' | 'audio' | 'image' | 'video' | 'document' | 'media';
    media_content_type?: string | null;
    transcription_summary?: string | null;
    sender_name?: string | null;
    timestamp?: string;
    provider?: string;
    reply?: Record<string, unknown>;
    contacts?: Record<string, unknown>[];
}

export type MessageStatusWebhookEvent = AraraWebhookEnvelope<MessageStatusData> & { event: 'message.status_updated' };
export type InboundMessageWebhookEvent = AraraWebhookEnvelope<InboundMessageData> & { event: 'message.received' };
export type OtherWebhookEvent = AraraWebhookEnvelope<Record<string, unknown>> & { event: OtherWebhookEventName };
export type AraraWebhookEvent = MessageStatusWebhookEvent | InboundMessageWebhookEvent | OtherWebhookEvent;
