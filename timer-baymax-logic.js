// ============================================================================
// TIMER (BAYMAX CLOCK · TIMER · STOPWATCH · FOCUS · SOUNDS) ENGINE & UI
// Inspired by com.glgjing.baymax (timer.apk):
// Countdown Timer & Focus Mode, Stopwatch + Laps, Analog/World Clock & Alarms,
// and offline Web Audio Ambient Soundscapes + Completion Chimes.
// ============================================================================

export const TIMER_TABS = ['timer', 'stopwatch', 'clock', 'sounds'];

export const DEFAULT_TIMER_PRESETS = [
  { id: 'preset-focus-25', label: 'Focus Session', durationSec: 25 * 60, builtin: true },
  { id: 'preset-deep-50', label: 'Deep Work', durationSec: 50 * 60, builtin: true },
  { id: 'preset-sprint-10', label: 'Quick Sprint', durationSec: 10 * 60, builtin: true },
  { id: 'preset-break-5', label: 'Short Break', durationSec: 5 * 60, builtin: true },
];

export const DEFAULT_WORLD_CLOCKS = [
  { id: 'wc-utc', city: 'UTC', timeZone: 'UTC' },
  { id: 'wc-ny', city: 'New York', timeZone: 'America/New_York' },
  { id: 'wc-lon', city: 'London', timeZone: 'Europe/London' },
  { id: 'wc-tok', city: 'Tokyo', timeZone: 'Asia/Tokyo' },
];

export const WORLD_CITY_PRESETS = [
  { city: 'UTC', timeZone: 'UTC' },
  { city: 'New York', timeZone: 'America/New_York' },
  { city: 'London', timeZone: 'Europe/London' },
  { city: 'Dubai', timeZone: 'Asia/Dubai' },
  { city: 'Dhaka', timeZone: 'Asia/Dhaka' },
  { city: 'Singapore', timeZone: 'Asia/Singapore' },
  { city: 'Tokyo', timeZone: 'Asia/Tokyo' },
  { city: 'Sydney', timeZone: 'Australia/Sydney' },
  { city: 'Los Angeles', timeZone: 'America/Los_Angeles' },
  { city: 'Berlin', timeZone: 'Europe/Berlin' },
];

export const AMBIENT_SOUNDS = [
  { id: 'rain', label: 'Warm Rain', desc: 'Soft rainfall hiss' },
  { id: 'fireplace', label: 'Fireplace', desc: 'Warm low hearth rumble' },
  { id: 'wind', label: 'Forest Wind', desc: 'Drifting air breeze' },
  { id: 'brown', label: 'Brown Noise', desc: 'Deep focus masking' },
  { id: 'focus', label: 'Focus Drone', desc: 'Calm harmonic hum' },
];

export function formatCountdownMs(ms) {
  const safe = Math.max(0, Math.ceil(Number(ms || 0) / 1000));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  const pad = (n) => String(n).padStart(2, '0');
  return hrs > 0 ? `${pad(hrs)}:${pad(mins)}:${pad(secs)}` : `${pad(mins)}:${pad(secs)}`;
}

