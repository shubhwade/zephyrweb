import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { ALL_EVENTS, CATEGORIES, filterAndSearchEvents } from '../src/data/events.js';

const titles = (filters) => filterAndSearchEvents(filters).map((event) => event.title);

test('no filters returns every event', () => {
  assert.equal(filterAndSearchEvents({}).length, ALL_EVENTS.length);
});

test('event ids are unique, since they are used as React keys', () => {
  assert.equal(new Set(ALL_EVENTS.map((event) => event.id)).size, ALL_EVENTS.length);
});

test('every event has a category the filter menu offers', () => {
  for (const event of ALL_EVENTS) {
    assert.ok(CATEGORIES.includes(event.category), `${event.title}: ${event.category}`);
  }
});

test('every event has a ten digit coordinator number', () => {
  for (const event of ALL_EVENTS) assert.match(event.phone_no, /^\d{10}$/, event.title);
});

test('every local event image exists in public/', () => {
  for (const event of ALL_EVENTS.filter((item) => item.image.startsWith('/'))) {
    const file = new URL(`../public${encodeURI(event.image)}`, import.meta.url);
    assert.ok(existsSync(file), `${event.title}: ${event.image}`);
  }
});

test('search ignores case and surrounding spaces', () => {
  assert.deepEqual(titles({ searchQuery: '  VALORANT ' }), titles({ searchQuery: 'valorant' }));
  assert.ok(titles({ searchQuery: 'valorant' }).includes('Valorant'));
});

test('a search with no match returns nothing', () => {
  assert.deepEqual(titles({ searchQuery: 'no such event' }), []);
});

test('a shared event is listed under each of its committees', () => {
  for (const selectedCommittee of ['ASCE', 'OWASP', 'SIGAI']) {
    assert.ok(titles({ selectedCommittee }).includes('Box Cricket'), selectedCommittee);
  }
  assert.ok(!titles({ selectedCommittee: 'CSI' }).includes('Box Cricket'));
});

test('the Racing Club filter finds events stored as Eclipse Racing Club', () => {
  assert.deepEqual(titles({ selectedCommittee: 'RACING CLUB' }), ['Robot Car in a Cage']);
});

test('filters combine', () => {
  const found = filterAndSearchEvents({ selectedCommittee: 'CSI', selectedCategory: 'Gaming' });
  assert.deepEqual(found.map((event) => event.title), ['CODM']);
});

test('the fee filter separates free from paid events', () => {
  const events = [
    { title: 'Free', priceDisplay: 'Free Entry' },
    { title: 'Zero', priceDisplay: '₹0' },
    { title: 'Paid', priceDisplay: '₹100' },
  ];
  assert.deepEqual(titles({ events, priceFilter: 'free' }), ['Free', 'Zero']);
  assert.deepEqual(titles({ events, priceFilter: 'paid' }), ['Paid']);
});
