import * as libhttp from 'http';
export type Response = libhttp.ServerResponse & {
    endText: (text: string) => void;
    endJSON: (json: any) => void;
    endNotFound: (text?: string) => void;
    endBadRequest: (text?: string) => void;
    ended: () => boolean;
};
export declare const createResponse: (res: libhttp.ServerResponse) => Promise<Response>;
