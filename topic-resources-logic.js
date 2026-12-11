/**
 * Pure domain logic for Topic Resources, Playlist Sync (Resources <-> Milestones XP),
 * URL classification (YouTube, Instagram, Facebook, Web), and Cross-Device Inbox Ingestion.
 *
 * Shared between Node (server.js / tests) and Browser/Capacitor (index.html via window.TopicResourcesLogic).
 */

export const RESOURCE_BUCKETS = ['Mentors', 'Apps', 'Documents', 'Media'];

export const RESOURCE_PLATFORMS = ['youtube', 'instagram', 'facebook', 'web'];

export function normalizeResourceBucket(kind) {
  const val = String(kind || '').trim().toLowerCase();
  if (val === 'mentors' || val === 'mentor' || val === 'creator' || val === 'channel') return 'Mentors';
  if (val === 'apps' || val === 'app' || val === 'tool' || val === 'repo') return 'Apps';
  if (val === 'documents' || val === 'document' || val === 'docs' || val === 'book' || val === 'note' || val === 'article') return 'Documents';
  if (val === 'media' || val === 'video' || val === 'playlist' || val === 'reel' || val === 'audio') return 'Media';
  return 'Documents';
}

/**
 * Sanitizes an external URL to http/https only and normalizes tracking clutter lightly.
 */
export function normalizeResourceUrl(rawUrl) {
  const trimmed = String(rawUrl || '').trim();
  if (!trimmed) return '';
  let candidate = trimmed;
  if (!/^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(candidate)) {
    if (/^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}([/:?#].*)?$/.test(candidate)) {
      candidate = `https://${candidate}`;
    } else {
      return '';
    }
  }
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return '';
    // Strip common ephemeral tracking params without touching functional params (v, list, index, id, etc.)
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'igsh', 'si'].forEach((p) => {
      parsed.searchParams.delete(p);
    });
    return parsed.toString();
  } catch (_) {
    return '';
  }
}

export function extractHostname(rawUrl) {
  const safe = normalizeResourceUrl(rawUrl);
  if (!safe) return '';
  try {
    return new URL(safe).hostname.replace(/^www\./i, '').toLowerCase();
  } catch (_) {
    return '';
  }
}

export function extractYouTubeVideoId(rawUrl) {
  const safe = normalizeResourceUrl(rawUrl);
  if (!safe) return '';
  try {
    const u = new URL(safe);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    if (host === 'youtu.be') {
      return u.pathname.split('/').filter(Boolean)[0] || '';
    }
    if (host.endsWith('youtube.com')) {
      const v = u.searchParams.get('v');
      if (v) return v;
      const parts = u.pathname.split('/').filter(Boolean);
      if (parts[0] === 'shorts' || parts[0] === 'live' || parts[0] === 'embed') {
        return parts[1] || '';
      }
    }
    return '';
  } catch (_) {
    return '';
  }
}

export function extractYouTubePlaylistId(rawUrl) {
  const safe = normalizeResourceUrl(rawUrl);
  if (!safe) return '';
  try {
    const u = new URL(safe);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    if (!host.endsWith('youtube.com') && host !== 'youtu.be') return '';
    const listId = u.searchParams.get('list');
    return listId ? String(listId).trim() : '';
  } catch (_) {
    return '';
  }
}

/**
 * Classifies a URL into platform + suggested Resource bucket + playlist heuristic.
 */
