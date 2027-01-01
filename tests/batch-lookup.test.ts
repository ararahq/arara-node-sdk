import axios, { AxiosResponse } from 'axios';
import { Messages } from '../src/resources/messages';

describe('messages.listByBatch', () => {
    it('should read the messages of a batch from /v1/messages', async () => {
        let requested = '';
        const client = axios.create({
            adapter: async (config) => {
                requested = axios.getUri(config);
                return { data: [{ id: 'ara_msg_1' }], status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
            }
        });

        const messages = await new Messages(client).listByBatch('batch_9');

        expect(requested).toBe('/v1/messages?batchId=batch_9');
        expect(messages).toHaveLength(1);
    });
});
