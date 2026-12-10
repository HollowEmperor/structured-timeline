/* Shared cross-browser WebExtension helpers (Chrome/Edge/Brave/Arc + Firefox). */
(function initStructuredExtShared(globalObj) {
  const extApi = globalObj.browser || globalObj.chrome;

  const BRIDGE_BASES = [
    'http://127.0.0.1:38471',
    'http://localhost:3000',
  ];

  // Matches firebase-applet-config.json oAuthClientId
  const GOOGLE_OAUTH_CLIENT_ID =
    '107965712233-sh4scvpanrtgoh8uiu3k9s08p7htvgnc.apps.googleusercontent.com';

  const DEFAULT_CATALOG = [
    { key: '1', id: '1', pathIds: ['1'], depth: 0, title: 'Architectural Drafting', fullLabel: 'Architectural Drafting', lifeArea: 'Aesthetic', pinned: true },
    { key: '2', id: '2', pathIds: ['2'], depth: 0, title: 'Android NDK & OpenGL', fullLabel: 'Android NDK & OpenGL', lifeArea: 'Portfolio', pinned: true },
  ];

  const SITE_THEMES = {
    youtube: {
      id: 'youtube',
      name: 'YouTube',
      accent: '#FF0033',
      accentText: '#FFFFFF',
      accentSoft: 'rgba(255, 0, 51, 0.14)',
      accentBorder: 'rgba(255, 0, 51, 0.45)',
      surface: '#0F0F0F',
      surfaceAlt: '#272727',
      border: '#3F3F3F',
      text: '#F1F1F1',
      muted: '#AAAAAA',
    },
    facebook: {
      id: 'facebook',
      name: 'Facebook',
      accent: '#0866FF',
      accentText: '#FFFFFF',
      accentSoft: 'rgba(8, 102, 255, 0.16)',
      accentBorder: 'rgba(8, 102, 255, 0.48)',
      surface: '#242526',
      surfaceAlt: '#3A3B3C',
      border: '#4E4F50',
      text: '#E4E6EB',
      muted: '#B0B3B8',
    },
    instagram: {
      id: 'instagram',
      name: 'Instagram',
      accent: '#E1306C',
      accentText: '#FFFFFF',
      accentSoft: 'rgba(225, 48, 108, 0.15)',
      accentBorder: 'rgba(225, 48, 108, 0.45)',
      surface: '#121212',
      surfaceAlt: '#262626',
      border: '#363636',
      text: '#FAFAFA',
      muted: '#A8A8A8',
    },
    udemy: {
      id: 'udemy',
      name: 'Udemy',
      accent: '#A435F0',
      accentText: '#FFFFFF',
      accentSoft: 'rgba(164, 53, 240, 0.16)',
      accentBorder: 'rgba(164, 53, 240, 0.46)',
      surface: '#1C1D1F',
      surfaceAlt: '#2D2F31',
      border: '#3E4143',
      text: '#FFFFFF',
      muted: '#C0C4C8',
    },
    skillshare: {
      id: 'skillshare',
      name: 'Skillshare',
      accent: '#00FF84',
      accentText: '#002333',
      accentSoft: 'rgba(0, 255, 132, 0.14)',
      accentBorder: 'rgba(0, 255, 132, 0.46)',
      surface: '#002333',
      surfaceAlt: '#0A3347',
      border: '#194D66',
      text: '#FFFFFF',
      muted: '#9FB8C4',
    },
    domestika: {
      id: 'domestika',
      name: 'Domestika',
      accent: '#F02D00',
      accentText: '#FFFFFF',
      accentSoft: 'rgba(240, 45, 0, 0.15)',
      accentBorder: 'rgba(240, 45, 0, 0.46)',
      surface: '#1A1A1D',
      surfaceAlt: '#2A2A2E',
      border: '#3D3D43',
      text: '#F5F5F7',
      muted: '#A1A1AA',
    },
  };

  function getExtensionSiteId(rawUrl) {
    const safeUrl = normalizeExtUrl(rawUrl);
    if (!safeUrl) return null;
    try {
      const h = new URL(safeUrl).hostname.replace(/^www\./i, '').toLowerCase();
      if (h === 'youtu.be' || h === 'youtube.com' || h.endsWith('.youtube.com')) return 'youtube';
      if (h === 'facebook.com' || h.endsWith('.facebook.com') || h === 'fb.watch') return 'facebook';
      if (h === 'instagram.com' || h.endsWith('.instagram.com') || h === 'instagr.am') return 'instagram';
      if (h === 'udemy.com' || h.endsWith('.udemy.com')) return 'udemy';
      if (h === 'skillshare.com' || h.endsWith('.skillshare.com')) return 'skillshare';
      if (h === 'domestika.org' || h.endsWith('.domestika.org')) return 'domestika';
      return null;
    } catch (_) {
      return null;
    }
  }

  function getExtensionSiteTheme(rawUrl) {
    const id = getExtensionSiteId(rawUrl);
    return id ? SITE_THEMES[id] : null;
  }

  function isFocusedExtensionSite(rawUrl) {
    return Boolean(getExtensionSiteId(rawUrl));
  }

  function normalizeExtUrl(rawUrl) {
    const trimmed = String(rawUrl || '').trim();
    if (!trimmed) return '';
    try {
      const u = new URL(trimmed);
      if (u.protocol !== 'http:' && u.protocol !== 'https:') return '';
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'igsh', 'si'].forEach((p) => {
        u.searchParams.delete(p);
      });
      return u.toString();
    } catch (_) {
      return '';
    }
  }

  function classifyPageUrl(rawUrl, options = {}) {
    const safeUrl = normalizeExtUrl(rawUrl);
    if (!safeUrl) {
      return {
        url: '',
        platform: 'web',
        suggestedKind: 'Media',
        resourceType: 'link',
        playlistId: '',
        videoId: '',
        hostname: '',
      };
    }

    const u = new URL(safeUrl);
    const host = u.hostname.replace(/^www\./i, '').toLowerCase();
    const path = u.pathname.toLowerCase();
    const listId = u.searchParams.get('list') || '';
    const vParam = u.searchParams.get('v') || '';

    if (host === 'youtu.be' || host.endsWith('youtube.com')) {
      const parts = u.pathname.split('/').filter(Boolean);
      const vid = host === 'youtu.be' ? parts[0] || '' : vParam || (['shorts', 'live'].includes(parts[0]) ? parts[1] || '' : '');
      const isPlaylist = Boolean(listId) && (path.startsWith('/playlist') || !vid || Boolean(options.preferPlaylist));
      return {
        url: safeUrl,
        platform: 'youtube',
        suggestedKind: 'Media',
        resourceType: isPlaylist ? 'playlist' : 'link',
        playlistId: listId ? `yt:${listId}` : '',
        videoId: vid,
        hostname: host,
      };
    }

    if (host.endsWith('instagram.com') || host === 'instagr.am') {
      const segs = u.pathname.split('/').filter(Boolean);
      const isSavedCollection = segs.includes('saved');
      const isMedia = ['reel', 'reels', 'p', 'tv'].includes((segs[0] || '').toLowerCase());
      return {
        url: safeUrl,
        platform: 'instagram',
        suggestedKind: 'Media',
        resourceType: isSavedCollection ? 'playlist' : 'link',
        playlistId: isSavedCollection ? `ig:${segs.join('/')}` : '',
        videoId: isMedia ? segs[1] || '' : '',
        hostname: host,
      };
    }

    if (host.endsWith('facebook.com') || host === 'fb.watch' || host === 'm.facebook.com') {
      const isSaved = path.startsWith('/saved');
      return {
        url: safeUrl,
        platform: 'facebook',
        suggestedKind: 'Media',
        resourceType: isSaved ? 'playlist' : 'link',
        playlistId: isSaved ? `fb:${u.pathname}` : '',
        videoId: '',
        hostname: host,
      };
    }

    if (host.endsWith('udemy.com') || host === 'udemy.com') {
      return { url: safeUrl, platform: 'udemy', suggestedKind: 'Media', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
    }

    if (host.endsWith('skillshare.com') || host === 'skillshare.com') {
      return { url: safeUrl, platform: 'skillshare', suggestedKind: 'Media', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
    }

    if (host.endsWith('domestika.org') || host === 'domestika.org') {
      return { url: safeUrl, platform: 'domestika', suggestedKind: 'Media', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
    }

    return { url: safeUrl, platform: 'web', suggestedKind: 'Media', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
  }

  function sortCatalogByRecent(catalog, recentTopicKeys = []) {
    const list = Array.isArray(catalog) ? catalog : [];
    const recents = Array.isArray(recentTopicKeys) ? recentTopicKeys.map(String) : [];
    if (recents.length === 0) return [...list];
    const rankMap = new Map();
    recents.forEach((k, idx) => {
      if (!rankMap.has(k)) rankMap.set(k, idx);
    });
    return [...list].sort((a, b) => {
      const ra = rankMap.has(String(a?.key)) ? rankMap.get(String(a.key)) : Number.MAX_SAFE_INTEGER;
      const rb = rankMap.has(String(b?.key)) ? rankMap.get(String(b.key)) : Number.MAX_SAFE_INTEGER;
      if (ra !== rb) return ra - rb;
      return 0;
    });
  }

  function storageGet(keys) {
    return new Promise((resolve) => {
      try {
        const res = extApi.storage.local.get(keys, (data) => resolve(data || {}));
        if (res && typeof res.then === 'function') res.then((d) => resolve(d || {})).catch(() => resolve({}));
      } catch (_) {
        resolve({});
      }
    });
  }

  function storageSet(obj) {
    return new Promise((resolve) => {
      try {
        const res = extApi.storage.local.set(obj, () => resolve(true));
        if (res && typeof res.then === 'function') res.then(() => resolve(true)).catch(() => resolve(false));
      } catch (_) {
        resolve(false);
      }
    });
  }

  globalObj.StructuredExtShared = {
    extApi,
    BRIDGE_BASES,
    GOOGLE_OAUTH_CLIENT_ID,
    DEFAULT_CATALOG,
    SITE_THEMES,
    getExtensionSiteId,
    getExtensionSiteTheme,
    isFocusedExtensionSite,
    normalizeExtUrl,
    classifyPageUrl,
    sortCatalogByRecent,
    storageGet,
    storageSet,
  };
})(globalThis);