export function classifyResourceUrl(rawUrl, options = {}) {
  const safeUrl = normalizeResourceUrl(rawUrl);
  if (!safeUrl) {
    return {
      url: '',
      platform: 'web',
      suggestedKind: normalizeResourceBucket(options.fallbackKind || 'Documents'),
      resourceType: options.resourceType === 'playlist' ? 'playlist' : 'link',
      playlistId: '',
      videoId: '',
      hostname: '',
    };
  }

  let parsed;
  try {
    parsed = new URL(safeUrl);
  } catch (_) {
    return {
      url: safeUrl,
      platform: 'web',
      suggestedKind: 'Documents',
      resourceType: 'link',
      playlistId: '',
      videoId: '',
      hostname: '',
    };
  }

  const host = parsed.hostname.replace(/^www\./i, '').toLowerCase();
  const path = parsed.pathname.toLowerCase();
  const listId = extractYouTubePlaylistId(safeUrl);
  const videoId = extractYouTubeVideoId(safeUrl);

  if (host === 'youtu.be' || host.endsWith('youtube.com')) {
    const isPlaylist = Boolean(listId) && (path.startsWith('/playlist') || options.preferPlaylist || !videoId);
    const isChannel =
      path.startsWith('/@') ||
      path.startsWith('/channel/') ||
      path.startsWith('/c/') ||
      path.startsWith('/user/');
    return {
      url: safeUrl,
      platform: 'youtube',
      suggestedKind: isChannel ? 'Mentors' : 'Media',
      resourceType: isPlaylist || (Boolean(listId) && Array.isArray(options.items) && options.items.length > 0) ? 'playlist' : 'link',
      playlistId: listId ? `yt:${listId}` : '',
      videoId,
      hostname: host,
    };
  }

  if (host.endsWith('instagram.com') || host === 'instagr.am') {
    const segs = parsed.pathname.split('/').filter(Boolean);
    const isSavedCollection = segs.includes('saved');
    const isMediaItem = ['reel', 'reels', 'p', 'tv', 'stories'].includes((segs[0] || '').toLowerCase());
    const isProfile = segs.length === 1 && !isMediaItem && segs[0] !== 'explore';
    return {
      url: safeUrl,
      platform: 'instagram',
      suggestedKind: isProfile ? 'Mentors' : 'Media',
      resourceType: isSavedCollection || options.resourceType === 'playlist' ? 'playlist' : 'link',
      playlistId: isSavedCollection ? `ig:${segs.join('/')}` : '',
      videoId: isMediaItem ? (segs[1] || '') : '',
      hostname: host,
    };
  }

  if (host.endsWith('facebook.com') || host === 'fb.watch' || host === 'm.facebook.com') {
    const isSavedCollection = path.startsWith('/saved');
    const isVideoOrWatch =
      host === 'fb.watch' ||
      path.startsWith('/reel') ||
      path.startsWith('/watch') ||
      path.includes('/videos');
    const isPost = path.includes('/posts/') || path.includes('/permalink') || path.startsWith('/groups/');
    return {
      url: safeUrl,
      platform: 'facebook',
      suggestedKind: isVideoOrWatch ? 'Media' : isPost ? 'Documents' : 'Mentors',
      resourceType: isSavedCollection || options.resourceType === 'playlist' ? 'playlist' : 'link',
      playlistId: isSavedCollection ? `fb:${parsed.pathname}` : '',
      videoId: '',
      hostname: host,
    };
  }

  if (
    host === 'github.com' ||
    host === 'gitlab.com' ||
    host === 'figma.com' ||
    host === 'codepen.io' ||
    host === 'codesandbox.io' ||
    host === 'replit.com' ||
    host === 'vercel.com' ||
    host === 'npmjs.com'
  ) {
    return {
      url: safeUrl,
      platform: 'web',
      suggestedKind: 'Apps',
      resourceType: options.resourceType === 'playlist' ? 'playlist' : 'link',
      playlistId: '',
      videoId: '',
      hostname: host,
    };
  }

  if (host === 'x.com' || host === 'twitter.com' || (host.endsWith('linkedin.com') && path.startsWith('/in/'))) {
    return {
      url: safeUrl,
      platform: 'web',
      suggestedKind: 'Mentors',
      resourceType: 'link',
      playlistId: '',
      videoId: '',
      hostname: host,
    };
  }

  if (
    host.endsWith('vimeo.com') ||
    host.endsWith('twitch.tv') ||
    host.endsWith('spotify.com') ||
    host.endsWith('soundcloud.com')
  ) {
    return {
      url: safeUrl,
      platform: 'web',
      suggestedKind: 'Media',
      resourceType: options.resourceType === 'playlist' ? 'playlist' : 'link',
      playlistId: '',
      videoId: '',
      hostname: host,
    };
  }

  return {
    url: safeUrl,
    platform: 'web',
    suggestedKind: 'Documents',
    resourceType: options.resourceType === 'playlist' ? 'playlist' : 'link',
    playlistId: '',
    videoId: '',
    hostname: host,
  };
}

