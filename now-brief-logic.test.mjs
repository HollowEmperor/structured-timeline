import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNowBriefPeriod,
  formatBriefClock12,
  formatBriefDurationShort,
  truncateBriefText,
  buildNowBriefSnapshot,
} from './now-brief-logic.js';

test('getNowBriefPeriod classifies morning, afternoon, evening, and night windows cleanly', () => {
  assert.equal(getNowBriefPeriod(6 * 60 + 30).period, 'morning');
  assert.equal(getNowBriefPeriod(13 * 60 + 15).title, 'Afternoon Brief');
  assert.equal(getNowBriefPeriod(18 * 60).title, 'Evening Brief');
  assert.equal(getNowBriefPeriod(23 * 60 + 10).period, 'night');
  assert.equal(getNowBriefPeriod(2 * 60).period, 'night');
});

test('formatBriefClock12, formatBriefDurationShort, and truncateBriefText format compact pill copy', () => {
  assert.equal(formatBriefClock12(0), '12:00 AM');
  assert.equal(formatBriefClock12(13 * 60 + 5), '1:05 PM');
  assert.equal(formatBriefDurationShort(18), '18m');
  assert.equal(formatBriefDurationShort(95), '1h 35m');
  assert.equal(truncateBriefText('Architectural Drafting Session', 16), 'Architectural D…');
});

test('buildNowBriefSnapshot summarizes active task, habits, running timer, and today funds', () => {
  const now = new Date(2026, 11, 6, 16, 30, 0); // Dec 6, 2026 4:30 PM
  const todayKey = '2026-12-06';
  const appState = {
    nowBriefEnabled: true,
    selectedDate: todayKey,
    tasks: [
      { id: 1, title: 'Morning Mobility', dateKey: todayKey, startMin: 8 * 60, duration: 30, done: true },
      { id: 2, title: 'Deep Work Sprint', dateKey: todayKey, startMin: 16 * 60 + 15, duration: 45, done: false },
      { id: 3, title: 'Evening Review', dateKey: todayKey, startMin: 18 * 60, duration: 30, done: false },
    ],
    habits: [
      { id: 'h1', title: 'Read 20 pages', completedDates: [todayKey], done: true },
      { id: 'h2', title: 'Hydrate 2L', completedDates: [], done: false },
    ],
    fundsMoneyPig: {
      currency: 'USD',
      monthlyBudget: 500,
      records: [
        { id: 'r1', kind: 'expense', amount: 12.5, dateKey: todayKey, note: 'Coffee & lunch' },
        { id: 'r2', kind: 'expense', amount: 87.5, dateKey: '2026-12-02', note: 'Groceries' },
      ],
    },
    timerBaymax: {
      timer: {
        label: 'Focus',
        durationMs: 25 * 60 * 1000,
        remainingMs: 14 * 60 * 1000 + 22 * 1000,
        status: 'running',
        startedAtMs: now.getTime() - 5000,
        endAtMs: now.getTime() + 14 * 60 * 1000 + 22 * 1000,
      },
      stopwatch: { running: false, elapsedMs: 0, startedAtMs: null, laps: [] },
    },
  };

  const snap = buildNowBriefSnapshot(appState, now);
  assert.equal(snap.enabled, true);
  assert.equal(snap.todayKey, todayKey);
  assert.equal(snap.dateLabel, 'Sun, Dec 6');
  assert.equal(snap.briefTitle, 'Afternoon Brief');
  assert.equal(snap.tasksDone, 1);
  assert.equal(snap.tasksTotal, 3);
  assert.equal(snap.habitsDone, 1);
  assert.equal(snap.habitsTotal, 2);
  assert.equal(snap.timerActive, true);
  assert.equal(snap.timerMode, 'countdown');
  assert.ok(snap.timerEndAtMs > now.getTime());
  assert.equal(snap.progressPct, 40); // (1+1)/(3+2) = 40%
  assert.match(snap.headline, /Now · Deep Work Sprint/);
  assert.match(snap.subHeadline, /30m left · Next: Evening Review/);
  assert.match(snap.shortCriticalText, /^⏱ 14:22$/);
  assert.match(snap.habitsSummary, /1\/2 habits · Next: Hydrate 2L/);
  assert.match(snap.fundsSummary, /Today \$12\.50 · Month \$100\/\$500 \(20%\)/);
  assert.match(snap.bigText, /Funds: Today \$12\.50/);
});

test('buildNowBriefSnapshot handles overdue tasks, active stopwatch, and reimbursements', () => {
  const todayKey = '2026-12-06';
  const now = new Date(2026, 11, 6, 15, 0, 0);
  const snap = buildNowBriefSnapshot(
    {
      selectedDate: todayKey,
      tasks: [
        { id: 9, title: 'Submit Report', dateKey: todayKey, startMin: 11 * 60, duration: 30, done: false },
      ],
      habits: [],
      timerBaymax: {
        stopwatch: { status: 'running', accumulatedMs: 65000, startedAtMs: now.getTime() - 10000, laps: [] },
      },
      fundsMoneyPig: {
        currency: 'USD',
        monthlyBudget: 0,
        records: [
          { id: 'r1', kind: 'expense', amount: 40, reimbursable: true, reimbursed: true, reimbursedAmount: 25, dateKey: todayKey },
        ],
      },
    },
    now
  );
  assert.equal(snap.timerActive, true);
  assert.equal(snap.timerMode, 'stopwatch');
  assert.ok(snap.stopwatchBaseAtMs < now.getTime());
  assert.match(snap.timerSummary, /Stopwatch · 01:15/);
  assert.equal(snap.headline, '1 task still open');
  assert.match(snap.subHeadline, /Earlier: Submit Report \(11:00 AM\)/);
  assert.equal(snap.fundsSummary, 'Today $15 · Month $15');
});

test('buildNowBriefSnapshot handles upcoming gap ("Brief calm"), overdue tasks, and completed day', () => {
  const todayKey = '2026-12-06';
  const nowGap = new Date(2026, 11, 6, 9, 42, 0);
  const gapSnap = buildNowBriefSnapshot(
    {
      selectedDate: todayKey,
      tasks: [
        { id: 10, title: 'Design Studio', dateKey: todayKey, startMin: 10 * 60, duration: 60, done: false },
      ],
      habits: [],
      fundsMoneyPig: { currency: 'BDT', monthlyBudget: 0, records: [] },
    },
    nowGap
  );
  assert.equal(gapSnap.briefTitle, 'Morning Brief');
  assert.equal(gapSnap.headline, 'Next · Design Studio');
  assert.equal(gapSnap.subHeadline, 'Brief calm for 18m · 10:00 AM');
  assert.ok(gapSnap.shortCriticalText.startsWith('In 18m · '));
  assert.ok(gapSnap.shortCriticalText.length <= 18);

  const nowEvening = new Date(2026, 11, 6, 20, 0, 0);
  const doneSnap = buildNowBriefSnapshot(
    {
      nowBriefEnabled: false,
      selectedDate: todayKey,
      tasks: [
        { id: 10, title: 'Design Studio', dateKey: todayKey, startMin: 10 * 60, duration: 60, done: true },
      ],
      habits: [{ id: 'h1', title: 'Walk', completedDates: [todayKey], done: true }],
    },
    nowEvening
  );
  assert.equal(doneSnap.enabled, false);
  assert.equal(doneSnap.briefTitle, 'Evening Brief');
  assert.equal(doneSnap.headline, 'All 1 tasks complete');
  assert.equal(doneSnap.progressPct, 100);
});
