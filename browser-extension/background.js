import './shared.js';

const {
  extApi,
  BRIDGE_BASES,
  GOOGLE_OAUTH_CLIENT_ID,
  DEFAULT_CATALOG,
  normalizeExtUrl,
  classifyPageUrl,
  storageGet,
  storageSet,
} = globalThis.StructuredExtShared;

const LINKS_INBOX_FILENAME = 'structured-links-inbox.json';
const TOPICS_INDEX_FILENAME = 'structured-topics-index.json';
const SYNC_ALARM_NAME = 'structured-playlist-sync';

let activeBridgeBase = BRIDGE_BASES[0];

async function findWorkingBridgeBase() {
  for (const base of BRIDGE_BASES) {
    try {
      const controller = new AbortController();
      const t = setTimeout(() => controller.abort(), 1100);
      const res = await fetch(`${base}/api/extension/ping`, { signal: controller.signal, cache: 'no-store' });
      clearTimeout(t);
      if (res.ok) {
        const info = await res.json();
        activeBridgeBase = base;
        return { base, info };
      }
    } catch (_) {}
  }
  return null;
}

async function getExtState() {
  const stored = await storageGet([
    'mode',
    'hunterTarget',
    'recentTopicKeys',
    'topicsCatalog',
    'offlineQueue',
    'trackedPlaylists',
    'hunterCount',
    'driveToken',
    'driveTokenExpiresAt',
    'driveUserEmail',
  ]);
  return {
    mode: stored.mode === 'hunter' ? 'hunter' : 'gatherer',
    hunterTarget: stored.hunterTarget || { topicKey: '', fullLabel: '' },
    recentTopicKeys: Array.isArray(stored.recentTopicKeys) ? stored.recentTopicKeys : [],
    topicsCatalog: Array.isArray(stored.topicsCatalog) && stored.topicsCatalog.length > 0 ? stored.topicsCatalog : DEFAULT_CATALOG,
    offlineQueue: Array.isArray(stored.offlineQueue) ? stored.offlineQueue : [],
    trackedPlaylists: Array.isArray(stored.trackedPlaylists) ? stored.trackedPlaylists : [],
    hunterCount: Number(stored.hunterCount || 0),
    driveToken: stored.driveToken && Number(stored.driveTokenExpiresAt || 0) > Date.now() ? stored.driveToken : '',
    driveUserEmail: stored.driveUserEmail || '',
  };
}

async function updateBadge() {
  const st = await getExtState();
  try {
    if (st.mode === 'hunter' && st.hunterTarget?.topicKey) {
      extApi.action.setBadgeText({ text: st.hunterCount > 0 ? `H${st.hunterCount}` : 'H' });
      extApi.action.setBadgeBackgroundColor({ color: '#F28B82' });
    } else if (st.offlineQueue.length > 0) {
      extApi.action.setBadgeText({ text: String(st.offlineQueue.length) });
      extApi.action.setBadgeBackgroundColor({ color: '#F6C244' });
    } else {
      extApi.action.setBadgeText({ text: '' });
    }
  } catch (_) {}
}

