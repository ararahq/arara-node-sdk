export interface CampaignContactRequest {
    to: string;
    variables?: string[];
}

export interface CampaignRequest {
    name: string;
    templateName: string;
    sender?: string;
    contacts: CampaignContactRequest[];
    /** ISO-8601. Omitted or null dispatches now; set creates the campaign as SCHEDULED. */
    scheduledAt?: string | null;
}

export interface CampaignResponse {
    id: string;
    name: string;
    status: string;
    totalMessages: number;
    totalCost: number;
    scheduledAt?: string | null;
}

export interface CampaignListItem {
    id: string;
    name: string;
    status: string;
    templateName: string;
    totalMessages: number;
    sentCount: number;
    deliveredCount: number;
    readCount: number;
    failedCount: number;
    totalCost: number;
    scheduledAt: string | null;
    createdAt: string | null;
    /** Null on old campaigns without a sender. */
    senderNumber: string | null;
}

export interface CampaignListResponse {
    content: CampaignListItem[];
    totalPages: number;
    totalElements: number;
}

export interface CampaignDetailResponse {
    id: string;
    name: string;
    status: string;
    templateName: string;
    templateBody: string | null;
    totalMessages: number;
    sentCount: number;
    deliveredCount: number;
    readCount: number;
    failedCount: number;
    clickedCount: number;
    convertedCount: number;
    convertedValue: number;
    replyCount: number;
    holdoutCount: number;
    blockedCount: number;
    blockReasons: { motivo: string; quantidade: number }[];
    refundCount: number;
    refundValue: number;
    totalCost: number;
    scheduledAt: string | null;
    startedAt: string | null;
    finishedAt: string | null;
    createdAt: string | null;
}

export interface CampaignMarketCost {
    market: string;
    count: number;
    unitPrice: number;
    metaCostUnit: number;
    subtotal: number;
}

export interface CampaignMessagingLimit {
    number: string;
    tier: string;
    limit: number;
    usedLast24h: number;
    remaining: number;
    split: Record<string, unknown>[];
    deferred: Record<string, unknown> | null;
}

export interface CampaignEstimateResponse {
    templateCategory: string;
    recipientCount: number;
    templateCost: number;
    araraFee: number;
    unitPrice: number;
    totalCost: number;
    markets: CampaignMarketCost[];
    messagingLimit: CampaignMessagingLimit | null;
}
