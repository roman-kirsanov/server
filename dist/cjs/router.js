"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createRouter = void 0;
const createRoute = (method, pattern, head, ...rest) => {
    const segments = (pattern.split('/')
        .filter(i => i.length > 0)
        .map((part, index, array) => {
        if ((part === '*') && (index < (array.length - 1))) {
            throw new Error('"*" must be last in route path');
        }
        if (part === '*')
            return { type: '*', name: '*' };
        else if (part.startsWith(':'))
            return { type: 'param', name: part.slice(1) };
        else
            return { type: 'static', name: part };
    }));
    if (segments.length === 0) {
        throw new Error('Route must have at leas one segment');
    }
    const symbol = (method + ' ' + segments.map(s => (s.type === 'static' ? s.name : (s.type === 'param' ? ':' : '*')))
        .join('/'));
    const score = (segments.map(s => (s.type === 'static' ? 2 : (s.type === 'param' ? 1 : 0)))
        .reduce((ret, val) => (ret + val), 0));
    const star = (segments[segments.length - 1].type === '*');
    const name = (method + ' ' + pattern);
    return {
        name,
        method: method.toLowerCase(),
        pattern,
        segments,
        symbol,
        score,
        star,
        handlers: [head, ...rest]
    };
};
const createRouter = () => {
    const routes = [];
    const add = (method, path, head, ...rest) => {
        const route = createRoute(method, path, head, ...rest);
        const conflict = routes.find(r => (r.symbol === route.symbol) && (r.score === route.score));
        if (conflict) {
            throw new Error(`Route "${route.name}" conflicts with route "${conflict.name}"`);
        }
        routes.push(route);
    };
    const dispatch = async (req, res) => {
        const method = (req.method ?? '').toString().toLowerCase();
        const matched = (routes.filter(route => route.method === method)
            .filter(route => {
            if ((route.segments.length === req.path.length) && !route.star) {
                return route.segments.every((segment, index) => (segment.type === 'param')
                    || (segment.name === req.path[index]));
            }
            else if ((route.segments.length <= req.path.length) && route.star) {
                return route.segments.every((segment, index) => (segment.type === '*')
                    || (segment.type === 'param')
                    || (segment.name === req.path[index]));
            }
            else {
                return false;
            }
        })
            .sort((a, b) => a.score - b.score));
        const [route] = matched.sort((a, b) => a.score - b.score);
        if (route) {
            const params = (route.segments.reduce((ret, segment, index) => {
                if (segment.type === 'param') {
                    return { ...ret, [segment.name]: req.path[index] };
                }
                else if (segment.type === '*') {
                    return { ...ret, [segment.name]: req.path.slice(index) };
                }
                else {
                    return ret;
                }
            }, {}));
            let delta = {};
            let stop = true;
            for (const handler of route.handlers) {
                stop = true;
                await handler({
                    ...delta,
                    req,
                    res,
                    params,
                    next: (value) => {
                        delta = {
                            ...(delta ?? {}),
                            ...(value ?? {})
                        };
                        stop = false;
                    }
                });
                if (stop) {
                    break;
                }
            }
            return (res.writableEnded || stop);
        }
        else {
            return false;
        }
    };
    return {
        get: (path, head, ...rest) => add('get', path, head, ...rest),
        put: (path, head, ...rest) => add('put', path, head, ...rest),
        post: (path, head, ...rest) => add('post', path, head, ...rest),
        patch: (path, head, ...rest) => add('patch', path, head, ...rest),
        delete: (path, head, ...rest) => add('delete', path, head, ...rest),
        options: (path, head, ...rest) => add('options', path, head, ...rest),
        dispatch
    };
};
exports.createRouter = createRouter;