/**
 * Normalizes a single episode/item inside a synced playlist resource.
 */
export function normalizePlaylistEpisode(ep, index = 0) {
  if (!ep || typeof ep !== 'object') return null;
  const safeUrl = normalizeResourceUrl(ep.url || ep.link || '');
  const vidFromUrl = safeUrl ? extractYouTubeVideoId(safeUrl) : '';
  const videoId = String(ep.videoId || vidFromUrl || '').trim();
  const title = String(ep.title || ep.name || (safeUrl ? `Item ${index + 1}` : '')).trim();
  if (!title && !safeUrl) return null;
  const id = String(ep.id || (videoId ? `ep-${videoId}` : `ep-${index + 1}-${hashShort(safeUrl || title)}`));
  return {
    id,
    title: title || safeUrl,
    url: safeUrl,
    videoId,
    duration: String(ep.duration || '').trim(),
    done: Boolean(ep.done),
  };
}

function hashShort(str) {
  let h = 2166136261;
  const s = String(str || '');
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(36).slice(0, 7);
}

/**
 * Normalizes a resource record while keeping backward compatibility with legacy records.
 */
export function normalizeResourceRecord(raw, nowTs = Date.now()) {
  if (!raw || typeof raw !== 'object') return null;
  const safeUrl = normalizeResourceUrl(raw.url || raw.link || '');
  const classified = classifyResourceUrl(safeUrl, {
    resourceType: raw.resourceType,
    preferPlaylist: raw.resourceType === 'playlist' || (Array.isArray(raw.items) && raw.items.length > 0),
    items: raw.items,
    fallbackKind: raw.kind,
  });

  const normalizedItems = Array.isArray(raw.items)
    ? raw.items.map((item, idx) => normalizePlaylistEpisode(item, idx)).filter(Boolean)
    : [];

  const isPlaylist =
    raw.resourceType === 'playlist' ||
    Boolean(raw.playlistId) ||
    classified.resourceType === 'playlist' ||
    normalizedItems.length > 0;

  const title = String(raw.title || raw.name || safeUrl || 'Saved Resource').trim().slice(0, 180);
  const kind = raw.kind ? normalizeResourceBucket(raw.kind) : classified.suggestedKind;
  const playlistId = String(raw.playlistId || classified.playlistId || (isPlaylist && safeUrl ? `pl:${hashShort(safeUrl)}` : '')).trim();

  const rawPages = Number(raw.pageCount);
  const pageCount = Number.isFinite(rawPages) && rawPages > 0 ? Math.round(rawPages) : 0;
  const rawSize = Number(raw.fileSizeBytes);
  const fileSizeBytes = Number.isFinite(rawSize) && rawSize > 0 ? Math.round(rawSize) : 0;
  const rawDur = Number(raw.durationSec);
  const rawEl = Number(raw.elapsedSec);

  const record = {
    id: String(raw.id || `r-${nowTs}-${hashShort(safeUrl || title)}`),
    title,
    kind,
    note: String(raw.note || '').trim(),
    done: isPlaylist && normalizedItems.length > 0 ? normalizedItems.every((i) => i.done) : Boolean(raw.done),
    url: safeUrl,
    platform: RESOURCE_PLATFORMS.includes(raw.platform) ? raw.platform : classified.platform,
    resourceType: isPlaylist ? 'playlist' : 'link',
    playlistId,
    linkedMilestoneId: raw.linkedMilestoneId ? String(raw.linkedMilestoneId) : '',
    lastSyncedAt: raw.lastSyncedAt ? String(raw.lastSyncedAt) : isPlaylist ? new Date(nowTs).toISOString() : '',
    savedVia: String(raw.savedVia || 'manual'),
    items: normalizedItems,
  };
  if (pageCount > 0) record.pageCount = pageCount;
  if (raw.docFormat && ['clip', 'binder', 'book'].includes(String(raw.docFormat).toLowerCase())) {
    record.docFormat = String(raw.docFormat).toLowerCase();
  }
  if (raw.fileName) record.fileName = String(raw.fileName).trim();
  if (fileSizeBytes > 0) record.fileSizeBytes = fileSizeBytes;
  if (raw.fileType) record.fileType = String(raw.fileType).trim();
  if (raw.fileUrl) record.fileUrl = String(raw.fileUrl);
  if (Number.isFinite(rawDur) && rawDur > 0) record.durationSec = Math.round(rawDur);
  if (Number.isFinite(rawEl) && rawEl >= 0) record.elapsedSec = Math.round(rawEl);
  return record;
}

