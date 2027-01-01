import { WebhookUtils, InboundMessageData, MessageStatusData } from '../src';

const envelope = { apiVersion: '2026-05-13', timestamp: '2026-12-31T12:00:00Z', organizationId: 'org' };

describe('webhook events the api emits', () => {
    it('should type the message status payload', () => {
        const data: MessageStatusData = {
            id: 'ara_msg_1', messageId: null, internalId: 'ara_msg_1', providerSid: null, status: 'waiting_limit',
            receiver: '+5511999998888', sender: '', channel: 'SMS', errorDetails: null, providerErrorCode: null
        };
        const confidential: MessageStatusData = { id: 'ara_msg_1', internalId: 'ara_msg_1', status: 'read', confidential: true };

        expect(data.status).not.toBe(confidential.status);
    });

    it('should type the inbound payload with media and provider fields', () => {
        const data: InboundMessageData = {
            id: 'wamid.x', from: '5511999998888', to: '5511999990000', body: '', type: 'media', media_url: 'https://example.com/a',
            media_type: 'audio', media_content_type: 'audio/ogg', transcription_summary: null, sender_name: null,
            timestamp: '2026-12-31T12:00:00Z', provider: 'GUPSHUP'
        };

        expect(data.media_type).toBe('audio');
    });

    it('should parse every event the api can deliver', () => {
        for (const event of ['template.updated', 'campaign.completed', 'charge.paid', 'message.echo', 'webhook.test']) {
            const payload = { ...envelope, event, data: {} };
            expect(WebhookUtils.parseEvent(payload)).toEqual(payload);
        }
    });

    it('should not know the events that no longer exist', () => {
        expect(WebhookUtils.parseEvent({ ...envelope, event: 'cart.abandoned', data: {} } as never)).toBeNull();
        expect((WebhookUtils as unknown as Record<string, unknown>).isRevenueRecoveryEvent).toBeUndefined();
    });
});
