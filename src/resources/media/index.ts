import { BaseResource } from '../base-resource';
import { MediaUploadOptions, MediaUploadResponse } from './model';

const UPLOAD_TIMEOUT_MS = 120000;

export class Media extends BaseResource {
    /**
     * Upload a file and get a public URL to send as `mediaUrl`. Not retried.
     * Limits: images 5 MB, video and audio 16 MB, documents 100 MB.
     * POST /v1/media/upload
     */
    async upload(file: Uint8Array | Blob, options: MediaUploadOptions): Promise<MediaUploadResponse> {
        const form = new FormData();
        form.append('file', new Blob([file as BlobPart], { type: options.contentType }), options.filename);
        const response = await this.client.post<MediaUploadResponse>('/v1/media/upload', form, {
            headers: { 'Content-Type': 'multipart/form-data' },
            timeout: options.timeout ?? UPLOAD_TIMEOUT_MS
        });
        return response.data;
    }
}
