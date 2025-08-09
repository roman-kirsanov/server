import * as libhttp from 'http';
export type Request = libhttp.IncomingMessage & {
    url: URL;
    path: string[];
    body: string;
};
export declare const createRequest: (req: libhttp.IncomingMessage) => Promise<Request>;
