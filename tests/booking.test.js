import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_EVENTS } from '../src/data/events.js';
import { buildParkAddaUrl, getParkAddaEventUrl, getParkAddaPackageCode } from '../src/data/parkadda.js';

test('a booking link carries the event and package', () => {
  const url = new URL(buildParkAddaUrl('ZEPHYR26', 'ACM_VALORANT'));
  assert.equal(url.origin + url.pathname, 'https://www.parkadda.com/events/book');
  assert.equal(url.searchParams.get('event_id'), 'ZEPHYR26');
  assert.equal(url.searchParams.get('package_code'), 'ACM_VALORANT');
});

test('a booking link leaves out a blank package and escapes unsafe characters', () => {
  assert.equal(new URL(buildParkAddaUrl('ZEPHYR26', '  ')).searchParams.has('package_code'), false);
  assert.equal(new URL(buildParkAddaUrl('ZEPHYR26', 'A&B=C')).searchParams.get('package_code'), 'A&B=C');
});

test('apostrophes and committee prefixes resolve to the same package', () => {
  for (const name of ["Takeshi's Castle", 'Takeshi’s Castle', 'takeshi-s-castle', 'sigai-takeshis-castle']) {
    assert.equal(getParkAddaPackageCode(name), 'SIGAI_TAKESHI', name);
  }
});

test('every open event books its own package, not the generic fallback', () => {
  for (const event of ALL_EVENTS.filter((item) => !item.isSoldOut)) {
    const code = new URL(event.parkAddaUrl).searchParams.get('package_code');
    assert.ok(code && code !== 'ZEPHYR26', event.title);
    assert.equal(code, event.parkAddaPackageCode, event.title);
  }
});

test('sold out events have no booking link', () => {
  const soldOut = ALL_EVENTS.filter((event) => event.isSoldOut);
  assert.ok(soldOut.length > 0);
  for (const event of soldOut) {
    assert.equal(event.parkAddaUrl, null);
    assert.equal(event.parkAddaPackageCode, null);
    assert.equal(getParkAddaEventUrl(event), null);
  }
});
