import * as libhttp from 'http'

export type Response = libhttp.ServerResponse & {
    endText: (text: string) => void;
    endJSON: (json: any) => void;
    endNotFound: (text?: string) => void;
    endBadRequest: (text?: string) => void;
    ended: () => boolean;
}

export const createResponse = async (res: libhttp.ServerResponse): Promise<Response> => {
    const _endText = (text: string) => {
        const data = Buffer.from(text);
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Content-Length', data.length);
        res.write(data);
        res.end();
    }
    const _endJSON = (json: any) => {
        const data = Buffer.from(JSON.stringify(json));
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Length', data.length);
        res.write(data);
        res.end();
    }
    const _endNotFound = (text?: string) => {
        res.statusCode = 404;
        res.end(text);
    }
    const _endBadRequest = (text?: string) => {
        res.statusCode = 400;
        res.end(text);
    }
    const _getEndText = () => _endText;
    const _getEndJSON = () => _endJSON;
    const _getEndNotFound = () => _endNotFound;
    const _getEndBadRequest = () => _endBadRequest;
    const _getEnded = () => res.writableEnded;
    return <Response>Object.defineProperties(res, {
        endText: { get: _getEndText },
        endJSON: { get: _getEndJSON },
        endNotFound: { get: _getEndNotFound },
        endBadRequest: { get: _getEndBadRequest },
        ended: { get: _getEnded }
    });
}