// Pure, deterministic Progress System logic:
// - Recursive Topics & Subtopics (arbitrary nesting depth) with creation dates
// - Bidirectional Obsidian-style cross-links between any topics and subtopics
// - Cycle-safe shared milestone rollups (linked subtopics count toward linked topics)
// - Slow-start accelerating Level 1 -> Level 10 (max) curve
// - Linear Areas of Life accumulation (no levels) & dynamic Radar scaling
// - Local Topic Skill Graph (with 1-hop cross-links) & Global Knowledge Graph
// - Daily progress log & Yesterday's progress percentage

export const LEVEL_MIN = 1;
export const LEVEL_MAX = 10;

// Decreasing step weights for transitions 1->2, 2->3, ..., 9->10.
// Level 1->2 takes 9/45 (20.0%) of total content milestones (slowest),
// Level 9->10 takes 1/45 (2.2%) of total content milestones (easiest).
export const LEVEL_STEP_WEIGHTS = [9, 8, 7, 6, 5, 4, 3, 2, 1];
export const LEVEL_TOTAL_WEIGHT = LEVEL_STEP_WEIGHTS.reduce((sum, w) => sum + w, 0); // 45

// Precomputed cumulative ratio thresholds for Levels 1..10:
// [0, 9/45, 17/45, 24/45, 30/45, 35/45, 39/45, 42/45, 44/45, 45/45]
export const LEVEL_THRESHOLDS = (() => {
  const thresholds = [0];
  let acc = 0;
  for (let i = 0; i < LEVEL_STEP_WEIGHTS.length; i++) {
    acc += LEVEL_STEP_WEIGHTS[i];
    thresholds.push(acc / LEVEL_TOTAL_WEIGHT);
  }
  return thresholds;
})();

export const DEFAULT_LIFE_AREAS = [
  'Karma',
  'Social',
  'Knowledge',
  'Personality',
  'Strength',
  'Portfolio',
  'Aesthetic',
  'Mental',
];

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function isValidTopicDateKey(val) {
  return /^\d{4}-\d{2}-\d{2}$/.test(String(val || ''));
}

export function getLocalTodayDateKey(dateObj = new Date()) {
  const dt = dateObj instanceof Date && !Number.isNaN(dateObj.getTime()) ? dateObj : new Date();
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatTopicCreatedDate(dateKey) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!match) return '';
  const year = Number(match[1]);
  const monthIdx = Number(match[2]) - 1;
  const day = Number(match[3]);
  if (monthIdx < 0 || monthIdx > 11 || day < 1 || day > 31) return '';
  return `${SHORT_MONTHS[monthIdx]} ${day}, ${year}`;
}

export function getTopicDateGapDays(prevDateKey, todayKey) {
  if (!isValidTopicDateKey(prevDateKey) || !isValidTopicDateKey(todayKey)) return 0;
  const [py, pm, pd] = String(prevDateKey).split('-').map(Number);
  const [ty, tm, td] = String(todayKey).split('-').map(Number);
  const d1 = new Date(py, pm - 1, pd).getTime();
  const d2 = new Date(ty, tm - 1, td).getTime();
  return Math.round((d2 - d1) / 86400000);
}

export function buildTopicProgressDateIndex(topicProgressLog = [], todayKey = getLocalTodayDateKey()) {
  const latestByTopicId = new Map();
  const latestBySkillKey = new Map();
  const safeToday = isValidTopicDateKey(todayKey) ? todayKey : getLocalTodayDateKey();
  const logs = Array.isArray(topicProgressLog) ? topicProgressLog : [];

  for (const entry of logs) {
    if (!entry || typeof entry !== 'object') continue;
    const dk = String(entry.dateKey || '');
    if (!isValidTopicDateKey(dk) || dk > safeToday) continue;
    const tid = entry.topicId != null ? String(entry.topicId) : '';
    if (!tid) continue;

    const prevRoot = latestByTopicId.get(tid);
    if (!prevRoot || dk > prevRoot) {
      latestByTopicId.set(tid, dk);
    }

    if (entry.skillTitle) {
      const sk = `${tid}::${String(entry.skillTitle).trim().toLowerCase()}`;
      const prevSkill = latestBySkillKey.get(sk);
      if (!prevSkill || dk > prevSkill) {
        latestBySkillKey.set(sk, dk);
      }
    }
  }

  return { latestByTopicId, latestBySkillKey };
}

function collectNodeTitlesAndStampDates(node, todayKey, outTitles, outDates, signals = null) {
  if (!node || typeof node !== 'object') return;
  if (node.title) outTitles.push(String(node.title).trim().toLowerCase());
  for (const field of ['lastProgressDateKey', 'lastCompletedDateKey']) {
    const dk = node[field];
    if (isValidTopicDateKey(dk) && dk <= todayKey) {
      outDates.push(dk);
    }
  }
  if (signals) {
    const mc = countDirectNodeMilestones(node);
    signals.directTotal += mc.directTotal;
    signals.directDone += mc.directDone;
    const drills = Array.isArray(node.drills) ? node.drills : [];
    for (const d of drills) {
      if (!d || typeof d !== 'object') continue;
      signals.directTotal += 1;
      if (d.done || (Number(d.count) || 0) > 0) signals.directDone += 1;
    }
    const resources = Array.isArray(node.resources) ? node.resources : [];
    for (const r of resources) {
      if (!r || typeof r !== 'object') continue;
      if (Array.isArray(r.items) && r.items.length > 0) {
        signals.directTotal += r.items.length;
        signals.directDone += r.items.filter((it) => it && it.done).length;
      } else if (r.done) {
        signals.directTotal += 1;
        signals.directDone += 1;
      }
    }
  }
  const kids = getDirectChildNodes(node);
  for (const kid of kids) {
    collectNodeTitlesAndStampDates(kid, todayKey, outTitles, outDates, signals);
  }
}

export function computeTopicNodeStaleInfo(node, options = {}) {
  const todayKey = isValidTopicDateKey(options.todayKey) ? options.todayKey : getLocalTodayDateKey();
  const staleDays = Number.isFinite(Number(options.staleDays)) ? Number(options.staleDays) : 7;
  if (!node || typeof node !== 'object') {
    return { isStale: false, staleReason: null, idleDays: 0, lastProgressDateKey: null, referenceDateKey: null, staleThresholdDays: staleDays };
  }

  const stats = options.stats || null;
  const isMastered = Boolean(
    (stats && (stats.isMaxLevel || stats.rawCompletionPct >= 100)) ||
    node.status === 'mastered'
  );
  if (isMastered) {
    return { isStale: false, staleReason: 'mastered', idleDays: 0, lastProgressDateKey: null, referenceDateKey: null, staleThresholdDays: staleDays };
  }

  const titles = [];
  const dates = [];
  const signals = { directTotal: 0, directDone: 0 };
  collectNodeTitlesAndStampDates(node, todayKey, titles, dates, signals);

  const pathIds = Array.isArray(options.pathIds) && options.pathIds.length > 0 ? options.pathIds : [node.id];
  const rootId = pathIds[0] != null ? String(pathIds[0]) : '';
  const isRootNode = options.isRoot != null ? Boolean(options.isRoot) : pathIds.length <= 1;
  const logIndex =
    options.progressDateIndex ||
    (Array.isArray(options.topicProgressLog) ? buildTopicProgressDateIndex(options.topicProgressLog, todayKey) : null);

  if (logIndex && rootId) {
    if (isRootNode) {
      const rootLogDate = logIndex.latestByTopicId.get(rootId);
      if (rootLogDate) dates.push(rootLogDate);
    } else {
      for (const t of titles) {
        const skDate = logIndex.latestBySkillKey.get(`${rootId}::${t}`);
        if (skDate) dates.push(skDate);
      }
    }
  }

  let latestProgressDateKey = null;
  for (const dk of dates) {
    if (!latestProgressDateKey || dk > latestProgressDateKey) {
      latestProgressDateKey = dk;
    }
  }

  const fallbackCreatedAt = isValidTopicDateKey(node.createdAt)
    ? node.createdAt
    : isValidTopicDateKey(options.fallbackCreatedAt)
      ? options.fallbackCreatedAt
      : null;

  const totalMilestonesCount = stats ? Number(stats.totalMilestones || 0) : 0;
  const doneMilestonesCount = stats ? Number(stats.doneMilestones || 0) : 0;
  const hasAnyItem = totalMilestonesCount > 0 || signals.directTotal > 0;
  const hasRecordedProgress = Boolean(latestProgressDateKey) || doneMilestonesCount > 0 || signals.directDone > 0;

  const referenceDateKey = latestProgressDateKey || fallbackCreatedAt;
  const idleDays = referenceDateKey ? Math.max(0, getTopicDateGapDays(referenceDateKey, todayKey)) : 0;

  if (!hasAnyItem && !hasRecordedProgress) {
    return {
      isStale: true,
      staleReason: 'no_milestones',
      idleDays,
      lastProgressDateKey: null,
      referenceDateKey,
      staleThresholdDays: staleDays,
    };
  }
  if (!hasRecordedProgress) {
    return {
      isStale: true,
      staleReason: 'no_progress',
      idleDays,
      lastProgressDateKey: null,
      referenceDateKey,
      staleThresholdDays: staleDays,
    };
  }
  const isIdleStale = Boolean(referenceDateKey && idleDays > staleDays);
  return {
    isStale: isIdleStale,
    staleReason: isIdleStale ? 'idle' : 'active',
    idleDays,
    lastProgressDateKey: latestProgressDateKey,
    referenceDateKey,
    staleThresholdDays: staleDays,
  };
}

