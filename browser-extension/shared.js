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
        suggestedKind: 'Documents',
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
      const isChannel = path.startsWith('/@') || path.startsWith('/channel/') || path.startsWith('/c/');
      return {
        url: safeUrl,
        platform: 'youtube',
        suggestedKind: isChannel ? 'Mentors' : 'Media',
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
      const isProfile = segs.length === 1 && !isMedia && segs[0] !== 'explore';
      return {
        url: safeUrl,
        platform: 'instagram',
        suggestedKind: isProfile ? 'Mentors' : 'Media',
        resourceType: isSavedCollection ? 'playlist' : 'link',
        playlistId: isSavedCollection ? `ig:${segs.join('/')}` : '',
        videoId: isMedia ? segs[1] || '' : '',
        hostname: host,
      };
    }

    if (host.endsWith('facebook.com') || host === 'fb.watch' || host === 'm.facebook.com') {
      const isSaved = path.startsWith('/saved');
      const isVideo = host === 'fb.watch' || path.startsWith('/reel') || path.startsWith('/watch') || path.includes('/videos');
      const isPost = path.includes('/posts/') || path.includes('/permalink') || path.startsWith('/groups/');
      return {
        url: safeUrl,
        platform: 'facebook',
        suggestedKind: isVideo ? 'Media' : isPost ? 'Documents' : 'Mentors',
        resourceType: isSaved ? 'playlist' : 'link',
        playlistId: isSaved ? `fb:${u.pathname}` : '',
        videoId: '',
        hostname: host,
      };
    }

    if (['github.com', 'gitlab.com', 'figma.com', 'codepen.io', 'replit.com', 'vercel.com', 'npmjs.com'].includes(host)) {
      return { url: safeUrl, platform: 'web', suggestedKind: 'Apps', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
    }
    if (host === 'x.com' || host === 'twitter.com' || (host.endsWith('linkedin.com') && path.startsWith('/in/'))) {
      return { url: safeUrl, platform: 'web', suggestedKind: 'Mentors', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
    }
    if (['vimeo.com', 'twitch.tv', 'open.spotify.com', 'spotify.com'].includes(host)) {
      return { url: safeUrl, platform: 'web', suggestedKind: 'Media', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
    }

    return { url: safeUrl, platform: 'web', suggestedKind: 'Documents', resourceType: 'link', playlistId: '', videoId: '', hostname: host };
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
    normalizeExtUrl,
    classifyPageUrl,
    storageGet,
    storageSet,
  };
})(globalThis);