export function formatStopwatchMs(ms) {
  const safe = Math.max(0, Math.floor(Number(ms || 0)));
  const totalSec = Math.floor(safe / 1000);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  const centis = Math.floor((safe % 1000) / 10);
  const pad = (n) => String(n).padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}.${pad(centis)}`;
}

export function createDefaultTimerState() {
  return {
    activeTab: 'timer',
    presets: DEFAULT_TIMER_PRESETS.map((p) => ({ ...p })),
    activePresetId: 'preset-focus-25',
    timer: {
      label: 'Focus Session',
      durationMs: 25 * 60 * 1000,
      remainingMs: 25 * 60 * 1000,
      status: 'init', // 'init' | 'running' | 'paused' | 'done'
      endAtMs: null,
      focusMode: false,
      completedCount: 0,
    },
    stopwatch: {
      status: 'init', // 'init' | 'running' | 'paused'
      accumulatedMs: 0,
      startedAtMs: null,
      lastLapTotalMs: 0,
      laps: [],
    },
    worldClocks: DEFAULT_WORLD_CLOCKS.map((w) => ({ ...w })),
    alarms: [],
    lastAlarmFiredMinuteKey: '',
    sound: {
      activeSoundId: null,
      volume: 0.45,
      stopWithTimer: true,
      chimeEnabled: true,
    },
    sessions: [],
  };
}

export function normalizeTimerState(raw) {
  const base = createDefaultTimerState();
  if (!raw || typeof raw !== 'object') return base;

  const presets = Array.isArray(raw.presets) && raw.presets.length > 0
    ? raw.presets
        .filter((p) => p && p.id && p.label && Number(p.durationSec) > 0)
        .map((p) => ({
          id: String(p.id),
          label: String(p.label).trim(),
          durationSec: Math.max(1, Math.round(Number(p.durationSec))),
          builtin: Boolean(p.builtin),
        }))
    : base.presets;

  const tRaw = raw.timer && typeof raw.timer === 'object' ? raw.timer : {};
  const durationMs = Math.max(1000, Math.round(Number(tRaw.durationMs || base.timer.durationMs)));
  const status = ['init', 'running', 'paused', 'done'].includes(tRaw.status) ? tRaw.status : 'init';
  const remainingMs = Math.max(0, Math.round(Number(tRaw.remainingMs ?? durationMs)));

  const sRaw = raw.stopwatch && typeof raw.stopwatch === 'object' ? raw.stopwatch : {};
  const swStatus = ['init', 'running', 'paused'].includes(sRaw.status) ? sRaw.status : 'init';

  const worldClocks = Array.isArray(raw.worldClocks) && raw.worldClocks.length > 0
    ? raw.worldClocks
        .filter((w) => w && w.city && w.timeZone)
        .map((w) => ({
          id: String(w.id || `wc-${w.city.toLowerCase().replace(/\W+/g, '')}`),
          city: String(w.city).trim(),
          timeZone: String(w.timeZone).trim(),
        }))
    : base.worldClocks;

  const alarms = Array.isArray(raw.alarms)
    ? raw.alarms
        .filter((a) => a && a.id && /^\d{2}:\d{2}$/.test(String(a.timeHHMM || '')))
        .map((a) => ({
          id: String(a.id),
          timeHHMM: String(a.timeHHMM),
          label: String(a.label || 'Alarm').trim(),
          enabled: a.enabled !== false,
        }))
    : [];

  const snd = raw.sound && typeof raw.sound === 'object' ? raw.sound : {};

  return {
    activeTab: TIMER_TABS.includes(raw.activeTab) ? raw.activeTab : 'timer',
    presets,
    activePresetId: typeof raw.activePresetId === 'string' ? raw.activePresetId : presets[0]?.id || '',
    timer: {
      label: String(tRaw.label || 'Focus Session').trim(),
      durationMs,
      remainingMs,
      status,
      endAtMs: status === 'running' && Number.isFinite(Number(tRaw.endAtMs)) ? Number(tRaw.endAtMs) : null,
      focusMode: Boolean(tRaw.focusMode),
      completedCount: Math.max(0, Math.round(Number(tRaw.completedCount || 0))),
    },
    stopwatch: {
      status: swStatus,
      accumulatedMs: Math.max(0, Math.round(Number(sRaw.accumulatedMs || 0))),
      startedAtMs: swStatus === 'running' && Number.isFinite(Number(sRaw.startedAtMs)) ? Number(sRaw.startedAtMs) : null,
      lastLapTotalMs: Math.max(0, Math.round(Number(sRaw.lastLapTotalMs || 0))),
      laps: Array.isArray(sRaw.laps) ? sRaw.laps.slice(0, 100) : [],
    },
    worldClocks,
    alarms,
    lastAlarmFiredMinuteKey: String(raw.lastAlarmFiredMinuteKey || ''),
    sound: {
      activeSoundId: AMBIENT_SOUNDS.some((s) => s.id === snd.activeSoundId) ? snd.activeSoundId : null,
      volume: Math.max(0, Math.min(1, Number(snd.volume ?? 0.45))),
      stopWithTimer: snd.stopWithTimer !== false,
      chimeEnabled: snd.chimeEnabled !== false,
    },
    sessions: Array.isArray(raw.sessions) ? raw.sessions.slice(0, 50) : [],
  };
}

export function selectTimerPreset(timerState, presetId, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  const preset = state.presets.find((p) => p.id === String(presetId));
  if (!preset) return state;
  const durationMs = preset.durationSec * 1000;
  return {
    ...state,
    activePresetId: preset.id,
    timer: {
      ...state.timer,
      label: preset.label,
      durationMs,
      remainingMs: durationMs,
      status: 'init',
      endAtMs: null,
    },
  };
}

export function setCustomTimerDuration(timerState, { label, hours = 0, minutes = 0, seconds = 0 }) {
  const state = normalizeTimerState(timerState);
  const totalSec =
    Math.max(0, Math.round(Number(hours) || 0)) * 3600 +
    Math.max(0, Math.round(Number(minutes) || 0)) * 60 +
    Math.max(0, Math.round(Number(seconds) || 0));
  if (totalSec < 1) return { state, error: 'Set at least 1 second' };
  const durationMs = totalSec * 1000;
  const cleanLabel = String(label || state.timer.label || 'Custom Timer').trim();
  return {
    state: {
      ...state,
      timer: {
        ...state.timer,
        label: cleanLabel,
        durationMs,
        remainingMs: durationMs,
        status: 'init',
        endAtMs: null,
      },
    },
    error: null,
  };
}

export function addTimerPreset(timerState, { label, durationSec }) {
  const state = normalizeTimerState(timerState);
  const cleanLabel = String(label || '').trim();
  const sec = Math.max(1, Math.round(Number(durationSec) || 0));
  if (!cleanLabel) return { state, error: 'Preset name is required' };
  const preset = {
    id: `preset-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
    label: cleanLabel,
    durationSec: sec,
    builtin: false,
  };
  return {
    state: {
      ...state,
      presets: [...state.presets, preset],
      activePresetId: preset.id,
      timer: {
        ...state.timer,
        label: preset.label,
        durationMs: sec * 1000,
        remainingMs: sec * 1000,
        status: 'init',
        endAtMs: null,
      },
    },
    error: null,
  };
}

export function deleteTimerPreset(timerState, presetId) {
  const state = normalizeTimerState(timerState);
  const target = state.presets.find((p) => p.id === String(presetId));
  if (!target || target.builtin) return state;
  const nextPresets = state.presets.filter((p) => p.id !== target.id);
  return {
    ...state,
    presets: nextPresets,
    activePresetId: state.activePresetId === target.id ? nextPresets[0]?.id || '' : state.activePresetId,
  };
}

export function startCountdownTimer(timerState, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  const t = state.timer;
  const baseRem = t.status === 'paused' && t.remainingMs > 0 ? t.remainingMs : t.durationMs;
  if (baseRem <= 0) return state;
  return {
    ...state,
    timer: {
      ...t,
      status: 'running',
      remainingMs: baseRem,
      endAtMs: nowMs + baseRem,
    },
  };
}

export function pauseCountdownTimer(timerState, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  const t = state.timer;
  if (t.status !== 'running' || !t.endAtMs) return state;
  const rem = Math.max(0, t.endAtMs - nowMs);
  return {
    ...state,
    timer: {
      ...t,
      status: rem <= 0 ? 'done' : 'paused',
      remainingMs: rem,
      endAtMs: null,
    },
  };
}

export function resetCountdownTimer(timerState) {
  const state = normalizeTimerState(timerState);
  return {
    ...state,
    timer: {
      ...state.timer,
      status: 'init',
      remainingMs: state.timer.durationMs,
      endAtMs: null,
    },
  };
}

export function adjustCountdownMinutes(timerState, deltaMin, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  const t = state.timer;
  const deltaMs = Math.round(Number(deltaMin || 0) * 60 * 1000);
  if (t.status === 'running' && t.endAtMs) {
    const nextEnd = Math.max(nowMs + 1000, t.endAtMs + deltaMs);
    const nextRem = nextEnd - nowMs;
    return {
      ...state,
      timer: {
        ...t,
        durationMs: Math.max(t.durationMs, nextRem),
        remainingMs: nextRem,
        endAtMs: nextEnd,
      },
    };
  }
  const nextRem = Math.max(1000, (t.status === 'done' ? t.durationMs : t.remainingMs) + deltaMs);
  return {
    ...state,
    timer: {
      ...t,
      status: t.status === 'done' ? 'init' : t.status,
      durationMs: Math.max(nextRem, t.status === 'init' ? nextRem : t.durationMs),
      remainingMs: nextRem,
    },
  };
}

export function getTimerLiveRemainingMs(timerState, nowMs = Date.now()) {
  const t = timerState?.timer;
  if (!t) return 0;
  if (t.status === 'running' && Number.isFinite(t.endAtMs)) {
    return Math.max(0, t.endAtMs - nowMs);
  }
  return Math.max(0, Number(t.remainingMs || 0));
}

