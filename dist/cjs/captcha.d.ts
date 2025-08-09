import { Context } from './router';
export type CaptachaOptions = {
    disabled?: boolean;
    provider: 'google';
    secret: string;
    name: string;
    location: 'query' | 'header';
};
export type Captacha = {
    captcha: string;
};
export declare const captcha: (options: CaptachaOptions) => ({ req, res, next }: Context<Captacha>) => Promise<void>;
