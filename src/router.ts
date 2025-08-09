import { Request } from './request'
import { Response } from './response'

type ParseParam<T extends string> = (
    T extends '*' ? { '*': string[] } :
    T extends `:${infer Param}` ? { [P in Param]: string } : {}
)

type ParsePath<T extends string> = (
    T extends `${infer Head}/${infer Tail}` ? ParseParam<Head> & ParsePath<Tail> : ParseParam<T>
)

type Params<P extends string> = {
    params: ParsePath<P>;
}

export type Context<T extends object = {}> = {
    req: Request;
    res: Response;
    next: (value: T) => void;
}

export type Handler<T> = (context: T) => void;

type RouteSegment = {
    type: 'static' | 'param' | '*'
    name: string;
}

type Route = {
    name: string;
    method: string;
    pattern: string;
    segments: RouteSegment[];
    symbol: string;
    score: number;
    star: boolean;
    handlers: Handler<any>[];
    toString: () => string;
}

const createRoute = (method: string, pattern: string, head: Handler<any>, ...rest: Handler<any>[]): Route => {
    const segments = (
        pattern.split('/')
               .filter(i => i.length > 0)
               .map<RouteSegment>((part, index, array) => {
                    if ((part === '*') && (index < (array.length - 1))) {
                        throw new Error('"*" must be last in route path');
                    }
                    if (part === '*') return { type: '*', name: '*' }
                    else if (part.startsWith(':')) return { type: 'param', name: part.slice(1) }
                    else return { type: 'static', name: part };
               })
    );
    if (segments.length === 0) {
        throw new Error('Route must have at leas one segment');
    }
    const symbol = (
        method + ' ' + segments.map(s => (s.type === 'static' ? s.name : (s.type === 'param' ? ':' : '*')))
                               .join('/')
    );
    const score = (
        segments.map(s => (s.type === 'static' ? 2 : (s.type === 'param' ? 1 : 0)))
                .reduce((ret: number, val) => (ret + val), 0)
    );
    const star = (
        segments[segments.length - 1].type === '*'
    )
    const name = (
        method + ' ' + pattern
    );
    return {
        name,
        method: method.toLowerCase(),
        pattern,
        segments,
        symbol,
        score,
        star,
        handlers: [ head, ...rest ]
    };
}

export type RouterDefine = (
      (<P extends string>(path: P, handler1: Handler<Context & Params<P>>) => void)
    & (<P extends string, R1 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context & Params<P> & R1>) => void)
    & (<P extends string, R1 extends {}, R2 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context<R2> & Params<P> & R1>, handler3: Handler<Context & Params<P> & R1 & R2>) => void)
    & (<P extends string, R1 extends {}, R2 extends {}, R3 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context<R2> & Params<P> & R1>, handler3: Handler<Context<R3> & Params<P> & R1 & R2>, handler4: Handler<Context & Params<P> & R1 & R2 & R3>) => void)
    & (<P extends string, R1 extends {}, R2 extends {}, R3 extends {}, R4 extends {}>(path: P, handler1: Handler<Context<R1> & Params<P>>, handler2: Handler<Context<R2> & Params<P> & R1>, handler3: Handler<Context<R3> & Params<P> & R1 & R2>, handler4: Handler<Context<R4> & Params<P> & R1 & R2 & R3>, handler5: Handler<Context & Params<P> & R1 & R2 & R3 & R4>) => void)
)

export type Router = {
    get: RouterDefine;
    put: RouterDefine;
    post: RouterDefine;
    patch: RouterDefine;
    delete: RouterDefine;
    options: RouterDefine;
    dispatch: (req: Request, res: Response) => Promise<boolean>;
}

export const createRouter = (): Router => {
    const routes: Route[] = [];
    const add = (method: string, path: string, head: Handler<any>, ...rest: Handler<any>[]) => {
        const route = createRoute(method, path, head, ...rest);
        const conflict = routes.find(r => (r.symbol === route.symbol) && (r.score === route.score));
        if (conflict) {
            throw new Error(`Route "${route.name}" conflicts with route "${conflict.name}"`);
        }
        routes.push(route);
    }
    const dispatch = async (req: Request, res: Response) => {
        const method = (req.method ?? '').toString().toLowerCase();
        const matched = (
            routes.filter(route => route.method === method)
                  .filter(route => {
                      if ((route.segments.length === req.path.length) && !route.star) {
                          return route.segments.every((segment, index) => (segment.type === 'param')
                                                                       || (segment.name === req.path[index]))
                      } else if ((route.segments.length <= req.path.length) && route.star) {
                          return route.segments.every((segment, index) => (segment.type === '*')
                                                                       || (segment.type === 'param')
                                                                       || (segment.name === req.path[index]))
                      } else {
                          return false;
                      }
                  })
                  .sort((a, b) => a.score - b.score)
        )
        const [ route ] = matched.sort((a, b) => a.score - b.score);
        if (route) {
            const params = (
                route.segments.reduce((ret, segment, index) => {
                    if (segment.type === 'param') {
                        return { ...ret, [segment.name]: req.path[index] }
                    } else if (segment.type === '*') {
                        return { ...ret, [segment.name]: req.path.slice(index) }
                    } else {
                        return ret;
                    }
                }, {})
            );
            let delta = {};
            let stop = true;
            for (const handler of route.handlers) {
                stop = true;
                await handler({
                    ...delta,
                    req,
                    res,
                    params,
                    next: (value: any) => {
                        delta = {
                            ...(delta ?? {}),
                            ...(value ?? {})
                        }
                        stop = false;
                    }
                });
                if (stop) {
                    break;
                }
            }
            return (res.writableEnded || stop);
        } else {
            return false;
        }
    }
    return {
        get: (path: string, head: Handler<any>, ...rest: Handler<any>[]) => add('get', path, head, ...rest),
        put: (path: string, head: Handler<any>, ...rest: Handler<any>[]) => add('put', path, head, ...rest),
        post: (path: string, head: Handler<any>, ...rest: Handler<any>[]) => add('post', path, head, ...rest),
        patch: (path: string, head: Handler<any>, ...rest: Handler<any>[]) => add('patch', path, head, ...rest),
        delete: (path: string, head: Handler<any>, ...rest: Handler<any>[]) => add('delete', path, head, ...rest),
        options: (path: string, head: Handler<any>, ...rest: Handler<any>[]) => add('options', path, head, ...rest),
        dispatch
    }
}