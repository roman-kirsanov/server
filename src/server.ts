import * as libhttp from 'http'
import { Router } from './router'
import { createRequest } from './request'
import { createResponse } from './response'

export type ServerOptions = {
    port: number;
    cors?: {
        allowOrigins: string[] | '*';
        allowMethods: string[] | '*';
        allowHeaders: string[] | '*';
        allowCredentials: boolean;
    }
}

export type Server = {
    use: (router: Router) => void;
    start: () => Promise<void>;
    stop: () => Promise<void>;
}

export const createServer = (options: ServerOptions): Server => {
    let _routers: Router[] = [];
    let _server: libhttp.Server | undefined = undefined;
    const _handle = async (req: libhttp.IncomingMessage, res: libhttp.ServerResponse) => {
        try {
            if (options.cors) {
                res.setHeader(
                    'Access-Control-Allow-Origin',
                    (options.cors.allowOrigins === '*'
                        ? (req.headers.origin ?? '')
                        : options.cors.allowOrigins.join(', '))
                );
                res.setHeader(
                    'Access-Control-Allow-Methods',
                    (options.cors.allowMethods === '*'
                        ? 'GET, POST, PATCH, PUT, DELETE, OPTIONS'
                        : options.cors.allowMethods.join(', '))
                );
                res.setHeader(
                    'Access-Control-Allow-Headers',
                    (options.cors.allowHeaders === '*'
                        ? 'Content-Type, X-Requested-With, Accept, Origin, Authorization'
                        : options.cors.allowHeaders.join(', '))
                );
                res.setHeader(
                    'Access-Control-Allow-Credentials',
                    options.cors.allowCredentials
                        ? 'true'
                        : 'false'
                );
                if (req.method === 'OPTIONS') {
                    res.end();
                    return;
                }
            }
            const [ req2, res2 ] = await Promise.all([
                createRequest(req),
                createResponse(res)
            ])
            for (const router of _routers) {
                if (await router.dispatch(req2, res2)) {
                    break;
                }
            }
            if (res.writableEnded === false) {
                res.statusCode = 404;
                res.end();
            }
        } catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.write(e.message);
            res.end();
        }
    }
    const use = (router: Router) => {
        _routers.push(router);
    }
    const start = async () => {
        _server = libhttp.createServer(_handle);
        _server.listen(options.port ?? 80);
    }
    const stop = async () => {
        if (_server) {
            _server.close();
            _server = undefined;
        }
    }
    return { use, start, stop };
}