export function normalizeLifeArea(area, lifeAreas = DEFAULT_LIFE_AREAS) {
  const val = String(area || '').trim().toLowerCase();
  const match = lifeAreas.find((a) => a.toLowerCase() === val);
  return match || 'Knowledge';
}

export function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.max(min, Math.min(max, value));
}

/**
 * Computes Level (1..10 max) and within-level progress percentage from a raw
 * milestone completion ratio (0..1) using the slow-start accelerating curve.
 */
export function computeLevelFromRatio(rawRatio) {
  const ratio = clamp(Number(rawRatio) || 0, 0, 1);
  const rawCompletionPct = Math.round(ratio * 100);

  if (ratio >= 1 - 1e-9) {
    return {
      level: LEVEL_MAX,
      maxLevel: LEVEL_MAX,
      isMaxLevel: true,
      levelProgressPct: 100,
      rawCompletionPct: 100,
      currentThreshold: 1,
      nextThreshold: 1,
    };
  }

  let level = LEVEL_MIN;
  for (let idx = LEVEL_THRESHOLDS.length - 2; idx >= 0; idx--) {
    if (ratio + 1e-9 >= LEVEL_THRESHOLDS[idx]) {
      level = idx + 1;
      break;
    }
  }

  const startThreshold = LEVEL_THRESHOLDS[level - 1];
  const endThreshold = LEVEL_THRESHOLDS[level];
  const span = Math.max(1e-9, endThreshold - startThreshold);
  const within = clamp((ratio - startThreshold) / span, 0, 1);
  const levelProgressPct = Math.round(within * 100);

  return {
    level,
    maxLevel: LEVEL_MAX,
    isMaxLevel: false,
    levelProgressPct,
    rawCompletionPct,
    currentThreshold: startThreshold,
    nextThreshold: endThreshold,
  };
}

/**
 * Flattens all topics and nested subtopics (branches) into an indexed lookup
 * keyed by canonical path key ("rootId>branchId>...").
 */
export function indexAllTopicNodes(topics) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  const list = [];
  const byKey = new Map();

  function walk(node, rootTopic, pathIds, parentKey, breadcrumb) {
    if (!node || typeof node !== 'object' || node.id == null) return;
    const key = pathIds.map((p) => String(p)).join('>');
    const depth = pathIds.length - 1;
    const entry = {
      key,
      id: node.id,
      title: node.title || 'Untitled',
      pathIds: [...pathIds],
      depth,
      isRootTopic: depth === 0,
      node,
      rootTopic,
      rootTopicId: rootTopic.id,
      rootTopicTitle: rootTopic.title || 'Untitled',
      lifeArea: normalizeLifeArea(rootTopic.lifeArea || rootTopic.category || node.lifeArea),
      parentKey,
      breadcrumb: [...breadcrumb],
      createdAt: isValidTopicDateKey(node.createdAt) ? node.createdAt : '',
    };
    list.push(entry);
    byKey.set(key, entry);

    const seenChildIds = new Set();
    const branches = Array.isArray(node.branches) ? node.branches : [];
    for (const b of branches) {
      if (!b || typeof b !== 'object' || b.id == null) continue;
      seenChildIds.add(String(b.id));
      walk(b, rootTopic, [...pathIds, b.id], key, [...breadcrumb, b.title || 'Untitled']);
    }
    const legacySubs = Array.isArray(node.subtopics) ? node.subtopics : [];
    for (const s of legacySubs) {
      if (!s || typeof s !== 'object' || s.id == null) continue;
      if (seenChildIds.has(String(s.id))) continue;
      walk(s, rootTopic, [...pathIds, s.id], key, [...breadcrumb, s.title || 'Untitled']);
    }
  }

  for (const t of safeTopics) {
    if (!t || typeof t !== 'object' || t.id == null) continue;
    walk(t, t, [t.id], null, [t.title || 'Untitled']);
  }

  return { list, byKey };
}

export function normalizeTopicLinkPair(keyA, keyB) {
  const a = String(keyA || '').trim();
  const b = String(keyB || '').trim();
  if (!a || !b || a === b) return null;
  return a < b ? [a, b] : [b, a];
}

export function isDirectParentChildKeys(keyA, keyB) {
  const a = String(keyA || '').trim();
  const b = String(keyB || '').trim();
  if (!a || !b || a === b) return false;
  const partsA = a.split('>');
  const partsB = b.split('>');
  if (Math.abs(partsA.length - partsB.length) !== 1) return false;
  const shorter = partsA.length < partsB.length ? partsA : partsB;
  const longer = partsA.length < partsB.length ? partsB : partsA;
  for (let i = 0; i < shorter.length; i++) {
    if (shorter[i] !== longer[i]) return false;
  }
  return true;
}

/**
 * Deduplicates, normalizes, and prunes orphaned or redundant cross-links.
 */
export function sanitizeTopicLinks(topics, links) {
  const { byKey } = indexAllTopicNodes(topics);
  const safeLinks = Array.isArray(links) ? links : [];
  const seenPairs = new Set();
  const cleaned = [];

  for (const raw of safeLinks) {
    if (!raw || typeof raw !== 'object') continue;
    const pair = normalizeTopicLinkPair(raw.a, raw.b);
    if (!pair) continue;
    const [a, b] = pair;
    if (!byKey.has(a) || !byKey.has(b)) continue;
    if (isDirectParentChildKeys(a, b)) continue;
    const pairKey = `${a}||${b}`;
    if (seenPairs.has(pairKey)) continue;
    seenPairs.add(pairKey);
    cleaned.push({
      id: String(raw.id || `tl-${a}--${b}`),
      a,
      b,
      createdAt: isValidTopicDateKey(raw.createdAt) ? raw.createdAt : '',
    });
  }

  return cleaned;
}

export function addTopicCrossLink(topics, links, keyA, keyB, createdAt = null) {
  const cleaned = sanitizeTopicLinks(topics, links);
  const pair = normalizeTopicLinkPair(keyA, keyB);
  if (!pair) {
    return { links: cleaned, added: false, reason: 'self_or_invalid', link: null };
  }
  const [a, b] = pair;
  const { byKey } = indexAllTopicNodes(topics);
  if (!byKey.has(a) || !byKey.has(b)) {
    return { links: cleaned, added: false, reason: 'not_found', link: null };
  }
  if (isDirectParentChildKeys(a, b)) {
    return { links: cleaned, added: false, reason: 'already_parent_child', link: null };
  }
  const existing = cleaned.find((l) => l.a === a && l.b === b);
  if (existing) {
    return { links: cleaned, added: false, reason: 'already_linked', link: existing };
  }
  const link = {
    id: `tl-${a}--${b}`,
    a,
    b,
    createdAt: isValidTopicDateKey(createdAt) ? createdAt : getLocalTodayDateKey(),
  };
  return {
    links: [...cleaned, link],
    added: true,
    reason: 'added',
    link,
  };
}

export function removeTopicCrossLink(links, keyA, keyB) {
  const pair = normalizeTopicLinkPair(keyA, keyB);
  const safeLinks = Array.isArray(links) ? links : [];
  if (!pair) return { links: safeLinks, removed: false };
  const [a, b] = pair;
  const next = safeLinks.filter((l) => {
    const lp = normalizeTopicLinkPair(l && l.a, l && l.b);
    return !lp || lp[0] !== a || lp[1] !== b;
  });
  return { links: next, removed: next.length !== safeLinks.length };
}

export function getLinkedNodesForKey(topics, links, sourceKey) {
  const src = String(sourceKey || '').trim();
  if (!src) return [];
  const { byKey } = indexAllTopicNodes(topics);
  if (!byKey.has(src)) return [];
  const cleaned = sanitizeTopicLinks(topics, links);
  const results = [];
  for (const link of cleaned) {
    let otherKey = null;
    if (link.a === src) otherKey = link.b;
    else if (link.b === src) otherKey = link.a;
    if (!otherKey) continue;
    const entry = byKey.get(otherKey);
    if (!entry) continue;
    results.push({ link, key: otherKey, entry });
  }
  return results;
}

/**
 * Reparents a topic or sub-topic in the hierarchy while rewriting all affected
 * cross-link keys (and nested descendant keys) safely without cycles:
 * - Target `area:<Name>` reassigns a root topic's Area of Life, or promotes a sub-topic to a root topic in that Area.
 * - Target `<topicOrBranchKey>` nests source (and its subtree) as a branch under target.
 */