async function launchGoogleDriveSignIn() {
  const redirectUrl = extApi.identity.getRedirectURL();
  const scope = [
    'https://www.googleapis.com/auth/drive.file',
    'https://www.googleapis.com/auth/drive.readonly',
    'https://www.googleapis.com/auth/userinfo.email',
  ].join(' ');
  const authUrl =
    'https://accounts.google.com/o/oauth2/v2/auth?' +
    new URLSearchParams({
      client_id: GOOGLE_OAUTH_CLIENT_ID,
      response_type: 'token',
      redirect_uri: redirectUrl,
      scope,
      prompt: 'consent',
    }).toString();

  const finalUrl = await new Promise((resolve, reject) => {
    extApi.identity.launchWebAuthFlow({ url: authUrl, interactive: true }, (cbUrl) => {
      if (extApi.runtime.lastError) {
        reject(new Error(extApi.runtime.lastError.message));
      } else if (!cbUrl) {
        reject(new Error('Google sign-in canceled.'));
      } else {
        resolve(cbUrl);
      }
    });
  });

  const hash = new URL(finalUrl).hash.replace(/^#/, '');
  const params = new URLSearchParams(hash);
  const accessToken = params.get('access_token');
  const expiresIn = Number(params.get('expires_in') || 3600);
  if (!accessToken) {
    throw new Error('No Google access token returned.');
  }

  let email = '';
  try {
    const uRes = await fetch('https://www.googleapis.com/oauth2/v2/userinfo', {
      headers: { Authorization: `Bearer ${accessToken}` },
    });
    if (uRes.ok) {
      const uJson = await uRes.json();
      email = uJson.email || '';
    }
  } catch (_) {}

  await storageSet({
    driveToken: accessToken,
    driveTokenExpiresAt: Date.now() + Math.max(60, expiresIn - 60) * 1000,
    driveUserEmail: email,
  });
  return { connected: true, email };
}

async function driveJsonRequest(token, filename, method = 'GET', bodyObj = null) {
  const escaped = filename.replace(/'/g, "\\'");
  const qUrl =
    'https://www.googleapis.com/drive/v3/files?' +
    new URLSearchParams({
      q: `name = '${escaped}' and trashed = false`,
      fields: 'files(id,name,modifiedTime)',
      orderBy: 'modifiedTime desc',
      pageSize: '2',
    }).toString();

  const searchRes = await fetch(qUrl, { headers: { Authorization: `Bearer ${token}` } });
  if (searchRes.status === 401) {
    await storageSet({ driveToken: '', driveTokenExpiresAt: 0 });
    throw new Error('DRIVE_TOKEN_EXPIRED');
  }
  const searchData = await searchRes.json();
  const existing = Array.isArray(searchData?.files) && searchData.files[0] ? searchData.files[0] : null;

  if (method === 'GET') {
    if (!existing?.id) return null;
    const mediaRes = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(existing.id)}?alt=media`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    return mediaRes.ok ? await mediaRes.json() : null;
  }

  const boundary = 'ext_drive_' + Date.now();
  const metadata = { name: filename, mimeType: 'application/json' };
  const multipart =
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${JSON.stringify(metadata)}\r\n` +
    `--${boundary}\r\nContent-Type: application/json\r\n\r\n${JSON.stringify(bodyObj, null, 2)}\r\n--${boundary}--`;
  const endpoint = existing?.id
    ? `https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(existing.id)}?uploadType=multipart&fields=id,name`
    : 'https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name';

  const upRes = await fetch(endpoint, {
    method: existing?.id ? 'PATCH' : 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: multipart,
  });
  return upRes.ok ? await upRes.json() : null;
}

async function refreshTopicsFromAppAndDrive() {
  const st = await getExtState();
  const bridge = await findWorkingBridgeBase();
  let catalog = st.topicsCatalog;
  let source = 'cached';

  if (bridge) {
    try {
      const res = await fetch(`${bridge.base}/api/extension/topics`, { cache: 'no-store' });
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data?.catalog) && data.catalog.length > 0) {
          catalog = data.catalog;
          source = 'pc-bridge';
          await storageSet({ topicsCatalog: catalog });
        }
      }
    } catch (_) {}
  } else if (st.driveToken) {
    try {
      const driveCat = await driveJsonRequest(st.driveToken, TOPICS_INDEX_FILENAME, 'GET');
      if (Array.isArray(driveCat?.catalog) && driveCat.catalog.length > 0) {
        catalog = driveCat.catalog;
        source = 'google-drive';
        await storageSet({ topicsCatalog: catalog });
      }
    } catch (_) {}
  }
  return { catalog, source, bridgeConnected: Boolean(bridge) };
}

