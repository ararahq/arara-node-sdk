import { AxiosError, AxiosResponse, InternalAxiosRequestConfig } from 'axios';
import { AraraError, AuthenticationError } from '../src/errors';
import { toAraraError } from '../src/http';

function fail(status: number, data: unknown): AraraError {
    const config = { method: 'post', url: '/v1/conversations/reply', headers: {} } as InternalAxiosRequestConfig;
    const response = { data, status, statusText: String(status), headers: {}, config } as AxiosResponse;
    return toAraraError(new AxiosError('Request failed', 'ERR_BAD_RESPONSE', config, {}, response));
}

describe('error body shapes', () => {
    it('should use a text-only error as the message', () => {
        const error = fail(400, { error: 'Janela de 24h fechada' });

        expect(error.message).toBe('Janela de 24h fechada');
        expect(error.code).toBe('UNKNOWN_ERROR');
    });

    it('should read the code and message of the flat shape', () => {
        const error = fail(400, { error: 'configure_webhook_first', message: 'Configure o webhook' });

        expect(error.code).toBe('configure_webhook_first');
        expect(error.message).toBe('Configure o webhook');
    });

    it('should not treat a 403 refusal written by a handler as a rejected key', () => {
        const error = fail(403, { error: 'Somente o dono pode fazer isso' });

        expect(error).not.toBeInstanceOf(AuthenticationError);
        expect(error.message).toBe('Somente o dono pode fazer isso');
    });

    it('should keep the authentication filter body as AuthenticationError', () => {
        const error = fail(403, { timestamp: '2026-12-31T12:00:00.000+00:00', status: 403, error: 'Forbidden', path: '/v1/x' });

        expect(error).toBeInstanceOf(AuthenticationError);
        expect(error.code).toBe('UNKNOWN_ERROR');
        expect(error.message).toBe('Forbidden');
    });
});
