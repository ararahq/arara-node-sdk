/** Send `body`, `mediaUrl` or both, inside the open 24h window. */
export interface ConversationReplyRequest {
    conversationId: string;
    body?: string;
    mediaUrl?: string;
}
