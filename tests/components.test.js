import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_EVENTS } from '../src/data/events.js';
import { hrefs, load, render } from './helpers.js';

const { EventCard } = await load('/src/components/EventCard.jsx');
const { EventModal } = await load('/src/components/EventModal.jsx');
const { EventsExplorer } = await load('/src/components/EventsExplorer.jsx');
const { Navbar } = await load('/src/components/Navbar.jsx');
const { Toast } = await load('/src/components/Toast.jsx');

const openEvent = ALL_EVENTS.find((event) => !event.isSoldOut);
const soldOutEvent = ALL_EVENTS.find((event) => event.isSoldOut);
const tieredEvent = ALL_EVENTS.find((event) => event.options?.length > 1);
const noop = () => {};
const modal = (event, isOpen = true) => render(EventModal, { event, isOpen, onClose: noop });
const bookingLinks = (html) => hrefs(html).filter((href) => href.includes('parkadda.com'));

test('an open event card links to its booking page', () => {
  const event = openEvent;
  const html = render(EventCard, { event, onSelect: noop });
  assert.deepEqual(bookingLinks(html), [event.parkAddaUrl]);
  assert.ok(html.includes(event.priceDisplay));
});

test('a sold out event cannot be booked from its card or its details', () => {
  const event = soldOutEvent;
  for (const html of [render(EventCard, { event, onSelect: noop }), modal(event)]) {
    assert.match(html, /Sold Out/);
    assert.deepEqual(bookingLinks(html), []);
  }
});

test('event details link to booking and to the coordinator', () => {
  const event = openEvent;
  const html = modal(event);
  assert.ok(bookingLinks(html).includes(event.parkAddaUrl));
  assert.ok(hrefs(html).includes(`tel:+91${event.phone_no}`));
});

test('event details offer every entry tier', () => {
  const event = tieredEvent;
  const html = modal(event);
  for (const option of event.options) assert.ok(html.includes(option.label), option.label);
});

test('closed event details render nothing', () => {
  assert.equal(modal(openEvent, false), '');
  assert.equal(modal(null), '');
});

test('the events page starts with a card for every event', () => {
  const html = render(EventsExplorer, {});
  assert.equal(html.match(/loading="lazy"/g).length, ALL_EVENTS.length);
});

test('the navigation bar lists the main pages', () => {
  const html = render(Navbar, { currentPage: 'home', onNavigate: noop });
  for (const label of ['Home', 'About', 'Events', 'Contact']) assert.ok(html.includes(label), label);
});

test('a toast announces its message, and is absent without one', () => {
  assert.match(render(Toast, { message: 'Copied' }), /role="status".*Copied/s);
  assert.equal(render(Toast, { message: '' }), '');
});
