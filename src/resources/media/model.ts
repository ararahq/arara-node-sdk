export interface MediaUploadOptions {
    filename: string;
    /** MIME type of the file, e.g. `application/pdf`. The API decides the limit by it. */
    contentType: string;
    /** Milliseconds (default 120000). */
    timeout?: number;
}

export interface MediaUploadResponse {
    url: string;
    directUrl: string;
}
