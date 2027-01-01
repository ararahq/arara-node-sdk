import { BaseResource } from '../base-resource';
import {
    WalletTransactionPageDTO,
    WalletPeriod,
    AutoRechargeSettingsDTO,
    UpdateAutoRechargeRequest
} from './model';

export class Wallet extends BaseResource {
    /**
     * List wallet transactions.
     * GET /v1/wallet/transactions
     */
    async transactions(page = 0, size = 20, period: WalletPeriod = {}): Promise<WalletTransactionPageDTO> {
        const response = await this.client.get<WalletTransactionPageDTO>('/v1/wallet/transactions', {
            params: { page, size, from: period.from, to: period.to }
        });
        return response.data;
    }

    /**
     * Get auto-recharge settings.
     * GET /v1/wallet/auto-recharge
     */
    async getAutoRecharge(): Promise<AutoRechargeSettingsDTO> {
        const response = await this.client.get<AutoRechargeSettingsDTO>('/v1/wallet/auto-recharge');
        return response.data;
    }

    /**
     * Update auto-recharge settings.
     * PATCH /v1/wallet/auto-recharge
     *
     * Only a signed-in person can change this: the API refuses it to API keys
     * (403 DASHBOARD_ONLY). Change it in the dashboard.
     */
    async updateAutoRecharge(request: UpdateAutoRechargeRequest): Promise<AutoRechargeSettingsDTO> {
        const response = await this.client.patch<AutoRechargeSettingsDTO>('/v1/wallet/auto-recharge', request);
        return response.data;
    }
}
