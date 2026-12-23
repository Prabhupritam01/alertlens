import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAlert, judge } from '../src/logic.js';

test('accepts a valid alert', () => {
  assert.equal(validateAlert({ service: 'api', rule: 'CPU high' }), null);
});

test('rejects missing or wrong fields', () => {
  assert.ok(validateAlert({ rule: 'CPU high' }));
  assert.ok(validateAlert({ service: { $ne: '' }, rule: 'x' }));
  assert.ok(validateAlert({ service: 'api', rule: 'x', type: 'boom' }));
});

test('marks a mostly self-clearing alert as noisy', () => {
  assert.equal(judge(40, 35).noisy, true);
});

test('does not judge with too little history', () => {
  assert.equal(judge(4, 4).noisy, false);
});
