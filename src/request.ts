import * as libhttp from 'http'

export type Request = libhttp.IncomingMessage & {
    url: URL;
    path: string[];
    body: string;
}

export const createRequest = async (req: libhttp.IncomingMessage): Promise<Request> => {
    const url = (req.url ?? '/')
    let _url: URL | undefined = undefined;
    let _path: string[] | undefined = undefined;
    let _body: string | undefined = undefined;
    const _getBody = () => (_body ?? '');
    const _getURL = () => (_url ?? (_url = new URL(url, 'http://example.com')));
    const _getPath = () => (_path ?? (_path = _getURL().pathname.split('/').filter(i => i.length > 0)));
    await new Promise<void>((resolve, reject) => {
        const chunks: any[] = [];
        req.on('error', error => reject(error))
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => {
            _body = Buffer.concat(chunks).toString();
            resolve();
        });
    })
    return <Request>Object.defineProperties(req, {
        url: { get: _getURL },
        path: { get: _getPath },
        body: { get: _getBody }
    });
}