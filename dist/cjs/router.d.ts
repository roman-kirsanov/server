import { Request } from './request';
import { Response } from './response';
type ParseParam<T extends string> = (T extends '*' ? {
    '*': string[];
} : T extends `:${infer Param}` ? {
    [P in Param]: string;
} : {});
type ParsePath<T extends string> = (T extends `${infer Head}/${infer Tail}` ? ParseParam<Head> & ParsePath<Tail> : ParseParam<T>);
type Params<P extends string> = {
    params: ParsePath<P>;
};
export type Context<T extends object = {}> = {
    req: Request;
    res: Response;
    next: (value: T) => void;
};
export type Handler<T> = (context: T) => void;
export type RouterDefine = ((<P extends string>(path: P, handler1: Handler<Context & Params<P>>) => void) & (<P extends string, R1 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context & Params<P> & R1>) => void) & (<P extends string, R1 extends {}, R2 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context<R2> & Params<P> & R1>, handler3: Handler<Context & Params<P> & R1 & R2>) => void) & (<P extends string, R1 extends {}, R2 extends {}, R3 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context<R2> & Params<P> & R1>, handler3: Handler<Context<R3> & Params<P> & R1 & R2>, handler4: Handler<Context & Params<P> & R1 & R2 & R3>) => void) & (<P extends string, R1 extends {}, R2 extends {}, R3 extends {}, R4 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context<R2> & Params<P> & R1>, handler3: Handler<Context<R3> & Params<P> & R1 & R2>, handler4: Handler<Context<R4> & Params<P> & R1 & R2 & R3>, handler5: Handler<Context & Params<P> & R1 & R2 & R3 & R4>) => void));
export type Router = {
    get: RouterDefine;
    put: RouterDefine;
    post: RouterDefine;
    patch: RouterDefine;
    delete: RouterDefine;
    options: RouterDefine;
    dispatch: (req: Request, res: Response) => Promise<boolean>;
};
export declare const createRouter: () => Router;
export {};
