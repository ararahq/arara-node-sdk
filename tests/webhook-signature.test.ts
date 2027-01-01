import { WebhookUtils } from '../src';

const SECRET = 'whsec_test_0123456789abcdefghijklmnopqrstuvwxyzABCDE';
const TIMESTAMP = '1767225600';
const BODY = '{"event":"webhook.test","apiVersion":"2026-05-13","data":{"test":true},"timestamp":"2026-01-01T00:00:00Z","organizationId":"00000000-0000-0000-0000-000000000001"}';
const SIGNATURE = 'sha256=a3a88f2af4a4be4858ab9f1adde72cbbfd69bc5adfe10615eef32cb475dc5589';

describe('WebhookUtils.verifySignature', () => {
    const input = { payload: BODY, signature: SIGNATURE, timestamp: TIMESTAMP, secret: SECRET };

    beforeEach(() => {
        jest.spyOn(Date, 'now').mockReturnValue((Number(TIMESTAMP) + 10) * 1000);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('should accept the api test vector, as text or bytes', () => {
        expect(WebhookUtils.verifySignature(input)).toBe(true);
        expect(WebhookUtils.verifySignature({ ...input, payload: Buffer.from(BODY) })).toBe(true);
    });

    it('should refuse a changed body, signature, timestamp or secret', () => {
        expect(WebhookUtils.verifySignature({ ...input, payload: `${BODY} ` })).toBe(false);
        expect(WebhookUtils.verifySignature({ ...input, signature: 'sha256=00' })).toBe(false);
        expect(WebhookUtils.verifySignature({ ...input, timestamp: '1767225601' })).toBe(false);
        expect(WebhookUtils.verifySignature({ ...input, secret: 'whsec_other' })).toBe(false);
    });

    it('should refuse missing headers and an empty secret', () => {
        expect(WebhookUtils.verifySignature({ ...input, signature: undefined })).toBe(false);
        expect(WebhookUtils.verifySignature({ ...input, timestamp: undefined })).toBe(false);
        expect(WebhookUtils.verifySignature({ ...input, secret: '' })).toBe(false);
    });

    it('should refuse an attempt older than the tolerance unless it is disabled', () => {
        jest.spyOn(Date, 'now').mockReturnValue((Number(TIMESTAMP) + 301) * 1000);

        expect(WebhookUtils.verifySignature(input)).toBe(false);
        expect(WebhookUtils.verifySignature({ ...input, toleranceSeconds: 0 })).toBe(true);
    });
});
