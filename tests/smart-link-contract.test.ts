import type { SmartLinks } from '../src';

describe('smart links contract', () => {
    it('should type the click stats', () => {
        const read = async (links: SmartLinks) => (await links.stats('id')).totalClicks.toFixed(0);

        expect(read).toBeInstanceOf(Function);
    });
});
