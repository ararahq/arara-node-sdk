import axios, { AxiosResponse } from 'axios';
import { Campaigns } from '../src/resources/campaigns';
import type { CampaignDetailResponse, CampaignEstimateResponse, CampaignListItem, CampaignRequest } from '../src';

function recording(urls: string[]) {
    return axios.create({
        adapter: async (config) => {
            urls.push(axios.getUri(config));
            return { data: {}, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
        }
    });
}

describe('campaign contract', () => {
    it('should send the sender to the estimate', async () => {
        const urls: string[] = [];
        const campaigns = new Campaigns(recording(urls));

        await campaigns.estimate('promo', 10, '+5511999990000');
        await campaigns.estimate('promo', 10);

        expect(urls).toEqual([
            '/v1/campaigns/estimate?templateName=promo&count=10&sender=%2B5511999990000',
            '/v1/campaigns/estimate?templateName=promo&count=10'
        ]);
    });

    it('should not offer the ab test the api refuses', () => {
        // @ts-expect-error abTest was removed: the API answers 400 INVALID_AB_TEST
        const request: CampaignRequest = { name: 'c', templateName: 't', contacts: [], abTest: { variantBTemplateName: 'b' } };

        expect(request.name).toBe('c');
    });

    it('should type the fields the api returns', () => {
        const read = (item: CampaignListItem, detail: CampaignDetailResponse, estimate: CampaignEstimateResponse) => [
            item.failedCount, item.scheduledAt, item.senderNumber,
            detail.failedCount, detail.blockReasons[0].motivo, detail.blockReasons[0].quantidade,
            estimate.markets[0].metaCostUnit, estimate.messagingLimit?.remaining
        ];

        expect(read).toBeInstanceOf(Function);
    });
});
