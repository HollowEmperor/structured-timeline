(function initStructuredContentSocial() {
  const {
    extApi,
    getExtensionSiteTheme,
    normalizeExtUrl,
    classifyPageUrl,
    sortCatalogByRecent,
    storageGet,
    storageSet,
  } = globalThis.StructuredExtShared;

  const PILL_ID = 'structured-topic-pill';
  const BACKDROP_ID = 'structured-topic-backdrop';
  const POPOVER_ID = 'structured-topic-popover';
  const MODE_TOGGLE_ID = 'structured-mode-toggle';
  const TOAST_ID = 'structured-topic-toast';

  let activePopoverUpdater = null;

  let cachedState = {
    mode: 'gatherer',
    hunterTarget: { topicKey: '', fullLabel: '' },
    topicsCatalog: [],
    recentTopicKeys: [],
  };

  function isOwnAppHost() {
    const h = window.location.hostname.toLowerCase();
    return h === '127.0.0.1' || h === 'localhost';
  }

  const siteTheme = getExtensionSiteTheme(window.location.href);
  if (!siteTheme || isOwnAppHost()) return;

  function applySiteThemeVars(el) {
    if (!el || !siteTheme) return;
    el.style.setProperty('--st-accent', siteTheme.accent);
    el.style.setProperty('--st-accent-text', siteTheme.accentText);
    el.style.setProperty('--st-accent-soft', siteTheme.accentSoft);
    el.style.setProperty('--st-accent-border', siteTheme.accentBorder);
    el.style.setProperty('--st-surface', siteTheme.surface);
    el.style.setProperty('--st-surface-alt', siteTheme.surfaceAlt);
    el.style.setProperty('--st-border', siteTheme.border);
    el.style.setProperty('--st-text', siteTheme.text);
    el.style.setProperty('--st-muted', siteTheme.muted);
  }

  function isYouTubeHost() {
    return siteTheme.id === 'youtube';
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sendBg(msg) {
    return new Promise((resolve) => {
      let done = false;
      const t = setTimeout(() => {
        if (!done) {
          done = true;
          resolve({ ok: false });
        }
      }, 2800);
      try {
        extApi.runtime.sendMessage(msg, (resp) => {
          void extApi.runtime?.lastError;
          if (!done) {
            done = true;
            clearTimeout(t);
            resolve(resp || { ok: false });
          }
        });
      } catch (_) {
        if (!done) {
          done = true;
          clearTimeout(t);
          resolve({ ok: false });
        }
      }
    });
  }

  function showToast(text, tone = 'ok') {
    document.getElementById(TOAST_ID)?.remove();
    const toast = document.createElement('div');
    toast.id = TOAST_ID;
    applySiteThemeVars(toast);
    toast.style.borderColor = tone === 'warn' ? '#F6C244' : siteTheme.accent;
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

  function extractAnchorCardTitle(anchorEl) {
    if (!anchorEl) return '';
    const card = anchorEl.closest(
      'ytd-rich-item-renderer, ytd-rich-grid-media, ytd-video-renderer, ytd-compact-video-renderer, ytd-grid-video-renderer, ytd-playlist-video-renderer, yt-lockup-view-model, [data-purpose="course-card-container"], .course-card, article, li'
    );
    const candidates = [
      card?.querySelector('#video-title')?.textContent,
      card?.querySelector('.yt-lockup-metadata-view-model__title, [data-purpose="course-title-url"], .ss-card__title, .course-card__title, h3 a, h3')?.textContent,
      anchorEl.getAttribute('title'),
      anchorEl.getAttribute('aria-label'),
      anchorEl.querySelector('img')?.getAttribute('alt'),
      anchorEl.textContent,
    ];
    for (const c of candidates) {
      const clean = String(c || '').replace(/\s+/g, ' ').trim();
      if (clean && clean.length > 1) {
        return clean.slice(0, 140);
      }
    }
    return '';
  }

  function extractPageCaptureMeta(linkUrlOverride = '', selectionText = '', linkTitleOverride = '') {
    const targetUrl = normalizeExtUrl(linkUrlOverride || window.location.href) || window.location.href;
    const info = classifyPageUrl(targetUrl);
    let title = linkUrlOverride
      ? String(linkTitleOverride || '').trim()
      : String(document.title || '')
          .replace(/\s*[-|•]\s*(YouTube|Instagram|Facebook|Udemy|Skillshare|Domestika)\s*$/i, '')
          .trim();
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
    } else if (info.platform === 'udemy' && !linkUrlOverride) {
      const udemyHeading = document.querySelector('h1[data-purpose="lead-title"], h1[data-purpose="course-title"], .clp-lead__title')?.textContent?.trim() || '';
      if (udemyHeading) title = udemyHeading;
    } else if (info.platform === 'skillshare' && !linkUrlOverride) {
      const ssHeading = document.querySelector('h1.class-details-header-name, .class-details-header h1, h1')?.textContent?.trim() || '';
      if (ssHeading) title = ssHeading;
    } else if (info.platform === 'domestika' && !linkUrlOverride) {
      const domHeading = document.querySelector('h1.course-header__title, .course-title h1, h1')?.textContent?.trim() || '';
      if (domHeading) title = domHeading;
    }

    const fallbackTitle = linkUrlOverride ? (info.hostname ? `${info.hostname}${new URL(targetUrl).pathname}` : targetUrl) : targetUrl;
    const isCollection = Boolean(info.playlistId) || playlistItems.length > 0;
    return {
      url: targetUrl,
      title: (isCollection && playlistTitle ? playlistTitle : title) || fallbackTitle,
      kind: 'Media',
      platform: info.platform,
      resourceType: isCollection ? 'playlist' : info.resourceType,
      playlistId: info.playlistId,
      items: playlistItems,
      note: String(selectionText || window.getSelection?.().toString() || '').trim().slice(0, 280),
    };
  }

  function isSupportedSocialHost() {
    return Boolean(siteTheme);
  }

  function updatePillAppearance(pill) {
    if (!pill) return;
    applySiteThemeVars(pill);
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
    if (cachedState.mode === 'hunter') {
      existing?.remove();
      return;
    }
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

  function closeCenterPopover() {
    activePopoverUpdater = null;
    document.getElementById(POPOVER_ID)?.remove();
    document.getElementById(BACKDROP_ID)?.remove();
  }

  async function switchModeInline(nextMode) {
    const resolvedMode = nextMode === 'hunter' ? 'hunter' : 'gatherer';
    cachedState.mode = resolvedMode;
    mountModeToggle();
    mountSocialPill();
    await storageSet({ mode: resolvedMode });
    const resp = await sendBg({ type: 'SET_MODE', mode: resolvedMode });
    if (resp?.ok) {
      cachedState.mode = resp.mode || resolvedMode;
      if (Array.isArray(resp.recentTopicKeys)) cachedState.recentTopicKeys = resp.recentTopicKeys;
      if (Array.isArray(resp.topicsCatalog)) cachedState.topicsCatalog = resp.topicsCatalog;
      mountModeToggle();
      mountSocialPill();
    }
    showToast(
      resolvedMode === 'hunter'
        ? 'Hunter Mode ON — regular browsing'
        : 'Gatherer Mode ON — new tab links ask for Topic'
    );
  }

  function renderModeToggleContents(el) {
    if (!el) return;
    applySiteThemeVars(el);
    const isHunter = cachedState.mode === 'hunter';
    el.classList.toggle('st-mode-hunter-on', isHunter);
    el.innerHTML = `
      <button type="button" id="st-mode-switch-btn" class="st-switch-trigger" role="switch" aria-checked="${isHunter ? 'true' : 'false'}" title="${isHunter ? 'Hunter Mode ON (regular browsing — click to switch to Gatherer)' : 'Gatherer Mode ON (new tabs ask for Topic — click to switch to Hunter)'}">
        <span class="st-mode-lbl ${!isHunter ? 'active' : ''}">Gatherer</span>
        <span class="st-switch-track ${isHunter ? 'hunter' : ''}"><span class="st-switch-thumb"></span></span>
        <span class="st-mode-lbl ${isHunter ? 'hunter-active' : ''}">Hunter</span>
      </button>
    `;
    el.querySelector('#st-mode-switch-btn')?.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      void switchModeInline(isHunter ? 'gatherer' : 'hunter');
    });
  }

  function mountModeToggle() {
    if (isOwnAppHost()) return;
    let bar = document.getElementById(MODE_TOGGLE_ID);
    if (isYouTubeHost()) {
      const buttonsEl =
        document.querySelector('ytd-masthead #end #buttons') ||
        document.querySelector('ytd-masthead #buttons');
      const endEl = buttonsEl?.parentElement || document.querySelector('ytd-masthead #end');
      if (endEl && buttonsEl) {
        if (!bar) {
          bar = document.createElement('div');
          bar.id = MODE_TOGGLE_ID;
        }
        bar.className = 'st-mode-yt-header';
        if (bar.parentElement !== endEl || bar.nextElementSibling !== buttonsEl) {
          endEl.insertBefore(bar, buttonsEl);
        }
        renderModeToggleContents(bar);
        return;
      }
      const createBtn = document.querySelector('ytd-masthead button[aria-label="Create"], ytd-masthead [aria-label="Create"]');
      const createHost = createBtn?.closest('ytd-button-renderer, ytd-topbar-menu-button-renderer');
      if (createHost?.parentElement) {
        if (!bar) {
          bar = document.createElement('div');
          bar.id = MODE_TOGGLE_ID;
        }
        bar.className = 'st-mode-yt-header';
        if (bar.parentElement !== createHost.parentElement || bar.nextElementSibling !== createHost) {
          createHost.parentElement.insertBefore(bar, createHost);
        }
        renderModeToggleContents(bar);
        return;
      }
      if (!bar) {
        bar = document.createElement('div');
        bar.id = MODE_TOGGLE_ID;
        bar.className = 'st-mode-yt-fallback';
        (document.body || document.documentElement).appendChild(bar);
      } else {
        bar.className = 'st-mode-yt-fallback';
      }
      renderModeToggleContents(bar);
      return;
    }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = MODE_TOGGLE_ID;
      bar.className = 'st-mode-floating';
      (document.body || document.documentElement).appendChild(bar);
    } else if (!isYouTubeHost() && !bar.classList.contains('st-mode-floating')) {
      bar.className = 'st-mode-floating';
      (document.body || document.documentElement).appendChild(bar);
    }
    renderModeToggleContents(bar);
  }

  function renderGathererPopover(meta, options = {}) {
    closeCenterPopover();

    const backdrop = document.createElement('div');
    backdrop.id = BACKDROP_ID;
    applySiteThemeVars(backdrop);
    backdrop.addEventListener('click', closeCenterPopover);
    document.documentElement.appendChild(backdrop);

    const pop = document.createElement('div');
    pop.id = POPOVER_ID;
    applySiteThemeVars(pop);

    let catalog = sortCatalogByRecent(cachedState.topicsCatalog, cachedState.recentTopicKeys);
    const initialLastKey = String(cachedState.recentTopicKeys?.[0] || '');
    const selectedKeys = new Set(
      !options.autoFromNewTab && initialLastKey && catalog.some((t) => String(t.key) === initialLastKey)
        ? [initialLastKey]
        : []
    );
    let saveAsPlaylist = meta.resourceType === 'playlist' || meta.items.length > 0;
    let searchQuery = '';

    pop.innerHTML = `
      <div class="st-pop-head">
        <span class="st-pop-title">Which Topic's resource is this?</span>
        <div class="st-pop-head-right">
          <span class="st-media-badge">${escapeHtml(siteTheme.name)} · Media</span>
          ${options.fromNewTabIntercept ? `<button type="button" id="st-pop-open-tab" class="st-pop-open-tab" title="Open link in a normal browser tab instead">Open Tab ↗</button>` : ''}
          <button type="button" class="st-pop-close" aria-label="Close">x</button>
        </div>
      </div>
      <input type="text" id="st-pop-title" class="st-input" placeholder="Resource title" />
      <div class="st-pop-url">${escapeHtml(meta.url)}</div>
      <div id="st-pop-quick-wrap"></div>
      ${
        saveAsPlaylist || meta.playlistId
          ? `<label class="st-playlist-box">
              <span>${meta.items.length > 0 ? `Sync playlist (${meta.items.length} items) -> Resources & Milestones XP` : 'Sync full YouTube playlist -> Resources XP'}</span>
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
    const quickWrapEl = pop.querySelector('#st-pop-quick-wrap');
    const newTopicEl = pop.querySelector('#st-pop-new-topic');
    const plChk = pop.querySelector('#st-pop-playlist-chk');

    titleEl.value = meta.title;
    noteEl.value = meta.note || '';

    async function saveToTopics(topicKeys, createTopicTitle = '') {
      const savePlaylist = plChk ? plChk.checked : saveAsPlaylist;
      const resp = await sendBg({
        type: 'SAVE_RESOURCE',
        payload: {
          topicKeys,
          createTopicTitle,
          title: titleEl.value.trim() || meta.title,
          url: meta.url,
          kind: 'Media',
          note: noteEl.value.trim(),
          platform: meta.platform,
          playlistId: meta.playlistId,
          items: savePlaylist ? meta.items : [],
          saveAsPlaylist: savePlaylist,
          savedVia: 'gatherer',
        },
      });
      closeCenterPopover();
      if (resp?.ok) {
        if (Array.isArray(resp.recentTopicKeys)) cachedState.recentTopicKeys = resp.recentTopicKeys;
        if (Array.isArray(resp.topicsCatalog)) cachedState.topicsCatalog = resp.topicsCatalog;
        mountModeToggle();
        const destLabel =
          createTopicTitle || (catalog.find((t) => String(t.key) === String(topicKeys[0]))?.title || 'Topic');
        showToast(
          resp.result?.status === 'queued'
            ? `Queued for "${destLabel}" (will sync when online)`
            : `Saved Media to "${destLabel}"`
        );
      } else {
        showToast('Could not save resource.', 'warn');
      }
    }

    function drawList() {
      catalog = sortCatalogByRecent(cachedState.topicsCatalog, cachedState.recentTopicKeys);
      const lastKey = String(cachedState.recentTopicKeys?.[0] || '');
      const lastTopic = lastKey ? catalog.find((t) => String(t.key) === lastKey) : null;

      if (quickWrapEl) {
        if (lastTopic) {
          quickWrapEl.innerHTML = `
            <button type="button" id="st-pop-quick-last" class="st-quick-last-btn">
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">Save to last: ${escapeHtml(lastTopic.fullLabel)}</span>
              <span style="font-size:10.5px;opacity:0.85;flex-shrink:0;">1-Click</span>
            </button>
          `;
          quickWrapEl.querySelector('#st-pop-quick-last')?.addEventListener('click', () => {
            void saveToTopics([String(lastTopic.key)]);
          });
        } else {
          quickWrapEl.innerHTML = '';
        }
      }

      const q = searchQuery.trim().toLowerCase();
      const filtered = catalog.filter(
        (t) =>
          !q ||
          String(t.fullLabel || '').toLowerCase().includes(q) ||
          String(t.lifeArea || '').toLowerCase().includes(q)
      );
      listEl.innerHTML = filtered.length
        ? filtered
            .map((t) => {
              const keyStr = String(t.key);
              const isLast = keyStr === lastKey;
              return `
            <label class="st-topic-row ${isLast ? 'st-recent-top' : ''}">
              <input type="checkbox" value="${escapeHtml(keyStr)}" ${selectedKeys.has(keyStr) ? 'checked' : ''} />
              <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.depth > 0 ? '↳ ' : ''}${escapeHtml(t.fullLabel)}</span>
              <span class="st-topic-meta">${isLast ? `Last · ${escapeHtml(t.lifeArea)}` : escapeHtml(t.lifeArea)}</span>
            </label>
          `;
            })
            .join('')
        : '<div style="font-size:11.5px;color:#9ca3af;padding:6px;">No matching topics — type below to create one.</div>';

      listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
        chk.addEventListener('change', () => {
          if (chk.checked) selectedKeys.add(chk.value);
          else selectedKeys.delete(chk.value);
        });
      });
    }

    activePopoverUpdater = drawList;
    drawList();
    searchEl.addEventListener('input', () => {
      searchQuery = searchEl.value;
      drawList();
    });
    pop.querySelector('.st-pop-close')?.addEventListener('click', closeCenterPopover);
    pop.querySelector('#st-pop-open-tab')?.addEventListener('click', () => {
      const targetUrl = meta.url;
      closeCenterPopover();
      void sendBg({ type: 'OPEN_URL_BYPASS', url: targetUrl });
    });

    pop.querySelector('#st-pop-save')?.addEventListener('click', () => {
      const newTopicName = newTopicEl.value.trim();
      const topicKeys = [...selectedKeys];
      if (newTopicName) topicKeys.push('__new__');
      if (topicKeys.length === 0) {
        showToast('Select at least one Topic or enter a new Topic name.', 'warn');
        return;
      }
      void saveToTopics(topicKeys, newTopicName);
    });
  }

  async function onQuickTriggerClicked(linkUrlOverride = '', selectionText = '', options = {}) {
    const fresh = await sendBg({ type: 'GET_STATE', fast: true });
    if (fresh?.ok) {
      cachedState = fresh;
    }
    const meta = extractPageCaptureMeta(linkUrlOverride, selectionText);
    renderGathererPopover(meta, options);
  }

  extApi.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (!msg || !msg.type) return;
    if (msg.type === 'TRIGGER_QUICK_SAVE') {
      cachedState = {
        ...cachedState,
        mode: msg.mode || cachedState.mode,
        topicsCatalog: msg.topicsCatalog || cachedState.topicsCatalog,
        recentTopicKeys: msg.recentTopicKeys || cachedState.recentTopicKeys,
      };
      void onQuickTriggerClicked(msg.linkUrlOverride || '', msg.selectionText || '');
      sendResponse({ ok: true });
      return true;
    }
    if (msg.type === 'SHOW_CENTER_TOPIC_BAR') {
      cachedState = {
        ...cachedState,
        mode: msg.mode || cachedState.mode,
        topicsCatalog: msg.topicsCatalog || cachedState.topicsCatalog,
        recentTopicKeys: msg.recentTopicKeys || cachedState.recentTopicKeys,
      };
      mountModeToggle();
      if (cachedState.mode === 'gatherer' && msg.linkUrl) {
        const meta = extractPageCaptureMeta(msg.linkUrl, '', msg.linkTitle || '');
        renderGathererPopover(meta, { autoFromNewTab: true, fromNewTabIntercept: true });
      }
      sendResponse({ ok: true });
      return true;
    }
    if (msg.type === 'CATALOG_UPDATED') {
      if (Array.isArray(msg.topicsCatalog)) cachedState.topicsCatalog = msg.topicsCatalog;
      if (Array.isArray(msg.recentTopicKeys)) cachedState.recentTopicKeys = msg.recentTopicKeys;
      mountModeToggle();
      if (typeof activePopoverUpdater === 'function' && document.getElementById(POPOVER_ID)) {
        activePopoverUpdater();
      }
      sendResponse({ ok: true });
      return true;
    }
    if (msg.type === 'EXTRACT_PAGE_META') {
      sendResponse({ ok: true, meta: extractPageCaptureMeta() });
      return true;
    }
    if (msg.type === 'MODE_UPDATED') {
      cachedState.mode = msg.mode || 'gatherer';
      if (Array.isArray(msg.topicsCatalog)) cachedState.topicsCatalog = msg.topicsCatalog;
      if (Array.isArray(msg.recentTopicKeys)) cachedState.recentTopicKeys = msg.recentTopicKeys;
      mountModeToggle();
      mountSocialPill();
      showToast(
        cachedState.mode === 'hunter'
          ? 'Hunter Mode ON — regular browsing'
          : 'Gatherer Mode ON — new tab links ask for Topic'
      );
      sendResponse({ ok: true });
      return true;
    }
  });

  function captureLinkIntentFromEvent(e) {
    if (isOwnAppHost()) return;
    const anchor = e.target?.closest?.('a[href]');
    if (!anchor) return;
    const cleanUrl = normalizeExtUrl(anchor.href);
    if (!cleanUrl) return;
    const title = extractAnchorCardTitle(anchor);
    void sendBg({ type: 'REMEMBER_LINK_INTENT', url: cleanUrl, title });
  }

  function handleDirectNewTabClickInGatherer(e) {
    if (isOwnAppHost() || cachedState.mode !== 'gatherer') return;
    const isMiddleClick = e.type === 'auxclick' && e.button === 1;
    const isModifierClick = e.type === 'click' && (e.ctrlKey || e.metaKey || e.shiftKey);
    const anchor = e.target?.closest?.('a[href]');
    if (!anchor) return;
    const isBlankLink = e.type === 'click' && e.button === 0 && (anchor.getAttribute('target') || '').toLowerCase() === '_blank';
    if (!isMiddleClick && !isModifierClick && !isBlankLink) return;

    const cleanUrl = normalizeExtUrl(anchor.href);
    if (!cleanUrl) return;
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();

    const title = extractAnchorCardTitle(anchor);
    void storageGet(['topicsCatalog', 'recentTopicKeys']).then((stored) => {
      if (Array.isArray(stored?.topicsCatalog) && stored.topicsCatalog.length > 0) {
        cachedState.topicsCatalog = stored.topicsCatalog;
      }
      if (Array.isArray(stored?.recentTopicKeys)) {
        cachedState.recentTopicKeys = stored.recentTopicKeys;
      }
      const meta = extractPageCaptureMeta(cleanUrl, '', title);
      renderGathererPopover(meta, { autoFromNewTab: true, fromNewTabIntercept: true });
    });
  }

  document.addEventListener('contextmenu', captureLinkIntentFromEvent, true);
  document.addEventListener('mousedown', (e) => {
    if (e.button === 1 || e.ctrlKey || e.metaKey || e.shiftKey) {
      captureLinkIntentFromEvent(e);
      if (cachedState.mode === 'gatherer' && e.button === 1 && e.target?.closest?.('a[href]')) {
        e.preventDefault();
      }
    }
  }, true);
  document.addEventListener('auxclick', handleDirectNewTabClickInGatherer, true);
  document.addEventListener('click', handleDirectNewTabClickInGatherer, true);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeCenterPopover();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') {
      void sendBg({ type: 'GET_STATE', fast: true }).then((st) => {
        if (st?.ok) {
          cachedState = st;
          mountModeToggle();
          mountSocialPill();
          if (typeof activePopoverUpdater === 'function' && document.getElementById(POPOVER_ID)) {
            activePopoverUpdater();
          }
        }
      });
    }
  });

  async function bootContentScript() {
    if (isOwnAppHost()) return;
    mountModeToggle();
    try {
      const stored = await storageGet(['mode', 'hunterTarget', 'topicsCatalog', 'recentTopicKeys']);
      if (stored) {
        cachedState = {
          mode: stored.mode === 'hunter' ? 'hunter' : 'gatherer',
          hunterTarget: stored.hunterTarget || cachedState.hunterTarget,
          topicsCatalog: Array.isArray(stored.topicsCatalog) && stored.topicsCatalog.length > 0 ? stored.topicsCatalog : cachedState.topicsCatalog,
          recentTopicKeys: Array.isArray(stored.recentTopicKeys) ? stored.recentTopicKeys : cachedState.recentTopicKeys,
        };
        mountModeToggle();
        if (isSupportedSocialHost()) mountSocialPill();
      }
    } catch (_) {}

    const st = await sendBg({ type: 'GET_STATE', fast: true });
    if (st?.ok) cachedState = st;
    mountModeToggle();
    if (isSupportedSocialHost()) {
      mountSocialPill();
    }
  }

  void bootContentScript();

  if (!isOwnAppHost()) {
    if (isYouTubeHost()) {
      [250, 900, 2000].forEach((ms) => setTimeout(mountModeToggle, ms));
      window.addEventListener('yt-navigate-finish', () => setTimeout(() => {
        mountModeToggle();
        mountSocialPill();
      }, 300));
    }
    let throttleTimer = null;
    const obs = new MutationObserver(() => {
      if (throttleTimer) return;
      throttleTimer = setTimeout(() => {
        throttleTimer = null;
        mountModeToggle();
        if (isSupportedSocialHost()) mountSocialPill();
      }, 450);
    });
    if (document.body) {
      obs.observe(document.body, { childList: true, subtree: true });
    }
  }
})();
