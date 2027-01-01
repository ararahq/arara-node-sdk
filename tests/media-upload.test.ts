import { createServer, Server } from 'http';
import { AddressInfo } from 'net';
import { NodeSDK } from '../src';

describe('media.upload', () => {
    let server: Server;
    let baseUrl: string;
    const received: { url?: string; contentType?: string; body: string } = { body: '' };

    beforeAll(async () => {
        server = createServer((request, response) => {
            const chunks: Buffer[] = [];
            request.on('data', (chunk) => chunks.push(chunk));
            request.on('end', () => {
                received.url = request.url;
                received.contentType = request.headers['content-type'];
                received.body = Buffer.concat(chunks).toString();
                response.setHeader('Content-Type', 'application/json');
                response.end(JSON.stringify({ url: 'https://example.com/s', directUrl: 'https://example.com/d' }));
            });
        });
        await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
        baseUrl = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
    });

    afterAll(() => {
        server.close();
    });

    it('should post the file as multipart with its own content type', async () => {
        const sdk = new NodeSDK({ apiKey: 'ara_live_fake', baseUrl });

        const media = await sdk.media.upload(Buffer.from('%PDF-1.4'), { filename: 'nota.pdf', contentType: 'application/pdf' });

        expect(received.url).toBe('/v1/media/upload');
        expect(received.contentType).toMatch(/^multipart\/form-data; boundary=/);
        expect(received.body).toContain('name="file"; filename="nota.pdf"');
        expect(received.body).toContain('Content-Type: application/pdf');
        expect(received.body).toContain('%PDF-1.4');
        expect(media.url).toBe('https://example.com/s');
    });
});