export function reparentTopicNode(topics, links, sourceKey, targetKey, options = {}) {
  const lifeAreas = Array.isArray(options.lifeAreas) && options.lifeAreas.length > 0 ? options.lifeAreas : DEFAULT_LIFE_AREAS;
  const srcKeyStr = String(sourceKey || '').trim();
  const dstKeyStr = String(targetKey || '').trim();
  const clonedTopics = JSON.parse(JSON.stringify(Array.isArray(topics) ? topics : []));
  const safeLinks = Array.isArray(links) ? links : [];

  if (!srcKeyStr || !dstKeyStr || srcKeyStr.startsWith('area:')) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'invalid_source' };
  }

  const idx = indexAllTopicNodes(clonedTopics);
  const srcEntry = idx.byKey.get(srcKeyStr);
  if (!srcEntry) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'not_found' };
  }

  const remapCrossLinks = (oldPrefix, newPrefix) => {
    const remapKey = (k) => {
      const ks = String(k || '');
      if (ks === oldPrefix) return newPrefix;
      if (ks.startsWith(`${oldPrefix}>`)) return newPrefix + ks.slice(oldPrefix.length);
      return ks;
    };
    const remapped = safeLinks.map((l) => (l && typeof l === 'object' ? { ...l, a: remapKey(l.a), b: remapKey(l.b) } : l));
    return sanitizeTopicLinks(clonedTopics, remapped);
  };

  if (dstKeyStr.startsWith('area:')) {
    const areaName = normalizeLifeArea(dstKeyStr.slice(5), lifeAreas);
    if (srcEntry.isRootTopic) {
      if (srcEntry.lifeArea === areaName) {
        return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'already_in_area' };
      }
      srcEntry.node.lifeArea = areaName;
      ensureTopicTreeSchema(srcEntry.node, areaName, lifeAreas, srcEntry.node.createdAt);
      return {
        topics: clonedTopics,
        links: sanitizeTopicLinks(clonedTopics, safeLinks),
        changed: true,
        action: 'assigned_area',
        oldKey: srcKeyStr,
        newKey: srcKeyStr,
        movedTitle: srcEntry.title,
        targetTitle: areaName,
      };
    }

    const parentEntry = idx.byKey.get(srcEntry.parentKey);
    if (!parentEntry || !Array.isArray(parentEntry.node.branches)) {
      return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'parent_missing' };
    }
    const targetChildId = String(srcEntry.id);
    const branchIdx = parentEntry.node.branches.findIndex((b) => String(b.id) === targetChildId);
    if (branchIdx < 0) {
      return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'not_found' };
    }
    const [detachedNode] = parentEntry.node.branches.splice(branchIdx, 1);

    const rootIds = new Set(clonedTopics.map((t) => String(t.id)));
    if (rootIds.has(String(detachedNode.id))) {
      const isNum = typeof detachedNode.id === 'number' || /^\d+$/.test(String(detachedNode.id));
      detachedNode.id = isNum
        ? Math.max(1, ...clonedTopics.map((t) => Number(t.id) || 0)) + 1
        : `${detachedNode.id}-${Date.now()}`;
    }
    detachedNode.lifeArea = areaName;
    ensureTopicTreeSchema(detachedNode, areaName, lifeAreas, detachedNode.createdAt);
    clonedTopics.push(detachedNode);

    const newRootKey = String(detachedNode.id);
    return {
      topics: clonedTopics,
      links: remapCrossLinks(srcKeyStr, newRootKey),
      changed: true,
      action: 'promoted_topic',
      oldKey: srcKeyStr,
      newKey: newRootKey,
      movedTitle: detachedNode.title || 'Untitled',
      targetTitle: areaName,
    };
  }

  if (srcKeyStr === dstKeyStr) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'self' };
  }
  if (dstKeyStr.startsWith(`${srcKeyStr}>`)) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'descendant_cycle' };
  }
  if (srcEntry.parentKey === dstKeyStr) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'already_parent' };
  }
  const dstEntry = idx.byKey.get(dstKeyStr);
  if (!dstEntry) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'target_not_found' };
  }

  let detachedNode = null;
  if (srcEntry.isRootTopic) {
    const rIdx = clonedTopics.findIndex((t) => String(t.id) === String(srcEntry.id));
    if (rIdx >= 0) [detachedNode] = clonedTopics.splice(rIdx, 1);
  } else {
    const oldParent = idx.byKey.get(srcEntry.parentKey);
    if (oldParent && Array.isArray(oldParent.node.branches)) {
      const bIdx = oldParent.node.branches.findIndex((b) => String(b.id) === String(srcEntry.id));
      if (bIdx >= 0) [detachedNode] = oldParent.node.branches.splice(bIdx, 1);
    }
  }
  if (!detachedNode) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), changed: false, reason: 'not_found' };
  }

  if (!Array.isArray(dstEntry.node.branches)) dstEntry.node.branches = [];
  const siblingIds = new Set(dstEntry.node.branches.map((b) => String(b.id)));
  if (siblingIds.has(String(detachedNode.id))) {
    detachedNode.id = `${detachedNode.id}-${Date.now()}`;
  }
  detachedNode.tier = Math.max(1, dstEntry.depth + 1);
  if (!detachedNode.status) detachedNode.status = 'unlocked';
  if (!Array.isArray(detachedNode.drills)) detachedNode.drills = [];
  detachedNode.lifeArea = dstEntry.lifeArea;
  ensureTopicTreeSchema(detachedNode, dstEntry.lifeArea, lifeAreas, detachedNode.createdAt);
  dstEntry.node.branches.push(detachedNode);

  const newSubKey = `${dstKeyStr}>${String(detachedNode.id)}`;
  return {
    topics: clonedTopics,
    links: remapCrossLinks(srcKeyStr, newSubKey),
    changed: true,
    action: 'reparented',
    oldKey: srcKeyStr,
    newKey: newSubKey,
    movedTitle: detachedNode.title || 'Untitled',
    targetTitle: dstEntry.title || 'Untitled',
  };
}

/**
 * Ensures every root topic and sibling branch at every depth has a distinct string ID,
 * remapping cross-link keys safely so batch-imported nodes never collide on delete.
 */
export function repairDuplicateTopicTreeIds(topics, links = []) {
  const safeTopics = Array.isArray(topics) ? JSON.parse(JSON.stringify(topics)) : [];
  const safeLinks = Array.isArray(links) ? links : [];
  const keyReplacements = [];
  let seq = 1;

  const allocUniqueId = (baseId, usedSet, isBranch = false) => {
    const clean = String(baseId ?? '').trim();
    if (clean && !usedSet.has(clean)) {
      usedSet.add(clean);
      return baseId;
    }
    const prefix = isBranch ? `b-${clean || 'sub'}` : clean || 'topic';
    let candidate;
    do {
      candidate = `${prefix}-u${seq++}`;
    } while (usedSet.has(candidate));
    usedSet.add(candidate);
    return candidate;
  };

  function repairChildren(list, parentPrefix) {
    if (!Array.isArray(list)) return;
    const seen = new Set();
    for (const node of list) {
      if (!node || typeof node !== 'object') continue;
      const oldIdStr = node.id != null ? String(node.id) : '';
      const nextId = allocUniqueId(node.id, seen, Boolean(parentPrefix));
      const newIdStr = String(nextId);
      const oldKey = parentPrefix ? `${parentPrefix}>${oldIdStr}` : oldIdStr;
      const newKey = parentPrefix ? `${parentPrefix}>${newIdStr}` : newIdStr;
      if (newIdStr !== oldIdStr) {
        node.id = nextId;
        if (oldIdStr) keyReplacements.push([oldKey, newKey]);
      }
      if (Array.isArray(node.branches)) repairChildren(node.branches, newKey);
    }
  }

  repairChildren(safeTopics, '');

  if (keyReplacements.length === 0) {
    return { topics: safeTopics, links: sanitizeTopicLinks(safeTopics, safeLinks), repairedCount: 0 };
  }

  const remapKey = (rawKey) => {
    let cur = String(rawKey || '');
    for (const [oldPfx, newPfx] of keyReplacements) {
      if (cur === oldPfx) {
        cur = newPfx;
        break;
      }
      if (cur.startsWith(`${oldPfx}>`)) {
        cur = newPfx + cur.slice(oldPfx.length);
        break;
      }
    }
    return cur;
  };
  const remapped = safeLinks.map((l) => (l && typeof l === 'object' ? { ...l, a: remapKey(l.a), b: remapKey(l.b) } : l));
  return {
    topics: safeTopics,
    links: sanitizeTopicLinks(safeTopics, remapped),
    repairedCount: keyReplacements.length,
  };
}

/**
 * Deletes a single node by path key (`rootId` or `rootId>branchId>...`).
 * - `mode: 'node_only'` (default): removes ONLY the target node and promotes any child branches up
 *   to the deleted node's parent level (preserving all milestones, sub-skills & cross-links).
 * - `mode: 'cascade'`: removes the target node along with its entire downstream subtree.
 */