async function pushEntriesToTargets(entries) {
  const st = await getExtState();
  const list = Array.isArray(entries) ? entries : [entries];
  let pcSent = false;
  let driveSent = false;

  const bridge = await findWorkingBridgeBase();
  if (bridge) {
    try {
      const res = await fetch(`${bridge.base}/api/extension/resources`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ entries: list }),
      });
      if (res.ok) pcSent = true;
    } catch (_) {}
  }

  if (st.driveToken) {
    try {
      const existing = (await driveJsonRequest(st.driveToken, LINKS_INBOX_FILENAME, 'GET')) || { entries: [] };
      const merged = Array.isArray(existing.entries) ? [...existing.entries] : [];
      const seenIds = new Set(merged.map((x) => String(x.inboxId)));
      list.forEach((entry) => {
        if (!seenIds.has(String(entry.inboxId))) merged.push(entry);
      });
      await driveJsonRequest(st.driveToken, LINKS_INBOX_FILENAME, 'PUT', {
        entries: merged,
        updatedAt: new Date().toISOString(),
      });
      driveSent = true;
    } catch (_) {}
  }

  if (!pcSent && !driveSent) {
    const nextQueue = [...st.offlineQueue, ...list];
    await storageSet({ offlineQueue: nextQueue });
    await updateBadge();
    return { status: 'queued', pcSent, driveSent, queuedCount: nextQueue.length };
  }

  // If saved directly to Drive without PC connected, still queue for PC pickup unless PC sent
  if (!pcSent && driveSent) {
    const nextQueue = [...st.offlineQueue, ...list.map((x) => ({ ...x, _driveAlreadySent: true }))];
    await storageSet({ offlineQueue: nextQueue });
  }

  await updateBadge();
  return { status: 'synced', pcSent, driveSent, queuedCount: 0 };
}

async function flushOfflineQueue() {
  const st = await getExtState();
  if (st.offlineQueue.length === 0) return { flushed: 0, remaining: 0 };

  const bridge = await findWorkingBridgeBase();
  if (!bridge && !st.driveToken) return { flushed: 0, remaining: st.offlineQueue.length };

  const remaining = [];
  let flushed = 0;

  for (const item of st.offlineQueue) {
    let sentThis = false;
    if (bridge) {
      try {
        const res = await fetch(`${bridge.base}/api/extension/resources`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item),
        });
        if (res.ok) sentThis = true;
      } catch (_) {}
    }
    if (!item._driveAlreadySent && st.driveToken) {
      try {
        const existing = (await driveJsonRequest(st.driveToken, LINKS_INBOX_FILENAME, 'GET')) || { entries: [] };
        const merged = Array.isArray(existing.entries) ? [...existing.entries, item] : [item];
        await driveJsonRequest(st.driveToken, LINKS_INBOX_FILENAME, 'PUT', {
          entries: merged,
          updatedAt: new Date().toISOString(),
        });
        if (!bridge) {
          item._driveAlreadySent = true;
        }
      } catch (_) {}
    }
    if (sentThis) {
      flushed += 1;
    } else {
      remaining.push(item);
    }
  }

  await storageSet({ offlineQueue: remaining });
  await updateBadge();
  return { flushed, remaining: remaining.length };
}

