import test from 'node:test';
import assert from 'node:assert/strict';
import { dayStats, review, streak, weekTasks, bandFor } from '../src/lib/scoring.js';
import { addDays, fmt, parse, weekDates } from '../src/lib/dates.js';

const mon = parse('2026-11-23');
const today = parse('2026-11-25'); // Wednesday
const mk = () => ({
  templateId: 'blank', startedOn: '2026-11-23', logs: {},
  weeks: {
    '2026-11-23': { tasks: [
      { id: 'a', time: '07:00', title: 'Run', cat: 'body', w: 3, days: [0, 1, 2, 3, 4, 5, 6] },
      { id: 'b', time: '21:00', title: 'Read', cat: 'growth', w: 1, days: [0, 1, 2, 3, 4, 5, 6] },
    ] },
  },
});

test('day score is weight-based', () => {
  const s = mk();
  s.logs['2026-11-23'] = { a: 1 };
  assert.equal(dayStats(s, mon).score, 75); // 3 of 4 points
  s.logs['2026-11-23'] = { a: 1, b: 1 };
  assert.equal(dayStats(s, mon).score, 100);
});

test('bands', () => {
  assert.equal(bandFor(95).id, 'radiant');
  assert.equal(bandFor(75).id, 'glowing');
  assert.equal(bandFor(60).id, 'steady');
  assert.equal(bandFor(40).id, 'warming');
  assert.equal(bandFor(0).id, 'dawn');
});

test('week review: score, strong/weak, future days ignored', () => {
  const s = mk();
  s.logs['2026-11-23'] = { a: 1, b: 1 };
  s.logs['2026-11-24'] = { a: 1 };
  // 25th has nothing ticked
  const rv = review(s, weekDates(mon), today);
  assert.equal(rv.tracked, 3); // Mon-Wed only
  assert.equal(rv.score, Math.round((4 + 3) / 12 * 100)); // 58
  assert.equal(rv.band.id, 'warming');
  assert.deepEqual(rv.strong.map((c) => c.cat), []); // body 67%
  assert.deepEqual(rv.weak.map((c) => c.cat), ['growth']); // 33%
  assert.equal(rv.consistency, 67);
});

test('unvisited weeks inherit edits with stable ids', () => {
  const s = mk();
  const nextMon = addDays(mon, 7);
  assert.equal(weekTasks(s, fmt(nextMon)), s.weeks['2026-11-23'].tasks);
});

test('streak counts good days and skips an unfinished today', () => {
  const s = mk();
  s.logs['2026-11-23'] = { a: 1, b: 1 };
  s.logs['2026-11-24'] = { a: 1, b: 1 };
  assert.equal(streak(s, today), 2); // today empty -> counts from yesterday
  s.logs['2026-11-25'] = { a: 1, b: 1 };
  assert.equal(streak(s, today), 3);
});

test('no tracked days gives null score', () => {
  const rv = review(mk(), weekDates(addDays(mon, 7)), today);
  assert.equal(rv.score, null);
});