export function deleteTopicNode(topics, links = [], targetKey = '', options = {}) {
  const mode = options.mode === 'cascade' ? 'cascade' : 'node_only';
  const lifeAreas = Array.isArray(options.lifeAreas) && options.lifeAreas.length > 0 ? options.lifeAreas : DEFAULT_LIFE_AREAS;
  const keyStr = Array.isArray(targetKey) ? targetKey.map((p) => String(p)).join('>') : String(targetKey || '').trim();
  const ids = keyStr.split('>').filter(Boolean);
  const clonedTopics = JSON.parse(JSON.stringify(Array.isArray(topics) ? topics : []));
  const safeLinks = Array.isArray(links) ? links : [];

  if (ids.length === 0 || keyStr.startsWith('area:')) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), deleted: false, reason: 'invalid_target' };
  }

  let containerArr = clonedTopics;
  let parentCtx = null;
  if (ids.length >= 2) {
    parentCtx = findTopicNodeByPath(clonedTopics, ids.slice(0, -1));
    if (!parentCtx || !Array.isArray(parentCtx.activeNode?.branches)) {
      return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), deleted: false, reason: 'not_found' };
    }
    containerArr = parentCtx.activeNode.branches;
  }

  const targetIdStr = String(ids[ids.length - 1]);
  const matchIdx = containerArr.findIndex((n) => n && String(n.id) === targetIdStr);
  if (matchIdx < 0) {
    return { topics: clonedTopics, links: sanitizeTopicLinks(clonedTopics, safeLinks), deleted: false, reason: 'not_found' };
  }

  const [deletedNode] = containerArr.splice(matchIdx, 1);
  const children = Array.isArray(deletedNode.branches) ? deletedNode.branches : [];
  const promotedMappings = [];

  if (mode === 'node_only' && children.length > 0) {
    const usedIds = new Set(containerArr.map((n) => (n && n.id != null ? String(n.id) : '')).filter(Boolean));
    const inheritedArea =
      ids.length === 1
        ? normalizeLifeArea(deletedNode.lifeArea || deletedNode.category, lifeAreas)
        : normalizeLifeArea(parentCtx.rootTopic?.lifeArea || 'Knowledge', lifeAreas);
    const parentPrefix = ids.length === 1 ? '' : ids.slice(0, -1).join('>');

    children.forEach((child, cIdx) => {
      if (!child || typeof child !== 'object') return;
      const oldChildIdStr = String(child.id);
      const oldChildKey = `${keyStr}>${oldChildIdStr}`;

      if (!child.id || usedIds.has(oldChildIdStr)) {
        if (ids.length === 1) {
          const isNum = typeof child.id === 'number' || /^\d+$/.test(oldChildIdStr);
          if (isNum) {
            let maxNum = 1;
            usedIds.forEach((idVal) => {
              const n = Number(idVal);
              if (Number.isFinite(n) && n >= maxNum) maxNum = n + 1;
            });
            child.id = maxNum;
          } else {
            let suffix = cIdx + 1;
            while (usedIds.has(`${oldChildIdStr || 'topic'}-${suffix}`)) suffix += 1;
            child.id = `${oldChildIdStr || 'topic'}-${suffix}`;
          }
        } else {
          let suffix = cIdx + 1;
          while (usedIds.has(`${oldChildIdStr || 'b'}-${suffix}`)) suffix += 1;
          child.id = `${oldChildIdStr || 'b'}-${suffix}`;
        }
      }
      usedIds.add(String(child.id));

      if (ids.length >= 2) {
        child.tier = Math.max(1, ids.length - 1);
      }
      child.lifeArea = inheritedArea;
      ensureTopicTreeSchema(child, inheritedArea, lifeAreas, child.createdAt);
      containerArr.splice(matchIdx + cIdx, 0, child);

      const newChildKey = parentPrefix ? `${parentPrefix}>${String(child.id)}` : String(child.id);
      promotedMappings.push({ oldKey: oldChildKey, newKey: newChildKey });
    });
  }

  const remapKey = (rawKey) => {
    const ks = String(rawKey || '');
    for (const m of promotedMappings) {
      if (ks === m.oldKey) return m.newKey;
      if (ks.startsWith(`${m.oldKey}>`)) return m.newKey + ks.slice(m.oldKey.length);
    }
    return ks;
  };
  const nextLinksRaw = [];
  for (const l of safeLinks) {
    if (!l || typeof l !== 'object') continue;
    const mappedA = remapKey(l.a);
    const mappedB = remapKey(l.b);
    if (mappedA === keyStr || mappedB === keyStr) continue;
    if (mode === 'cascade' && (mappedA.startsWith(`${keyStr}>`) || mappedB.startsWith(`${keyStr}>`))) continue;
    nextLinksRaw.push({ ...l, a: mappedA, b: mappedB });
  }

  return {
    topics: clonedTopics,
    links: sanitizeTopicLinks(clonedTopics, nextLinksRaw),
    deleted: true,
    mode,
    deletedKey: keyStr,
    deletedTitle: deletedNode.title || 'Untitled',
    promotedCount: promotedMappings.length,
    promotedKeys: promotedMappings.map((m) => m.newKey),
  };
}

function countDirectNodeMilestones(node) {
  let directDone = 0;
  let directTotal = 0;
  const milestones = Array.isArray(node && node.milestones) ? node.milestones : [];
  for (const mod of milestones) {
    if (!mod || typeof mod !== 'object') continue;
    if (Array.isArray(mod.lessons) && mod.lessons.length > 0) {
      for (const les of mod.lessons) {
        if (!les || typeof les !== 'object') continue;
        directTotal += 1;
        if (les.done) directDone += 1;
      }
    } else if (!Array.isArray(mod.lessons)) {
      directTotal += 1;
      if (mod.done) directDone += 1;
    }
  }
  return { directDone, directTotal };
}

function getDirectChildNodes(node) {
  const childNodes = [];
  const seenChildIds = new Set();
  const branches = Array.isArray(node && node.branches) ? node.branches : [];
  for (const b of branches) {
    if (!b || typeof b !== 'object') continue;
    const key = b.id != null ? String(b.id) : null;
    if (key) seenChildIds.add(key);
    childNodes.push(b);
  }
  const legacySubs = Array.isArray(node && node.subtopics) ? node.subtopics : [];
  for (const sub of legacySubs) {
    if (!sub || typeof sub !== 'object') continue;
    const key = sub.id != null ? String(sub.id) : null;
    if (key && seenChildIds.has(key)) continue;
    childNodes.push(sub);
  }
  return childNodes;
}

/**
 * Recursively collects content milestone counts from a topic or subtopic node,
 * all nested subtopics, AND (when cross-link context is provided) cycle-safe
 * deduplicated milestones from cross-linked subtopics.
 */
export function collectTopicMilestones(node, options = null) {
  if (!node || typeof node !== 'object') {
    return {
      done: 0,
      total: 0,
      directDone: 0,
      directTotal: 0,
      linkedDone: 0,
      linkedTotal: 0,
      linkedSkillCount: 0,
      skillCount: 0,
      subtopicCount: 0,
      descendantSkillCount: 0,
      descendantSubtopicCount: 0,
    };
  }

  const hasCrossContext =
    options &&
    typeof options === 'object' &&
    Array.isArray(options.topics) &&
    Array.isArray(options.topicLinks) &&
    options.topicLinks.length > 0 &&
    Boolean(options.nodeKey);

  if (!hasCrossContext) {
    const { directDone, directTotal } = countDirectNodeMilestones(node);
    const childNodes = getDirectChildNodes(node);
    let subDone = 0;
    let subTotal = 0;
    let descendantSubtopicCount = childNodes.length;

    for (const child of childNodes) {
      const childCounts = collectTopicMilestones(child);
      subDone += childCounts.done;
      subTotal += childCounts.total;
      descendantSubtopicCount += childCounts.descendantSubtopicCount;
    }

    return {
      done: directDone + subDone,
      total: directTotal + subTotal,
      directDone,
      directTotal,
      linkedDone: 0,
      linkedTotal: 0,
      linkedSkillCount: 0,
      skillCount: childNodes.length,
      subtopicCount: childNodes.length,
      descendantSkillCount: descendantSubtopicCount,
      descendantSubtopicCount,
    };
  }

  // Cycle-safe graph traversal with cross-linked subtopic progress sharing
  const index = options._index || indexAllTopicNodes(options.topics);
  const cleanedLinks = options._cleanedLinks || sanitizeTopicLinks(options.topics, options.topicLinks);
  const adj = options._adj || (() => {
    const m = new Map();
    for (const l of cleanedLinks) {
      if (!m.has(l.a)) m.set(l.a, []);
      if (!m.has(l.b)) m.set(l.b, []);
      m.get(l.a).push(l.b);
      m.get(l.b).push(l.a);
    }
    return m;
  })();

  const rootKey = String(options.nodeKey);
  const visitedKeys = new Set();
  const nativeVisitedKeys = new Set();
  const linkedSkillRoots = new Set();

  let directDone = 0;
  let directTotal = 0;
  let nativeSubDone = 0;
  let nativeSubTotal = 0;
  let linkedDone = 0;
  let linkedTotal = 0;
  let descendantSubtopicCount = 0;

  const directChildren = getDirectChildNodes(node);

  // 1. Walk native subtree first so native ownership takes precedence
  function walkNative(currNode, currKey, isOrigin) {
    if (!currNode || visitedKeys.has(currKey)) return;
    visitedKeys.add(currKey);
    nativeVisitedKeys.add(currKey);

    const c = countDirectNodeMilestones(currNode);
    if (isOrigin) {
      directDone += c.directDone;
      directTotal += c.directTotal;
    } else {
      nativeSubDone += c.directDone;
      nativeSubTotal += c.directTotal;
    }

    const kids = getDirectChildNodes(currNode);
    if (!isOrigin) {
      descendantSubtopicCount += kids.length;
    } else {
      descendantSubtopicCount += kids.length;
    }
    for (const k of kids) {
      walkNative(k, `${currKey}>${String(k.id)}`, false);
    }
  }

  walkNative(node, rootKey, true);

  // 2. Collect cross-linked subtopics reachable from any node in the native subtree
  // (only subtopics depth > 0 roll progress across topic boundaries so two unrelated
  // root topics linked together remain distinct while linked subtopics count in both).
  const queue = [];
  for (const nKey of nativeVisitedKeys) {
    const neighbors = adj.get(nKey) || [];
    for (const nbKey of neighbors) {
      if (visitedKeys.has(nbKey)) continue;
      const nbEntry = index.byKey.get(nbKey);
      if (!nbEntry || nbEntry.isRootTopic) continue;
      linkedSkillRoots.add(nbKey);
      queue.push(nbKey);
    }
  }

  function walkLinkedSubtopic(currKey) {
    if (visitedKeys.has(currKey)) return;
    const entry = index.byKey.get(currKey);
    if (!entry || entry.isRootTopic) return;
    visitedKeys.add(currKey);

    const c = countDirectNodeMilestones(entry.node);
    linkedDone += c.directDone;
    linkedTotal += c.directTotal;

    const kids = getDirectChildNodes(entry.node);
    for (const k of kids) {
      walkLinkedSubtopic(`${currKey}>${String(k.id)}`);
    }

    // Also traverse chained subtopic-to-subtopic links safely (cycle-protected by visitedKeys)
    const neighbors = adj.get(currKey) || [];
    for (const nbKey of neighbors) {
      if (visitedKeys.has(nbKey)) continue;
      const nbEntry = index.byKey.get(nbKey);
      if (!nbEntry || nbEntry.isRootTopic) continue;
      walkLinkedSubtopic(nbKey);
    }
  }

  while (queue.length > 0) {
    const nextKey = queue.shift();
    walkLinkedSubtopic(nextKey);
  }

  return {
    done: directDone + nativeSubDone + linkedDone,
    total: directTotal + nativeSubTotal + linkedTotal,
    directDone,
    directTotal,
    linkedDone,
    linkedTotal,
    linkedSkillCount: linkedSkillRoots.size,
    skillCount: directChildren.length,
    subtopicCount: directChildren.length,
    descendantSkillCount: descendantSubtopicCount,
    descendantSubtopicCount,
  };
}

