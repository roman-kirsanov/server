import z from 'zod'
import { Context } from './router'

export type BodyTextOptions = {
    checkHeader?: boolean;
}

export type BodyText = {
    body: string;
}

export const bodyText = (options?: BodyTextOptions) => ({ req, res, next }: Context<BodyText>) => {
    if (options?.checkHeader === true) {
        if ((req.headers['content-type'] === null)
        || (req.headers['content-type'] === undefined)) {
            res.statusCode = 400;
            res.end('Missing Content-Type header. Expected "text/plain"')
        } else if (req.headers['content-type'] !== 'text/plain') {
            res.statusCode = 400;
            res.end('Invalid Content-Type header. Expected "text/plain"')
        }
    }
    next({ body: (req.body ?? '') });
}

export type BodyJSONOptions<T> = {
    checkHeader?: boolean;
    schema?: z.ZodSchema<T>;
}

export type BodyJSON<T = any> = {
    body: T;
}

export const bodyJSON = <T = any>(options?: BodyJSONOptions<T>) => ({ req, res, next }: Context<BodyJSON<T>>) => {
    if (options?.checkHeader === true) {
        if ((req.headers['content-type'] === null)
        || (req.headers['content-type'] === undefined)) {
            res.endBadRequest('Missing Content-Type header. Expected "application/json"');
        } else if (req.headers['content-type'] !== 'application/json') {
            res.endBadRequest('Missing Content-Type header. Expected "application/json"');
        }
    }
    try {
        const data = (req.body ?? '');
        const json = JSON.parse(data);
        const body = (options?.schema?.parse(json) ?? json);
        next({ body });
    } catch (e) {
        res.endBadRequest(e.message);
    }
}