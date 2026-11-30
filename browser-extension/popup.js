(function initStructuredPopup() {
  const { extApi, classifyPageUrl } = globalThis.StructuredExtShared;

  const ui = {
    mode: 'gatherer',
    hunterTarget: { topicKey: '', fullLabel: '' },
    catalog: [],
    selectedKeys: new Set(),
    bucket: 'Media',
    meta: { url: '', title: '', items: [], playlistId: '', platform: 'web', resourceType: 'link' },
    search: '',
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

  function setStatus(msg, isWarn = false) {
    const el = document.getElementById('status-msg');
    if (!el) return;
    el.textContent = msg;
    el.style.color = isWarn ? '#F6C244' : '#81C953';
  }

  function renderModeUI() {
    const isHunter = ui.mode === 'hunter';
    document.getElementById('mode-gatherer-btn').classList.toggle('active', !isHunter);
    document.getElementById('mode-hunter-btn').classList.toggle('active', isHunter);
    document.getElementById('gatherer-panel').classList.toggle('hidden', isHunter);
    document.getElementById('hunter-panel').classList.toggle('hidden', !isHunter);
  }

  function renderBuckets() {
    document.querySelectorAll('#bucket-buttons .bucket-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-bucket') === ui.bucket);
    });
  }

  function renderCatalog() {
    const listEl = document.getElementById('topic-checklist');
    const selectEl = document.getElementById('hunter-topic-select');
    const q = ui.search.trim().toLowerCase();

    const filtered = ui.catalog.filter(
      (t) => !q || t.fullLabel.toLowerCase().includes(q) || t.lifeArea.toLowerCase().includes(q)
    );
    listEl.innerHTML = filtered
      .map(
        (t) => `
      <label class="topic-row">
        <input type="checkbox" value="${t.key}" ${ui.selectedKeys.has(t.key) ? 'checked' : ''} />
        <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${t.depth > 0 ? '↳ ' : ''}${t.fullLabel}</span>
        <span class="topic-area">${t.lifeArea}</span>
      </label>
    `
      )
      .join('');

    listEl.querySelectorAll('input[type="checkbox"]').forEach((chk) => {
      chk.addEventListener('change', () => {
        if (chk.checked) ui.selectedKeys.add(chk.value);
        else ui.selectedKeys.delete(chk.value);
      });
    });

    selectEl.innerHTML = ui.catalog
      .map(
        (t) => `<option value="${t.key}" ${t.key === ui.hunterTarget?.topicKey ? 'selected' : ''}>${t.fullLabel} (${t.lifeArea})</option>`
      )
      .join('');
  }

  function renderBridgeBadges(state) {
    const bridgePill = document.getElementById('bridge-status-pill');
    if (bridgePill) {
      bridgePill.textContent = state.bridgeConnected ? 'PC Bridge Live' : 'Offline Queue Ready';
      bridgePill.className = `pill ${state.bridgeConnected ? 'ok' : 'warn'}`;
    }
    const qBadge = document.getElementById('queue-badge');
    const qLen = Array.isArray(state.offlineQueue) ? state.offlineQueue.length : 0;
    if (qBadge) {
      qBadge.classList.toggle('hidden', qLen === 0);
      qBadge.textContent = `${qLen} queued`;
    }
    const driveBtn = document.getElementById('drive-connect-btn');
    if (driveBtn) {
      driveBtn.textContent = state.driveToken
        ? `Drive: ${(state.driveUserEmail || 'Connected').split('@')[0]}`
        : 'Connect Drive';
    }
  }

  async function boot() {
    const tabs = await new Promise((resolve) => extApi.tabs.query({ active: true, currentWindow: true }, resolve));
    const activeTab = Array.isArray(tabs) ? tabs[0] : null;

    if (activeTab?.id) {
      const scraped = await new Promise((resolve) => {
        try {
          extApi.tabs.sendMessage(activeTab.id, { type: 'EXTRACT_PAGE_META' }, (resp) => resolve(resp?.meta || null));
        } catch (_) {
          resolve(null);
        }
      });
      if (scraped) {
        ui.meta = scraped;
      } else {
        const info = classifyPageUrl(activeTab.url || '');
        ui.meta = {
          url: info.url || activeTab.url || '',
          title: activeTab.title || info.hostname || 'Saved Link',
          kind: info.suggestedKind,
          platform: info.platform,
          resourceType: info.resourceType,
          playlistId: info.playlistId,
          items: [],
        };
      }
    }

    document.getElementById('page-title-input').value = ui.meta.title || '';
    document.getElementById('page-url-preview').textContent = ui.meta.url || '';
    ui.bucket = ui.meta.kind || 'Media';
    renderBuckets();

    const plBanner = document.getElementById('playlist-banner');
    const plText = document.getElementById('playlist-banner-text');
    if (ui.meta.resourceType === 'playlist' || ui.meta.playlistId || (ui.meta.items && ui.meta.items.length > 0)) {
      plBanner.classList.remove('hidden');
      plText.textContent = ui.meta.items?.length
        ? `Sync Playlist (${ui.meta.items.length} items) -> Milestones XP`
        : 'Sync YouTube Playlist -> Resources & Milestones XP';
    }

    const st = await sendBg({ type: 'GET_STATE' });
    if (st?.ok) {
      ui.mode = st.mode || 'gatherer';
      ui.hunterTarget = st.hunterTarget || { topicKey: '', fullLabel: '' };
      ui.catalog = st.catalog || st.topicsCatalog || [];
      const defaultKey =
        st.recentTopicKeys?.[0] && ui.catalog.some((t) => t.key === st.recentTopicKeys[0])
          ? st.recentTopicKeys[0]
          : ui.catalog[0]?.key;
      if (defaultKey) ui.selectedKeys.add(defaultKey);
      if (!ui.hunterTarget?.topicKey && defaultKey) {
        const found = ui.catalog.find((t) => t.key === defaultKey);
        if (found) ui.hunterTarget = { topicKey: found.key, fullLabel: found.fullLabel };
      }
      renderBridgeBadges(st);
    }

    renderModeUI();
    renderCatalog();
  }

  document.getElementById('mode-gatherer-btn').addEventListener('click', async () => {
    ui.mode = 'gatherer';
    renderModeUI();
    const res = await sendBg({ type: 'SET_MODE', mode: 'gatherer', hunterTarget: ui.hunterTarget });
    if (res?.ok) renderBridgeBadges(res);
  });

  document.getElementById('mode-hunter-btn').addEventListener('click', async () => {
    ui.mode = 'hunter';
    const sel = document.getElementById('hunter-topic-select');
    const chosen = ui.catalog.find((t) => t.key === sel.value) || ui.catalog[0];
    if (chosen) ui.hunterTarget = { topicKey: chosen.key, fullLabel: chosen.fullLabel };
    renderModeUI();
    const res = await sendBg({ type: 'SET_MODE', mode: 'hunter', hunterTarget: ui.hunterTarget });
    if (res?.ok) renderBridgeBadges(res);
  });

  document.getElementById('hunter-topic-select').addEventListener('change', async (e) => {
    const chosen = ui.catalog.find((t) => t.key === e.target.value);
    if (!chosen) return;
    ui.hunterTarget = { topicKey: chosen.key, fullLabel: chosen.fullLabel };
    await sendBg({ type: 'SET_MODE', mode: ui.mode, hunterTarget: ui.hunterTarget });
    setStatus(`Hunter target set: ${chosen.title}`);
  });

  document.getElementById('topic-search-input').addEventListener('input', (e) => {
    ui.search = e.target.value;
    renderCatalog();
  });

  document.querySelectorAll('#bucket-buttons .bucket-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      ui.bucket = btn.getAttribute('data-bucket') || 'Media';
      renderBuckets();
    });
  });

  async function submitSave(modeUsed) {
    const newTopicName = document.getElementById('new-topic-input').value.trim();
    const topicKeys = modeUsed === 'hunter' ? [ui.hunterTarget?.topicKey].filter(Boolean) : [...ui.selectedKeys];
    if (modeUsed !== 'hunter' && newTopicName) topicKeys.push('__new__');
    if (topicKeys.length === 0) {
      setStatus('Select a Topic first.', true);
      return;
    }
    const savePlaylist = document.getElementById('save-playlist-chk')?.checked || false;
    const resp = await sendBg({
      type: 'SAVE_RESOURCE',
      payload: {
        topicKeys,
        createTopicTitle: modeUsed !== 'hunter' ? newTopicName : '',
        title: document.getElementById('page-title-input').value.trim() || ui.meta.title,
        url: ui.meta.url,
        kind: ui.bucket,
        note: document.getElementById('note-input')?.value.trim() || '',
        platform: ui.meta.platform,
        playlistId: ui.meta.playlistId,
        items: savePlaylist ? ui.meta.items : [],
        saveAsPlaylist: savePlaylist,
        savedVia: modeUsed,
      },
    });
    if (resp?.ok) {
      renderBridgeBadges(resp);
      setStatus(
        resp.result?.status === 'queued'
          ? 'Saved to offline queue — syncs when PC or Drive connects.'
          : `Saved directly to ${modeUsed === 'hunter' ? ui.hunterTarget.fullLabel : 'selected Topics'}!`
      );
    } else {
      setStatus('Save failed.', true);
    }
  }

  document.getElementById('save-gatherer-btn').addEventListener('click', () => void submitSave('gatherer'));
  document.getElementById('hunt-now-btn').addEventListener('click', () => void submitSave('hunter'));

  document.getElementById('drive-connect-btn').addEventListener('click', async () => {
    setStatus('Opening Google sign-in...');
    const res = await sendBg({ type: 'CONNECT_DRIVE' });
    if (res?.ok) {
      const st = await sendBg({ type: 'GET_STATE' });
      renderBridgeBadges(st);
      setStatus(`Google Drive connected (${res.email || 'ready'}).`);
    } else {
      setStatus(res?.error || 'Could not connect Google Drive.', true);
    }
  });

  document.getElementById('sync-now-btn').addEventListener('click', async () => {
    setStatus('Syncing Topics & Playlists...');
    const res = await sendBg({ type: 'SYNC_NOW' });
    if (res?.ok) {
      ui.catalog = res.catalog || ui.catalog;
      renderCatalog();
      renderBridgeBadges(res);
      setStatus(`Synced (${res.flushed?.flushed || 0} queued sent, ${res.pl?.synced || 0} playlists updated).`);
    }
  });

  void boot();
})();
