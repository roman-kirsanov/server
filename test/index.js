const assert = require('assert');
const libsrv = require('..');

const test = async (name, fn) => {
    try {
        await fn();
    } catch (e) {
        console.log(`"${name}" failed: ${e.message}`);
        process.exit(-1);
    }
}

(async () => {
    const router = libsrv.createRouter();

    router.get('/profile', ({ res }) => {
        res.statusCode = 200;
        res.endText('GET profile');
    })

    router.post('/profile', ({ res }) => {
        res.statusCode = 200;
        res.endText('POST profile');
    })

    router.get('/profile/:id', ({ params, res }) => {
        res.statusCode = 200;
        res.endText(`GET profile by id = ${params.id}`);
    })

    router.patch('/profile/:id', ({ params, res }) => {
        res.statusCode = 200;
        res.endText(`PATCH profile by id = ${params.id}`);
    })

    router.get('/profile/:profileId/post/:postId', ({ params, res }) => {
        res.statusCode = 200;
        res.endText(`GET profile post by profileId = ${params.profileId}, postId = ${params.postId}`);
    })

    router.get('/profile/:id/assets/*', ({ params, res }) => {
        res.statusCode = 200;
        res.endText(`GET profile assets by path = ${params['*'].join(',')}`);
    })

    const server = libsrv.createServer({ port: 8080 });

    server.use(router);
    server.start();

    await test('GET profile', async () => {
        const res = await fetch('http://localhost:8080/profile');
        const body = await res.text();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body, 'GET profile');
    })

    await test('POST profile', async () => {
        const res = await fetch('http://localhost:8080/profile', { method: 'POST' });
        const body = await res.text();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body, 'POST profile');
    })

    await test('GET profile by id', async () => {
        const res = await fetch('http://localhost:8080/profile/123');
        const body = await res.text();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body, 'GET profile by id = 123');
    })

    await test('PATCH profile by id', async () => {
        const res = await fetch('http://localhost:8080/profile/456', { method: 'PATCH' });
        const body = await res.text();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body, 'PATCH profile by id = 456');
    })

    await test('GET profile post by profileId and postId', async () => {
        const res = await fetch('http://localhost:8080/profile/123/post/456');
        const body = await res.text();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body, `GET profile post by profileId = 123, postId = 456`);
    })

    await test('GET profile assets by path', async () => {
        const res = await fetch('http://localhost:8080/profile/:id/assets/a/b/c');
        const body = await res.text();
        assert.strictEqual(res.status, 200);
        assert.strictEqual(body, `GET profile assets by path = a,b,c`);
    })

    server.stop();
})()

