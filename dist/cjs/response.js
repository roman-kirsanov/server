"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createResponse = void 0;
const createResponse = async (res) => {
    const _endText = (text) => {
        const data = Buffer.from(text);
        res.setHeader('Content-Type', 'text/plain');
        res.setHeader('Content-Length', data.length);
        res.write(data);
        res.end();
    };
    const _endJSON = (json) => {
        const data = Buffer.from(JSON.stringify(json));
        res.setHeader('Content-Type', 'application/json');
        res.setHeader('Content-Length', data.length);
        res.write(data);
        res.end();
    };
    const _endNotFound = (text) => {
        res.statusCode = 404;
        res.end(text);
    };
    const _endBadRequest = (text) => {
        res.statusCode = 400;
        res.end(text);
    };
    const _getEndText = () => _endText;
    const _getEndJSON = () => _endJSON;
    const _getEndNotFound = () => _endNotFound;
    const _getEndBadRequest = () => _endBadRequest;
    const _getEnded = () => res.writableEnded;
    return Object.defineProperties(res, {
        endText: { get: _getEndText },
        endJSON: { get: _getEndJSON },
        endNotFound: { get: _getEndNotFound },
        endBadRequest: { get: _getEndBadRequest },
        ended: { get: _getEnded }
    });
};
exports.createResponse = createResponse;
