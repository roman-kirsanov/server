import { Router } from './router';
export type ServerOptions = {
    port: number;
    cors?: {
        allowOrigins: string[] | '*';
        allowMethods: string[] | '*';
        allowHeaders: string[] | '*';
        allowCredentials: boolean;
    };
};
export type Server = {
    use: (router: Router) => void;
    start: () => Promise<void>;
    stop: () => Promise<void>;
};
export declare const createServer: (options: ServerOptions) => Server;
