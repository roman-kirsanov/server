import * as libhttp from 'http';
import { createRequest } from './request';
import { createResponse } from './response';
export const createServer = (options) => {
    let _routers = [];
    let _server = undefined;
    const _handle = async (req, res) => {
        try {
            if (options.cors) {
                res.setHeader('Access-Control-Allow-Origin', (options.cors.allowOrigins === '*'
                    ? (req.headers.origin ?? '')
                    : options.cors.allowOrigins.join(', ')));
                res.setHeader('Access-Control-Allow-Methods', (options.cors.allowMethods === '*'
                    ? 'GET, POST, PATCH, PUT, DELETE, OPTIONS'
                    : options.cors.allowMethods.join(', ')));
                res.setHeader('Access-Control-Allow-Headers', (options.cors.allowHeaders === '*'
                    ? 'Content-Type, X-Requested-With, Accept, Origin, Authorization'
                    : options.cors.allowHeaders.join(', ')));
                res.setHeader('Access-Control-Allow-Credentials', options.cors.allowCredentials
                    ? 'true'
                    : 'false');
                if (req.method === 'OPTIONS') {
                    res.end();
                    return;
                }
            }
            const [req2, res2] = await Promise.all([
                createRequest(req),
                createResponse(res)
            ]);
            for (const router of _routers) {
                if (await router.dispatch(req2, res2)) {
                    break;
                }
            }
            if (res.writableEnded === false) {
                res.statusCode = 404;
                res.end();
            }
        }
        catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.write(e.message);
            res.end();
        }
    };
    const use = (router) => {
        _routers.push(router);
    };
    const start = async () => {
        _server = libhttp.createServer(_handle);
        _server.listen(options.port ?? 80);
    };
    const stop = async () => {
        if (_server) {
            _server.close();
            _server = undefined;
        }
    };
    return { use, start, stop };
};
