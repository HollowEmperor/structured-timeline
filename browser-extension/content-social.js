(function initStructuredContentSocial() {
  const { extApi, normalizeExtUrl, classifyPageUrl } = globalThis.StructuredExtShared;

  const PILL_ID = 'structured-topic-pill';
  const POPOVER_ID = 'structured-topic-popover';
  const TOAST_ID = 'structured-topic-toast';

  let cachedState = {
    mode: 'gatherer',
    hunterTarget: { topicKey: '', fullLabel: '' },
    topicsCatalog: [],
    recentTopicKeys: [],
  };

  function sendBg(msg) {
    return new Promise((resolve) => {
      try {
        extApi.runtime.sendMessage(msg, (resp) => resolve(resp || { ok: false }));
      } catch (_) {
        resolve({ ok: false });
      }
    });
  }

  function showToast(text, tone = 'ok') {
    document.getElementById(TOAST_ID)?.remove();
    const toast = document.createElement('div');
    toast.id = TOAST_ID;
    toast.style.borderColor = tone === 'warn' ? '#F6C244' : '#F28B82';
    toast.textContent = text;
    document.documentElement.appendChild(toast);
    setTimeout(() => toast.remove(), 3400);
  }

  function scrapeYouTubePlaylistItems() {
    const items = [];
    const seenUrls = new Set();
    const selectors = [
      'ytd-playlist-video-renderer',
      'ytd-playlist-panel-video-renderer',
      'ytd-grid-video-renderer',
    ];
    selectors.forEach((sel) => {
      document.querySelectorAll(sel).forEach((row) => {
        const linkEl = row.querySelector('a#video-title, a#wc-endpoint');
        const href = linkEl?.href || '';
        const cleanUrl = normalizeExtUrl(href);
        if (!cleanUrl || seenUrls.has(cleanUrl)) return;
        const titleEl = row.querySelector('#video-title');
        const title = String(titleEl?.textContent || linkEl?.getAttribute('title') || '').trim();
        const durEl = row.querySelector('ytd-thumbnail-overlay-time-status-renderer, span.ytd-thumbnail-overlay-time-status-renderer');
        const duration = String(durEl?.textContent || '').trim();
        if (title) {
          seenUrls.add(cleanUrl);
          items.push({ title, url: cleanUrl, duration });
        }
      });
    });
    return items;
  }

  function scrapeInstagramVisibleCollection() {
    const items = [];
    const seen = new Set();
    document.querySelectorAll('a[href*="/reel/"], a[href*="/p/"]').forEach((a) => {
      const cleanUrl = normalizeExtUrl(a.href);
      if (!cleanUrl || seen.has(cleanUrl)) return;
      seen.add(cleanUrl);
      const img = a.querySelector('img');
      const alt = String(img?.alt || '').trim();
      const segs = new URL(cleanUrl).pathname.split('/').filter(Boolean);
      const fallback = segs[1] ? `Instagram ${segs[0]} (${segs[1].slice(0, 8)})` : 'Instagram Post';
      items.push({
        title: alt ? alt.slice(0, 90) : fallback,
        url: cleanUrl,
      });
    });
    return items.slice(0, 60);
  }

  function scrapeFacebookVisibleCollection() {
    const items = [];
    const seen = new Set();
    document.querySelectorAll('a[href*="/reel/"], a[href*="/watch"], a[href*="/videos/"], a[href*="/posts/"]').forEach((a) => {
      const cleanUrl = normalizeExtUrl(a.href);
      if (!cleanUrl || seen.has(cleanUrl)) return;
      seen.add(cleanUrl);
      const txt = String(a.getAttribute('aria-label') || a.textContent || '').trim();
      items.push({
        title: txt ? txt.slice(0, 90) : 'Facebook Saved Clip',
        url: cleanUrl,
      });
    });
    return items.slice(0, 60);
  }

  function extractPageCaptureMeta(linkUrlOverride = '', selectionText = '') {
    const targetUrl = normalizeExtUrl(linkUrlOverride || window.location.href) || window.location.href;
    const info = classifyPageUrl(targetUrl);
    let title = String(document.title || '').replace(/\s*[-|•]\s*(YouTube|Instagram|Facebook)\s*$/i, '').trim();
    let playlistItems = [];
    let playlistTitle = '';

    if (info.platform === 'youtube') {
      const ytHeading =
        document.querySelector('yt-dynamic-sizing-formatted-string#title yt-formatted-string, h1.ytd-watch-metadata yt-formatted-string, yt-formatted-string.ytd-playlist-header-renderer')
          ?.textContent?.trim() || '';
      const plHeaderTitle =
        document.querySelector('yt-formatted-string.ytd-playlist-header-renderer, ytd-playlist-panel-renderer #header-description yt-formatted-string.title')
          ?.textContent?.trim() || '';
      if (ytHeading && !linkUrlOverride) title = ytHeading;
      if (!linkUrlOverride && info.playlistId) {
        playlistItems = scrapeYouTubePlaylistItems();
        playlistTitle = plHeaderTitle || title;
      }
    } else if (info.platform === 'instagram') {
      if (!linkUrlOverride && window.location.pathname.includes('/saved')) {
        playlistItems = scrapeInstagramVisibleCollection();
        playlistTitle = title || 'Instagram Saved Collection';
      }
    } else if (info.platform === 'facebook') {
      if (!linkUrlOverride && window.location.pathname.startsWith('/saved')) {
        playlistItems = scrapeFacebookVisibleCollection();
        playlistTitle = title || 'Facebook Saved Collection';
      }
    }

    const isCollection = Boolean(info.playlistId) || playlistItems.length > 0;
    return {
      url: targetUrl,
      title: (isCollection && playlistTitle ? playlistTitle : title) || targetUrl,
      kind: info.suggestedKind,
      platform: info.platform,
      resourceType: isCollection ? 'playlist' : info.resourceType,
      playlistId: info.playlistId,
      items: playlistItems,
      note: String(selectionText || window.getSelection?.().toString() || '').trim().slice(0, 280),
    };
  }

  function isSupportedSocialHost() {
    const h = window.location.hostname.replace(/^www\./i, '').toLowerCase();
    return (
      h === 'youtu.be' ||
      h.endsWith('youtube.com') ||
      h.endsWith('instagram.com') ||
      h.endsWith('facebook.com') ||
      h === 'fb.watch'
    );
  }

  function updatePillAppearance(pill) {
    if (!pill) return;
    const isHunter = cachedState.mode === 'hunter' && Boolean(cachedState.hunterTarget?.topicKey);
    pill.classList.toggle('st-hunter-active', isHunter);
    const label = isHunter
      ? `Hunt: ${(cachedState.hunterTarget.fullLabel || 'Locked').split(' -> ').pop().slice(0, 18)}`
      : '+ Topic';
    pill.textContent = label;
    pill.title = isHunter
      ? `Hunter Mode locked to "${cachedState.hunterTarget.fullLabel}" — click to capture directly (Alt+Shift+S)`
      : 'Save link or playlist to Structured Topic (Alt+Shift+S)';
  }

  function mountSocialPill() {
    if (!isSupportedSocialHost()) return;
    let existing = document.getElementById(PILL_ID);
    const host = window.location.hostname.replace(/^www\./i, '').toLowerCase();

    if (host.endsWith('youtube.com') && (window.location.pathname === '/watch' || window.location.pathname === '/playlist')) {
      const ytTarget =
        document.querySelector('#actions #top-level-buttons-computed') ||
        document.querySelector('ytd-playlist-header-renderer .metadata-action-bar') ||
        document.querySelector('#above-the-fold #top-row #actions-inner');
      if (ytTarget) {
        if (!existing || existing.parentElement !== ytTarget) {
          existing?.remove();
          const btn = document.createElement('button');
          btn.id = PILL_ID;
          btn.type = 'button';
          btn.className = 'st-yt-inline';
          btn.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            void onQuickTriggerClicked();
          });
          updatePillAppearance(btn);
          ytTarget.appendChild(btn);
        } else {
          updatePillAppearance(existing);
        }
        return;
      }
    }

    if (!existing) {
      const btn = document.createElement('button');
      btn.id = PILL_ID;
      btn.type = 'button';
      btn.className = 'st-floating';
      btn.addEventListener('click', (e) => {
        e.preventDefault();
        e.stopPropagation();
        void onQuickTriggerClicked();
      });
      updatePillAppearance(btn);
      document.body?.appendChild(btn);
    } else {
      updatePillAppearance(existing);
    }
  }

  function renderGathererPopover(meta) {
    document.getElementById(POPOVER_ID)?.remove();

    const pop = document.createElement('div');
    pop.id = POPOVER_ID;

    const catalog = Array.isArray(cachedState.topicsCatalog) ? cachedState.topicsCatalog : [];
    const selectedKeys = new Set(
      cachedState.recentTopicKeys?.length && catalog.some((t) => t.key === cachedState.recentTopicKeys[0])
        ? [cachedState.recentTopicKeys[0]]
        : catalog[0]
          ? [catalog[0].key]
          : []
    );
    let activeKind = meta.kind || 'Media';
    let saveAsPlaylist = meta.resourceType === 'playlist' || meta.items.length > 0;
    let searchQuery = '';

    pop.innerHTML = `
      <div class="st-pop-head">
        <span class="st-pop-title">Save to Structured Topic</span>
        <button type="button" class="st-pop-close" aria-label="Close">x</button>
      </div>
      <input type="text" id="st-pop-title" class="st-input" placeholder="Resource title" />
      <div class="st-buckets">
        ${['Media', 'Mentors', 'Documents', 'Apps']
          .map((b) => `<button type="button" data-bucket="${b}" class="st-bucket-btn ${b === activeKind ? 'active' : ''}">${b}</button>`)
          .join('')}
      </div>
      ${
        saveAsPlaylist || meta.playlistId
          ? `<label class="st-playlist-box">
              <span>${meta.items.length > 0 ? `Sync playlist (${meta.items.length} items) -> Resources & Milestones XP` : 'Sync full YouTube playlist -> Milestones XP'}</span>
              <input type="checkbox" id="st-pop-playlist-chk" ${saveAsPlaylist ? 'checked' : ''} />
            </label>`
          : ''
      }
      <input type="text" id="st-pop-search" class="st-input" placeholder="Search Topics or Subtopics..." />
      <div id="st-pop-topics" class="st-topic-list"></div>
      <div class="st-new-row">
        <input type="text" id="st-pop-new-topic" class="st-input" placeholder="+ Create new Topic..." />
      </div>
      <input type="text" id="st-pop-note" class="st-input" placeholder="Optional note..." />
      <button type="button" id="st-pop-save" class="st-save-btn">Save Resource</button>
    `;

    document.documentElement.appendChild(pop);
    const titleEl = pop.querySelector('#st-pop-title');
    const noteEl = pop.querySelector('#st-pop-note');
    const searchEl = pop.querySelector('#st-pop-search');
    const listEl = pop.querySelector('#st-pop-topics');
    const newTopicEl = pop.querySelector('#st-pop-new-topic');
    const plChk = pop.querySelector('#st-pop-playlist-chk');

    titleEl.value = meta.title;
    noteEl.value = meta.note || '';

    function drawList() {
      const q = searchQuery.trim().toLowerCase();
      const filtered = catalog.filter((t) => !q || t.fullLabel.toLowerCase().includes(q) || t.lifeArea.toLowerCase().includes(q));
      listEl.innerHTML = filtered.length
        ? filtered
            .map(
              (t) => `
            <label class="st-topic-row">
              <input type="checkbox" value="${t.key}" ${selectedKeys.has(t.key) ? 'checked' : ''} />
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.depth > 0 ? '↳ ' : ''}${t.fullLabel}</span>
              <span class="st-topic-meta">${t.lifeArea}</span>
            </label>
          `
            )
            .join('')
        : '<div style="font-size:11.5px;color:#9ca3af;padding:6px;">No matching topics — type below to create one.</div>';

      listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
        chk.addEventListener('change', () => {
          if (chk.checked) selectedKeys.add(chk.value);
          else selectedKeys.delete(chk.value);
        });
      });
    }

    drawList();
    searchEl.addEventListener('input', () => {
      searchQuery = searchEl.value;
      drawList();
    });
    pop.querySelectorAll('.st-bucket-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeKind = btn.getAttribute('data-bucket') || 'Media';
        pop.querySelectorAll('.st-bucket-btn').forEach((b) => b.classList.toggle('active', b === btn));
      });
    });
    pop.querySelector('.st-pop-close').addEventListener('click', () => pop.remove());

    pop.querySelector('#st-pop-save').addEventListener('click', async () => {
      const newTopicName = newTopicEl.value.trim();
      const topicKeys = [...selectedKeys];
      if (newTopicName) topicKeys.push('__new__');
      if (topicKeys.length === 0) {
        showToast('Select at least one Topic or enter a new Topic name.', 'warn');
        return;
      }
      const savePlaylist = plChk ? plChk.checked : saveAsPlaylist;
      const resp = await sendBg({
        type: 'SAVE_RESOURCE',
        payload: {
          topicKeys,
          createTopicTitle: newTopicName,
          title: titleEl.value.trim() || meta.title,
          url: meta.url,
          kind: activeKind,
          note: noteEl.value.trim(),
          platform: meta.platform,
          playlistId: meta.playlistId,
          items: savePlaylist ? meta.items : [],
          saveAsPlaylist: savePlaylist,
          savedVia: 'gatherer',
        },
      });
      pop.remove();
      if (resp?.ok) {
        const destLabel = newTopicName || (catalog.find((t) => t.key === topicKeys[0])?.title || 'Topic');
        showToast(
          resp.result?.status === 'queued'
            ? `Queued for "${destLabel}" (will sync when online)`
            : `Saved to "${destLabel}" (${activeKind})`
        );
      } else {
        showToast('Could not save resource.', 'warn');
      }
    });
  }

  async function onQuickTriggerClicked(linkUrlOverride = '', selectionText = '') {
    const fresh = await sendBg({ type: 'GET_STATE' });
    if (fresh?.ok) {
      cachedState = fresh;
    }
    const meta = extractPageCaptureMeta(linkUrlOverride, selectionText);
    if (cachedState.mode === 'hunter' && cachedState.hunterTarget?.topicKey) {
      const resp = await sendBg({
        type: 'SAVE_RESOURCE',
        payload: {
          topicKeys: [cachedState.hunterTarget.topicKey],
          title: meta.title,
          url: meta.url,
          kind: meta.kind,
          note: meta.note,
          platform: meta.platform,
          playlistId: meta.playlistId,
          items: meta.items,
          saveAsPlaylist: meta.resourceType === 'playlist' || meta.items.length > 0,
          savedVia: 'hunter',
        },
      });
      if (resp?.ok) {
        cachedState.hunterCount = resp.hunterCount || cachedState.hunterCount;
        showToast(
          `Hunter saved to "${cachedState.hunterTarget.fullLabel || 'Target Topic'}" (${meta.kind})`
        );
      }
      return;
    }
    renderGathererPopover(meta);
  }

  extApi.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || !msg.type) return;
    if (msg.type === 'TRIGGER_QUICK_SAVE') {
      cachedState = {
        ...cachedState,
        mode: msg.mode || cachedState.mode,
        hunterTarget: msg.hunterTarget || cachedState.hunterTarget,
        topicsCatalog: msg.topicsCatalog || cachedState.topicsCatalog,
        recentTopicKeys: msg.recentTopicKeys || cachedState.recentTopicKeys,
      };
      void onQuickTriggerClicked(msg.linkUrlOverride || '', msg.selectionText || '');
      sendResponse({ ok: true });
      return true;
    }
    if (msg.type === 'EXTRACT_PAGE_META') {
      sendResponse({ ok: true, meta: extractPageCaptureMeta() });
      return true;
    }
    if (msg.type === 'MODE_UPDATED') {
      cachedState.mode = msg.mode || 'gatherer';
      cachedState.hunterTarget = msg.hunterTarget || cachedState.hunterTarget;
      mountSocialPill();
      showToast(
        cachedState.mode === 'hunter'
          ? `Hunter Mode ON -> ${cachedState.hunterTarget?.fullLabel || 'Pick target in popup'}`
          : 'Switched to Gatherer Mode'
      );
      sendResponse({ ok: true });
      return true;
    }
  });

  async function bootContentScript() {
    const st = await sendBg({ type: 'GET_STATE' });
    if (st?.ok) cachedState = st;
    mountSocialPill();
  }

  if (isSupportedSocialHost()) {
    void bootContentScript();
    window.addEventListener('yt-navigate-finish', () => setTimeout(mountSocialPill, 450));
    let timer = null;
    const obs = new MutationObserver(() => {
      clearTimeout(timer);
      timer = setTimeout(mountSocialPill, 600);
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }
})();
