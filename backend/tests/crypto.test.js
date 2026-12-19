import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const TEST_SECRET = 'test-secret-key-for-crypto-tests-32-bytes-minimum';
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = TEST_SECRET;
process.env.JWT_EXPIRES_IN_SECONDS = '3600';

const { signToken, verifyToken } = await import('../src/utils/crypto.js');

function base64UrlEncode(input) {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function encodeJson(value) {
  return base64UrlEncode(JSON.stringify(value));
}

function signSegments(headerSegment, bodySegment) {
  const signature = crypto
    .createHmac('sha256', TEST_SECRET)
    .update(`${headerSegment}.${bodySegment}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${headerSegment}.${bodySegment}.${signature}`;
}

function createTokenWithHeader(header, body) {
  return signSegments(encodeJson(header), encodeJson(body));
}

test('signToken and verifyToken validate a valid HS256 token', () => {
  const token = signToken({ userId: 'usr_valid', role: 'ngo' });
  const payload = verifyToken(token);

  assert.equal(payload.userId, 'usr_valid');
  assert.equal(payload.role, 'ngo');
  assert.equal(typeof payload.iat, 'number');
  assert.equal(typeof payload.exp, 'number');
  assert.ok(payload.exp > payload.iat);
});

test('verifyToken rejects expired tokens', () => {
  const expiredToken = signToken({ userId: 'usr_expired' }, -1);
  assert.equal(verifyToken(expiredToken), null);
});

test('verifyToken safely rejects malformed tokens and invalid claims', () => {
  const now = Math.floor(Date.now() / 1000);
  const validHeader = { alg: 'HS256', typ: 'JWT' };
  const malformedTokens = [
    '',
    'not-a-jwt',
    'one.two',
    'one.two.three.four',
    'one..three',
    signSegments('not-json', encodeJson({ exp: now + 3600, iat: now })),
    signSegments(encodeJson(validHeader), 'not-json'),
    createTokenWithHeader(validHeader, { userId: 'usr_missing_exp', iat: now }),
    createTokenWithHeader(validHeader, { userId: 'usr_string_exp', exp: '9999999999', iat: now }),
    createTokenWithHeader(validHeader, { userId: 'usr_missing_iat', exp: now + 3600 }),
    createTokenWithHeader(validHeader, { userId: 'usr_string_iat', exp: now + 3600, iat: 'now' }),
  ];

  for (const token of malformedTokens) {
    assert.doesNotThrow(() => verifyToken(token));
    assert.equal(verifyToken(token), null);
  }

  assert.equal(verifyToken(null), null);
  assert.equal(verifyToken({}), null);
});

test('verifyToken rejects tampered signatures and unsupported JWT headers', () => {
  const validToken = signToken({ userId: 'usr_tampered' });
  const parts = validToken.split('.');
  const lastSignatureChar = parts[2].slice(-1);
  const replacement = lastSignatureChar === 'A' ? 'B' : 'A';
  const tamperedToken = `${parts[0]}.${parts[1]}.${parts[2].slice(0, -1)}${replacement}`;

  assert.equal(verifyToken(tamperedToken), null);

  const now = Math.floor(Date.now() / 1000);
  const body = { userId: 'usr_header', exp: now + 3600, iat: now };
  assert.equal(verifyToken(createTokenWithHeader({ alg: 'HS512', typ: 'JWT' }, body)), null);
  assert.equal(verifyToken(createTokenWithHeader({ alg: 'HS256', typ: 'JWS' }, body)), null);
});

test('production JWT environment configuration is explicit and valid', () => {
  const backendRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const importCommand = "await import('./src/config/env.js')";

  const runConfig = (jwtSecret, expiresInSeconds) => {
    const childEnv = {
      ...process.env,
      NODE_ENV: 'production',
      JWT_SECRET: jwtSecret,
      JWT_EXPIRES_IN_SECONDS: expiresInSeconds,
    };
    return spawnSync(process.execPath, ['--input-type=module', '--eval', importCommand], {
      cwd: backendRoot,
      env: childEnv,
      encoding: 'utf8',
    });
  };

  const missingSecret = runConfig('', '3600');
  assert.notEqual(missingSecret.status, 0);
  assert.match(missingSecret.stderr, /JWT_SECRET environment variable must be configured/);

  const shortSecret = runConfig('too-short', '3600');
  assert.notEqual(shortSecret.status, 0);
  assert.match(shortSecret.stderr, /JWT_SECRET must contain at least 32 bytes/);

  const invalidExpiry = runConfig('x'.repeat(32), '1.5');
  assert.notEqual(invalidExpiry.status, 0);
  assert.match(invalidExpiry.stderr, /JWT_EXPIRES_IN_SECONDS must be a positive safe integer/);

  const validConfig = runConfig('x'.repeat(32), '3600');
  assert.equal(validConfig.status, 0);
});
