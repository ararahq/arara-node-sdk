import { WebhookUtils } from '../src/utils/webhook-utils';

describe('WebhookUtils', () => {
    const envelope = {
        timestamp: '2026-07-10T10:00:00Z',
        organizationId: 'ara_org_123',
        apiVersion: '2026-05-13'
    };

    it('should identify message status events', () => {
        const payload = {
            ...envelope,
            event: 'message.status_updated',
            data: {
                id: 'ara_msg_123',
                internalId: 'ara_msg_123',
                messageId: 'ara_msg_123',
                status: 'delivered',
                receiver: '+5511999998888',
                sender: '+5511888887777'
            }
        };
        expect(WebhookUtils.isMessageStatusEvent(payload)).toBe(true);
        expect(WebhookUtils.parseEvent(payload)).toEqual(payload);
    });

    it('should identify inbound message events', () => {
        const payload = {
            ...envelope,
            event: 'message.received',
            data: {
                from: '+5511999998888',
                to: '+5511888887777',
                body: 'Oi',
                id: 'wamid.x',
                type: 'text'
            }
        };
        expect(WebhookUtils.isInboundMessageEvent(payload)).toBe(true);
        expect(WebhookUtils.parseEvent(payload)).toEqual(payload);
    });

    it('should return null for unknown events', () => {
        const payload = { ...envelope, event: 'unknown', data: {} };
        expect(WebhookUtils.parseEvent(payload)).toBeNull();
    });
});
