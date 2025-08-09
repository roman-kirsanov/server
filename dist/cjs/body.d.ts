import z from 'zod';
import { Context } from './router';
export type BodyTextOptions = {
    checkHeader?: boolean;
};
export type BodyText = {
    body: string;
};
export declare const bodyText: (options?: BodyTextOptions) => ({ req, res, next }: Context<BodyText>) => void;
export type BodyJSONOptions<T> = {
    checkHeader?: boolean;
    schema?: z.ZodSchema<T>;
};
export type BodyJSON<T = any> = {
    body: T;
};
export declare const bodyJSON: <T = any>(options?: BodyJSONOptions<T>) => ({ req, res, next }: Context<BodyJSON<T>>) => void;
