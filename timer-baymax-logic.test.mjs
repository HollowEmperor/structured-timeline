import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDefaultTimerState,
  selectTimerPreset,
  setCustomTimerDuration,
  addTimerPreset,
  deleteTimerPreset,
  startCountdownTimer,
  pauseCountdownTimer,
  resetCountdownTimer,
  adjustCountdownMinutes,
  getTimerLiveRemainingMs,
  advanceTimerClock,
  startStopwatch,
  pauseStopwatch,
  lapStopwatch,
  resetStopwatch,
  getStopwatchLiveMs,
  addTimerAlarm,
  toggleTimerAlarm,
  deleteTimerAlarm,
  formatCountdownMs,
  formatStopwatchMs,
} from './timer-baymax-logic.js';

test('countdown timer start, pause, adjust, reset, and completion log session and stop ambient audio', () => {
  let st = createDefaultTimerState();
  st.sound.activeSoundId = 'rain';
  st.sound.stopWithTimer = true;

  st = selectTimerPreset(st, 'preset-sprint-10');
  assert.equal(st.timer.durationMs, 600000);
  assert.equal(formatCountdownMs(st.timer.remainingMs), '10:00');

  st = startCountdownTimer(st, 100000);
  assert.equal(st.timer.status, 'running');
  assert.equal(getTimerLiveRemainingMs(st, 160000), 540000);

  st = adjustCountdownMinutes(st, 2, 160000);
  assert.equal(getTimerLiveRemainingMs(st, 160000), 660000);

  st = pauseCountdownTimer(st, 200000);
  assert.equal(st.timer.status, 'paused');
  assert.equal(st.timer.remainingMs, 620000);

  st = startCountdownTimer(st, 300000);
  const doneStep = advanceTimerClock(st, 300000 + 620001);
  assert.ok(doneStep.completedTimer);
  assert.equal(doneStep.state.timer.status, 'done');
  assert.equal(doneStep.state.timer.completedCount, 1);
  assert.equal(doneStep.state.sound.activeSoundId, null);
  assert.equal(doneStep.state.sessions.length, 1);

  const reset = resetCountdownTimer(doneStep.state);
  assert.equal(reset.timer.status, 'init');
  assert.equal(reset.timer.remainingMs, doneStep.state.timer.durationMs);
});

test('custom timer presets, alarms, and stopwatch laps track accurately', () => {
  let st = createDefaultTimerState();
  st = setCustomTimerDuration(st, { label: 'Tea', hours: 0, minutes: 3, seconds: 30 }).state;
  assert.equal(st.timer.durationMs, 210000);

  const added = addTimerPreset(st, { label: 'Pomodoro 45', durationSec: 2700 });
  assert.equal(added.error, null);
  const custom = added.state.presets.find((p) => p.label === 'Pomodoro 45');
  assert.ok(custom && !custom.builtin);
  st = deleteTimerPreset(added.state, custom.id);
  assert.equal(st.presets.some((p) => p.id === custom.id), false);

  // Stopwatch + Laps
  st = startStopwatch(st, 10000);
  assert.equal(getStopwatchLiveMs(st, 12550), 2550);
  assert.equal(formatStopwatchMs(2550), '00:02.55');
  st = lapStopwatch(st, 15000);
  assert.equal(st.stopwatch.laps[0].lapMs, 5000);
  st = lapStopwatch(st, 18200);
  assert.equal(st.stopwatch.laps[0].lapMs, 3200);
  assert.equal(st.stopwatch.laps[0].totalMs, 8200);
  st = pauseStopwatch(st, 20000);
  assert.equal(st.stopwatch.accumulatedMs, 10000);
  st = resetStopwatch(st);
  assert.equal(st.stopwatch.status, 'init');
  assert.equal(st.stopwatch.laps.length, 0);

  // Alarms
  const almRes = addTimerAlarm(st, { timeHHMM: '06:45', label: 'Morning' });
  assert.equal(almRes.error, null);
  const alm = almRes.state.alarms[0];
  const triggerAt = new Date(2026, 11, 2, 6, 45, 10).getTime();
  const fired = advanceTimerClock(almRes.state, triggerAt);
  assert.ok(fired.firedAlarm);
  assert.equal(fired.firedAlarm.label, 'Morning');
  // Same minute should not double fire
  assert.equal(advanceTimerClock(fired.state, triggerAt + 5000).firedAlarm, null);

  st = toggleTimerAlarm(fired.state, alm.id);
  assert.equal(st.alarms[0].enabled, false);
  st = deleteTimerAlarm(st, alm.id);
  assert.equal(st.alarms.length, 0);
});