export function advanceTimerClock(timerState, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  let completedTimer = null;
  let firedAlarm = null;
  let next = state;

  if (state.timer.status === 'running' && Number.isFinite(state.timer.endAtMs)) {
    const rem = state.timer.endAtMs - nowMs;
    if (rem <= 0) {
      completedTimer = { label: state.timer.label, durationMs: state.timer.durationMs };
      const sessionEntry = {
        id: `sess-${nowMs}`,
        label: state.timer.label,
        durationSec: Math.round(state.timer.durationMs / 1000),
        finishedAt: new Date(nowMs).toISOString(),
      };
      next = {
        ...next,
        timer: {
          ...next.timer,
          status: 'done',
          remainingMs: 0,
          endAtMs: null,
          completedCount: next.timer.completedCount + 1,
        },
        sessions: [sessionEntry, ...next.sessions.slice(0, 49)],
      };
      if (next.sound.stopWithTimer && next.sound.activeSoundId) {
        next = { ...next, sound: { ...next.sound, activeSoundId: null } };
      }
    }
  }

  // Check wall-clock alarms
  const dt = new Date(nowMs);
  const hhmm = `${String(dt.getHours()).padStart(2, '0')}:${String(dt.getMinutes()).padStart(2, '0')}`;
  const minuteKey = `${dt.getFullYear()}-${dt.getMonth() + 1}-${dt.getDate()} ${hhmm}`;
  if (minuteKey !== next.lastAlarmFiredMinuteKey && next.alarms.length > 0) {
    const matching = next.alarms.find((a) => a.enabled && a.timeHHMM === hhmm);
    if (matching) {
      firedAlarm = { ...matching };
      next = { ...next, lastAlarmFiredMinuteKey: minuteKey };
    }
  }

  return { state: next, completedTimer, firedAlarm };
}

export function getStopwatchLiveMs(timerState, nowMs = Date.now()) {
  const sw = timerState?.stopwatch;
  if (!sw) return 0;
  if (sw.status === 'running' && Number.isFinite(sw.startedAtMs)) {
    return Math.max(0, sw.accumulatedMs + (nowMs - sw.startedAtMs));
  }
  return Math.max(0, Number(sw.accumulatedMs || 0));
}

export function startStopwatch(timerState, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  if (state.stopwatch.status === 'running') return state;
  return {
    ...state,
    stopwatch: { ...state.stopwatch, status: 'running', startedAtMs: nowMs },
  };
}

export function pauseStopwatch(timerState, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  if (state.stopwatch.status !== 'running') return state;
  const elapsed = getStopwatchLiveMs(state, nowMs);
  return {
    ...state,
    stopwatch: { ...state.stopwatch, status: 'paused', accumulatedMs: elapsed, startedAtMs: null },
  };
}

export function lapStopwatch(timerState, nowMs = Date.now()) {
  const state = normalizeTimerState(timerState);
  const totalMs = getStopwatchLiveMs(state, nowMs);
  if (totalMs <= 0) return state;
  const lapMs = Math.max(0, totalMs - (state.stopwatch.lastLapTotalMs || 0));
  const nextLap = {
    index: state.stopwatch.laps.length + 1,
    lapMs,
    totalMs,
  };
  return {
    ...state,
    stopwatch: {
      ...state.stopwatch,
      lastLapTotalMs: totalMs,
      laps: [nextLap, ...state.stopwatch.laps.slice(0, 99)],
    },
  };
}

export function resetStopwatch(timerState) {
  const state = normalizeTimerState(timerState);
  return {
    ...state,
    stopwatch: {
      status: 'init',
      accumulatedMs: 0,
      startedAtMs: null,
      lastLapTotalMs: 0,
      laps: [],
    },
  };
}

export function addTimerAlarm(timerState, { timeHHMM, label }) {
  const state = normalizeTimerState(timerState);
  if (!/^\d{2}:\d{2}$/.test(String(timeHHMM || ''))) {
    return { state, error: 'Pick a valid HH:MM time' };
  }
  const alarm = {
    id: `alm-${Date.now()}-${Math.random().toString(16).slice(2, 5)}`,
    timeHHMM: String(timeHHMM),
    label: String(label || 'Alarm').trim() || 'Alarm',
    enabled: true,
  };
  return { state: { ...state, alarms: [...state.alarms, alarm] }, error: null };
}

export function toggleTimerAlarm(timerState, alarmId) {
  const state = normalizeTimerState(timerState);
  return {
    ...state,
    alarms: state.alarms.map((a) => (a.id === String(alarmId) ? { ...a, enabled: !a.enabled } : a)),
  };
}

export function deleteTimerAlarm(timerState, alarmId) {
  const state = normalizeTimerState(timerState);
  return { ...state, alarms: state.alarms.filter((a) => a.id !== String(alarmId)) };
}

// ============================================================================
// OFFLINE WEB AUDIO ENGINE (AMBIENT SOUNDS + COMPLETION CHIMES)
// ============================================================================

const audioRuntime = {
  ctx: null,
  activeId: null,
  masterGain: null,
  nodes: [],
};

function ensureAudioCtx() {
  if (typeof window === 'undefined') return null;
  const Ctx = window.AudioContext || window.webkitAudioContext;
  if (!Ctx) return null;
  if (!audioRuntime.ctx) audioRuntime.ctx = new Ctx();
  if (audioRuntime.ctx.state === 'suspended') {
    audioRuntime.ctx.resume().catch(() => {});
  }
  return audioRuntime.ctx;
}

export function stopAmbientSoundPlayback() {
  for (const n of audioRuntime.nodes) {
    try { n.stop?.(); } catch (_) {}
    try { n.disconnect?.(); } catch (_) {}
  }
  audioRuntime.nodes = [];
  if (audioRuntime.masterGain) {
    try { audioRuntime.masterGain.disconnect(); } catch (_) {}
    audioRuntime.masterGain = null;
  }
  audioRuntime.activeId = null;
}

