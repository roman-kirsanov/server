"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.createServer = void 0;
const libhttp = __importStar(require("http"));
const request_1 = require("./request");
const response_1 = require("./response");
const createServer = (options) => {
    let _routers = [];
    let _server = undefined;
    const _handle = async (req, res) => {
        try {
            if (options.cors) {
                res.setHeader('Access-Control-Allow-Origin', (options.cors.allowOrigins === '*'
                    ? (req.headers.origin ?? '')
                    : options.cors.allowOrigins.join(', ')));
                res.setHeader('Access-Control-Allow-Methods', (options.cors.allowMethods === '*'
                    ? 'GET, POST, PATCH, PUT, DELETE, OPTIONS'
                    : options.cors.allowMethods.join(', ')));
                res.setHeader('Access-Control-Allow-Headers', (options.cors.allowHeaders === '*'
                    ? 'Content-Type, X-Requested-With, Accept, Origin, Authorization'
                    : options.cors.allowHeaders.join(', ')));
                res.setHeader('Access-Control-Allow-Credentials', options.cors.allowCredentials
                    ? 'true'
                    : 'false');
                if (req.method === 'OPTIONS') {
                    res.end();
                    return;
                }
            }
            const [req2, res2] = await Promise.all([
                (0, request_1.createRequest)(req),
                (0, response_1.createResponse)(res)
            ]);
            for (const router of _routers) {
                if (await router.dispatch(req2, res2)) {
                    break;
                }
            }
            if (res.writableEnded === false) {
                res.statusCode = 404;
                res.end();
            }
        }
        catch (e) {
            console.error(e);
            res.statusCode = 500;
            res.write(e.message);
            res.end();
        }
    };
    const use = (router) => {
        _routers.push(router);
    };
    const start = async () => {
        _server = libhttp.createServer(_handle);
        _server.listen(options.port ?? 80);
    };
    const stop = async () => {
        if (_server) {
            _server.close();
            _server = undefined;
        }
    };
    return { use, start, stop };
};
exports.createServer = createServer;
