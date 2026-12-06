// ============================================================================
// NOW BRIEF LOCKSCREEN & LIVE UPDATE SNAPSHOT ENGINE
// Computes a unified daily brief across Timeline tasks, Habits, Timer, and Funds
// for Android 16 Live Updates (Now Bar / Lock Screen Notification) & AppWidget.
// ============================================================================

import {
  formatDateKey,
  formatHumanDate,
  isTaskOnDateKey,
  isTaskDoneOnDateKey,
} from './calendar-projects-logic.js';
import {
  CURRENCY_OPTIONS,
  normalizeFundsState,
  computeMonthlySummary,
  formatMoney,
} from './funds-moneypig-logic.js';
import {
  normalizeTimerState,
  getTimerLiveRemainingMs,
  formatCountdownMs,
  getStopwatchLiveMs,
  formatStopwatchMs,
} from './timer-baymax-logic.js';

export function getNowBriefPeriod(minutesOfDay) {
  const m = ((Math.round(Number(minutesOfDay) || 0) % 1440) + 1440) % 1440;
  if (m >= 5 * 60 && m < 12 * 60) {
    return { period: 'morning', title: 'Morning Brief', shortLabel: 'Morning' };
  }
  if (m >= 12 * 60 && m < 17 * 60) {
    return { period: 'afternoon', title: 'Afternoon Brief', shortLabel: 'Afternoon' };
  }
  if (m >= 17 * 60 && m < 21 * 60) {
    return { period: 'evening', title: 'Evening Brief', shortLabel: 'Evening' };
  }
  return { period: 'night', title: 'Night Brief', shortLabel: 'Night' };
}

export function formatBriefClock12(totalMin) {
  const normalized = ((Math.round(Number(totalMin) || 0) % 1440) + 1440) % 1440;
  const hh24 = Math.floor(normalized / 60);
  const mm = normalized % 60;
  const period = hh24 >= 12 ? 'PM' : 'AM';
  const hh12 = hh24 % 12 === 0 ? 12 : hh24 % 12;
  return `${hh12}:${String(mm).padStart(2, '0')} ${period}`;
}

export function formatBriefDurationShort(totalMinutes) {
  const mins = Math.max(1, Math.ceil(Number(totalMinutes) || 0));
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h > 0 && m > 0) return `${h}h ${m}m`;
  if (h > 0) return `${h}h`;
  return `${m}m`;
}

