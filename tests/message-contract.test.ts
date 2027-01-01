import type { BatchMessageRequest, MessageResponse, SendMessageRequest } from '../src';

describe('message contract', () => {
    it('should type the sms, email and scheduling request fields', () => {
        const email: SendMessageRequest = {
            receiver: 'cliente@example.com',
            channel: 'email',
            subject: 'Pedido',
            html: '<p>Oi</p>',
            replyToEmail: 'contato@example.com'
        };
        const scheduled: SendMessageRequest = {
            receiver: '+5511999998888',
            templateName: 'lembrete',
            scheduledAt: '2027-02-01T12:00:00Z',
            mediaUrl: 'https://example.com/a.pdf'
        };
        const batch: BatchMessageRequest = { templateName: 't', sender: '+5511999990000', messages: [] };

        expect([email.channel, scheduled.scheduledAt, batch.sender]).toHaveLength(3);
    });

    it('should type the channel, error code and times of a message', () => {
        const message: MessageResponse = {
            id: 'ara_msg_1',
            status: 'WAITING_BALANCE',
            mode: 'LIVE',
            channel: 'WHATSAPP',
            sender: '',
            receiver: '+5511999998888',
            body: null,
            cost: null,
            reason: null,
            providerErrorCode: null,
            times: null
        };

        expect(message.times).toBeNull();
    });
});
