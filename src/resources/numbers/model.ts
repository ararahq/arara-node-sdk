export interface NumberCardDTO {
    id: string;
    name: string;
    alias: string | null;
    description: string | null;
    phoneNumber: string;
    type: string;
    isDefault: boolean;
    status: string;
    qualityScore: string;
    messagingTier: string;
    verifiedAt: string | null;
    lastHealthCheckAt: string | null;
    provider: string;
    createdAt: string;
    messagesLast7d: number;
    messagesLast30d: number;
    deliveredLast30d: number;
    provisionedByArara: boolean;
    wabaId: string | null;
    isCoexistence: boolean | null;
    /** End of the PIX cycle; null without one. */
    paidThroughAt: string | null;
}

export interface NumbersSlotDTO {
    used: number;
    max: number;
    included: number;
    planLabel: string;
    atCap: boolean;
    noEntitlement: boolean;
    monthlyPriceCents: number;
    monthlyTotalCents: number;
}

export interface NumbersResponseDTO {
    numbers: NumberCardDTO[];
    slot: NumbersSlotDTO;
}

export interface UpdateNumberRequest {
    alias?: string;
    isDefault?: boolean;
    name?: string;
    description?: string;
}

export interface RequestNumberRequest {
    reason?: string;
    expectedVolume?: string;
    areaCode?: string;
    displayName?: string;
    profilePictureUrl?: string;
}

export interface RequestNumberResponse {
    status: string;
    requestId: string;
    message: string;
}

export interface NumberRequest {
    id: string;
    areaCode: string | null;
    displayName: string | null;
    profilePictureUrl: string | null;
    reason: string | null;
    expectedVolume: string | null;
    status: string;
    createdAt: string;
    fulfilledAt: string | null;
}

export interface NumberSyncResponse {
    matched: boolean;
    qualityScore: string;
    messagingTier: string;
    status: string;
    lastHealthCheckAt: string | null;
}

export interface NumberWarming {
    numberId: string;
    qualityScore: string;
    messagingTier: string;
    daysSinceVerified: number;
    dailyCapByTier: number;
    recommendedDailySends: number;
    recommendedPacePct: number;
    currentDailyAverage: number;
    recommendation: string;
}
