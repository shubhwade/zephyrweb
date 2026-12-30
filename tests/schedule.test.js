import test from 'node:test';
import assert from 'node:assert/strict';
import { FESTIVAL_DAYS, SCHEDULE_ITEMS } from '../src/data/scheduleData.js';
import {
  enrichScheduleItem,
  filterAndSearchSchedule,
  getEnrichedScheduleForDay,
  getScheduleItemLiveStatus,
} from '../src/data/scheduleSelectors.js';
import { validateScheduleIntegrity } from '../src/data/scheduleValidation.js';

test('the schedule only refers to days, events and committees that exist', () => {
  const { errors, warnings } = validateScheduleIntegrity();
  assert.deepEqual(errors, []);
  assert.deepEqual(warnings, []);
});

test('each session is dated on its festival day and ends after it starts', () => {
  const dates = new Map(FESTIVAL_DAYS.map((day) => [day.id, day.isoDate]));
  for (const item of SCHEDULE_ITEMS) {
    assert.equal(item.date, dates.get(item.dayId), item.id);
    if (item.endTime) assert.ok(item.endTime > item.startTime, item.id);
  }
});

test('the three days together show every session once', () => {
  const shown = FESTIVAL_DAYS.flatMap((day) => getEnrichedScheduleForDay(day.id)).map((item) => item.id);
  assert.deepEqual(shown.sort(), SCHEDULE_ITEMS.map((item) => item.id).sort());
});

test('a session moves from upcoming to live to completed', () => {
  const session = { date: '2026-09-29', startTime: '10:00', endTime: '11:00' };
  const statusAt = (time) => getScheduleItemLiveStatus(session, new Date(`2026-09-29T${time}:00`));
  assert.equal(statusAt('09:29'), 'upcoming');
  assert.equal(statusAt('09:30'), 'starting_soon');
  assert.equal(statusAt('10:00'), 'live');
  assert.equal(statusAt('11:00'), 'live');
  assert.equal(statusAt('11:01'), 'completed');
});

test('a session without an end time runs for two hours', () => {
  const session = { date: '2026-09-29', startTime: '10:00' };
  assert.equal(getScheduleItemLiveStatus(session, new Date('2026-09-29T11:59:00')), 'live');
  assert.equal(getScheduleItemLiveStatus(session, new Date('2026-09-29T12:01:00')), 'completed');
});

test('a sold out event is marked sold out in the schedule', () => {
  const item = enrichScheduleItem({ eventId: 'haunted-house' });
  assert.equal(item.isSoldOut, true);
  assert.equal(item.action.label, 'Sold Out');
});

test('schedule filters keep only the chosen committee and category', () => {
  const found = FESTIVAL_DAYS.flatMap((day) =>
    filterAndSearchSchedule({ dayId: day.id, selectedCommittee: 'CSI', selectedCategory: 'Sports' }));
  assert.ok(found.length > 0);
  for (const item of found) {
    assert.ok(item.committeeIds.includes('CSI'), item.id);
    assert.equal(item.category, 'Sports', item.id);
  }
});
