"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRequest = void 0;
const createRequest = async (req) => {
    const url = (req.url ?? '/');
    let _url = undefined;
    let _path = undefined;
    let _body = undefined;
    const _getBody = () => (_body ?? '');
    const _getURL = () => (_url ?? (_url = new URL(url, 'http://example.com')));
    const _getPath = () => (_path ?? (_path = _getURL().pathname.split('/').filter(i => i.length > 0)));
    await new Promise((resolve, reject) => {
        const chunks = [];
        req.on('error', error => reject(error));
        req.on('data', chunk => chunks.push(chunk));
        req.on('end', () => {
            _body = Buffer.concat(chunks).toString();
            resolve();
        });
    });
    return Object.defineProperties(req, {
        url: { get: _getURL },
        path: { get: _getPath },
        body: { get: _getBody }
    });
};
exports.createRequest = createRequest;