/**
 * Computes complete progress stats for a topic or skill node.
 */
export function computeTopicProgress(node, options = null) {
  const counts = collectTopicMilestones(node, options);
  const ratio = counts.total === 0 ? 0 : counts.done / counts.total;
  const levelInfo = computeLevelFromRatio(ratio);

  return {
    doneMilestones: counts.done,
    totalMilestones: counts.total,
    directDoneMilestones: counts.directDone,
    directTotalMilestones: counts.directTotal,
    linkedDoneMilestones: counts.linkedDone,
    linkedTotalMilestones: counts.linkedTotal,
    linkedSkillCount: counts.linkedSkillCount,
    skillCount: counts.skillCount,
    subtopicCount: counts.subtopicCount,
    descendantSkillCount: counts.descendantSkillCount,
    descendantSubtopicCount: counts.descendantSubtopicCount,
    ratio,
    rawCompletionPct: levelInfo.rawCompletionPct,
    // Linear contribution of this topic to its Area of Life (0..100, uncurved)
    linearProgressValue: counts.total === 0 ? 0 : Math.round(ratio * 100),
    level: levelInfo.level,
    maxLevel: LEVEL_MAX,
    isMaxLevel: levelInfo.isMaxLevel,
    levelProgressPct: levelInfo.levelProgressPct,
  };
}

/**
 * Resolves a navigation path [rootId, skillId, ...] through nested topics & skills.
 * Returns { rootTopic, activeNode, chain } or null if not found.
 */
export function findTopicNodeByPath(topics, pathIds) {
  if (!Array.isArray(topics) || !Array.isArray(pathIds) || pathIds.length === 0) {
    return null;
  }
  const rootId = pathIds[0];
  const rootTopic = topics.find((t) => String(t.id) === String(rootId));
  if (!rootTopic) return null;

  const chain = [rootTopic];
  let current = rootTopic;
  for (let i = 1; i < pathIds.length; i++) {
    const branches = Array.isArray(current.branches) ? current.branches : [];
    const legacySubs = Array.isArray(current.subtopics) ? current.subtopics : [];
    const next =
      branches.find((b) => String(b.id) === String(pathIds[i])) ||
      legacySubs.find((s) => String(s.id) === String(pathIds[i]));
    if (!next) break;
    chain.push(next);
    current = next;
  }

  return {
    rootTopic,
    activeNode: current,
    chain,
  };
}

/**
 * Ensures a topic or skill node has the full identical Topic schema recursively,
 * including a valid YYYY-MM-DD `createdAt` date stamp.
 * Any legacy `subtopics` entries are migrated seamlessly into `branches` (Skills).
 */
export function ensureTopicTreeSchema(
  node,
  fallbackArea = 'Knowledge',
  lifeAreas = DEFAULT_LIFE_AREAS,
  defaultCreatedAt = null
) {
  if (!node || typeof node !== 'object') return node;
  node.lifeArea = normalizeLifeArea(node.lifeArea || node.category || fallbackArea, lifeAreas);
  const resolvedDefaultDate = isValidTopicDateKey(defaultCreatedAt)
    ? defaultCreatedAt
    : getLocalTodayDateKey();
  if (!isValidTopicDateKey(node.createdAt)) {
    node.createdAt = resolvedDefaultDate;
  }
  if (!Array.isArray(node.branches)) node.branches = [];

  if (Array.isArray(node.subtopics) && node.subtopics.length > 0) {
    const existingIds = new Set(node.branches.map((b) => String(b.id)));
    node.subtopics.forEach((sub) => {
      if (!sub || typeof sub !== 'object') return;
      if (sub.id != null && existingIds.has(String(sub.id))) return;
      node.branches.push({
        ...sub,
        tier: Number(sub.tier || 1),
        status: sub.status || 'unlocked',
        xp: Number(sub.xp || 100),
        drills: Array.isArray(sub.drills) ? sub.drills : [],
        createdAt: isValidTopicDateKey(sub.createdAt) ? sub.createdAt : node.createdAt,
      });
    });
    delete node.subtopics;
  }

  if (!Array.isArray(node.milestones)) node.milestones = [];
  node.milestones.forEach((m, idx) => {
    if (!Array.isArray(m.lessons)) {
      m.lessons = [{ id: `l-${m.id || idx}-1`, title: m.title || 'Content Item', done: Boolean(m.done) }];
    }
    m.done = m.lessons.length > 0 && m.lessons.every((l) => l.done);
  });
  if (!Array.isArray(node.achievements)) node.achievements = [];
  if (!Array.isArray(node.resources)) node.resources = [];

  node.branches.forEach((b) => {
    if (!b || typeof b !== 'object') return;
    if (b.tier == null) b.tier = 1;
    if (!b.status) b.status = 'unlocked';
    if (!Array.isArray(b.drills)) {
      b.drills = [];
    }
    ensureTopicTreeSchema(b, node.lifeArea, lifeAreas, node.createdAt);
  });
  return node;
}

/**
 * Computes linear Areas of Life progress across all 8 areas (including Karma and Mental)
 * with NO leveling curve. Each Area's progress is the linear sum of accumulated
 * progress (0..100 each) across all root topics assigned to that Area.
 */
export function computeAreasOfLifeProgress(topics, lifeAreas = DEFAULT_LIFE_AREAS, topicLinks = []) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  const safeLinks = Array.isArray(topicLinks) ? topicLinks : [];
  const index = safeLinks.length > 0 ? indexAllTopicNodes(safeTopics) : null;
  const cleanedLinks = safeLinks.length > 0 ? sanitizeTopicLinks(safeTopics, safeLinks) : [];

  const rawAreas = lifeAreas.map((label) => {
    const matchingTopics = safeTopics.filter(
      (t) => normalizeLifeArea(t && (t.lifeArea || t.category), lifeAreas) === label
    );

    let linearSum = 0;
    let doneMilestones = 0;
    let totalMilestones = 0;

    for (const topic of matchingTopics) {
      const p =
        cleanedLinks.length > 0
          ? computeTopicProgress(topic, {
              topics: safeTopics,
              topicLinks: cleanedLinks,
              nodeKey: String(topic.id),
              _index: index,
              _cleanedLinks: cleanedLinks,
            })
          : computeTopicProgress(topic);
      linearSum += p.linearProgressValue;
      doneMilestones += p.doneMilestones;
      totalMilestones += p.totalMilestones;
    }

    return {
      label,
      linearSum: Math.round(linearSum),
      topicCount: matchingTopics.length,
      doneMilestones,
      totalMilestones,
    };
  });

  const maxAreaSum = rawAreas.reduce((max, a) => Math.max(max, a.linearSum), 0);
  const scaleCap = Math.max(100, maxAreaSum);

  return rawAreas.map((a) => ({
    ...a,
    radarValue: scaleCap === 0 ? 0 : Math.min(100, Math.round((a.linearSum / scaleCap) * 100)),
    barPct: scaleCap === 0 ? 0 : Math.min(100, Math.round((a.linearSum / scaleCap) * 100)),
    scaleCap,
  }));
}

/**
 * Computes overall progress percentage (0..100, 1-decimal precision) across all unique
 * native topic/subtopic milestones (never double-counting cross-linked subtopics).
 */
export function computeOverallProgressPct(topics) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  let done = 0;
  let total = 0;
  for (const topic of safeTopics) {
    const counts = collectTopicMilestones(topic);
    done += counts.done;
    total += counts.total;
  }
  if (total === 0) return 0;
  return Math.round((done / total) * 1000) / 10;
}

/**
 * Updates the daily progress log for `todayKey` ('YYYY-MM-DD') given the
 * previous overall progress percentage and the new overall progress percentage.
 */
export function recordDailyProgressChange(dailyProgressLog, todayKey, prevOverallPct, nextOverallPct) {
  const log = dailyProgressLog && typeof dailyProgressLog === 'object' ? { ...dailyProgressLog } : {};
  const existing = log[todayKey];
  const startPct = existing && typeof existing.startPct === 'number' ? existing.startPct : Number(prevOverallPct) || 0;
  const endPct = Number(nextOverallPct) || 0;
  const deltaPct = Math.round((endPct - startPct) * 10) / 10;

  log[todayKey] = {
    startPct,
    endPct,
    deltaPct,
  };
  return log;
}

