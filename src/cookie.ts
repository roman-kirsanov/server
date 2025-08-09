import { Context } from './router'

export type CookieOptions = {}

export type Cookie = {
    cookie: Record<string, string | undefined>;
}

export const cookie = (options?: CookieOptions) => ({ req, next }: Context<Cookie>) => {
    next({
        cookie: (
            (req.headers['cookie'] ?? '')
                .split(';')
                .map(i => i.trim())
                .filter(i => i.length > 0)
                .map(i => i.split('='))
                .reduce((ret, [ key, value ]) => ({
                    ...ret,
                    [decodeURIComponent(key)]: decodeURIComponent(value)
                }), {})
        )
    });
}