async function handleSaveResourceRequest(payload) {
  const st = await getExtState();
  const targetKeys = Array.isArray(payload.topicKeys) && payload.topicKeys.length > 0
    ? payload.topicKeys
    : payload.topicKey
      ? [payload.topicKey]
      : payload.createTopicTitle
        ? ['__new__']
        : [];

  const baseInfo = classifyPageUrl(payload.url || '', {
    preferPlaylist: payload.resourceType === 'playlist' || (Array.isArray(payload.items) && payload.items.length > 0),
  });

  const entries = targetKeys.map((key, idx) => ({
    inboxId: `ext-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
    topicKey: key === '__new__' ? '' : String(key),
    createTopicTitle: key === '__new__' ? String(payload.createTopicTitle || '').trim() : '',
    createLifeArea: payload.createLifeArea || 'Knowledge',
    createBranchTitle: String(payload.createBranchTitle || '').trim(),
    title: String(payload.title || baseInfo.hostname || 'Saved Link').trim(),
    url: normalizeExtUrl(payload.url || ''),
    kind: payload.kind || baseInfo.suggestedKind,
    note: String(payload.note || '').trim(),
    platform: payload.platform || baseInfo.platform,
    resourceType:
      payload.saveAsPlaylist && (baseInfo.playlistId || (Array.isArray(payload.items) && payload.items.length > 0))
        ? 'playlist'
        : baseInfo.resourceType,
    playlistId: payload.playlistId || baseInfo.playlistId,
    items: Array.isArray(payload.items) ? payload.items : [],
    savedVia: payload.savedVia || st.mode,
  }));

  // Remember recent topics & track playlists for background auto-sync
  const nextRecent = [...new Set([...targetKeys.filter((k) => k !== '__new__'), ...st.recentTopicKeys])].slice(0, 6);
  const nextTracked = [...st.trackedPlaylists];
  entries.forEach((en) => {
    if (en.resourceType === 'playlist' && en.platform === 'youtube' && en.url) {
      const idx = nextTracked.findIndex((p) => p.playlistId === en.playlistId && p.topicKey === en.topicKey);
      const record = {
        playlistId: en.playlistId,
        url: en.url,
        title: en.title,
        topicKey: en.topicKey,
        lastSyncedAt: new Date().toISOString(),
      };
      if (idx >= 0) nextTracked[idx] = record;
      else nextTracked.push(record);
    }
  });

  await storageSet({
    recentTopicKeys: nextRecent,
    trackedPlaylists: nextTracked,
    hunterCount: payload.savedVia === 'hunter' ? st.hunterCount + 1 : st.hunterCount,
  });

  return pushEntriesToTargets(entries);
}

async function syncAllTrackedPlaylists() {
  const st = await getExtState();
  const bridge = await findWorkingBridgeBase();
  if (!bridge || st.trackedPlaylists.length === 0) return { synced: 0 };

  let syncedCount = 0;
  for (const pl of st.trackedPlaylists) {
    try {
      const res = await fetch(`${bridge.base}/api/extension/sync-youtube-playlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: pl.url }),
      });
      if (!res.ok) continue;
      const data = await res.json();
      if (Array.isArray(data?.items) && data.items.length > 0) {
        await pushEntriesToTargets([
          {
            inboxId: `sync-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            topicKey: pl.topicKey,
            title: data.title || pl.title,
            url: pl.url,
            kind: 'Media',
            platform: 'youtube',
            resourceType: 'playlist',
            playlistId: data.playlistId || pl.playlistId,
            items: data.items,
            savedVia: 'auto-sync',
          },
        ]);
        syncedCount += 1;
      }
    } catch (_) {}
  }
  return { synced: syncedCount };
}

function setupContextMenus() {
  try {
    extApi.contextMenus.removeAll(() => {
      extApi.contextMenus.create({
        id: 'structured-save-page',
        title: 'Save page / playlist to Structured Topic',
        contexts: ['page', 'selection'],
      });
      extApi.contextMenus.create({
        id: 'structured-save-link',
        title: 'Save link to Structured Topic',
        contexts: ['link'],
      });
    });
  } catch (_) {}
}

extApi.runtime.onInstalled.addListener(() => {
  setupContextMenus();
  extApi.alarms.create(SYNC_ALARM_NAME, { periodInMinutes: 30 });
  void updateBadge();
});

extApi.runtime.onStartup?.addListener(() => {
  void flushOfflineQueue();
  void updateBadge();
});

extApi.alarms.onAlarm.addListener((alarm) => {
  if (alarm?.name === SYNC_ALARM_NAME) {
    void flushOfflineQueue();
    void syncAllTrackedPlaylists();
  }
});

async function triggerTabCapture(tab, linkUrlOverride = '', selectionText = '') {
  if (!tab?.id) return;
  const st = await getExtState();
  const targetUrl = linkUrlOverride || tab.url || '';
  if (!normalizeExtUrl(targetUrl)) return;

  // Ask content script on the tab to scrape any playlist/collection DOM and show checklist (Gatherer) or instant capture (Hunter)
  try {
    await new Promise((resolve) => {
      extApi.tabs.sendMessage(
        tab.id,
        {
          type: 'TRIGGER_QUICK_SAVE',
          mode: st.mode,
          hunterTarget: st.hunterTarget,
          topicsCatalog: st.topicsCatalog,
          recentTopicKeys: st.recentTopicKeys,
          linkUrlOverride: linkUrlOverride || '',
          selectionText: selectionText || '',
        },
        () => resolve(true)
      );
    });
  } catch (_) {
    // Restricted page fallback (save directly in Hunter mode)
    if (st.mode === 'hunter' && st.hunterTarget?.topicKey) {
      await handleSaveResourceRequest({
        topicKey: st.hunterTarget.topicKey,
        title: tab.title || targetUrl,
        url: targetUrl,
        note: selectionText,
        saveAsPlaylist: true,
        savedVia: 'hunter',
      });
    }
  }
}

extApi.contextMenus.onClicked.addListener((info, tab) => {
  if (info.menuItemId === 'structured-save-page' || info.menuItemId === 'structured-save-link') {
    void triggerTabCapture(tab, info.linkUrl || '', info.selectionText || '');
  }
});

extApi.commands.onCommand.addListener(async (command) => {
  const tabs = await new Promise((resolve) => extApi.tabs.query({ active: true, currentWindow: true }, resolve));
  const activeTab = Array.isArray(tabs) ? tabs[0] : null;
  if (command === 'quick-save-topic') {
    await triggerTabCapture(activeTab);
  } else if (command === 'toggle-hunter-mode') {
    const st = await getExtState();
    const nextMode = st.mode === 'hunter' ? 'gatherer' : 'hunter';
    await storageSet({ mode: nextMode });
    await updateBadge();
    if (activeTab?.id) {
      extApi.tabs.sendMessage(activeTab.id, { type: 'MODE_UPDATED', mode: nextMode, hunterTarget: st.hunterTarget }, () => {});
    }
  }
});

extApi.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    if (!msg || !msg.type) return sendResponse({ ok: false });

    if (msg.type === 'GET_STATE') {
      const refreshed = await refreshTopicsFromAppAndDrive();
      await flushOfflineQueue();
      const st = await getExtState();
      return sendResponse({ ok: true, ...st, ...refreshed });
    }

    if (msg.type === 'SET_MODE') {
      const nextMode = msg.mode === 'hunter' ? 'hunter' : 'gatherer';
      const patch = { mode: nextMode };
      if (msg.hunterTarget) patch.hunterTarget = msg.hunterTarget;
      if (nextMode === 'gatherer') patch.hunterCount = 0;
      await storageSet(patch);
      await updateBadge();
      const bridge = await findWorkingBridgeBase();
      if (bridge && msg.hunterTarget) {
        fetch(`${bridge.base}/api/extension/hunter`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            enabled: nextMode === 'hunter' && Boolean(msg.hunterTarget.topicKey),
            topicKey: msg.hunterTarget.topicKey || '',
            fullLabel: msg.hunterTarget.fullLabel || '',
          }),
        }).catch(() => {});
      }
      return sendResponse({ ok: true, ...(await getExtState()) });
    }

    if (msg.type === 'SAVE_RESOURCE') {
      const result = await handleSaveResourceRequest(msg.payload || {});
      return sendResponse({ ok: true, result, ...(await getExtState()) });
    }

    if (msg.type === 'CONNECT_DRIVE') {
      try {
        const res = await launchGoogleDriveSignIn();
        await refreshTopicsFromAppAndDrive();
        await flushOfflineQueue();
        return sendResponse({ ok: true, ...res });
      } catch (err) {
        return sendResponse({ ok: false, error: err?.message || 'Google Drive sign-in failed.' });
      }
    }

    if (msg.type === 'SYNC_NOW') {
      const refreshed = await refreshTopicsFromAppAndDrive();
      const flushed = await flushOfflineQueue();
      const pl = await syncAllTrackedPlaylists();
      return sendResponse({ ok: true, ...refreshed, flushed, pl, ...(await getExtState()) });
    }

    return sendResponse({ ok: false });
  })();
  return true;
});