/**
 * Builds a flat + path-addressed catalog of all Topics and nested Subtopics (`branches`)
 * so the browser extension popup and overlay pickers can target any depth.
 */
export function buildTopicCatalog(topics) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  const flat = [];

  function walk(node, pathIds, titleTrail, lifeArea, pinned) {
    if (!node || typeof node !== 'object' || node.id == null) return;
    const nextPath = [...pathIds, String(node.id)];
    const nextTrail = [...titleTrail, String(node.title || 'Untitled Topic')];
    const resources = Array.isArray(node.resources) ? node.resources : [];
    const milestones = Array.isArray(node.milestones) ? node.milestones : [];

    flat.push({
      key: nextPath.join('/'),
      id: String(node.id),
      pathIds: nextPath,
      depth: nextPath.length - 1,
      title: String(node.title || 'Untitled Topic'),
      fullLabel: nextTrail.join(' -> '),
      lifeArea: String(node.lifeArea || lifeArea || 'Knowledge'),
      pinned: Boolean(pinned),
      resourceCount: resources.length,
      milestoneCount: milestones.length,
      playlistCount: resources.filter((r) => r && (r.resourceType === 'playlist' || (Array.isArray(r.items) && r.items.length > 0))).length,
    });

    const branches = Array.isArray(node.branches) ? node.branches : [];
    branches.forEach((child) => walk(child, nextPath, nextTrail, node.lifeArea || lifeArea, pinned));
  }

  safeTopics.forEach((t) => walk(t, [], [], t.lifeArea || 'Knowledge', t.pinned));
  return flat;
}

/**
 * Resolves a topic or nested subtopic node by `pathIds` array, `topicKey` ("1/b-101"), or title.
 */
export function resolveTargetTopicNode(topics, target = {}) {
  const safeTopics = Array.isArray(topics) ? topics : [];
  const pathIds = Array.isArray(target.pathIds)
    ? target.pathIds.map(String)
    : typeof target.topicKey === 'string' && target.topicKey.trim()
      ? target.topicKey.split('/').map((s) => s.trim()).filter(Boolean)
      : target.topicId != null
        ? [String(target.topicId)]
        : [];

  if (pathIds.length > 0) {
    const root = safeTopics.find((t) => String(t.id) === pathIds[0]);
    if (root) {
      let cur = root;
      const resolvedPath = [String(root.id)];
      for (let i = 1; i < pathIds.length; i++) {
        const branch = Array.isArray(cur.branches)
          ? cur.branches.find((b) => String(b.id) === pathIds[i])
          : null;
        if (!branch) return null;
        cur = branch;
        resolvedPath.push(String(branch.id));
      }
      return { rootTopic: root, node: cur, pathIds: resolvedPath };
    }
  }

  const wantedTitle = String(target.topicTitle || '').trim().toLowerCase();
  if (wantedTitle) {
    const catalog = buildTopicCatalog(safeTopics);
    const match = catalog.find((entry) => entry.title.toLowerCase() === wantedTitle || entry.fullLabel.toLowerCase() === wantedTitle);
    if (match) {
      return resolveTargetTopicNode(safeTopics, { pathIds: match.pathIds });
    }
  }

  return null;
}

/**
 * Two-way sync between a Playlist Resource and its linked Milestone Module so checking
 * episodes in either tab updates Topic XP & Levels without losing user progress.
 */
