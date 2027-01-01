import { Templates } from '../src/resources/templates';
import type { CreateTemplateRequest, ListTemplatesParams, Template, TemplateStatus } from '../src';

describe('templates contract', () => {
    it('should type the number scope and return the whole template on create', () => {
        const read = async (templates: Templates) => {
            const request: CreateTemplateRequest = { name: 'a', category: 'TRANSACTIONAL', body: 'b', numberId: 'id' };
            const params: ListTemplatesParams = { numberId: 'id' };
            const created = await templates.create(request);
            const template: Template = created;
            const status: TemplateStatus = { status: 'PENDING', rejectionReason: null, category: null };
            return [params, created.providerStatus, template.wabaId, template.numbers[0].isDefault, status];
        };

        expect(read).toBeInstanceOf(Function);
    });
});
