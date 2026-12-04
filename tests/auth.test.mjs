import test from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword, verifyPassword } from '../lib/auth.js';

test('hashPassword and verifyPassword work correctly', () => {
  const { salt, hash } = hashPassword('password123');
  assert.equal(verifyPassword('password123', salt, hash), true);
  assert.equal(verifyPassword('wrongpass', salt, hash), false);
});