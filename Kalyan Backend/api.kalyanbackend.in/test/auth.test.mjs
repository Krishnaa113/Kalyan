// Run: node --test test/auth.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import jwt from 'jsonwebtoken';

process.env.HASH_KEY = 'test-secret';
const { default: authJwt } = await import('../src/middlewares/auth.middleware.js');

const userToken = jwt.sign({ userId: 'u1', mobile: '999' }, 'test-secret');
const adminToken = jwt.sign({ id: 'a1', role: 'ADMIN' }, 'test-secret');

const run = (mw, token, params = {}) => {
    let status = 200;
    let passed = false;
    const req = { headers: { authorization: `Bearer ${token}` }, params };
    const res = { status(code) { status = code; return this; }, send() { return this; } };
    mw(req, res, () => { passed = true; });
    return { passed, status, req };
};

test('verifyToken sets req.userId for user and admin tokens', () => {
    assert.equal(run(authJwt.verifyToken, userToken).req.userId, 'u1');
    assert.equal(run(authJwt.verifyToken, adminToken).req.userId, 'a1');
});

test('isAdmin blocks app users', () => {
    assert.equal(run(authJwt.isAdmin, userToken).passed, false);
    assert.equal(run(authJwt.isAdmin, adminToken).passed, true);
});

test('selfOrAdmin: users only reach their own :userId', () => {
    assert.equal(run(authJwt.selfOrAdmin, userToken, { userId: 'u1' }).passed, true);
    const other = run(authJwt.selfOrAdmin, userToken, { userId: 'u2' });
    assert.equal(other.passed, false);
    assert.equal(other.status, 403);
    assert.equal(run(authJwt.selfOrAdmin, adminToken, { userId: 'u2' }).passed, true);
});
