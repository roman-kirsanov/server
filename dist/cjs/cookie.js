"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cookie = void 0;
const cookie = (options) => ({ req, next }) => {
    next({
        cookie: ((req.headers['cookie'] ?? '')
            .split(';')
            .map(i => i.trim())
            .filter(i => i.length > 0)
            .map(i => i.split('='))
            .reduce((ret, [key, value]) => ({
            ...ret,
            [decodeURIComponent(key)]: decodeURIComponent(value)
        }), {}))
    });
};
exports.cookie = cookie;