export function syncPlaylistToLinkedMilestone(topicNode, resourceId, direction = 'playlist', nowTs = Date.now()) {
  if (!topicNode || typeof topicNode !== 'object') return null;
  if (!Array.isArray(topicNode.resources)) topicNode.resources = [];
  if (!Array.isArray(topicNode.milestones)) topicNode.milestones = [];

  const resource = topicNode.resources.find((r) => String(r.id) === String(resourceId));
  if (!resource || resource.resourceType !== 'playlist' || !Array.isArray(resource.items) || resource.items.length === 0) {
    return null;
  }

  let mod = topicNode.milestones.find(
    (m) =>
      (resource.linkedMilestoneId && String(m.id) === String(resource.linkedMilestoneId)) ||
      (m.linkedResourceId && String(m.linkedResourceId) === String(resource.id))
  );

  if (direction === 'milestone' && mod && Array.isArray(mod.lessons)) {
    const lessonByKey = new Map();
    mod.lessons.forEach((l) => {
      if (l.linkedEpisodeId) lessonByKey.set(String(l.linkedEpisodeId), l);
      if (l.url) lessonByKey.set(normalizeResourceUrl(l.url), l);
      lessonByKey.set(String(l.title || '').trim().toLowerCase(), l);
    });

    resource.items.forEach((ep) => {
      const matched =
        lessonByKey.get(String(ep.id)) ||
        (ep.url ? lessonByKey.get(normalizeResourceUrl(ep.url)) : null) ||
        lessonByKey.get(String(ep.title || '').trim().toLowerCase());
      if (matched) {
        ep.done = Boolean(matched.done);
      }
    });
    resource.done = resource.items.every((ep) => ep.done);
    mod.done = mod.lessons.length > 0 && mod.lessons.every((l) => l.done);
    return { resource, milestone: mod };
  }

  // Direction: playlist -> milestone (preserve existing done flags if matching lesson exists)
  const existingDoneByKey = new Map();
  if (mod && Array.isArray(mod.lessons)) {
    mod.lessons.forEach((l) => {
      if (l.linkedEpisodeId) existingDoneByKey.set(String(l.linkedEpisodeId), Boolean(l.done));
      if (l.url) existingDoneByKey.set(normalizeResourceUrl(l.url), Boolean(l.done));
      existingDoneByKey.set(String(l.title || '').trim().toLowerCase(), Boolean(l.done));
    });
  }

  const nextModuleId = mod ? String(mod.id) : String(resource.linkedMilestoneId || `m-pl-${nowTs}-${hashShort(resource.id)}`);
  resource.linkedMilestoneId = nextModuleId;

  const nextLessons = resource.items.map((ep, idx) => {
    const epKeyUrl = ep.url ? normalizeResourceUrl(ep.url) : '';
    const epDone =
      typeof ep.done === 'boolean' && ep.done
        ? true
        : Boolean(
            existingDoneByKey.get(String(ep.id)) ||
              (epKeyUrl && existingDoneByKey.get(epKeyUrl)) ||
              existingDoneByKey.get(String(ep.title || '').trim().toLowerCase()) ||
              ep.done
          );
    ep.done = epDone;
    return {
      id: `l-${nextModuleId}-${ep.id || idx + 1}`,
      title: ep.title,
      url: ep.url || '',
      linkedEpisodeId: String(ep.id),
      done: epDone,
    };
  });

  if (!mod) {
    mod = {
      id: nextModuleId,
      title: resource.title,
      linkedResourceId: String(resource.id),
      linkedUrl: resource.url || '',
      done: nextLessons.length > 0 && nextLessons.every((l) => l.done),
      lessons: nextLessons,
    };
    topicNode.milestones.push(mod);
  } else {
    mod.title = resource.title;
    mod.linkedResourceId = String(resource.id);
    mod.linkedUrl = resource.url || '';
    mod.lessons = nextLessons;
    mod.done = nextLessons.length > 0 && nextLessons.every((l) => l.done);
  }

  resource.done = resource.items.length > 0 && resource.items.every((ep) => ep.done);
  return { resource, milestone: mod };
}

/**
 * Inserts or merges a single resource or full playlist into `topicNode.resources`,
 * preserving completed episode state and keeping the linked Milestone module synced.
 */
