import type { ConversationReplyRequest } from '../src';

describe('conversations contract', () => {
    it('should reply with media only', () => {
        const request: ConversationReplyRequest = { conversationId: 'id', mediaUrl: 'https://example.com/a.pdf' };

        expect(request.mediaUrl).toBeDefined();
    });
});
