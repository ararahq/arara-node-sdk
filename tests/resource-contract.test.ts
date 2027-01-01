import axios, { AxiosResponse } from 'axios';
import { Contacts } from '../src/resources/contacts';
import type { ContactMessageItem } from '../src';

function recording(urls: string[]) {
    return axios.create({
        adapter: async (config) => {
            urls.push(axios.getUri(config));
            return { data: {}, status: 200, statusText: 'OK', headers: {}, config } as AxiosResponse;
        }
    });
}

describe('contacts contract', () => {
    it('should url-encode the phone in every path', async () => {
        const urls: string[] = [];
        const contacts = new Contacts(recording(urls));

        await contacts.get('+5511999998888');
        await contacts.update('+5511999998888', { name: 'Maria' });
        await contacts.messages('+5511999998888');

        expect(urls).toEqual([
            '/v1/contacts/%2B5511999998888',
            '/v1/contacts/%2B5511999998888',
            '/v1/contacts/%2B5511999998888/messages?limit=30'
        ]);
    });

    it('should type the shared contacts and times of a message', () => {
        const read = (item: ContactMessageItem) => [item.contacts, item.times.deliveredAt];

        expect(read).toBeInstanceOf(Function);
    });
});
