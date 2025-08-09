"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.captcha = void 0;
const captcha = (options) => async ({ req, res, next }) => {
    if (options.disabled === true) {
        next({ captcha: '' });
        return;
    }
    const token = (() => {
        if (options.location === 'query') {
            return req.url.searchParams.get(options.name);
        }
        else if (options.location === 'header') {
            const value = req.headers[options.name];
            if ((value !== null)
                && (value !== undefined)
                && !Array.isArray(value)) {
                return value;
            }
            else {
                throw new Error('header value is not a string');
            }
        }
        else {
            return null;
        }
    })();
    if (token) {
        if (options.provider === 'google') {
            // @ts-ignore
            // how to tell typescript to see the fetch API in node?
            const ret = await fetch(`https://google.com/recaptcha/api/siteverify?secret=${options.secret}&response=${token}`, { method: 'POST' });
            const json = await ret.json();
            console.log(json);
            if (json.success) {
                next({ captcha: '' });
            }
            else {
                res.statusCode = 400;
                res.endText('Invalid captcha');
            }
        }
        else {
            res.statusCode = 400;
            res.endText('Invalid captcha');
        }
    }
    else {
        res.statusCode = 400;
        res.endText('Invalid captcha');
    }
};
exports.captcha = captcha;
