const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const app = require('./index');

let server;
let baseURL;

before(async () => {
    await new Promise(resolve => {
        server = app.listen(0, '127.0.0.1', resolve);
    });

    baseURL = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
    await new Promise(resolve => server.close(resolve));
});

test('Root endpoint returns application details', async () => {
    const res = await fetch(`${baseURL}/`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.status, 'running');
    assert.equal(data.version, '1.0.0');
    assert.ok(data.hostname);
});

test('Health endpoint returns healthy status', async () => {
    const res = await fetch(`${baseURL}/health`);
    const data = await res.json();

    assert.equal(res.status, 200);
    assert.equal(data.status, 'healthy');
});

test('Unknown endpoint returns 404', async () => {
    const res = await fetch(`${baseURL}/unknown`);
    assert.equal(res.status, 404);
});