export function syncAmbientSoundPlayback(soundId, volume = 0.45) {
  if (!soundId) {
    stopAmbientSoundPlayback();
    return;
  }
  if (audioRuntime.activeId === soundId && audioRuntime.masterGain) {
    audioRuntime.masterGain.gain.setTargetAtTime(Math.max(0, Math.min(1, volume)) * 0.35, audioRuntime.ctx.currentTime, 0.05);
    return;
  }
  stopAmbientSoundPlayback();
  const ctx = ensureAudioCtx();
  if (!ctx) return;

  const master = ctx.createGain();
  master.gain.value = Math.max(0, Math.min(1, volume)) * 0.35;
  master.connect(ctx.destination);
  audioRuntime.masterGain = master;
  audioRuntime.activeId = soundId;

  if (soundId === 'focus') {
    [110, 165, 220].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = i === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq;
      g.gain.value = i === 0 ? 0.38 : 0.14;
      osc.connect(g);
      g.connect(master);
      osc.start();
      audioRuntime.nodes.push(osc, g);
    });
    return;
  }

  // Noise buffer (rain, fireplace, wind, brown)
  const bufLen = ctx.sampleRate * 2;
  const buf = ctx.createBuffer(1, bufLen, ctx.sampleRate);
  const data = buf.getChannelData(0);
  let lastOut = 0;
  for (let i = 0; i < bufLen; i++) {
    const white = Math.random() * 2 - 1;
    if (soundId === 'rain') {
      data[i] = white * 0.45;
    } else {
      lastOut = (lastOut + 0.03 * white) / 1.03;
      data[i] = lastOut * 3.2;
      if (soundId === 'fireplace' && Math.random() < 0.002) {
        data[i] += (Math.random() - 0.5) * 0.7;
      }
    }
  }
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.loop = true;

  const filter = ctx.createBiquadFilter();
  if (soundId === 'rain') {
    filter.type = 'bandpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.6;
  } else if (soundId === 'wind') {
    filter.type = 'bandpass';
    filter.frequency.value = 480;
    filter.Q.value = 1.6;
  } else {
    filter.type = 'lowpass';
    filter.frequency.value = soundId === 'fireplace' ? 620 : 340;
  }

  src.connect(filter);
  filter.connect(master);
  src.start();
  audioRuntime.nodes.push(src, filter);
}

export function playTimerChime() {
  const ctx = ensureAudioCtx();
  if (!ctx) return;
  const now = ctx.currentTime;
  [523.25, 659.25, 783.99].forEach((freq, idx) => {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.001, now + idx * 0.14);
    g.gain.exponentialRampToValueAtTime(0.22, now + idx * 0.14 + 0.03);
    g.gain.exponentialRampToValueAtTime(0.0001, now + idx * 0.14 + 0.75);
    osc.connect(g);
    g.connect(ctx.destination);
    osc.start(now + idx * 0.14);
    osc.stop(now + idx * 0.14 + 0.8);
  });
}

// ============================================================================
// BROWSER UI CONTROLLER (Profile -> Timer)
// ============================================================================

let timerBgInterval = null;
const timerDraft = {
  addModalOpen: false,
  newLabel: '',
  hours: 0,
  minutes: 25,
  seconds: 0,
  newAlarmHHMM: '07:30',
  newAlarmLabel: 'Wake up',
  selectedCityIdx: 4,
};

function getHost() {
  return typeof window !== 'undefined' ? window.__StructuredTimerHost || null : null;
}

function getTimerState() {
  const host = getHost();
  if (host && typeof host.getTimerState === 'function') {
    return normalizeTimerState(host.getTimerState());
  }
  return createDefaultTimerState();
}

function commitTimerState(nextState) {
  const host = getHost();
  const normalized = normalizeTimerState(nextState);
  if (host && typeof host.setTimerState === 'function') {
    host.setTimerState(normalized);
    host.saveAndSync?.();
  }
  return normalized;
}

function escHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function buildCountdownDialSvg(ratio) {
  const r = 74;
  const c = 2 * Math.PI * r;
  const clamped = Math.max(0, Math.min(1, ratio));
  const dashOffset = c * (1 - clamped);
  return `
    <svg viewBox="0 0 180 180" class="w-44 h-44 mx-auto">
      <circle cx="90" cy="90" r="${r}" fill="none" stroke="rgb(var(--color-pillbg))" stroke-width="8"/>
      <circle cx="90" cy="90" r="${r}" fill="none" stroke="rgb(var(--color-accent))" stroke-width="8" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(2)}" stroke-dashoffset="${dashOffset.toFixed(2)}" transform="rotate(-90 90 90)"/>
    </svg>
  `;
}

function buildAnalogClockSvg(date) {
  const sec = date.getSeconds();
  const min = date.getMinutes() + sec / 60;
  const hr = (date.getHours() % 12) + min / 60;
  const sAng = sec * 6;
  const mAng = min * 6;
  const hAng = hr * 30;
  return `
    <svg viewBox="0 0 140 140" class="w-32 h-32 mx-auto">
      <circle cx="70" cy="70" r="62" fill="rgb(var(--color-pillbg) / 0.45)" stroke="rgb(var(--color-borderline))" stroke-width="3"/>
      <line x1="70" y1="70" x2="70" y2="34" stroke="rgb(var(--color-primarytext))" stroke-width="3.5" stroke-linecap="round" transform="rotate(${hAng} 70 70)"/>
      <line x1="70" y1="70" x2="70" y2="22" stroke="rgb(var(--color-secondarytext))" stroke-width="2.5" stroke-linecap="round" transform="rotate(${mAng} 70 70)"/>
      <line x1="70" y1="78" x2="70" y2="18" stroke="rgb(var(--color-accent))" stroke-width="1.6" stroke-linecap="round" transform="rotate(${sAng} 70 70)"/>
      <circle cx="70" cy="70" r="3.5" fill="rgb(var(--color-accent))"/>
    </svg>
  `;
}

