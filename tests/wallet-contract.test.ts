import axios, { AxiosResponse } from 'axios';
import { Wallet } from '../src/resources/wallet';
import type { WalletTransactionDTO } from '../src';

describe('wallet contract', () => {
    it('should filter the statement by period', async () => {
        const urls: string[] = [];
        const client = axios.create({
            adapter: async (config) => {
                urls.push(axios.getUri(config));
                return { data: {}, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
            }
        });

        await new Wallet(client).transactions(0, 20, { from: '2026-12-01', to: '2026-12-31' });

        expect(urls).toEqual(['/v1/wallet/transactions?page=0&size=20&from=2026-12-01&to=2026-12-31']);
    });

    it('should type the receipt flag and exchange fields', () => {
        const read = (item: WalletTransactionDTO) => [
            item.hasReceipt, item.fxRate, item.fxQuoteRate, item.fxQuotedAt, item.fxIofRate
        ];

        expect(read).toBeInstanceOf(Function);
    });
});