/**
 * Subtracts 1 calendar day from a 'YYYY-MM-DD' date key without timezone drift.
 */
export function getPreviousDateKey(dateKey) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(dateKey || ''));
  if (!match) return '';
  const dt = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  dt.setDate(dt.getDate() - 1);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Computes the percentage of progress completed yesterday (the day before `todayKey`).
 */
export function computeYesterdayProgressDelta(dailyProgressLog, todayKey) {
  const yesterdayKey = getPreviousDateKey(todayKey);
  const entry =
    dailyProgressLog && typeof dailyProgressLog === 'object' && yesterdayKey
      ? dailyProgressLog[yesterdayKey]
      : null;

  let rawDelta = 0;
  if (entry && typeof entry === 'object') {
    if (typeof entry.deltaPct === 'number' && Number.isFinite(entry.deltaPct)) {
      rawDelta = entry.deltaPct;
    } else if (typeof entry.endPct === 'number' && typeof entry.startPct === 'number') {
      rawDelta = entry.endPct - entry.startPct;
    }
  } else if (typeof entry === 'number' && Number.isFinite(entry)) {
    rawDelta = entry;
  }

  const rounded = Math.round(rawDelta);
  const sign = rounded > 0 ? '+' : '';
  return {
    yesterdayKey,
    deltaPct: rounded,
    rawDeltaPct: Math.round(rawDelta * 10) / 10,
    hasData: Boolean(entry),
    label: `${sign}${rounded}% yesterday`,
  };
}

/**
 * Builds a scoped Obsidian-style force-directed graph ({ width, height, nodes, edges })
 * rooted at `rootNode`.
 * - Includes the native subtree (`edgeType: 'hierarchy'`).
 * - When `options.allTopics` and `options.topicLinks` are passed, also overlays
 *   internal cross-links and 1-hop external cross-linked topics/subtopics (`edgeType: 'cross'`).
 */
export function buildTopicSkillGraph(rootNode, rootPath = [], options = {}) {
  const width = Number(options.width) || 320;
  const height = Number(options.height) || 268;
  const cx = width / 2;
  const cy = height / 2;

  if (!rootNode || typeof rootNode !== 'object') {
    return { width, height, nodes: [], edges: [] };
  }

  const allTopics = Array.isArray(options.allTopics) ? options.allTopics : null;
  const topicLinks = Array.isArray(options.topicLinks) ? options.topicLinks : [];
  const hasLinksContext = Boolean(allTopics && topicLinks.length > 0);
  const globalIndex = hasLinksContext ? indexAllTopicNodes(allTopics) : null;
  const cleanedLinks = hasLinksContext ? sanitizeTopicLinks(allTopics, topicLinks) : [];
  const todayKey = isValidTopicDateKey(options.todayKey) ? options.todayKey : getLocalTodayDateKey();
  const staleDays = Number.isFinite(Number(options.staleDays)) ? Number(options.staleDays) : 7;
  const progressDateIndex = buildTopicProgressDateIndex(options.topicProgressLog, todayKey);

  const basePath = Array.isArray(rootPath) && rootPath.length > 0 ? rootPath.map((id) => id) : [rootNode.id];
  const nodes = [];
  const edges = [];
  const nodeByKey = new Map();
  const nativeKeys = new Set();

  function countSubtreeLeaves(n) {
    const kids = Array.isArray(n.branches) ? n.branches : [];
    if (kids.length === 0) return 1;
    let sum = 0;
    for (const k of kids) sum += countSubtreeLeaves(k);
    return Math.max(1, sum);
  }

  function walk(node, depth, pathIds, parentKey, angleStart, angleEnd) {
    const key = pathIds.map((p) => String(p)).join('>');
    const stats = hasLinksContext
      ? computeTopicProgress(node, {
          topics: allTopics,
          topicLinks: cleanedLinks,
          nodeKey: key,
          _index: globalIndex,
          _cleanedLinks: cleanedLinks,
        })
      : computeTopicProgress(node);
    const children = Array.isArray(node.branches) ? node.branches : [];
    const midAngle = (angleStart + angleEnd) / 2;

    let x = cx;
    let y = cy;
    if (depth > 0) {
      const parent = nodeByKey.get(parentKey);
      const dist = depth === 1 ? Math.min(width, height) * 0.28 : Math.min(width, height) * 0.21;
      const baseX = parent ? parent.x : cx;
      const baseY = parent ? parent.y : cy;
      x = baseX + Math.cos(midAngle) * dist;
      y = baseY + Math.sin(midAngle) * dist;
    }

    const isMastered = stats.isMaxLevel || node.status === 'mastered';
    const isUnlocked = depth === 0 || isMastered || node.status === 'unlocked' || stats.doneMilestones > 0;
    const staleInfo = computeTopicNodeStaleInfo(node, {
      todayKey,
      staleDays,
      stats,
      pathIds,
      isRoot: pathIds.length <= 1,
      progressDateIndex,
      fallbackCreatedAt: rootNode.createdAt,
    });

    const gNode = {
      key,
      id: node.id,
      title: node.title || 'Untitled',
      depth,
      isRoot: depth === 0,
      isRootTopic: pathIds.length <= 1,
      isExternal: false,
      externalOrigin: '',
      createdAt: isValidTopicDateKey(node.createdAt) ? node.createdAt : '',
      lastProgressDateKey: staleInfo.lastProgressDateKey,
      isStale: staleInfo.isStale,
      staleReason: staleInfo.staleReason,
      idleDays: staleInfo.idleDays,
      parentKey,
      pathIds: [...pathIds],
      status: isMastered ? 'mastered' : isUnlocked ? 'unlocked' : 'locked',
      tier: Number(node.tier || 1),
      level: stats.level,
      isMaxLevel: stats.isMaxLevel,
      rawCompletionPct: stats.rawCompletionPct,
      doneMilestones: stats.doneMilestones,
      totalMilestones: stats.totalMilestones,
      childCount: children.length,
      degree: (parentKey ? 1 : 0) + children.length,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: depth === 0 ? 11 : Math.max(5.5, Math.min(9.5, 6.2 + Math.min(3, children.length) * 1.1)),
    };

    nodes.push(gNode);
    nodeByKey.set(key, gNode);
    nativeKeys.add(key);

    if (parentKey) {
      const parent = nodeByKey.get(parentKey);
      edges.push({
        id: `${parentKey}->${key}`,
        source: parentKey,
        target: key,
        edgeType: 'hierarchy',
        sourceDepth: parent ? parent.depth : depth - 1,
        targetDepth: depth,
        mastered: isMastered && Boolean(parent && parent.status === 'mastered'),
        active: isUnlocked,
      });
    }

    if (children.length > 0) {
      const totalWeight = children.reduce((acc, ch) => acc + countSubtreeLeaves(ch), 0);
      let cursor = depth === 0 ? -Math.PI / 3 : angleStart;
      const fullSpan = depth === 0 ? Math.PI * 2 : Math.max(0.75, Math.min(Math.PI * 1.35, angleEnd - angleStart));
      if (depth > 0) {
        cursor = midAngle - fullSpan / 2;
      }

      for (const ch of children) {
        const w = countSubtreeLeaves(ch);
        const span = (w / totalWeight) * fullSpan;
        walk(ch, depth + 1, [...pathIds, ch.id], key, cursor, cursor + span);
        cursor += span;
      }
    }
  }

  walk(rootNode, 0, basePath, null, -Math.PI / 3, Math.PI * 2 - Math.PI / 3);

  // Overlay cross-links (both internal cross-edges and 1-hop external linked neighbors)
  if (hasLinksContext && cleanedLinks.length > 0) {
    const externalKeysToAdd = [];
    const externalAnchorMap = new Map();

    for (const link of cleanedLinks) {
      const aIn = nativeKeys.has(link.a);
      const bIn = nativeKeys.has(link.b);
      if (aIn && bIn) {
        edges.push({
          id: `cross:${link.a}<->${link.b}`,
          source: link.a,
          target: link.b,
          edgeType: 'cross',
          sourceDepth: nodeByKey.get(link.a)?.depth ?? 0,
          targetDepth: nodeByKey.get(link.b)?.depth ?? 0,
          mastered: false,
          active: true,
        });
      } else if (aIn || bIn) {
        const insideKey = aIn ? link.a : link.b;
        const outsideKey = aIn ? link.b : link.a;
        if (!externalAnchorMap.has(outsideKey)) {
          externalAnchorMap.set(outsideKey, []);
          externalKeysToAdd.push(outsideKey);
        }
        externalAnchorMap.get(outsideKey).push(insideKey);
      }
    }

    const outerRadius = Math.min(width, height) * 0.37;
    externalKeysToAdd.forEach((extKey, idx) => {
      const entry = globalIndex.byKey.get(extKey);
      if (!entry) return;
      const anchorKeys = externalAnchorMap.get(extKey) || [];
      const firstAnchor = nodeByKey.get(anchorKeys[0]);
      const angle = -Math.PI / 2 + (idx / Math.max(1, externalKeysToAdd.length)) * Math.PI * 2 + 0.35;
      const initX = firstAnchor ? firstAnchor.x + Math.cos(angle) * 68 : cx + Math.cos(angle) * outerRadius;
      const initY = firstAnchor ? firstAnchor.y + Math.sin(angle) * 68 : cy + Math.sin(angle) * outerRadius;
      const stats = computeTopicProgress(entry.node, {
        topics: allTopics,
        topicLinks: cleanedLinks,
        nodeKey: extKey,
        _index: globalIndex,
        _cleanedLinks: cleanedLinks,
      });
      const isMastered = stats.isMaxLevel || entry.node.status === 'mastered';
      const extStaleInfo = computeTopicNodeStaleInfo(entry.node, {
        todayKey,
        staleDays,
        stats,
        pathIds: entry.pathIds,
        isRoot: entry.isRootTopic,
        progressDateIndex,
        fallbackCreatedAt: entry.createdAt,
      });

      const extNode = {
        key: extKey,
        id: entry.id,
        title: entry.title,
        depth: entry.depth,
        isRoot: false,
        isRootTopic: entry.isRootTopic,
        isExternal: true,
        externalOrigin: entry.isRootTopic ? entry.lifeArea : entry.rootTopicTitle,
        breadcrumb: entry.breadcrumb,
        createdAt: entry.createdAt,
        lastProgressDateKey: extStaleInfo.lastProgressDateKey,
        isStale: extStaleInfo.isStale,
        staleReason: extStaleInfo.staleReason,
        idleDays: extStaleInfo.idleDays,
        parentKey: null,
        pathIds: [...entry.pathIds],
        status: isMastered ? 'mastered' : 'unlocked',
        tier: Number(entry.node.tier || 1),
        level: stats.level,
        isMaxLevel: stats.isMaxLevel,
        rawCompletionPct: stats.rawCompletionPct,
        doneMilestones: stats.doneMilestones,
        totalMilestones: stats.totalMilestones,
        childCount: Array.isArray(entry.node.branches) ? entry.node.branches.length : 0,
        degree: anchorKeys.length,
        x: initX,
        y: initY,
        vx: 0,
        vy: 0,
        radius: entry.isRootTopic ? 9.2 : 7.4,
      };
      nodes.push(extNode);
      nodeByKey.set(extKey, extNode);

      for (const anchorKey of anchorKeys) {
        const anchorNode = nodeByKey.get(anchorKey);
        if (anchorNode) anchorNode.degree += 1;
        edges.push({
          id: `cross:${anchorKey}<->${extKey}`,
          source: anchorKey,
          target: extKey,
          edgeType: 'cross',
          sourceDepth: anchorNode ? anchorNode.depth : 0,
          targetDepth: 2,
          mastered: false,
          active: true,
        });
      }
    });
  }

  // Deterministic force-directed relaxation for authentic Obsidian spacing
  const padX = 36;
  const padY = 28;
  const iterations = nodes.length > 1 ? 72 : 0;

  for (let step = 0; step < iterations; step++) {
    const cooling = 1 - step / (iterations + 12);

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 1) {
          dx = (i + 1) * 0.5;
          dy = (j + 1) * 0.5;
          distSq = dx * dx + dy * dy;
        }
        const dist = Math.sqrt(distSq);
        const repulse = 1650 / distSq;
        const fx = (dx / dist) * repulse;
        const fy = (dy / dist) * repulse;
        if (!a.isRoot) {
          a.vx -= fx;
          a.vy -= fy;
        }
        if (!b.isRoot) {
          b.vx += fx;
          b.vy += fy;
        }
      }
    }

    for (const edge of edges) {
      const src = nodeByKey.get(edge.source);
      const dst = nodeByKey.get(edge.target);
      if (!src || !dst) continue;
      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const idealLen =
        edge.edgeType === 'cross'
          ? 84
          : edge.targetDepth === 1
            ? (nodes.length <= 4 ? 86 : 70)
            : 56;
      const spring = edge.edgeType === 'cross' ? 0.055 : 0.085;
      const pull = (dist - idealLen) * spring;
      const fx = (dx / dist) * pull;
      const fy = (dy / dist) * pull;
      if (!src.isRoot) {
        src.vx += fx;
        src.vy += fy;
      }
      if (!dst.isRoot) {
        dst.vx -= fx;
        dst.vy -= fy;
      }
    }

    for (const n of nodes) {
      if (n.isRoot) {
        n.x = cx;
        n.y = cy;
        continue;
      }
      n.vx += (cx - n.x) * 0.012;
      n.vy += (cy - n.y) * 0.012;
      n.vx *= 0.72;
      n.vy *= 0.72;
      n.x = Math.max(padX, Math.min(width - padX, n.x + n.vx * cooling));
      n.y = Math.max(padY, Math.min(height - padY - 12, n.y + n.vy * cooling));
    }
  }

  return {
    width,
    height,
    nodes: nodes.map(({ vx, vy, ...rest }) => ({
      ...rest,
      x: Math.round(rest.x * 10) / 10,
      y: Math.round(rest.y * 10) / 10,
    })),
    edges,
  };
}