function renderTimerTabHtml(ts) {
  const remMs = getTimerLiveRemainingMs(ts);
  const ratio = ts.timer.durationMs > 0 ? remMs / ts.timer.durationMs : 0;
  const status = ts.timer.status;

  return `
    <div class="space-y-4">
      <div class="bg-cardbg/90 border ${status === 'done' ? 'border-lime/60' : 'border-borderline/75'} rounded-2xl p-5 text-center space-y-4">
        <div class="flex items-center justify-between gap-2">
          <span class="text-xs font-semibold text-primarytext truncate">${escHtml(ts.timer.label)}</span>
          <div class="flex items-center gap-1.5">
            <button type="button" data-timer-toggle-focus class="px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition ${
              ts.timer.focusMode ? 'bg-coral text-onaccent border-coral' : 'bg-pillbg border-borderline text-secondarytext hover:text-primarytext'
            }">${ts.timer.focusMode ? 'Focus On' : 'Focus'}</button>
            <button type="button" data-timer-open-custom class="px-2.5 py-1 rounded-lg bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext transition">+ Custom</button>
          </div>
        </div>

        <div class="relative inline-flex items-center justify-center">
          ${buildCountdownDialSvg(ratio)}
          <div class="absolute inset-0 flex flex-col items-center justify-center">
            <span data-timer-live-readout class="font-display text-3xl font-bold text-primarytext tabular-nums">${escHtml(formatCountdownMs(remMs))}</span>
            <span class="text-[11px] text-secondarytext uppercase tracking-wider mt-0.5">${
              status === 'running' ? 'Running' : status === 'paused' ? 'Paused' : status === 'done' ? 'Completed!' : 'Ready'
            }</span>
          </div>
        </div>

        <div class="flex items-center justify-center gap-2 flex-wrap">
          <button type="button" data-timer-adj="-1" class="tactile-btn min-h-[38px] px-3 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext hover:text-primarytext">-1m</button>
          ${
            status === 'running'
              ? `<button type="button" data-timer-pause class="tactile-btn min-h-[42px] px-6 rounded-xl bg-amber text-onaccent text-sm font-bold shadow">Pause</button>`
              : `<button type="button" data-timer-start class="tactile-btn min-h-[42px] px-6 rounded-xl bg-coral text-onaccent text-sm font-bold shadow">${status === 'paused' ? 'Resume' : 'Start'}</button>`
          }
          <button type="button" data-timer-reset class="tactile-btn min-h-[38px] px-3.5 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext hover:text-primarytext">Reset</button>
          <button type="button" data-timer-adj="1" class="tactile-btn min-h-[38px] px-3 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext hover:text-primarytext">+1m</button>
        </div>
      </div>

      ${
        ts.timer.focusMode
          ? ''
          : `<div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
              <div class="flex items-center justify-between">
                <p class="text-xs font-bold text-primarytext">Timer Presets</p>
                <span class="text-[11px] text-mutedtext tabular-nums">${ts.timer.completedCount} completed</span>
              </div>
              <div class="grid grid-cols-2 gap-2">
                ${ts.presets
                  .map((p) => {
                    const active = ts.activePresetId === p.id && ts.timer.label === p.label;
                    return `
                      <div class="flex items-center justify-between gap-1.5 px-3 py-2.5 rounded-xl border transition ${
                        active ? 'bg-coral/15 border-coral' : 'bg-pillbg/60 border-borderline hover:border-coral/45'
                      }">
                        <button type="button" data-timer-pick-preset="${escHtml(p.id)}" class="min-w-0 flex-1 text-left">
                          <p class="text-xs font-semibold text-primarytext truncate">${escHtml(p.label)}</p>
                          <p class="text-[11px] text-secondarytext tabular-nums">${escHtml(formatCountdownMs(p.durationSec * 1000))}</p>
                        </button>
                        ${
                          p.builtin
                            ? ''
                            : `<button type="button" data-timer-del-preset="${escHtml(p.id)}" class="text-mutedtext hover:text-coral px-1 font-bold" aria-label="Delete preset">×</button>`
                        }
                      </div>
                    `;
                  })
                  .join('')}
              </div>
            </div>`
      }
    </div>
  `;
}