export function truncateBriefText(raw, maxLen = 20) {
  const clean = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  if (clean.length <= maxLen) return clean;
  if (maxLen <= 1) return clean.slice(0, maxLen);
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

export function isHabitCompletedForBrief(habit, todayKey) {
  if (!habit) return false;
  if (Array.isArray(habit.completedDates)) {
    return habit.completedDates.includes(todayKey);
  }
  return Boolean(habit.done);
}

function resolveCurrencySymbol(currencyCode) {
  const found = CURRENCY_OPTIONS.find((c) => c.code === currencyCode);
  return found ? found.symbol : '$';
}

export function computeTodayFundsExpense(fundsState, todayKey) {
  let todayExpense = 0;
  for (const r of fundsState.records || []) {
    if (r.kind !== 'expense' || r.dateKey !== todayKey) continue;
    const effective = r.reimbursed
      ? Math.max(0, Number(r.amount || 0) - Number(r.reimbursedAmount || 0))
      : Number(r.amount || 0);
    todayExpense += effective;
  }
  return Math.round(todayExpense * 100) / 100;
}

export function buildNowBriefSnapshot(appState = {}, nowInput = new Date()) {
  const now = nowInput instanceof Date ? nowInput : new Date(nowInput || Date.now());
  const safeNow = Number.isNaN(now.getTime()) ? new Date() : now;
  const nowMs = safeNow.getTime();
  const todayKey = formatDateKey(safeNow);
  const nowMinInt = safeNow.getHours() * 60 + safeNow.getMinutes();
  const nowMinFloat = nowMinInt + safeNow.getSeconds() / 60;
  const startOfDayMs = new Date(
    safeNow.getFullYear(),
    safeNow.getMonth(),
    safeNow.getDate(),
    0,
    0,
    0,
    0
  ).getTime();

  const briefMeta = getNowBriefPeriod(nowMinInt);
  const dateLabel = formatHumanDate(todayKey, 'weekday-compact');

  // 1. Timeline Tasks
  const allTasks = Array.isArray(appState?.tasks) ? appState.tasks : [];
  const todayTasks = allTasks
    .filter((t) => t && isTaskOnDateKey(t, todayKey, appState?.selectedDate || todayKey))
    .map((t) => {
      const startMin = Number(t.startMin) || 0;
      const duration = Math.max(1, Number(t.duration) || 15);
      const done = isTaskDoneOnDateKey(t, todayKey);
      return { raw: t, startMin, duration, endMin: startMin + duration, done };
    })
    .sort((a, b) => a.startMin - b.startMin || a.endMin - b.endMin);

  const tasksTotal = todayTasks.length;
  const tasksDone = todayTasks.filter((t) => t.done).length;
  const pendingTasks = todayTasks.filter((t) => !t.done);
  const activeTask =
    pendingTasks.find((t) => t.startMin <= nowMinFloat && nowMinFloat < t.endMin) || null;
  const nextTask =
    pendingTasks.find((t) => t !== activeTask && t.startMin > nowMinFloat) || null;
  const overdueTasks = pendingTasks.filter((t) => t.endMin <= nowMinFloat);

  // 2. Habits
  const habits = Array.isArray(appState?.habits) ? appState.habits : [];
  const habitsTotal = habits.length;
  let habitsDone = 0;
  let nextHabitTitle = '';
  for (const h of habits) {
    if (!h) continue;
    if (isHabitCompletedForBrief(h, todayKey)) {
      habitsDone += 1;
    } else if (!nextHabitTitle) {
      nextHabitTitle = String(h.title || '').trim();
    }
  }
  const habitsRemaining = Math.max(0, habitsTotal - habitsDone);
  let habitsSummary = 'No habits tracked';
  if (habitsTotal > 0) {
    if (habitsRemaining === 0) {
      habitsSummary = `${habitsDone}/${habitsTotal} habits · All complete`;
    } else if (nextHabitTitle) {
      habitsSummary = `${habitsDone}/${habitsTotal} habits · Next: ${nextHabitTitle}`;
    } else {
      habitsSummary = `${habitsDone}/${habitsTotal} habits done`;
    }
  }

  // 3. Timer / Stopwatch (Baymax)
  const timerState = normalizeTimerState(appState?.timerBaymax);
  const tCore = timerState.timer;
  const sw = timerState.stopwatch;
  let timerActive = false;
  let timerPaused = false;
  let timerMode = 'none';
  let timerLabel = tCore.label || 'Focus';
  let timerEndAtMs = 0;
  let stopwatchBaseAtMs = 0;
  let timerPillText = '';
  let timerSummary = `Ready · ${formatCountdownMs(tCore.durationMs)} (${timerLabel})`;

  if (tCore.status === 'running') {
    const remMs = getTimerLiveRemainingMs(timerState, nowMs);
    if (remMs > 0) {
      const clock = formatCountdownMs(remMs);
      timerActive = true;
      timerMode = 'countdown';
      timerEndAtMs = Number.isFinite(Number(tCore.endAtMs)) ? Number(tCore.endAtMs) : (nowMs + remMs);
      timerPillText = `⏱ ${clock}`;
      timerSummary = `${timerLabel} · ${clock} left`;
    }
  } else if (sw?.status === 'running') {
    const swMs = getStopwatchLiveMs(timerState, nowMs);
    const clock = formatStopwatchMs(swMs);
    timerActive = true;
    timerMode = 'stopwatch';
    timerLabel = 'Stopwatch';
    stopwatchBaseAtMs = nowMs - swMs;
    timerPillText = `⏱ ${clock}`;
    timerSummary = `Stopwatch · ${clock}`;
  } else if (tCore.status === 'paused' && tCore.remainingMs > 0 && tCore.remainingMs < tCore.durationMs) {
    timerPaused = true;
    timerSummary = `Paused · ${timerLabel} (${formatCountdownMs(tCore.remainingMs)})`;
  }

  // 4. Funds (MoneyPig)
  const fundsState = normalizeFundsState(appState?.fundsMoneyPig, todayKey);
  const symbol = resolveCurrencySymbol(fundsState.currency);
  const todayExpense = computeTodayFundsExpense(fundsState, todayKey);
  const monthlySummary = computeMonthlySummary(fundsState, todayKey.slice(0, 7));
  const todaySpendStr = formatMoney(todayExpense, symbol);
  const monthSpendStr = formatMoney(monthlySummary.expense, symbol);
  const fundsSummary =
    monthlySummary.budget > 0
      ? `Today ${todaySpendStr} · Month ${monthSpendStr}/${formatMoney(monthlySummary.budget, symbol)} (${monthlySummary.budgetPct}%)`
      : `Today ${todaySpendStr} · Month ${monthSpendStr}`;

  // 5. Combined Progress & Schedule Headline
  const totalUnits = tasksTotal + habitsTotal;
  const doneUnits = tasksDone + habitsDone;
  const progressPct = totalUnits > 0 ? Math.round((doneUnits / totalUnits) * 100) : 0;

  let headline = 'Open schedule today';
  let subHeadline = 'Tap to plan your day';
  let schedulePill = '';
  let nextTransitionAtMs = startOfDayMs + 24 * 60 * 60 * 1000;

  if (activeTask) {
    const remMins = Math.max(1, Math.ceil(activeTask.endMin - nowMinFloat));
    const title = String(activeTask.raw?.title || 'Focus block').trim();
    const remStr = formatBriefDurationShort(remMins);
    headline = `Now · ${title}`;
    subHeadline = nextTask
      ? `${remStr} left · Next: ${nextTask.raw?.title || 'Task'} at ${formatBriefClock12(nextTask.startMin)}`
      : `${remStr} left · Ends ${formatBriefClock12(activeTask.endMin)}`;
    schedulePill = truncateBriefText(`${remStr} ${title}`, 18);
    nextTransitionAtMs = startOfDayMs + activeTask.endMin * 60 * 1000;
  } else if (nextTask) {
    const minsUntil = Math.max(1, Math.ceil(nextTask.startMin - nowMinFloat));
    const title = String(nextTask.raw?.title || 'Upcoming task').trim();
    const waitStr = formatBriefDurationShort(minsUntil);
    headline = `Next · ${title}`;
    subHeadline = `Brief calm for ${waitStr} · ${formatBriefClock12(nextTask.startMin)}`;
    schedulePill = truncateBriefText(`In ${waitStr} · ${title}`, 18);
    nextTransitionAtMs = startOfDayMs + nextTask.startMin * 60 * 1000;
  } else if (overdueTasks.length > 0) {
    const firstOpen = overdueTasks[0];
    const openCount = overdueTasks.length;
    headline = `${openCount} task${openCount === 1 ? '' : 's'} still open`;
    subHeadline = `Earlier: ${firstOpen.raw?.title || 'Task'} (${formatBriefClock12(firstOpen.startMin)})`;
    schedulePill = `${openCount} open · ${progressPct}%`;
  } else if (tasksTotal > 0 && tasksDone === tasksTotal) {
    headline = `All ${tasksTotal} tasks complete`;
    subHeadline =
      habitsRemaining > 0
        ? `${habitsRemaining} habit${habitsRemaining === 1 ? '' : 's'} remaining today`
        : 'Clear runway for the rest of today';
    schedulePill = `Done ${tasksDone}/${tasksTotal}`;
  } else if (habitsRemaining > 0) {
    headline = nextHabitTitle ? `Habit · ${nextHabitTitle}` : `${habitsRemaining} habits remaining`;
    subHeadline = `${habitsDone}/${habitsTotal} habits done today`;
    schedulePill = `${habitsDone}/${habitsTotal} habits`;
  } else {
    schedulePill = `${briefMeta.shortLabel} Brief`;
  }

  const shortCriticalText = truncateBriefText(timerPillText || schedulePill, 18);
  const tasksSummary = tasksTotal > 0 ? `${tasksDone}/${tasksTotal} tasks` : '0 tasks today';
  const notificationText = timerActive
    ? `${timerSummary} · ${headline}`
    : `${subHeadline} · ${tasksSummary}`;

  const digestLines = [
    headline,
    subHeadline,
    `Tasks: ${tasksSummary}${progressPct > 0 ? ` (${progressPct}% day)` : ''}`,
    `Habits: ${habitsSummary}`,
  ];
  if (timerActive || timerPaused) {
    digestLines.push(`Timer: ${timerSummary}`);
  }
  digestLines.push(`Funds: ${fundsSummary}`);

  return {
    enabled: appState?.nowBriefEnabled !== false,
    updatedAtMs: nowMs,
    todayKey,
    period: briefMeta.period,
    briefTitle: briefMeta.title,
    dateLabel,
    shortCriticalText,
    headline,
    subHeadline,
    tasksSummary,
    tasksDone,
    tasksTotal,
    habitsSummary,
    habitsDone,
    habitsTotal,
    timerActive,
    timerMode,
    timerLabel,
    timerEndAtMs,
    stopwatchBaseAtMs,
    timerSummary,
    fundsSummary,
    todaySpendFormatted: todaySpendStr,
    monthSpendFormatted: monthSpendStr,
    progressPct,
    notificationText,
    bigText: digestLines.join('\n'),
    nextTransitionAtMs,
  };
}

if (typeof window !== 'undefined') {
  window.NowBriefLogic = {
    getNowBriefPeriod,
    formatBriefClock12,
    formatBriefDurationShort,
    truncateBriefText,
    isHabitCompletedForBrief,
    computeTodayFundsExpense,
    buildNowBriefSnapshot,
  };
}
