import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRequestClass,
  normalizeRequestType,
  getRequestMetadata,
  withRequestMetadata,
} from '../lib/request-types.js';

test('getRequestClass classifies CR, SR, BAU, OTHER, and empty inputs', () => {
  assert.equal(getRequestClass('CR'), 'CR');
  assert.equal(getRequestClass('cr-12'), 'CR');
  assert.equal(getRequestClass('CR/Enhancement'), 'CR');
  assert.equal(getRequestClass('Change Request'), 'CR');
  assert.equal(getRequestClass('Major Change Request'), 'CR');

  assert.equal(getRequestClass('SR'), 'SR');
  assert.equal(getRequestClass('sr_01'), 'SR');
  assert.equal(getRequestClass('Service Request'), 'SR');
  assert.equal(getRequestClass('Support'), 'SR');

  assert.equal(getRequestClass('BAU'), 'BAU');
  assert.equal(getRequestClass('Business as Usual'), 'BAU');

  assert.equal(getRequestClass('Feature'), 'OTHER');
  assert.equal(getRequestClass('crx'), 'OTHER');
  assert.equal(getRequestClass(''), '');
  assert.equal(getRequestClass('   '), '');
  assert.equal(getRequestClass(null), '');
  assert.equal(getRequestClass(undefined), '');
});

test('normalizeRequestType collapses known classes and preserves custom types', () => {
  assert.equal(normalizeRequestType('Change Request'), 'CR');
  assert.equal(normalizeRequestType('sr-access'), 'SR');
  assert.equal(normalizeRequestType('business as usual'), 'BAU');
  assert.equal(normalizeRequestType('Internal Tool'), 'Internal Tool');
  assert.equal(normalizeRequestType(null), '');
  assert.equal(normalizeRequestType(undefined), '');
});

test('getRequestMetadata generates CR numbers and human-readable labels', () => {
  assert.deepEqual(getRequestMetadata({ id: 7, type: 'CR' }), {
    requestClass: 'CR',
    requestLabel: 'Change Request',
    requestNumber: 'CR-0007',
  });

  assert.deepEqual(getRequestMetadata({ id: 12345, type: 'Change Request' }), {
    requestClass: 'CR',
    requestLabel: 'Change Request',
    requestNumber: 'CR-12345',
  });

  assert.deepEqual(getRequestMetadata({ type: 'CR' }), {
    requestClass: 'CR',
    requestLabel: 'Change Request',
    requestNumber: null,
  });

  assert.deepEqual(getRequestMetadata({ id: 5, type: 'SR' }), {
    requestClass: 'SR',
    requestLabel: 'Service Request',
    requestNumber: null,
  });

  assert.deepEqual(getRequestMetadata({ id: 5, type: 'BAU' }), {
    requestClass: 'BAU',
    requestLabel: 'Business as Usual',
    requestNumber: null,
  });

  assert.deepEqual(getRequestMetadata({ id: 9, type: 'Custom Ops' }), {
    requestClass: 'OTHER',
    requestLabel: 'Custom Ops',
    requestNumber: null,
  });

  assert.deepEqual(getRequestMetadata({ id: 9, type: '' }), {
    requestClass: '',
    requestLabel: 'Other',
    requestNumber: null,
  });
});

test('withRequestMetadata preserves project fields and attaches request metadata', () => {
  const project = {
    id: 42,
    title: 'My Apps SSO',
    type: 'Change Request',
    status: 'In Progress',
  };

  assert.deepEqual(withRequestMetadata(project), {
    id: 42,
    title: 'My Apps SSO',
    type: 'Change Request',
    status: 'In Progress',
    requestClass: 'CR',
    requestLabel: 'Change Request',
    requestNumber: 'CR-0042',
  });
});