function renderStopwatchTabHtml(ts) {
  const swMs = getStopwatchLiveMs(ts);
  const swStatus = ts.stopwatch.status;
  const laps = ts.stopwatch.laps;
  let minLap = Infinity;
  let maxLap = -1;
  if (laps.length >= 2) {
    for (const l of laps) {
      if (l.lapMs < minLap) minLap = l.lapMs;
      if (l.lapMs > maxLap) maxLap = l.lapMs;
    }
  }

  return `
    <div class="space-y-4">
      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-5 text-center space-y-4">
        <p data-sw-live-readout class="font-display text-4xl font-bold text-primarytext tabular-nums">${escHtml(formatStopwatchMs(swMs))}</p>
        <div class="flex items-center justify-center gap-2">
          ${
            swStatus === 'running'
              ? `<button type="button" data-sw-pause class="tactile-btn min-h-[42px] px-6 rounded-xl bg-amber text-onaccent text-sm font-bold">Pause</button>
                 <button type="button" data-sw-lap class="tactile-btn min-h-[42px] px-4 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext">Lap</button>`
              : `<button type="button" data-sw-start class="tactile-btn min-h-[42px] px-6 rounded-xl bg-coral text-onaccent text-sm font-bold">${swStatus === 'paused' ? 'Resume' : 'Start'}</button>
                 <button type="button" data-sw-reset class="tactile-btn min-h-[42px] px-4 rounded-xl bg-pillbg border border-borderline text-xs font-semibold text-secondarytext hover:text-primarytext">Reset</button>`
          }
        </div>
      </div>

      ${
        laps.length > 0
          ? `<div class="bg-cardbg/90 border border-borderline/75 rounded-2xl divide-y divide-borderline/55 overflow-hidden">
              ${laps
                .map((l) => {
                  const tone = laps.length >= 2 && l.lapMs === minLap ? 'text-lime' : laps.length >= 2 && l.lapMs === maxLap ? 'text-coral' : 'text-primarytext';
                  return `
                    <div class="px-4 py-2.5 flex items-center justify-between text-xs tabular-nums">
                      <span class="text-secondarytext font-semibold">Lap ${l.index}</span>
                      <span class="font-bold ${tone}">${escHtml(formatStopwatchMs(l.lapMs))}</span>
                      <span class="text-mutedtext">${escHtml(formatStopwatchMs(l.totalMs))}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : ''
      }
    </div>
  `;
}

function renderClockTabHtml(ts) {
  const now = new Date();
  const localStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });

  return `
    <div class="space-y-4">
      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 text-center space-y-2" data-clock-dial-wrap>
        ${buildAnalogClockSvg(now)}
        <p data-clock-live-digital class="font-display text-2xl font-bold text-primarytext tabular-nums">${escHtml(localStr)}</p>
        <p class="text-xs text-secondarytext">${escHtml(dateStr)}</p>
      </div>

      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
        <div class="flex items-center justify-between gap-2 flex-wrap">
          <p class="text-xs font-bold text-primarytext">World Clocks</p>
          <div class="flex items-center gap-1.5">
            <select data-clock-city-select class="bg-pillbg border border-borderline rounded-lg px-2 py-1 text-[11px] text-primarytext">
              ${WORLD_CITY_PRESETS.map((c, idx) => `<option value="${idx}" ${timerDraft.selectedCityIdx === idx ? 'selected' : ''}>${escHtml(c.city)}</option>`).join('')}
            </select>
            <button type="button" data-clock-add-city class="px-2.5 py-1 rounded-lg bg-coral text-onaccent text-[11px] font-semibold">+ Add</button>
          </div>
        </div>
        <div class="divide-y divide-borderline/55">
          ${ts.worldClocks
            .map((wc) => {
              let zoneTime = '--:--';
              try {
                zoneTime = now.toLocaleTimeString('en-US', { timeZone: wc.timeZone, hour: '2-digit', minute: '2-digit' });
              } catch (_) {}
              return `
                <div class="py-2 flex items-center justify-between gap-2 text-xs">
                  <div>
                    <p class="font-semibold text-primarytext">${escHtml(wc.city)}</p>
                    <p class="text-[10.5px] text-mutedtext">${escHtml(wc.timeZone)}</p>
                  </div>
                  <div class="flex items-center gap-2">
                    <span class="font-bold text-primarytext tabular-nums">${escHtml(zoneTime)}</span>
                    <button type="button" data-clock-del-city="${escHtml(wc.id)}" class="text-mutedtext hover:text-coral font-bold">×</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      </div>

      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-2.5">
        <p class="text-xs font-bold text-primarytext">Alarms</p>
        <div class="flex items-center gap-1.5 flex-wrap">
          <input type="time" data-alarm-time-input value="${escHtml(timerDraft.newAlarmHHMM)}" class="bg-pillbg border border-borderline rounded-xl px-2.5 py-1.5 text-xs text-primarytext"/>
          <input type="text" data-alarm-label-input value="${escHtml(timerDraft.newAlarmLabel)}" placeholder="Alarm label" class="flex-1 min-w-[110px] bg-pillbg border border-borderline rounded-xl px-2.5 py-1.5 text-xs text-primarytext"/>
          <button type="button" data-alarm-add class="px-3 py-1.5 rounded-xl bg-coral text-onaccent text-xs font-semibold">+ Alarm</button>
        </div>
        ${
          ts.alarms.length === 0
            ? `<p class="text-[11px] text-mutedtext pt-1">No alarms scheduled yet.</p>`
            : `<div class="divide-y divide-borderline/55 pt-1">
                ${ts.alarms
                  .map(
                    (a) => `
                    <div class="py-2 flex items-center justify-between gap-2">
                      <div>
                        <span class="font-display text-base font-bold text-primarytext tabular-nums">${escHtml(a.timeHHMM)}</span>
                        <span class="text-xs text-secondarytext ml-2">${escHtml(a.label)}</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <button type="button" data-alarm-toggle="${escHtml(a.id)}" class="px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          a.enabled ? 'bg-coral text-onaccent border-coral' : 'bg-pillbg text-secondarytext border-borderline'
                        }">${a.enabled ? 'On' : 'Off'}</button>
                        <button type="button" data-alarm-del="${escHtml(a.id)}" class="text-mutedtext hover:text-coral font-bold">×</button>
                      </div>
                    </div>
                  `
                  )
                  .join('')}
              </div>`
        }
      </div>
    </div>
  `;
}

function renderSoundsTabHtml(ts) {
  return `
    <div class="space-y-4">
      <div class="bg-cardbg/90 border border-borderline/75 rounded-2xl p-4 space-y-3">
        <div class="flex items-center justify-between gap-2">
          <div>
            <p class="text-xs font-bold text-primarytext">Ambient Soundscapes</p>
            <p class="text-[11px] text-secondarytext">Offline synthesized audio for deep focus</p>
          </div>
          <button type="button" data-sound-test-chime class="px-2.5 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[11px] font-semibold text-primarytext">Test Chime</button>
        </div>

        <label class="flex items-center gap-3 text-xs text-secondarytext">
          <span>Volume</span>
          <input type="range" min="0" max="1" step="0.05" data-sound-volume value="${ts.sound.volume}" class="flex-1 accent-coral"/>
          <span class="tabular-nums w-9 text-right">${Math.round(ts.sound.volume * 100)}%</span>
        </label>

        <div class="flex items-center justify-between gap-3 text-xs text-secondarytext pt-1 border-t border-borderline/60">
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" data-sound-stop-with-timer ${ts.sound.stopWithTimer ? 'checked' : ''} class="accent-coral"/>
            <span>Auto-stop when timer ends</span>
          </label>
          <label class="inline-flex items-center gap-1.5 cursor-pointer">
            <input type="checkbox" data-sound-chime-enabled ${ts.sound.chimeEnabled ? 'checked' : ''} class="accent-coral"/>
            <span>Play end chime</span>
          </label>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        ${AMBIENT_SOUNDS.map((s) => {
          const active = ts.sound.activeSoundId === s.id;
          return `
            <button type="button" data-sound-pick="${escHtml(s.id)}" class="tactile-btn p-3.5 rounded-2xl border text-left flex items-center justify-between gap-3 transition ${
              active ? 'bg-coral/15 border-coral' : 'bg-cardbg/90 border-borderline/75 hover:border-coral/45'
            }">
              <div>
                <p class="text-xs font-bold text-primarytext">${escHtml(s.label)}</p>
                <p class="text-[11px] text-secondarytext">${escHtml(s.desc)}</p>
              </div>
              <span class="px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                active ? 'bg-coral text-onaccent' : 'bg-pillbg text-secondarytext'
              }">${active ? 'Playing' : 'Play'}</span>
            </button>
          `;
        }).join('')}
      </div>
    </div>
  `;
}

function renderTimerModalHtml() {
  if (!timerDraft.addModalOpen) return '';
  return `
    <div class="fixed inset-0 z-50 bg-black/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-3" data-timer-modal-backdrop>
      <div class="w-full max-w-sm bg-sheetbg border border-borderline rounded-2xl p-4 space-y-3 shadow-2xl">
        <div class="flex items-center justify-between">
          <p class="font-display text-sm font-bold text-primarytext">Custom Timer &amp; Preset</p>
          <button type="button" data-timer-close-modal class="w-8 h-8 rounded-full hover:bg-pillbg text-secondarytext">×</button>
        </div>
        <input type="text" data-timer-custom-label value="${escHtml(timerDraft.newLabel)}" placeholder="Timer label (e.g. Study Block)" class="w-full min-h-[38px] bg-pillbg border border-borderline rounded-xl px-3 text-xs text-primarytext"/>
        <div class="grid grid-cols-3 gap-2 text-center">
          <label class="text-[11px] text-secondarytext space-y-1">
            <span>Hours</span>
            <input type="number" min="0" max="23" data-timer-custom-h value="${timerDraft.hours}" class="w-full min-h-[38px] bg-pillbg border border-borderline rounded-xl px-2 text-center text-sm font-bold text-primarytext tabular-nums"/>
          </label>
          <label class="text-[11px] text-secondarytext space-y-1">
            <span>Minutes</span>
            <input type="number" min="0" max="59" data-timer-custom-m value="${timerDraft.minutes}" class="w-full min-h-[38px] bg-pillbg border border-borderline rounded-xl px-2 text-center text-sm font-bold text-primarytext tabular-nums"/>
          </label>
          <label class="text-[11px] text-secondarytext space-y-1">
            <span>Seconds</span>
            <input type="number" min="0" max="59" data-timer-custom-s value="${timerDraft.seconds}" class="w-full min-h-[38px] bg-pillbg border border-borderline rounded-xl px-2 text-center text-sm font-bold text-primarytext tabular-nums"/>
          </label>
        </div>
        <div class="flex items-center justify-end gap-2 pt-1">
          <button type="button" data-timer-save-preset class="px-3 py-2 rounded-xl bg-pillbg border border-borderline hover:border-coral text-xs font-semibold text-primarytext">Save as Preset</button>
          <button type="button" data-timer-apply-custom class="px-4 py-2 rounded-xl bg-coral text-onaccent text-xs font-semibold">Set Timer</button>
        </div>
      </div>
    </div>
  `;
}

export function renderTimerWorkspace() {
  if (typeof document === 'undefined') return;
  const hostEl = document.getElementById('timer-baymax-workspace');
  if (!hostEl) return;
  wireTimerEvents();
  const ts = getTimerState();
  const remMs = getTimerLiveRemainingMs(ts);
  const summaryEl = document.getElementById('timer-header-summary');
  if (summaryEl) {
    summaryEl.textContent =
      ts.timer.status === 'running'
        ? `${ts.timer.label} · ${formatCountdownMs(remMs)} remaining`
        : `${ts.presets.length} presets · ${ts.timer.completedCount} completed`;
  }

  const tabsHtml = `
    <div class="border-b border-borderline/70 flex items-center gap-5 overflow-x-auto no-scrollbar">
      ${[
        ['timer', 'Timer'],
        ['stopwatch', 'Stopwatch'],
        ['clock', 'Clock & Alarms'],
        ['sounds', 'Sounds'],
      ]
        .map(([id, label]) => {
          const active = ts.activeTab === id;
          return `<button type="button" data-timer-tab="${id}" class="tactile-btn min-h-[40px] pb-2.5 pt-1 text-[13px] whitespace-nowrap shrink-0 border-b-2 transition ${
            active
              ? 'border-coral text-primarytext font-semibold'
              : 'border-transparent text-secondarytext hover:text-primarytext font-medium'
          }">${label}</button>`;
        })
        .join('')}
    </div>
  `;

  let bodyHtml = '';
  if (ts.activeTab === 'timer') bodyHtml = renderTimerTabHtml(ts);
  else if (ts.activeTab === 'stopwatch') bodyHtml = renderStopwatchTabHtml(ts);
  else if (ts.activeTab === 'clock') bodyHtml = renderClockTabHtml(ts);
  else bodyHtml = renderSoundsTabHtml(ts);

  hostEl.innerHTML = `${tabsHtml}${bodyHtml}${renderTimerModalHtml()}`;
}

function updateLiveReadoutsOnly() {
  if (typeof document === 'undefined') return;
  const ts = getTimerState();
  const host = getHost();
  const step = advanceTimerClock(ts, Date.now());
  if (step.completedTimer || step.firedAlarm) {
    commitTimerState(step.state);
    if (!step.state.sound.activeSoundId) stopAmbientSoundPlayback();
    if (step.state.sound.chimeEnabled) playTimerChime();
    if (step.completedTimer) {
      host?.showToast?.(`Timer complete: ${step.completedTimer.label}`, 'ok');
    }
    if (step.firedAlarm) {
      host?.showToast?.(`Alarm (${step.firedAlarm.timeHHMM}): ${step.firedAlarm.label}`, 'ok');
    }
    renderTimerWorkspace();
    return;
  }

  const badgeEl = document.getElementById('profile-timer-count');
  if (badgeEl) {
    badgeEl.textContent =
      ts.timer.status === 'running' ? formatCountdownMs(getTimerLiveRemainingMs(ts)) : String(ts.presets.length);
  }

  const hostEl = document.getElementById('timer-baymax-workspace');
  if (!hostEl || hostEl.closest('.hidden')) return;

  const timerReadout = hostEl.querySelector('[data-timer-live-readout]');
  if (timerReadout && ts.timer.status === 'running') {
    const remMs = getTimerLiveRemainingMs(ts);
    timerReadout.textContent = formatCountdownMs(remMs);
    if (hostEl.dataset.lastDialSec !== String(Math.ceil(remMs / 1000))) {
      hostEl.dataset.lastDialSec = String(Math.ceil(remMs / 1000));
      const circles = hostEl.querySelectorAll('svg circle');
      if (circles[1] && ts.timer.durationMs > 0) {
        const c = 2 * Math.PI * 74;
        const offset = c * (1 - Math.max(0, Math.min(1, remMs / ts.timer.durationMs)));
        circles[1].setAttribute('stroke-dashoffset', offset.toFixed(2));
      }
    }
  }

  const swReadout = hostEl.querySelector('[data-sw-live-readout]');
  if (swReadout && ts.stopwatch.status === 'running') {
    swReadout.textContent = formatStopwatchMs(getStopwatchLiveMs(ts));
  }

  const clkReadout = hostEl.querySelector('[data-clock-live-digital]');
  if (clkReadout) {
    const now = new Date();
    clkReadout.textContent = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  }
}

function wireTimerEvents() {
  if (typeof document === 'undefined') return;
  if (!timerBgInterval) {
    timerBgInterval = setInterval(updateLiveReadoutsOnly, 100);
  }
  const hostEl = document.getElementById('timer-baymax-workspace');
  if (!hostEl || hostEl.dataset.wired) return;
  hostEl.dataset.wired = 'true';

  hostEl.addEventListener('click', (e) => {
    const t = e.target.closest('button, [data-timer-modal-backdrop]');
    if (!t) return;
    const ts = getTimerState();
    const host = getHost();

    if (t.dataset.timerTab) {
      commitTimerState({ ...ts, activeTab: t.dataset.timerTab });
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-start')) {
      commitTimerState(startCountdownTimer(ts));
      host?.playSfx?.('select');
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-pause')) {
      commitTimerState(pauseCountdownTimer(ts));
      host?.playSfx?.('tick');
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-reset')) {
      commitTimerState(resetCountdownTimer(ts));
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.timerAdj) {
      commitTimerState(adjustCountdownMinutes(ts, Number(t.dataset.timerAdj)));
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.timerPickPreset) {
      commitTimerState(selectTimerPreset(ts, t.dataset.timerPickPreset));
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.timerDelPreset) {
      commitTimerState(deleteTimerPreset(ts, t.dataset.timerDelPreset));
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-toggle-focus')) {
      commitTimerState({ ...ts, timer: { ...ts.timer, focusMode: !ts.timer.focusMode } });
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-open-custom')) {
      timerDraft.addModalOpen = true;
      timerDraft.newLabel = ts.timer.label;
      const sec = Math.round(ts.timer.durationMs / 1000);
      timerDraft.hours = Math.floor(sec / 3600);
      timerDraft.minutes = Math.floor((sec % 3600) / 60);
      timerDraft.seconds = sec % 60;
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-close-modal') || (t.hasAttribute('data-timer-modal-backdrop') && t === e.target)) {
      timerDraft.addModalOpen = false;
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-apply-custom')) {
      const res = setCustomTimerDuration(ts, {
        label: timerDraft.newLabel,
        hours: timerDraft.hours,
        minutes: timerDraft.minutes,
        seconds: timerDraft.seconds,
      });
      if (res.error) {
        host?.showToast?.(res.error, 'neutral');
        return;
      }
      commitTimerState(res.state);
      timerDraft.addModalOpen = false;
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-timer-save-preset')) {
      const durSec =
        Math.max(0, Number(timerDraft.hours) || 0) * 3600 +
        Math.max(0, Number(timerDraft.minutes) || 0) * 60 +
        Math.max(0, Number(timerDraft.seconds) || 0);
      const res = addTimerPreset(ts, { label: timerDraft.newLabel || 'Custom Timer', durationSec: Math.max(1, durSec) });
      commitTimerState(res.state);
      timerDraft.addModalOpen = false;
      host?.showToast?.('Saved timer preset', 'ok');
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-sw-start')) {
      commitTimerState(startStopwatch(ts));
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-sw-pause')) {
      commitTimerState(pauseStopwatch(ts));
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-sw-lap')) {
      commitTimerState(lapStopwatch(ts));
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-sw-reset')) {
      commitTimerState(resetStopwatch(ts));
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-clock-add-city')) {
      const preset = WORLD_CITY_PRESETS[timerDraft.selectedCityIdx] || WORLD_CITY_PRESETS[0];
      const nextClocks = ts.worldClocks.some((w) => w.timeZone === preset.timeZone)
        ? ts.worldClocks
        : [...ts.worldClocks, { id: `wc-${Date.now()}`, city: preset.city, timeZone: preset.timeZone }];
      commitTimerState({ ...ts, worldClocks: nextClocks });
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.clockDelCity) {
      commitTimerState({ ...ts, worldClocks: ts.worldClocks.filter((w) => w.id !== t.dataset.clockDelCity) });
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-alarm-add')) {
      const res = addTimerAlarm(ts, { timeHHMM: timerDraft.newAlarmHHMM, label: timerDraft.newAlarmLabel });
      if (res.error) {
        host?.showToast?.(res.error, 'neutral');
        return;
      }
      commitTimerState(res.state);
      host?.showToast?.('Alarm saved', 'ok');
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.alarmToggle) {
      commitTimerState(toggleTimerAlarm(ts, t.dataset.alarmToggle));
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.alarmDel) {
      commitTimerState(deleteTimerAlarm(ts, t.dataset.alarmDel));
      renderTimerWorkspace();
      return;
    }
    if (t.dataset.soundPick) {
      const picked = ts.sound.activeSoundId === t.dataset.soundPick ? null : t.dataset.soundPick;
      const next = commitTimerState({ ...ts, sound: { ...ts.sound, activeSoundId: picked } });
      syncAmbientSoundPlayback(next.sound.activeSoundId, next.sound.volume);
      renderTimerWorkspace();
      return;
    }
    if (t.hasAttribute('data-sound-test-chime')) {
      playTimerChime();
    }
  });

  hostEl.addEventListener('input', (e) => {
    const el = e.target;
    if (el.hasAttribute('data-sound-volume')) {
      const ts = getTimerState();
      const vol = Number(el.value);
      const next = commitTimerState({ ...ts, sound: { ...ts.sound, volume: vol } });
      syncAmbientSoundPlayback(next.sound.activeSoundId, vol);
      if (el.nextElementSibling) el.nextElementSibling.textContent = `${Math.round(vol * 100)}%`;
      return;
    }
    if (el.hasAttribute('data-timer-custom-label')) timerDraft.newLabel = el.value;
    else if (el.hasAttribute('data-timer-custom-h')) timerDraft.hours = Number(el.value);
    else if (el.hasAttribute('data-timer-custom-m')) timerDraft.minutes = Number(el.value);
    else if (el.hasAttribute('data-timer-custom-s')) timerDraft.seconds = Number(el.value);
    else if (el.hasAttribute('data-alarm-time-input')) timerDraft.newAlarmHHMM = el.value;
    else if (el.hasAttribute('data-alarm-label-input')) timerDraft.newAlarmLabel = el.value;
  });

  hostEl.addEventListener('change', (e) => {
    const el = e.target;
    const ts = getTimerState();
    if (el.hasAttribute('data-clock-city-select')) {
      timerDraft.selectedCityIdx = Number(el.value);
    } else if (el.hasAttribute('data-sound-stop-with-timer')) {
      commitTimerState({ ...ts, sound: { ...ts.sound, stopWithTimer: el.checked } });
    } else if (el.hasAttribute('data-sound-chime-enabled')) {
      commitTimerState({ ...ts, sound: { ...ts.sound, chimeEnabled: el.checked } });
    }
  });

  if (typeof window !== 'undefined' && typeof window.syncProfileActionCounts === 'function') {
    window.syncProfileActionCounts();
  }
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', wireTimerEvents);
  } else {
    wireTimerEvents();
  }
}

if (typeof window !== 'undefined') {
  window.TimerBaymax = {
    createDefaultTimerState,
    normalizeTimerState,
    selectTimerPreset,
    setCustomTimerDuration,
    addTimerPreset,
    deleteTimerPreset,
    startCountdownTimer,
    pauseCountdownTimer,
    resetCountdownTimer,
    adjustCountdownMinutes,
    advanceTimerClock,
    startStopwatch,
    pauseStopwatch,
    lapStopwatch,
    resetStopwatch,
    addTimerAlarm,
    toggleTimerAlarm,
    deleteTimerAlarm,
    formatCountdownMs,
    formatStopwatchMs,
    playTimerChime,
    stopAmbientSoundPlayback,
    render: renderTimerWorkspace,
  };
}