export function upsertTopicResourceEntry(topicNode, payload, options = {}) {
  if (!topicNode || typeof topicNode !== 'object') return null;
  if (!Array.isArray(topicNode.resources)) topicNode.resources = [];
  if (!Array.isArray(topicNode.milestones)) topicNode.milestones = [];

  const nowTs = Number(options.nowTs || Date.now());
  const normalized = normalizeResourceRecord(payload, nowTs);
  if (!normalized) return null;

  const existing = topicNode.resources.find((r) => {
    if (!r) return false;
    if (normalized.resourceType === 'playlist' && normalized.playlistId && r.playlistId === normalized.playlistId) {
      return true;
    }
    if (normalized.url && r.url && normalizeResourceUrl(r.url) === normalized.url) {
      return true;
    }
    if (!normalized.url && !r.url && String(r.title || '').trim().toLowerCase() === normalized.title.toLowerCase()) {
      return true;
    }
    return false;
  });

  if (existing) {
    if (normalized.note && !existing.note) {
      existing.note = normalized.note;
    } else if (normalized.note && existing.note !== normalized.note && options.overwriteNote) {
      existing.note = normalized.note;
    }
    if (normalized.url && !existing.url) {
      existing.url = normalized.url;
    }
    if (normalized.pageCount) {
      existing.pageCount = normalized.pageCount;
    }
    if (normalized.docFormat) {
      existing.docFormat = normalized.docFormat;
    }
    if (normalized.fileName) {
      existing.fileName = normalized.fileName;
      if (normalized.fileSizeBytes) existing.fileSizeBytes = normalized.fileSizeBytes;
      if (normalized.fileType) existing.fileType = normalized.fileType;
      if (normalized.fileUrl) existing.fileUrl = normalized.fileUrl;
    }

    let addedCount = 0;
    if (normalized.resourceType === 'playlist' && normalized.items.length > 0) {
      existing.resourceType = 'playlist';
      existing.playlistId = existing.playlistId || normalized.playlistId;
      existing.platform = normalized.platform || existing.platform;
      existing.lastSyncedAt = new Date(nowTs).toISOString();
      if (normalized.title && normalized.title !== normalized.url) {
        existing.title = normalized.title;
      }

      if (!Array.isArray(existing.items)) existing.items = [];
      const byUrl = new Map();
      const byVideoId = new Map();
      existing.items.forEach((it) => {
        if (it.url) byUrl.set(normalizeResourceUrl(it.url), it);
        if (it.videoId) byVideoId.set(String(it.videoId), it);
      });

      const mergedItems = [];
      const seenExisting = new Set();

      normalized.items.forEach((incomingEp) => {
        const match =
          (incomingEp.videoId && byVideoId.get(String(incomingEp.videoId))) ||
          (incomingEp.url && byUrl.get(normalizeResourceUrl(incomingEp.url)));
        if (match) {
          seenExisting.add(match);
          mergedItems.push({
            ...match,
            title: incomingEp.title || match.title,
            url: incomingEp.url || match.url,
            duration: incomingEp.duration || match.duration,
            done: Boolean(match.done),
          });
        } else {
          addedCount += 1;
          mergedItems.push({ ...incomingEp, done: false });
        }
      });

      // Preserve any previously captured episodes no longer returned at top of DOM pagination
      existing.items.forEach((oldEp) => {
        if (!seenExisting.has(oldEp)) mergedItems.push(oldEp);
      });

      existing.items = mergedItems;
      existing.done = existing.items.length > 0 && existing.items.every((ep) => ep.done);
      syncPlaylistToLinkedMilestone(topicNode, existing.id, 'playlist', nowTs);
    }

    return { action: addedCount > 0 ? 'updated' : 'duplicate', resource: existing, addedCount };
  }

  topicNode.resources.unshift(normalized);
  if (normalized.resourceType === 'playlist' && normalized.items.length > 0) {
    syncPlaylistToLinkedMilestone(topicNode, normalized.id, 'playlist', nowTs);
  }
  return {
    action: 'added',
    resource: normalized,
    addedCount: normalized.items.length,
  };
}

/**
 * Ingests a batch of external capture payloads (from Extension PC Bridge, Drive Inbox, or Android Share)
 * into `topics`, optionally creating missing root topics or subtopics on demand.
 */
