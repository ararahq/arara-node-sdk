import axios, { AxiosError, AxiosResponse, CanceledError, InternalAxiosRequestConfig } from 'axios';
import { setupInterceptors } from '../src/http';

async function attemptsFor(reject: (config: InternalAxiosRequestConfig) => unknown): Promise<number> {
    let attempts = 0;
    const client = axios.create({
        adapter: (config) => {
            attempts += 1;
            return Promise.reject(reject(config as InternalAxiosRequestConfig));
        }
    });
    setupInterceptors(client, 2);
    await expect(client.get('/v1/messages')).rejects.toBeDefined();
    return attempts;
}

function tooMany(code: string, headers: Record<string, string>) {
    return (config: InternalAxiosRequestConfig) => {
        const response = {
            data: { error: { code, message: 'limit', details: {} } }, status: 429, statusText: '429', headers, config
        } as AxiosResponse;
        return new AxiosError('429', 'ERR_BAD_REQUEST', config, {}, response);
    };
}

describe('requests that must not be repeated', () => {
    it('should not retry the marketing frequency limit', async () => {
        expect(await attemptsFor(tooMany('MARKETING_FREQUENCY_EXCEEDED', {}))).toBe(1);
    });

    it('should give the error back when the api asks to wait longer than the maximum delay', async () => {
        expect(await attemptsFor(tooMany('SEND_RATE_LIMITED', { 'retry-after': '3600' }))).toBe(1);
    });

    it('should still retry a short rate limit', async () => {
        expect(await attemptsFor(tooMany('RATE_LIMIT_EXCEEDED', { 'retry-after': '0' }))).toBe(3);
    });

    it('should not retry a request the caller canceled', async () => {
        expect(await attemptsFor((config) => new CanceledError('canceled', config as never))).toBe(1);
    });
});
