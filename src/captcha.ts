import { Context } from './router'

export type CaptachaOptions = {
    disabled?: boolean;
    provider: 'google';
    secret: string;
    name: string;
    location: 'query' | 'header';
}

export type Captacha = {
    captcha: string;
}

export const captcha = (options: CaptachaOptions) => async ({ req, res, next }: Context<Captacha>) => {
    if (options.disabled === true) {
        next({ captcha: '' });
        return;
    }
    const token = (() => {
        if (options.location === 'query') {
            return req.url.searchParams.get(options.name);
        } else if (options.location === 'header') {
            const value = req.headers[options.name];
            if ((value !== null)
            && (value !== undefined)
            && !Array.isArray(value)) {
                return value;
            } else {
                throw new Error('header value is not a string');
            }
        } else {
            return null;
        }
    })()
    if (token) {
        if (options.provider === 'google') {
            // @ts-ignore
            // how to tell typescript to see the fetch API in node?
            const ret = await fetch(`https://google.com/recaptcha/api/siteverify?secret=${options.secret}&response=${token}`, { method: 'POST' });
            const json = await ret.json() as any;
            console.log(json);
            if (json.success) {
                next({ captcha: '' });
            } else {
                res.statusCode = 400;
                res.endText('Invalid captcha');
            }
        } else {
            res.statusCode = 400;
            res.endText('Invalid captcha');
        }
    } else {
        res.statusCode = 400;
        res.endText('Invalid captcha');
    }
}