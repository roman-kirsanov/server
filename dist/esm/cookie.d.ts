import { Context } from './router';
export type CookieOptions = {};
export type Cookie = {
    cookie: Record<string, string | undefined>;
};
export declare const cookie: (options?: CookieOptions) => ({ req, next }: Context<Cookie>) => void;