export function ingestExternalResourceEntries(topics, entries, options = {}) {
  if (!Array.isArray(topics)) return { processedIds: [], added: 0, updated: 0, duplicate: 0, createdTopics: 0, skipped: 0 };
  const list = Array.isArray(entries) ? entries : [];
  const processedIds = [];
  let added = 0;
  let updated = 0;
  let duplicate = 0;
  let createdTopics = 0;
  let skipped = 0;
  const nowBase = Number(options.nowTs || Date.now());
  const todayKey = options.todayKey || new Date(nowBase).toISOString().slice(0, 10);

  list.forEach((entry, idx) => {
    if (!entry || typeof entry !== 'object') {
      skipped += 1;
      return;
    }
    const nowTs = nowBase + idx;
    let resolved = resolveTargetTopicNode(topics, {
      pathIds: entry.pathIds,
      topicKey: entry.topicKey,
      topicId: entry.topicId,
      topicTitle: entry.topicTitle,
    });

    const existingRootIds = new Set(topics.map((t) => String(t?.id)));
    if (!resolved && entry.createTopicTitle) {
      const newTitle = String(entry.createTopicTitle).trim().slice(0, 80);
      if (newTitle) {
        const existingByName = resolveTargetTopicNode(topics, { topicTitle: newTitle });
        if (existingByName) {
          resolved = existingByName;
        } else {
          let uniqueTopicId = nowTs;
          while (existingRootIds.has(String(uniqueTopicId))) uniqueTopicId += 1;
          existingRootIds.add(String(uniqueTopicId));
          const newTopic = {
            id: uniqueTopicId,
            title: newTitle,
            lifeArea: String(entry.createLifeArea || 'Knowledge'),
            createdAt: todayKey,
            pinned: true,
            branches: [],
            milestones: [],
            achievements: [],
            resources: [],
          };
          topics.unshift(newTopic);
          createdTopics += 1;
          resolved = { rootTopic: newTopic, node: newTopic, pathIds: [String(newTopic.id)] };
        }
      }
    }

    if (resolved && entry.createBranchTitle) {
      const branchTitle = String(entry.createBranchTitle).trim().slice(0, 80);
      if (branchTitle) {
        if (!Array.isArray(resolved.node.branches)) resolved.node.branches = [];
        const existingBranch = resolved.node.branches.find(
          (b) => String(b.title || '').trim().toLowerCase() === branchTitle.toLowerCase()
        );
        if (existingBranch) {
          resolved = {
            rootTopic: resolved.rootTopic,
            node: existingBranch,
            pathIds: [...resolved.pathIds, String(existingBranch.id)],
          };
        } else {
          const siblingBranchIds = new Set(resolved.node.branches.map((b) => String(b?.id)));
          let branchId = `b-${nowTs}`;
          let bump = 1;
          while (siblingBranchIds.has(branchId)) {
            branchId = `b-${nowTs}-${bump++}`;
          }
          const branch = {
            id: branchId,
            title: branchTitle,
            lifeArea: resolved.rootTopic.lifeArea || 'Knowledge',
            createdAt: todayKey,
            tier: 1,
            status: 'unlocked',
            xp: 75,
            drills: [],
            milestones: [],
            branches: [],
            achievements: [],
            resources: [],
          };
          resolved.node.branches.push(branch);
          resolved = {
            rootTopic: resolved.rootTopic,
            node: branch,
            pathIds: [...resolved.pathIds, String(branch.id)],
          };
        }
      }
    }

    if (!resolved) {
      skipped += 1;
      return;
    }

    const res = upsertTopicResourceEntry(resolved.node, entry, { nowTs });
    if (res) {
      if (entry.inboxId != null) processedIds.push(String(entry.inboxId));
      else if (entry.id != null) processedIds.push(String(entry.id));
      if (res.action === 'added') added += 1;
      else if (res.action === 'updated') updated += 1;
      else duplicate += 1;
    } else {
      skipped += 1;
    }
  });

  return { processedIds, added, updated, duplicate, createdTopics, skipped };
}

if (typeof window !== 'undefined') {
  window.TopicResourcesLogic = {
    RESOURCE_BUCKETS,
    RESOURCE_PLATFORMS,
    normalizeResourceBucket,
    normalizeResourceUrl,
    extractHostname,
    extractYouTubeVideoId,
    extractYouTubePlaylistId,
    classifyResourceUrl,
    normalizePlaylistEpisode,
    normalizeResourceRecord,
    buildTopicCatalog,
    resolveTargetTopicNode,
    syncPlaylistToLinkedMilestone,
    upsertTopicResourceEntry,
    ingestExternalResourceEntries,
  };
}
