"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.bodyJSON = exports.bodyText = void 0;
const bodyText = (options) => ({ req, res, next }) => {
    if (options?.checkHeader === true) {
        if ((req.headers['content-type'] === null)
            || (req.headers['content-type'] === undefined)) {
            res.statusCode = 400;
            res.end('Missing Content-Type header. Expected "text/plain"');
        }
        else if (req.headers['content-type'] !== 'text/plain') {
            res.statusCode = 400;
            res.end('Invalid Content-Type header. Expected "text/plain"');
        }
    }
    next({ body: (req.body ?? '') });
};
exports.bodyText = bodyText;
const bodyJSON = (options) => ({ req, res, next }) => {
    if (options?.checkHeader === true) {
        if ((req.headers['content-type'] === null)
            || (req.headers['content-type'] === undefined)) {
            res.endBadRequest('Missing Content-Type header. Expected "application/json"');
        }
        else if (req.headers['content-type'] !== 'application/json') {
            res.endBadRequest('Missing Content-Type header. Expected "application/json"');
        }
    }
    try {
        const data = (req.body ?? '');
        const json = JSON.parse(data);
        const body = (options?.schema?.parse(json) ?? json);
        next({ body });
    }
    catch (e) {
        res.endBadRequest(e.message);
    }
};
exports.bodyJSON = bodyJSON;
