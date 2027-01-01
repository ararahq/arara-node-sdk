import axios, { AxiosResponse } from 'axios';
import { Contacts } from '../src/resources/contacts';
import { Numbers } from '../src/resources/numbers';
import type { ContactMessageItem, NumberCardDTO, NumbersSlotDTO } from '../src';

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

describe('numbers contract', () => {
    it('should type the card, the slot and the answers of each action', () => {
        const read = async (card: NumberCardDTO, slot: NumbersSlotDTO, numbers: Numbers) => {
            const deleted: void = await numbers.delete(card.id);
            const requested = await numbers.request({});
            const warming = await numbers.warming(card.id);
            const synced = await numbers.sync(card.id);
            const [listed] = await numbers.listRequests();
            return [
                card.deliveredLast30d, card.provisionedByArara, card.wabaId, card.isCoexistence, card.paidThroughAt,
                slot.included, deleted, requested.requestId, warming.recommendedDailySends, synced.matched, listed.fulfilledAt
            ];
        };

        expect(read).toBeInstanceOf(Function);
    });
});