/**
 * Builds the Obsidian-style Global Graph spanning all topics, nested subtopics,
 * hierarchy edges, and cross-topic links (optionally filtered by Area of Life).
 */
export function buildGlobalTopicsGraph(topics, topicLinks = [], options = {}) {
  const width = Number(options.width) || 560;
  const height = Number(options.height) || 380;
  const areaFilter = options.areaFilter && options.areaFilter !== 'All' ? String(options.areaFilter) : 'All';
  const includeLifeAreas = Boolean(options.includeLifeAreas);
  const lifeAreas = Array.isArray(options.lifeAreas) && options.lifeAreas.length > 0 ? options.lifeAreas : DEFAULT_LIFE_AREAS;
  const cx = width / 2;
  const cy = height / 2;

  const safeTopics = Array.isArray(topics) ? topics : [];
  if (safeTopics.length === 0 && (!includeLifeAreas || areaFilter !== 'All')) {
    return { width, height, nodes: [], edges: [], crossLinkCount: 0 };
  }

  const globalIndex = indexAllTopicNodes(safeTopics);
  const cleanedLinks = sanitizeTopicLinks(safeTopics, topicLinks);
  const todayKey = isValidTopicDateKey(options.todayKey) ? options.todayKey : getLocalTodayDateKey();
  const staleDays = Number.isFinite(Number(options.staleDays)) ? Number(options.staleDays) : 7;
  const progressDateIndex = buildTopicProgressDateIndex(options.topicProgressLog, todayKey);

  const primaryTopics =
    areaFilter === 'All'
      ? safeTopics
      : safeTopics.filter((t) => normalizeLifeArea(t.lifeArea || t.category, lifeAreas) === areaFilter);

  if (areaFilter !== 'All' && primaryTopics.length === 0) {
    return { width, height, nodes: [], edges: [], crossLinkCount: 0 };
  }

  const includedKeys = new Set();
  const nodes = [];
  const edges = [];
  const nodeByKey = new Map();

  function addEntryNode(entry, x, y, isExternalArea = false) {
    if (!entry || nodeByKey.has(entry.key)) return nodeByKey.get(entry.key);
    const stats = computeTopicProgress(entry.node, {
      topics: safeTopics,
      topicLinks: cleanedLinks,
      nodeKey: entry.key,
      _index: globalIndex,
      _cleanedLinks: cleanedLinks,
    });
    const children = getDirectChildNodes(entry.node);
    const isMastered = stats.isMaxLevel || entry.node.status === 'mastered';
    const isUnlocked = entry.isRootTopic || isMastered || entry.node.status === 'unlocked' || stats.doneMilestones > 0;
    const staleInfo = computeTopicNodeStaleInfo(entry.node, {
      todayKey,
      staleDays,
      stats,
      pathIds: entry.pathIds,
      isRoot: entry.isRootTopic,
      progressDateIndex,
      fallbackCreatedAt: entry.createdAt,
    });

    const gNode = {
      key: entry.key,
      id: entry.id,
      title: entry.title,
      depth: entry.depth,
      isRoot: false,
      isRootTopic: entry.isRootTopic,
      isExternal: isExternalArea,
      externalOrigin: entry.isRootTopic ? entry.lifeArea : entry.rootTopicTitle,
      lifeArea: entry.lifeArea,
      breadcrumb: entry.breadcrumb,
      createdAt: entry.createdAt,
      lastProgressDateKey: staleInfo.lastProgressDateKey,
      isStale: staleInfo.isStale,
      staleReason: staleInfo.staleReason,
      idleDays: staleInfo.idleDays,
      parentKey: entry.parentKey,
      pathIds: [...entry.pathIds],
      status: isMastered ? 'mastered' : isUnlocked ? 'unlocked' : 'locked',
      level: stats.level,
      isMaxLevel: stats.isMaxLevel,
      rawCompletionPct: stats.rawCompletionPct,
      doneMilestones: stats.doneMilestones,
      totalMilestones: stats.totalMilestones,
      childCount: children.length,
      degree: (entry.parentKey ? 1 : 0) + children.length,
      x,
      y,
      vx: 0,
      vy: 0,
      radius: entry.isRootTopic
        ? Math.max(9.5, Math.min(13, 9.5 + Math.min(4, children.length) * 0.8))
        : Math.max(5.5, Math.min(8.2, 6 + Math.min(3, children.length) * 0.7)),
    };
    nodes.push(gNode);
    nodeByKey.set(entry.key, gNode);
    includedKeys.add(entry.key);
    return gNode;
  }

  // Place primary root topics in a spacious constellation ring and fan their subtopics
  const topicCount = primaryTopics.length;
  const clusterRadius = topicCount <= 1 ? 0 : Math.min(width, height) * 0.3;

  primaryTopics.forEach((rootTopic, tIdx) => {
    const rootKey = String(rootTopic.id);
    const rootEntry = globalIndex.byKey.get(rootKey);
    if (!rootEntry) return;
    const angle = -Math.PI / 2 + (tIdx / Math.max(1, topicCount)) * Math.PI * 2;
    const rx = cx + Math.cos(angle) * clusterRadius;
    const ry = cy + Math.sin(angle) * clusterRadius;
    addEntryNode(rootEntry, rx, ry, false);

    function walkChildren(parentKey, parentX, parentY, depth, baseAngle) {
      const parentEntry = globalIndex.byKey.get(parentKey);
      if (!parentEntry) return;
      const kids = getDirectChildNodes(parentEntry.node);
      kids.forEach((k, kIdx) => {
        const childKey = `${parentKey}>${String(k.id)}`;
        const childEntry = globalIndex.byKey.get(childKey);
        if (!childEntry) return;
        const spread = Math.PI * 1.4;
        const childAngle =
          kids.length === 1
            ? baseAngle
            : baseAngle - spread / 2 + (kIdx / Math.max(1, kids.length - 1)) * spread;
        const dist = depth === 1 ? 66 : 48;
        const kx = parentX + Math.cos(childAngle) * dist;
        const ky = parentY + Math.sin(childAngle) * dist;
        const childG = addEntryNode(childEntry, kx, ky, false);
        const parentG = nodeByKey.get(parentKey);
        edges.push({
          id: `${parentKey}->${childKey}`,
          source: parentKey,
          target: childKey,
          edgeType: 'hierarchy',
          sourceDepth: parentG ? parentG.depth : 0,
          targetDepth: depth,
          mastered: childG.status === 'mastered' && Boolean(parentG && parentG.status === 'mastered'),
          active: childG.status !== 'locked',
        });
        walkChildren(childKey, kx, ky, depth + 1, childAngle);
      });
    }

    walkChildren(rootKey, rx, ry, 1, angle);
  });

  // Include 1-hop cross-linked bridges from outside the active area filter so cross-area links remain visible
  const crossEdges = [];
  for (const link of cleanedLinks) {
    const aIn = includedKeys.has(link.a);
    const bIn = includedKeys.has(link.b);
    if (!aIn && !bIn) continue;

    if (!aIn) {
      const entryA = globalIndex.byKey.get(link.a);
      const anchorB = nodeByKey.get(link.b);
      if (entryA && anchorB) {
        addEntryNode(entryA, anchorB.x + 56, anchorB.y - 44, true);
      }
    }
    if (!bIn) {
      const entryB = globalIndex.byKey.get(link.b);
      const anchorA = nodeByKey.get(link.a);
      if (entryB && anchorA) {
        addEntryNode(entryB, anchorA.x + 56, anchorA.y + 44, true);
      }
    }

    if (nodeByKey.has(link.a) && nodeByKey.has(link.b)) {
      const nA = nodeByKey.get(link.a);
      const nB = nodeByKey.get(link.b);
      nA.degree += 1;
      nB.degree += 1;
      const edge = {
        id: `cross:${link.a}<->${link.b}`,
        source: link.a,
        target: link.b,
        edgeType: 'cross',
        sourceDepth: nA.depth,
        targetDepth: nB.depth,
        mastered: false,
        active: true,
      };
      edges.push(edge);
      crossEdges.push(edge);
    }
  }

  // Optionally add top-level Areas of Life hubs connected to their primary topics
  if (includeLifeAreas) {
    const areaProgressList = computeAreasOfLifeProgress(safeTopics, lifeAreas, cleanedLinks);
    const areaProgressMap = new Map(areaProgressList.map((a) => [a.label, a]));
    const targetAreas = areaFilter === 'All' ? lifeAreas : [normalizeLifeArea(areaFilter, lifeAreas)];
    const areaRingR = Math.min(width, height) * 0.34;

    targetAreas.forEach((areaLabel, aIdx) => {
      const areaKey = `area:${areaLabel}`;
      if (nodeByKey.has(areaKey)) return;
      const stat = areaProgressMap.get(areaLabel) || {
        label: areaLabel,
        linearSum: 0,
        barPct: 0,
        topicCount: 0,
        doneMilestones: 0,
        totalMilestones: 0,
      };
      const attachedTopics = primaryTopics
        .map((t) => nodeByKey.get(String(t.id)))
        .filter((gNode) => gNode && normalizeLifeArea(gNode.lifeArea, lifeAreas) === areaLabel);

      let ax = cx;
      let ay = cy;
      if (attachedTopics.length > 0) {
        const avgX = attachedTopics.reduce((s, n) => s + n.x, 0) / attachedTopics.length;
        const avgY = attachedTopics.reduce((s, n) => s + n.y, 0) / attachedTopics.length;
        const dx = avgX - cx;
        const dy = avgY - cy;
        const mag = Math.hypot(dx, dy);
        if (mag > 4) {
          ax = avgX + (dx / mag) * 48;
          ay = avgY + (dy / mag) * 48;
        } else {
          const fallbackA = -Math.PI / 2 + (aIdx / Math.max(1, targetAreas.length)) * Math.PI * 2;
          ax = cx + Math.cos(fallbackA) * areaRingR;
          ay = cy + Math.sin(fallbackA) * areaRingR;
        }
      } else {
        const angle = -Math.PI / 2 + (aIdx / Math.max(1, targetAreas.length)) * Math.PI * 2;
        ax = cx + Math.cos(angle) * areaRingR;
        ay = cy + Math.sin(angle) * areaRingR;
      }

      const areaNode = {
        key: areaKey,
        id: areaKey,
        title: areaLabel,
        depth: -1,
        isRoot: false,
        isRootTopic: false,
        isLifeArea: true,
        isExternal: false,
        externalOrigin: '',
        lifeArea: areaLabel,
        breadcrumb: [areaLabel],
        createdAt: '',
        parentKey: null,
        pathIds: [areaKey],
        status: stat.topicCount > 0 && stat.barPct >= 100 ? 'mastered' : stat.topicCount > 0 ? 'unlocked' : 'locked',
        level: 0,
        isMaxLevel: false,
        rawCompletionPct: Math.round(stat.linearSum || 0),
        barPct: Math.round(stat.barPct || 0),
        topicCount: stat.topicCount || 0,
        doneMilestones: stat.doneMilestones || 0,
        totalMilestones: stat.totalMilestones || 0,
        childCount: attachedTopics.length,
        degree: attachedTopics.length,
        x: ax,
        y: ay,
        vx: 0,
        vy: 0,
        radius: Math.max(11, Math.min(16, 11 + Math.sqrt(attachedTopics.length) * 1.4)),
      };
      nodes.push(areaNode);
      nodeByKey.set(areaKey, areaNode);
      includedKeys.add(areaKey);

      attachedTopics.forEach((topicG) => {
        topicG.degree += 1;
        edges.push({
          id: `${areaKey}->${topicG.key}`,
          source: areaKey,
          target: topicG.key,
          edgeType: 'area',
          sourceDepth: -1,
          targetDepth: 0,
          mastered: areaNode.status === 'mastered' && topicG.status === 'mastered',
          active: true,
        });
      });
    });
  }

  // Force-directed relaxation tuned for multi-cluster Obsidian global constellations
  const padX = 44;
  const padY = 34;
  const iterations = nodes.length > 1 ? 90 : 0;

  for (let step = 0; step < iterations; step++) {
    const cooling = 1 - step / (iterations + 14);

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const a = nodes[i];
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 1) {
          dx = (i + 1) * 0.6;
          dy = (j + 1) * 0.6;
          distSq = dx * dx + dy * dy;
        }
        const dist = Math.sqrt(distSq);
        const bothRoots = a.isRootTopic && b.isRootTopic;
        const repulse = (bothRoots ? 3200 : 1750) / distSq;
        const fx = (dx / dist) * repulse;
        const fy = (dy / dist) * repulse;
        a.vx -= fx;
        a.vy -= fy;
        b.vx += fx;
        b.vy += fy;
      }
    }

    for (const edge of edges) {
      const src = nodeByKey.get(edge.source);
      const dst = nodeByKey.get(edge.target);
      if (!src || !dst) continue;
      const dx = dst.x - src.x;
      const dy = dst.y - src.y;
      const dist = Math.max(1, Math.hypot(dx, dy));
      const idealLen = edge.edgeType === 'area' ? 104 : edge.edgeType === 'cross' ? 96 : edge.targetDepth === 1 ? 66 : 50;
      const spring = edge.edgeType === 'area' ? 0.065 : edge.edgeType === 'cross' ? 0.04 : 0.095;
      const pull = (dist - idealLen) * spring;
      const fx = (dx / dist) * pull;
      const fy = (dy / dist) * pull;
      src.vx += fx;
      src.vy += fy;
      dst.vx -= fx;
      dst.vy -= fy;
    }

    for (const n of nodes) {
      n.vx += (cx - n.x) * 0.014;
      n.vy += (cy - n.y) * 0.014;
      n.vx *= 0.74;
      n.vy *= 0.74;
      n.x = Math.max(padX, Math.min(width - padX, n.x + n.vx * cooling));
      n.y = Math.max(padY, Math.min(height - padY - 14, n.y + n.vy * cooling));
    }
  }

  return {
    width,
    height,
    crossLinkCount: crossEdges.length,
    nodes: nodes.map(({ vx, vy, ...rest }) => ({
      ...rest,
      x: Math.round(rest.x * 10) / 10,
      y: Math.round(rest.y * 10) / 10,
    })),
    edges,
  };
}
