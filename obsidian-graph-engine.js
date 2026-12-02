/**
 * Obsidian-style interactive 2D force-directed graph engine & HiDPI canvas renderer.
 * Supports real-time elastic force physics, zoom-to-cursor, 2-finger pinch zoom,
 * hover neighborhood highlighting, degree-based sizing, zoom-adaptive LOD labels,
 * Shift+Drag / Link-mode cross-linking, search/orphan/subtopic filtering, and force sliders.
 */

export const DEFAULT_OBSIDIAN_GRAPH_PREFS = Object.freeze({
  showLifeAreas: true,
  showSubtopics: true,
  showOrphans: true,
  showArrows: false,
  colorByArea: false,
  textFade: 0.72,
  centerForce: 0.42,
  repelForce: 0.55,
  linkForce: 0.65,
  linkDistance: 128,
  searchQuery: '',
});

export function clampNum(val, min, max) {
  const num = Number(val);
  if (!Number.isFinite(num)) return min;
  return Math.max(min, Math.min(max, num));
}

export function normalizeGraphPrefs(raw = {}) {
  const src = raw && typeof raw === 'object' ? raw : {};
  return {
    showLifeAreas: src.showLifeAreas !== undefined ? Boolean(src.showLifeAreas) : DEFAULT_OBSIDIAN_GRAPH_PREFS.showLifeAreas,
    showSubtopics: src.showSubtopics !== undefined ? Boolean(src.showSubtopics) : DEFAULT_OBSIDIAN_GRAPH_PREFS.showSubtopics,
    showOrphans: src.showOrphans !== undefined ? Boolean(src.showOrphans) : DEFAULT_OBSIDIAN_GRAPH_PREFS.showOrphans,
    showArrows: Boolean(src.showArrows),
    colorByArea: src.colorByArea !== undefined ? Boolean(src.colorByArea) : DEFAULT_OBSIDIAN_GRAPH_PREFS.colorByArea,
    textFade: clampNum(src.textFade ?? DEFAULT_OBSIDIAN_GRAPH_PREFS.textFade, 0.15, 1.4),
    centerForce: clampNum(src.centerForce ?? DEFAULT_OBSIDIAN_GRAPH_PREFS.centerForce, 0.05, 1.0),
    repelForce: clampNum(src.repelForce ?? DEFAULT_OBSIDIAN_GRAPH_PREFS.repelForce, 0.1, 1.0),
    linkForce: clampNum(src.linkForce ?? DEFAULT_OBSIDIAN_GRAPH_PREFS.linkForce, 0.1, 1.0),
    linkDistance: clampNum(src.linkDistance ?? DEFAULT_OBSIDIAN_GRAPH_PREFS.linkDistance, 52, 240),
    searchQuery: typeof src.searchQuery === 'string' ? src.searchQuery : '',
  };
}

export function worldToScreen(wx, wy, viewW, viewH, camera) {
  const zoom = Number(camera?.zoom || 1);
  const cx = Number(camera?.x || 0);
  const cy = Number(camera?.y || 0);
  return {
    x: (wx - cx) * zoom + viewW / 2,
    y: (wy - cy) * zoom + viewH / 2,
  };
}

export function screenToWorld(sx, sy, viewW, viewH, camera) {
  const zoom = Math.max(0.05, Number(camera?.zoom || 1));
  const cx = Number(camera?.x || 0);
  const cy = Number(camera?.y || 0);
  return {
    x: (sx - viewW / 2) / zoom + cx,
    y: (sy - viewH / 2) / zoom + cy,
  };
}

export function zoomCameraAtScreenPoint(camera, screenX, screenY, viewW, viewH, nextZoom, minZoom = 0.1, maxZoom = 5.0) {
  const targetZoom = clampNum(nextZoom, minZoom, maxZoom);
  const anchor = screenToWorld(screenX, screenY, viewW, viewH, camera);
  return {
    x: anchor.x - (screenX - viewW / 2) / targetZoom,
    y: anchor.y - (screenY - viewH / 2) / targetZoom,
    zoom: targetZoom,
  };
}

export function computeFitCamera(nodes, viewW, viewH, padding = 46) {
  const list = Array.isArray(nodes) ? nodes : [];
  if (list.length === 0 || viewW <= 0 || viewH <= 0) {
    return { x: 0, y: 0, zoom: 1 };
  }
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const n of list) {
    const r = Number(n.radius || 8) + 26;
    if (n.x - r < minX) minX = n.x - r;
    if (n.x + r > maxX) maxX = n.x + r;
    if (n.y - r < minY) minY = n.y - r;
    if (n.y + (r + 12) > maxY) maxY = n.y + (r + 12);
  }
  const spanW = Math.max(80, maxX - minX);
  const spanH = Math.max(80, maxY - minY);
  const availW = Math.max(80, viewW - padding * 2);
  const availH = Math.max(80, viewH - padding * 2);
  const zoom = clampNum(Math.min(availW / spanW, availH / spanH), 0.28, 1.38);
  return {
    x: (minX + maxX) / 2,
    y: (minY + maxY) / 2,
    zoom,
  };
}

export function computeLabelOpacity(node, zoom, textFade = 0.72, options = {}) {
  if (options.isHovered || options.isFocused || options.isDragged || options.isDirectMatch) return 1;
  // Match Obsidian Graph View: all nodes fade completely to 0 below the zoom threshold (no forced neighbor/area floors)
  const fadeStart = clampNum(1.36 - Number(textFade) * 0.8, 0.22, 1.32);
  const fadeSpan = 0.34;
  return clampNum((Number(zoom) - fadeStart) / fadeSpan, 0, 1);
}

/**
 * Filters raw graph nodes & edges according to Obsidian display toggles:
 * - `showLifeAreas === false`: removes top-level Area of Life hubs & their area edges
 * - `showSubtopics === false` (Global view): collapses subtopics into root topics & promotes cross-links between ancestors
 * - `showOrphans === false`: removes degree-0 nodes
 * - `searchQuery`: marks direct matches & preserves match metadata without breaking graph connectivity
 */
export function filterGraphNodesAndEdges(rawNodes = [], rawEdges = [], prefs = {}, options = {}) {
  const normPrefs = normalizeGraphPrefs(prefs);
  const showLifeAreas = Boolean(options.isGlobal) && normPrefs.showLifeAreas;
  const allowCollapseSubtopics = Boolean(options.isGlobal) && !normPrefs.showSubtopics;

  let nodes = (Array.isArray(rawNodes) ? rawNodes : []).map((n) => ({ ...n }));
  let edges = (Array.isArray(rawEdges) ? rawEdges : []).map((e) => ({ ...e }));

  if (!showLifeAreas) {
    const areaKeys = new Set(nodes.filter((n) => n.isLifeArea).map((n) => String(n.key)));
    nodes = nodes.filter((n) => !n.isLifeArea);
    edges = edges.filter(
      (e) => e.edgeType !== 'area' && !areaKeys.has(String(e.source)) && !areaKeys.has(String(e.target))
    );
  }

  if (allowCollapseSubtopics) {
    const keptTopKeys = new Set(nodes.filter((n) => n.isRootTopic || n.isLifeArea).map((n) => String(n.key)));
    const rootKeys = new Set(nodes.filter((n) => n.isRootTopic).map((n) => String(n.key)));
    const keyToRoot = new Map();
    for (const n of nodes) {
      if (n.isLifeArea) continue;
      const firstSeg = Array.isArray(n.pathIds) && n.pathIds.length > 0 ? String(n.pathIds[0]) : String(n.key).split('>')[0];
      if (rootKeys.has(firstSeg)) {
        keyToRoot.set(String(n.key), firstSeg);
      }
    }

    const survivingEdges = [];
    const promotedMap = new Map();
    for (const e of edges) {
      if (e.edgeType === 'area') {
        if (keptTopKeys.has(String(e.source)) && keptTopKeys.has(String(e.target))) {
          survivingEdges.push({ ...e });
        }
        continue;
      }
      if (e.edgeType !== 'cross') continue;
      const srcRoot = keyToRoot.get(String(e.source)) || (rootKeys.has(String(e.source)) ? String(e.source) : null);
      const dstRoot = keyToRoot.get(String(e.target)) || (rootKeys.has(String(e.target)) ? String(e.target) : null);
      if (!srcRoot || !dstRoot || srcRoot === dstRoot) continue;
      const pair = srcRoot < dstRoot ? `${srcRoot}<->${dstRoot}` : `${dstRoot}<->${srcRoot}`;
      if (!promotedMap.has(pair)) {
        promotedMap.set(pair, {
          ...e,
          id: `cross:${pair}`,
          source: srcRoot,
          target: dstRoot,
        });
      }
    }

    nodes = nodes.filter((n) => n.isRootTopic || n.isLifeArea);
    edges = [...survivingEdges, ...Array.from(promotedMap.values())];
  }

  // Recompute active degrees from surviving edges before orphan filter
  const degreeMap = new Map();
  for (const n of nodes) degreeMap.set(String(n.key), 0);
  for (const e of edges) {
    if (degreeMap.has(String(e.source)) && degreeMap.has(String(e.target))) {
      degreeMap.set(String(e.source), degreeMap.get(String(e.source)) + 1);
      degreeMap.set(String(e.target), degreeMap.get(String(e.target)) + 1);
    }
  }
  nodes.forEach((n) => {
    n.degree = degreeMap.get(String(n.key)) || 0;
  });

  if (!normPrefs.showOrphans) {
    const keptSet = new Set(nodes.filter((n) => n.degree > 0 || n.isRoot).map((n) => String(n.key)));
    nodes = nodes.filter((n) => keptSet.has(String(n.key)));
    edges = edges.filter((e) => keptSet.has(String(e.source)) && keptSet.has(String(e.target)));
  }

  const q = normPrefs.searchQuery.trim().toLowerCase();
  const matchedKeys = new Set();
  if (q) {
    for (const n of nodes) {
      const hay = [
        n.title,
        n.lifeArea,
        n.externalOrigin,
        Array.isArray(n.breadcrumb) ? n.breadcrumb.join(' ') : '',
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (hay.includes(q)) {
        matchedKeys.add(String(n.key));
      }
    }
  }

  return { nodes, edges, matchedKeys, hasSearch: q.length > 0 };
}

/**
 * Computes visual node radius using Obsidian-style connection-degree scaling:
 * isolated dots stay compact while highly connected topics & Areas grow substantially larger.
 */
export function computeObsidianNodeRadius(node) {
  const deg = Math.max(0, Number(node?.degree || 0));
  const connBoost = deg <= 0 ? 0 : Math.sqrt(deg) * 1.12 + Math.log1p(deg) * 0.42;
  if (node?.isLifeArea) {
    return clampNum(4.6 + connBoost, 4.6, 15.5);
  }
  const base = node?.isRoot || node?.isRootTopic ? 3.5 : 2.9;
  return clampNum(base + connBoost, 2.9, 14.0);
}

function computeScreenNodeRadius(worldRadius, zoom) {
  return clampNum(Number(worldRadius || 4) * Math.pow(Math.max(0.05, Number(zoom || 1)), 0.78), 2.1, 20);
}

/**
 * Unbounded live Velocity-Verlet force simulation engine modeled on Obsidian Graph View.
 */
export function createObsidianForceSimulation(rawNodes = [], rawEdges = [], options = {}) {
  const prefs = normalizeGraphPrefs(options.prefs);
  const prevNodeMap = options.prevNodeMap instanceof Map ? options.prevNodeMap : new Map();

  const nodeMap = new Map();
  const nodes = (Array.isArray(rawNodes) ? rawNodes : []).map((n, idx) => {
    const key = String(n.key);
    const prev = prevNodeMap.get(key);
    const radius = computeObsidianNodeRadius(n);
    const simNode = {
      ...n,
      key,
      radius,
      degree: Math.max(0, Number(n.degree || 0)),
      x: prev && Number.isFinite(prev.x) ? prev.x : 0,
      y: prev && Number.isFinite(prev.y) ? prev.y : 0,
      vx: prev && Number.isFinite(prev.vx) ? prev.vx * 0.4 : 0,
      vy: prev && Number.isFinite(prev.vy) ? prev.vy * 0.4 : 0,
      fx: null,
      fy: null,
      _hasPrev: Boolean(prev && Number.isFinite(prev.x)),
      _idx: idx,
    };
    nodeMap.set(key, simNode);
    return simNode;
  });

  const edges = (Array.isArray(rawEdges) ? rawEdges : [])
    .map((e) => {
      const s = nodeMap.get(String(e.source));
      const t = nodeMap.get(String(e.target));
      if (!s || !t || s === t) return null;
      return {
        ...e,
        sourceNode: s,
        targetNode: t,
      };
    })
    .filter(Boolean);

  // Re-normalize degrees from active edges
  nodes.forEach((n) => {
    n.degree = 0;
  });
  edges.forEach((e) => {
    e.sourceNode.degree += 1;
    e.targetNode.degree += 1;
  });
  nodes.forEach((n) => {
    n.radius = computeObsidianNodeRadius(n);
  });

  // Deterministic golden-angle / tree seeding around (0, 0) for newly spawned nodes
  const adjacency = new Map();
  nodes.forEach((n) => adjacency.set(n.key, []));
  edges.forEach((e) => {
    adjacency.get(e.sourceNode.key)?.push(e.targetNode);
    adjacency.get(e.targetNode.key)?.push(e.sourceNode);
  });

  function seedPositions(forceReseed = false) {
    const unplaced = nodes.filter((n) => forceReseed || !n._hasPrev);
    if (unplaced.length === 0) return;

    // First try anchoring unplaced children right near already-placed neighbors (no jump on new child)
    const placedSet = new Set(nodes.filter((n) => !forceReseed && n._hasPrev).map((n) => n.key));
    if (!forceReseed && placedSet.size > 0) {
      let remaining = [...unplaced];
      let guard = 0;
      while (remaining.length > 0 && guard < 8) {
        guard += 1;
        const nextRemaining = [];
        for (const n of remaining) {
          const placedNbr = (adjacency.get(n.key) || []).find((nbr) => placedSet.has(nbr.key));
          if (placedNbr) {
            const angle = (n._idx * 2.399963) % (Math.PI * 2);
            const dist = prefs.linkDistance * 0.72;
            n.x = placedNbr.x + Math.cos(angle) * dist;
            n.y = placedNbr.y + Math.sin(angle) * dist;
            n.vx = 0;
            n.vy = 0;
            placedSet.add(n.key);
          } else {
            nextRemaining.push(n);
          }
        }
        if (nextRemaining.length === remaining.length) break;
        remaining = nextRemaining;
      }
      remaining.forEach((n, idx) => {
        const angle = idx * 2.399963;
        const radius = 56 + Math.sqrt(idx + 1) * 44;
        n.x = Math.cos(angle) * radius;
        n.y = Math.sin(angle) * radius;
        n.vx = 0;
        n.vy = 0;
      });
      return;
    }

    // Fresh layout: BFS per connected component arranged cleanly across golden-angle clusters
    const visited = new Set();
    const components = [];
    const ordered = [...nodes].sort((a, b) => (b.isRoot ? 1 : 0) - (a.isRoot ? 1 : 0) || b.degree - a.degree || a._idx - b._idx);

    for (const start of ordered) {
      if (visited.has(start.key)) continue;
      const comp = [];
      const queue = [start];
      visited.add(start.key);
      while (queue.length > 0) {
        const cur = queue.shift();
        comp.push(cur);
        for (const nbr of adjacency.get(cur.key) || []) {
          if (!visited.has(nbr.key)) {
            visited.add(nbr.key);
            queue.push(nbr);
          }
        }
      }
      components.push(comp);
    }

    const totalComp = components.length;
    const baseOrbit = totalComp <= 1 ? 0 : Math.min(220, 75 + Math.sqrt(nodes.length) * 32);
    components.forEach((comp, cIdx) => {
      const cAngle = cIdx * 2.399963 - Math.PI / 2;
      const compRadius = comp.length === 1 && totalComp > 3 ? baseOrbit * 1.18 : baseOrbit * (totalComp <= 1 ? 0 : 0.52 + 0.48 * Math.sqrt((cIdx + 0.5) / totalComp));
      const ox = Math.cos(cAngle) * compRadius;
      const oy = Math.sin(cAngle) * compRadius;
      comp.forEach((n, i) => {
        if (i === 0) {
          n.x = ox;
          n.y = oy;
        } else {
          const localA = i * 2.399963;
          const localR = 46 + Math.sqrt(i) * (prefs.linkDistance * 0.55);
          n.x = ox + Math.cos(localA) * localR;
          n.y = oy + Math.sin(localA) * localR;
        }
        n.vx = 0;
        n.vy = 0;
      });
    });
  }

  seedPositions(false);

  const CANONICAL_AREA_ORDER = ['Karma', 'Social', 'Knowledge', 'Personality', 'Strength', 'Portfolio', 'Aesthetic'];

  const state = {
    nodes,
    edges,
    nodeMap,
    prefs,
    focusedKey: options.focusedKey || null,
    alpha: options.initialAlpha != null ? Number(options.initialAlpha) : prevNodeMap.size > 0 ? 0.55 : 0.95,
    alphaMin: 0.002,
    alphaDecay: 0.016,
    alphaTarget: 0,
    velocityDecay: 0.68,
    dragKey: null,
    settleBoostTicks: 0,
  };

  const areaNodes = nodes
    .filter((n) => n && n.isLifeArea)
    .sort((a, b) => {
      const ia = CANONICAL_AREA_ORDER.indexOf(a.lifeArea);
      const ib = CANONICAL_AREA_ORDER.indexOf(b.lifeArea);
      const ra = ia >= 0 ? ia : 99;
      const rb = ib >= 0 ? ib : 99;
      if (ra !== rb) return ra - rb;
      return String(a.lifeArea || a.key).localeCompare(String(b.lifeArea || b.key));
    });
  const hasAreaLayout = areaNodes.length > 0;
  const areaByKey = new Map(areaNodes.map((a) => [a.key, a]));
  const areaByName = new Map(areaNodes.map((a) => [a.lifeArea, a]));
  const areaSlotMap = new Map(
    areaNodes.map((a, idx) => {
      const canon = CANONICAL_AREA_ORDER.indexOf(a.lifeArea);
      const slot = canon >= 0 && areaNodes.length <= 7 ? canon : idx;
      return [a.key, slot];
    })
  );

  // Build hierarchical parent/root/depth map relative to owning Area of Life (BFS over non-cross edges)
  const hierChildren = new Map();
  const hierParent = new Map();
  if (hasAreaLayout) {
    const hierAdj = new Map();
    const linkHier = (aKey, bKey) => {
      if (!hierAdj.has(aKey)) hierAdj.set(aKey, []);
      if (!hierAdj.has(bKey)) hierAdj.set(bKey, []);
      hierAdj.get(aKey).push(bKey);
      hierAdj.get(bKey).push(aKey);
    };
    for (const e of edges) {
      if (!e || e.edgeType === 'cross') continue;
      const s = nodeMap.get(e.source);
      const t = nodeMap.get(e.target);
      if (!s || !t) continue;
      linkHier(s.key, t.key);
    }
    for (const n of nodes) {
      if (!n || n.isLifeArea) continue;
      if (n.parentKey && nodeMap.has(n.parentKey)) {
        linkHier(n.parentKey, n.key);
      } else if (n.lifeArea && areaByName.has(n.lifeArea) && !(hierAdj.get(n.key) || []).length) {
        linkHier(areaByName.get(n.lifeArea).key, n.key);
      }
    }

    // BFS wave-by-wave starting at Area nodes -> layer 0=Area, 1=Root Topic, 2+=Sub-topic
    const visited = new Set();
    const queue = [];
    for (const area of areaNodes) {
      area._orbitAreaKey = area.key;
      area._orbitRootKey = null;
      area._orbitLayer = 0;
      visited.add(area.key);
      queue.push(area.key);
    }
    while (queue.length > 0) {
      const curKey = queue.shift();
      const curNode = nodeMap.get(curKey);
      const neighbors = [...new Set(hierAdj.get(curKey) || [])].filter((nk) => {
        if (visited.has(nk)) return false;
        const nb = nodeMap.get(nk);
        if (!nb || nb.isLifeArea) return false;
        // Respect explicit hierarchy metadata when present so child edges don't walk upward
        if (curNode && !curNode.isLifeArea) {
          if (curNode.parentKey && curNode.parentKey === nk) return false;
          const dc = curNode.depth != null ? Number(curNode.depth) : null;
          const dn = nb.depth != null ? Number(nb.depth) : null;
          if (dc != null && dn != null && dn < dc) return false;
        }
        return true;
      });
      neighbors.sort((ka, kb) => {
        const na = nodeMap.get(ka);
        const nb = nodeMap.get(kb);
        return String(na?.label || na?.title || ka).localeCompare(String(nb?.label || nb?.title || kb));
      });
      for (const ck of neighbors) {
        if (visited.has(ck)) continue;
        visited.add(ck);
        const childNode = nodeMap.get(ck);
        hierParent.set(ck, curKey);
        if (!hierChildren.has(curKey)) hierChildren.set(curKey, []);
        hierChildren.get(curKey).push(ck);
        childNode._orbitAreaKey = curNode._orbitAreaKey;
        childNode._orbitLayer = (curNode._orbitLayer || 0) + 1;
        childNode._orbitRootKey = curNode.isLifeArea ? ck : curNode._orbitRootKey || ck;
        queue.push(ck);
      }
    }
    for (const n of nodes) {
      if (!n || n.isLifeArea || visited.has(n.key)) continue;
      const fallbackArea = (n.lifeArea && areaByName.get(n.lifeArea)) || areaNodes[0];
      if (fallbackArea) {
        n._orbitAreaKey = fallbackArea.key;
        n._orbitLayer = n.isRootTopic || n.depth === 0 ? 1 : Math.max(2, (Number(n.depth) || 1) + 1);
        n._orbitRootKey = n.pathIds && n.pathIds[0] && nodeMap.has(`topic:${n.pathIds[0]}`) ? `topic:${n.pathIds[0]}` : n.key;
      }
    }
  }

  function resolveActiveAreaNode() {
    if (!hasAreaLayout) return null;
    if (areaNodes.length === 1) return areaNodes[0];
    if (state.focusedKey) {
      const fn = nodeMap.get(state.focusedKey);
      if (fn && fn.isLifeArea) return fn;
    }
    return null;
  }

  function assignOrbitLocalOffsets() {
    if (!hasAreaLayout) return null;
    const activeArea = resolveActiveAreaNode();
    const heptSides = Math.max(7, areaNodes.length);
    const heptRadius = clampNum(96 + Math.sqrt(Math.max(1, nodes.length)) * 3.2, 108, 152);

    // Group non-area nodes per owning area
    const areaTopicMap = new Map(areaNodes.map((a) => [a.key, []]));
    const areaSubMap = new Map(areaNodes.map((a) => [a.key, []]));
    for (const n of nodes) {
      if (!n || n.isLifeArea || !n._orbitAreaKey) continue;
      if ((n._orbitLayer || 1) <= 1) {
        areaTopicMap.get(n._orbitAreaKey)?.push(n);
      } else {
        areaSubMap.get(n._orbitAreaKey)?.push(n);
      }
    }

    let focusedOuterLimit = 360;
    if (activeArea) {
      const fTopics = areaTopicMap.get(activeArea.key) || [];
      const fSubs = areaSubMap.get(activeArea.key) || [];
      const tCount = fTopics.length;
      const sCount = fSubs.length;
      const minCircum = Math.max(tCount * 74, (tCount + sCount) * 34);
      let minTDeg = Infinity;
      let maxTDeg = -Infinity;
      for (const t of fTopics) {
        const d = Number(t.degree) || 0;
        if (d < minTDeg) minTDeg = d;
        if (d > maxTDeg) maxTDeg = d;
      }
      const hasTDegSpread = tCount > 1 && maxTDeg > minTDeg;
      const topicMinR = clampNum(Math.max(118, minCircum / (Math.PI * 2)), 118, 500);
      const topicSpanR = hasTDegSpread ? clampNum(118 + Math.sqrt(Math.max(1, tCount)) * 24, 128, 255) : 0;
      const subMinR = topicMinR + topicSpanR + clampNum(84 + Math.sqrt(Math.max(1, tCount + sCount)) * 6, 88, 152);

      let minSDeg = Infinity;
      let maxSDeg = -Infinity;
      for (const s of fSubs) {
        const d = Number(s.degree) || 0;
        if (d < minSDeg) minSDeg = d;
        if (d > maxSDeg) maxSDeg = d;
      }
      const hasSDegSpread = sCount > 1 && maxSDeg > minSDeg;
      const subSpanR = hasSDegSpread ? clampNum(64 + Math.sqrt(Math.max(1, sCount)) * 12, 70, 150) : 0;
      focusedOuterLimit = subMinR + subSpanR + 120;

      // Active Area anchored at origin (0, 0)
      activeArea._orbitHomeX = 0;
      activeArea._orbitHomeY = 0;
      activeArea._orbitRelAreaKey = null;
      activeArea._orbitDx = 0;
      activeArea._orbitDy = 0;
      activeArea._orbitPull = 'area';

      // Root topics equally distributed 360° around the clicked Area
      const topicAngleMap = new Map();
      const sortedTopics = [...fTopics].sort((a, b) =>
        String(a.label || a.title || a.key).localeCompare(String(b.label || b.title || b.key))
      );
      sortedTopics.forEach((t, idx) => {
        const theta = -Math.PI / 2 + (Math.PI * 2 * idx) / Math.max(1, sortedTopics.length);
        const connRatio = hasTDegSpread ? ((Number(t.degree) || 0) - minTDeg) / (maxTDeg - minTDeg) : 1;
        const r = topicMinR + (1 - connRatio) * topicSpanR;
        t._orbitRelAreaKey = activeArea.key;
        t._orbitTheta = theta;
        t._orbitR = r;
        t._orbitDx = Math.cos(theta) * r;
        t._orbitDy = Math.sin(theta) * r;
        t._orbitPull = 'orbit';
        topicAngleMap.set(t.key, theta);
      });

      // Sub-topics circling equally beyond parent Topic around the clicked Area
      const subsByRoot = new Map();
      for (const s of fSubs) {
        const rk = s._orbitRootKey || sortedTopics[0]?.key || activeArea.key;
        if (!subsByRoot.has(rk)) subsByRoot.set(rk, []);
        subsByRoot.get(rk).push(s);
      }
      const sectorBase = sortedTopics.length > 0 ? (Math.PI * 2) / sortedTopics.length : Math.PI * 2;
      for (const [rk, group] of subsByRoot.entries()) {
        const baseTheta = topicAngleMap.has(rk) ? topicAngleMap.get(rk) : -Math.PI / 2;
        group.sort((a, b) => {
          const da = a._orbitLayer || 2;
          const db = b._orbitLayer || 2;
          if (da !== db) return da - db;
          return String(a.label || a.title || a.key).localeCompare(String(b.label || b.title || b.key));
        });
        const k = group.length;
        const availArc = Math.min(Math.PI * 0.72, Math.max(sectorBase * 0.78, (k * 48) / Math.max(180, subMinR)));
        group.forEach((s, idx) => {
          const offsetFrac = k <= 1 ? 0 : (idx + 0.5) / k - 0.5;
          const theta = baseTheta + offsetFrac * availArc;
          const depthExtra = Math.max(0, (s._orbitLayer || 2) - 2) * 70;
          const connRatio = hasSDegSpread ? ((Number(s.degree) || 0) - minSDeg) / (maxSDeg - minSDeg) : 1;
          const r = subMinR + depthExtra + (1 - connRatio) * subSpanR;
          s._orbitRelAreaKey = activeArea.key;
          s._orbitTheta = theta;
          s._orbitR = r;
          s._orbitDx = Math.cos(theta) * r;
          s._orbitDy = Math.sin(theta) * r;
          s._orbitPull = 'orbit';
        });
      }
    }

    // Position all non-focused Areas (either central heptagon, or parked outside focused Area's circular perimeter)
    const outerParkR = focusedOuterLimit + 380;
    for (const area of areaNodes) {
      const isFocusedArea = activeArea && activeArea.key === area.key;
      const slot = areaSlotMap.get(area.key) || 0;
      const alpha = -Math.PI / 2 + (Math.PI * 2 * slot) / heptSides;
      if (!isFocusedArea) {
        const baseR = activeArea ? outerParkR : heptRadius;
        area._orbitHomeX = Math.cos(alpha) * baseR;
        area._orbitHomeY = Math.sin(alpha) * baseR;
        area._orbitRelAreaKey = null;
        area._orbitDx = 0;
        area._orbitDy = 0;
        area._orbitPull = activeArea ? 'parked' : 'area';

        const topics = [...(areaTopicMap.get(area.key) || [])].sort((a, b) =>
          String(a.label || a.title || a.key).localeCompare(String(b.label || b.title || b.key))
        );
        const subs = areaSubMap.get(area.key) || [];
        const tCount = topics.length;
        let minTDeg = Infinity;
        let maxTDeg = -Infinity;
        for (const t of topics) {
          const d = Number(t.degree) || 0;
          if (d < minTDeg) minTDeg = d;
          if (d > maxTDeg) maxTDeg = d;
        }
        const hasTDegSpread = tCount > 1 && maxTDeg > minTDeg;
        const topicMinR = activeArea ? 70 : clampNum(96 + Math.sqrt(Math.max(1, tCount)) * 9, 98, 175);
        const topicSpanR = hasTDegSpread ? clampNum(112 + Math.sqrt(Math.max(1, tCount)) * 24, 124, 265) : 0;
        const equalDegreeRowSpan = !hasTDegSpread && tCount > 6 ? 48 : 0;
        const equalDegreeRows = tCount > 12 ? 3 : 2;
        const wedgeHalf = clampNum(0.24 + Math.sqrt(Math.max(1, tCount)) * 0.032, 0.24, 0.44);

        const topicPosMap = new Map();
        topics.forEach((t, idx) => {
          const angleFrac = tCount <= 1 ? 0 : (idx + 0.5) / tCount - 0.5;
          const theta = alpha + angleFrac * wedgeHalf * 2;
          const connRatio = hasTDegSpread ? ((Number(t.degree) || 0) - minTDeg) / (maxTDeg - minTDeg) : 1;
          const r = topicMinR + (1 - connRatio) * topicSpanR + (equalDegreeRowSpan ? (idx % equalDegreeRows) * equalDegreeRowSpan : 0);
          const dx = Math.cos(theta) * r;
          const dy = Math.sin(theta) * r;
          t._orbitRelAreaKey = area.key;
          t._orbitDx = dx;
          t._orbitDy = dy;
          t._orbitPull = activeArea ? 'parked' : 'layer';
          topicPosMap.set(t.key, { theta, r });
        });

        let minSDeg = Infinity;
        let maxSDeg = -Infinity;
        for (const s of subs) {
          const d = Number(s.degree) || 0;
          if (d < minSDeg) minSDeg = d;
          if (d > maxSDeg) maxSDeg = d;
        }
        const hasSDegSpread = subs.length > 1 && maxSDeg > minSDeg;
        const subsByRoot = new Map();
        for (const s of subs) {
          const rk = s._orbitRootKey || topics[0]?.key || area.key;
          if (!subsByRoot.has(rk)) subsByRoot.set(rk, []);
          subsByRoot.get(rk).push(s);
        }
        const maxEqualRowOffset = equalDegreeRowSpan ? (equalDegreeRows - 1) * equalDegreeRowSpan : 0;
        const subFloorR = topicMinR + topicSpanR + maxEqualRowOffset + clampNum(62 + Math.sqrt(Math.max(1, subs.length)) * 5, 68, 128);
        for (const [rk, group] of subsByRoot.entries()) {
          const parentPolar = topicPosMap.get(rk) || { theta: alpha, r: topicMinR };
          group.sort((a, b) => String(a.label || a.title || a.key).localeCompare(String(b.label || b.title || b.key)));
          const k = group.length;
          const subArc = clampNum(0.14 + k * 0.05, 0.14, 0.48);
          group.forEach((s, idx) => {
            const frac = k <= 1 ? 0 : (idx + 0.5) / k - 0.5;
            const theta = parentPolar.theta + frac * subArc;
            const depthExtra = Math.max(0, (s._orbitLayer || 2) - 2) * 58;
            const connRatio = hasSDegSpread ? ((Number(s.degree) || 0) - minSDeg) / (maxSDeg - minSDeg) : 1;
            const subR = Math.max(subFloorR, parentPolar.r + 74) + depthExtra + (1 - connRatio) * (hasSDegSpread ? 68 : 0);
            s._orbitRelAreaKey = area.key;
            s._orbitDx = Math.cos(theta) * subR;
            s._orbitDy = Math.sin(theta) * subR;
            s._orbitPull = activeArea ? 'parked' : 'layer';
          });
        }
      }
    }

    syncLiveOrbitTargets();
    return activeArea;
  }

  function syncLiveOrbitTargets() {
    if (!hasAreaLayout) return;
    for (const a of areaNodes) {
      a._orbitTx = a._orbitHomeX || 0;
      a._orbitTy = a._orbitHomeY || 0;
    }
    for (const n of nodes) {
      if (!n || n.isLifeArea) continue;
      if (n._orbitRelAreaKey && nodeMap.has(n._orbitRelAreaKey)) {
        const owner = nodeMap.get(n._orbitRelAreaKey);
        const anchorX = owner.fx != null ? owner.fx : owner.x;
        const anchorY = owner.fy != null ? owner.fy : owner.y;
        n._orbitTx = anchorX + (n._orbitDx || 0);
        n._orbitTy = anchorY + (n._orbitDy || 0);
      } else {
        n._orbitTx = n._orbitHomeX || 0;
        n._orbitTy = n._orbitHomeY || 0;
      }
    }
  }

  function tinyHash01(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return ((h >>> 0) % 10000) / 10000;
  }

  function applyInitialOrbitSeeding(onlyMissing) {
    if (!hasAreaLayout) return;
    for (const a of areaNodes) {
      if (!onlyMissing || !prevNodeMap.has(a.key)) {
        a.x = a._orbitHomeX || 0;
        a.y = a._orbitHomeY || 0;
        a.vx = 0;
        a.vy = 0;
      }
    }
    syncLiveOrbitTargets();
    for (const n of nodes) {
      if (!n || n.isLifeArea) continue;
      if (!onlyMissing || !prevNodeMap.has(n.key)) {
        n.x = (n._orbitTx || 0) + (tinyHash01(n.key + ':ox') - 0.5) * 6;
        n.y = (n._orbitTy || 0) + (tinyHash01(n.key + ':oy') - 0.5) * 6;
        n.vx = 0;
        n.vy = 0;
      }
    }
  }

  if (hasAreaLayout) {
    assignOrbitLocalOffsets();
    applyInitialOrbitSeeding(prevNodeMap.size > 0);
  }

  function step() {
    state.alpha += (state.alphaTarget - state.alpha) * state.alphaDecay;
    const activeAlpha = Math.max(0.015, state.alpha);
    const nLen = nodes.length;
    // Authentic Obsidian / d3-force scaling: continuous 1/r repulsion + continuous center gravity even during drag
    const chargeStrength = 145 + state.prefs.repelForce * 380;
    const centerStrength = 0.01 + state.prefs.centerForce * 0.072;
    const linkStrengthBase = 0.35 + state.prefs.linkForce * 0.55;
    const baseLinkLen = state.prefs.linkDistance;

    // 1. Many-body Coulomb repel (1/r long-range falloff like d3-force + soft physical disc separation on overlap)
    for (let i = 0; i < nLen; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < nLen; j++) {
        const b = nodes[j];
        let dx = b.x - a.x;
        let dy = b.y - a.y;
        let distSq = dx * dx + dy * dy;
        if (distSq < 1) {
          dx = ((i % 5) - 2) * 0.8 + 0.35;
          dy = ((j % 5) - 2) * 0.8 - 0.25;
          distSq = dx * dx + dy * dy;
        }
        const dist = Math.sqrt(distSq);
        const ux = dx / dist;
        const uy = dy / dist;

        const massFactor = (1 + Math.min(24, a.degree) * 0.12) * (1 + Math.min(24, b.degree) * 0.12);
        const repel = (chargeStrength * massFactor * activeAlpha) / Math.max(18, dist);
        let fx = ux * repel;
        let fy = uy * repel;

        // Only separate if actual circular node discs physically touch (no invisible shell)
        const discMin = a.radius + b.radius + 5;
        if (dist < discMin) {
          const overlapPush = (discMin - dist) * 0.4 * activeAlpha;
          fx += ux * overlapPush;
          fy += uy * overlapPush;
        }

        if (a.fx == null) {
          a.vx -= fx;
          a.vy -= fy;
        }
        if (b.fx == null) {
          b.vx += fx;
          b.vy += fy;
        }
      }
    }

    // 2. Iterative d3.forceLink solver (2 passes + 1/minDeg weighting = fluid Obsidian string & chain return)
    const linkIterations = 2;
    for (let iter = 0; iter < linkIterations; iter++) {
      for (const edge of edges) {
        const s = edge.sourceNode;
        const t = edge.targetNode;
        let dx = t.x + t.vx - (s.x + s.vx);
        let dy = t.y + t.vy - (s.y + s.vy);
        if (dx === 0 && dy === 0) {
          dx = 0.5;
          dy = 0.5;
        }
        const dist = Math.hypot(dx, dy);
        const radiusPad = (s.radius + t.radius) * 0.55;
        const targetLen =
          (edge.edgeType === 'area'
            ? baseLinkLen * 1.18
            : edge.edgeType === 'cross'
              ? baseLinkLen * 1.24
              : edge.targetDepth <= 1
                ? baseLinkLen * 0.96
                : baseLinkLen * 0.84) + Math.max(0, radiusPad - 10);

        const sDeg = Math.max(1, s.degree);
        const tDeg = Math.max(1, t.degree);
        const strength = linkStrengthBase / Math.min(sDeg, tDeg);
        const bias = sDeg / (sDeg + tDeg);
        const lPull = ((dist - targetLen) / dist) * activeAlpha * strength * 0.5;
        const px = dx * lPull;
        const py = dy * lPull;

        if (t.fx == null) {
          t.vx -= px * bias;
          t.vy -= py * bias;
        }
        if (s.fx == null) {
          s.vx += px * (1 - bias);
          s.vy += py * (1 - bias);
        }
      }
    }

    // 3. Continuous centering / Area-Heptagon & Orbit radial pulls (stays active during drag so strings anchor cleanly!)
    if (hasAreaLayout) {
      syncLiveOrbitTargets();
    }
    let maxMove = 0;
    let freeCount = 0;
    let freeSumX = 0;
    let freeSumY = 0;
    let freeAreaCount = 0;
    let areaTargetErr = 0;
    for (const n of nodes) {
      if (n.fx != null && n.fy != null) {
        n.x = n.fx;
        n.y = n.fy;
        n.vx = 0;
        n.vy = 0;
        continue;
      }

      if (hasAreaLayout && n._orbitTx != null && n._orbitTy != null) {
        if (n.isLifeArea) {
          // Damp incoming topic-cluster repulsion so Areas hold their central heptagon / clicked center cleanly
          n.vx *= 0.08;
          n.vy *= 0.08;
          const areaSpring = n._orbitPull === 'parked' ? 0.82 : 0.78 + centerStrength * 0.9;
          n.vx += (n._orbitTx - n.x) * areaSpring * Math.max(0.55, activeAlpha);
          n.vy += (n._orbitTy - n.y) * areaSpring * Math.max(0.55, activeAlpha);
          areaTargetErr = Math.max(areaTargetErr, Math.hypot(n._orbitTx - n.x, n._orbitTy - n.y));
          freeAreaCount += 1;
        } else if (n._orbitPull === 'orbit' && n._orbitRelAreaKey && nodeMap.has(n._orbitRelAreaKey)) {
          // Smooth curved polar spiral glide so clicked Area topics & sub-topics circle 360deg without colliding through center
          const owner = nodeMap.get(n._orbitRelAreaKey);
          const ox = owner.fx != null ? owner.fx : owner.x;
          const oy = owner.fy != null ? owner.fy : owner.y;
          const dx = n.x - ox;
          const dy = n.y - oy;
          const curR = Math.hypot(dx, dy);
          const curTheta = curR > 1 ? Math.atan2(dy, dx) : n._orbitTheta;
          let dTheta = n._orbitTheta - curTheta;
          while (dTheta > Math.PI) dTheta -= Math.PI * 2;
          while (dTheta < -Math.PI) dTheta += Math.PI * 2;
          const targetErr = Math.hypot(n._orbitTx - n.x, n._orbitTy - n.y);
          areaTargetErr = Math.max(areaTargetErr, targetErr);
          const stepRate = clampNum(0.36 * Math.max(0.55, activeAlpha), 0.18, 0.44);
          const nextTheta = curTheta + dTheta * stepRate;
          const baseR = curR > 1 ? curR : n._orbitR;
          const nextR = baseR + (n._orbitR - baseR) * stepRate;
          const wpX = ox + Math.cos(nextTheta) * nextR;
          const wpY = oy + Math.sin(nextTheta) * nextR;
          n.vx *= 0.24;
          n.vy *= 0.24;
          n.vx += (wpX - n.x) * 0.74;
          n.vy += (wpY - n.y) * 0.74;
        } else if (n._orbitPull === 'parked') {
          n.vx *= 0.2;
          n.vy *= 0.2;
          n.vx += (n._orbitTx - n.x) * 0.74 * Math.max(0.5, activeAlpha);
          n.vy += (n._orbitTy - n.y) * 0.74 * Math.max(0.5, activeAlpha);
        } else {
          // Preserve radial layering & connection-ordered proximity against fixed-length linkDistance springs
          n.vx *= 0.58;
          n.vy *= 0.58;
          const pullStrength = 0.48 + centerStrength * 0.65;
          n.vx += (n._orbitTx - n.x) * pullStrength * activeAlpha;
          n.vy += (n._orbitTy - n.y) * pullStrength * activeAlpha;
        }
      } else {
        const orphanWeight = n.degree === 0 ? 1.15 : 1.0;
        n.vx += (0 - n.x) * centerStrength * activeAlpha * orphanWeight;
        n.vy += (0 - n.y) * centerStrength * activeAlpha * orphanWeight;
      }

      n.vx *= state.velocityDecay;
      n.vy *= state.velocityDecay;

      const speed = Math.hypot(n.vx, n.vy);
      if (speed > 48) {
        n.vx = (n.vx / speed) * 48;
        n.vy = (n.vy / speed) * 48;
      }

      n.x += n.vx;
      n.y += n.vy;

      freeCount += 1;
      freeSumX += n.x;
      freeSumY += n.y;
      if (speed > maxMove) maxMove = speed;
    }

    if (state.alpha < state.alphaMin && state.alphaTarget <= 0) {
      const centroidOffset = freeCount > 0 ? Math.hypot(freeSumX / freeCount, freeSumY / freeCount) : 0;
      const needsBoost = hasAreaLayout
        ? maxMove > 0.14 || (freeAreaCount > 0 && areaTargetErr > 10)
        : maxMove > 0.14 || (state.prefs.centerForce >= 0.1 && centroidOffset > 18);
      if (state.settleBoostTicks < 360 && needsBoost) {
        state.alpha = 0.1;
        state.settleBoostTicks += 1;
        return true;
      }
      return false;
    }

    return true;
  }

  function tick(count = 1) {
    const n = Math.max(1, Math.floor(count));
    for (let i = 0; i < n; i++) {
      if (!step()) break;
    }
  }

  function setPrefs(nextPrefs = {}, reheatAlpha = 0.72) {
    state.prefs = normalizeGraphPrefs({ ...state.prefs, ...nextPrefs });
    state.settleBoostTicks = 0;
    if (reheatAlpha > 0) {
      state.alpha = Math.max(state.alpha, reheatAlpha);
    }
  }

  function beginDrag(key, wx, wy) {
    const node = nodeMap.get(String(key));
    if (!node) return null;
    state.dragKey = node.key;
    state.settleBoostTicks = 0;
    node.fx = wx;
    node.fy = wy;
    node.x = wx;
    node.y = wy;
    state.alphaTarget = 0.38;
    state.alpha = Math.max(state.alpha, 0.55);
    return node;
  }

  function dragTo(wx, wy) {
    if (!state.dragKey) return;
    const node = nodeMap.get(state.dragKey);
    if (!node) return;
    state.settleBoostTicks = 0;
    node.fx = wx;
    node.fy = wy;
    node.x = wx;
    node.y = wy;
    state.alpha = Math.max(state.alpha, 0.42);
  }

  function endDrag() {
    if (state.dragKey) {
      const node = nodeMap.get(state.dragKey);
      if (node) {
        node.fx = null;
        node.fy = null;
        // Release cleanly without outward cursor fling so link springs + center gravity recoil straight back like Obsidian
        node.vx = 0;
        node.vy = 0;
      }
      state.dragKey = null;
    }
    state.settleBoostTicks = 0;
    state.alphaTarget = 0;
    state.alpha = Math.max(state.alpha, 0.78);
  }

  function replay() {
    nodes.forEach((n, idx) => {
      const a = idx * 2.399963;
      const r = 10 + Math.sqrt(idx) * 14;
      n.x = Math.cos(a) * r;
      n.y = Math.sin(a) * r;
      n.vx = 0;
      n.vy = 0;
      n.fx = null;
      n.fy = null;
    });
    state.settleBoostTicks = 0;
    state.alphaTarget = 0;
    state.alpha = 1.0;
  }

  function hitTestNode(wx, wy, zoom = 1, options = {}) {
    const safeZoom = Math.max(0.05, Number(zoom || 1));
    const padScreen = options.isTouch ? 12 : 5.5;
    let best = null;
    let bestDist = Infinity;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const n = nodes[i];
      const screenDist = Math.hypot(n.x - wx, n.y - wy) * safeZoom;
      const screenR = computeScreenNodeRadius(n.radius, safeZoom);
      if (screenDist <= screenR + padScreen && screenDist < bestDist) {
        bestDist = screenDist;
        best = n;
      }
    }
    return best;
  }

  function exportPositionMap() {
    const out = new Map();
    nodes.forEach((n) => {
      out.set(n.key, { x: n.x, y: n.y, vx: n.vx, vy: n.vy });
    });
    return out;
  }

  function setFocusedKey(nextKey) {
    const normalized = nextKey || null;
    const prevActiveArea = resolveActiveAreaNode();
    state.focusedKey = normalized;
    if (hasAreaLayout) {
      assignOrbitLocalOffsets();
      const nextActiveArea = resolveActiveAreaNode();
      if ((prevActiveArea?.key || null) !== (nextActiveArea?.key || null)) {
        state.alpha = Math.max(state.alpha, 0.88);
        state.settleBoostTicks = 0;
      }
    }
  }

  function getOrbitFocusNodes(targetAreaKey = null) {
    if (!hasAreaLayout) return nodes;
    if (targetAreaKey && areaByKey.has(targetAreaKey)) {
      const owner = areaByKey.get(targetAreaKey);
      const result = [owner];
      for (const n of nodes) {
        if (!n || n.isLifeArea || n._orbitAreaKey !== targetAreaKey) continue;
        result.push({
          ...n,
          x: n._orbitDx || 0,
          y: n._orbitDy || 0,
        });
      }
      result[0] = { ...owner, x: 0, y: 0 };
      return result;
    }
    return nodes.map((n) => {
      if (n.isLifeArea) {
        return {
          ...n,
          x: n._orbitHomeX != null ? n._orbitHomeX : n.x,
          y: n._orbitHomeY != null ? n._orbitHomeY : n.y,
        };
      }
      const owner = n._orbitRelAreaKey ? areaByKey.get(n._orbitRelAreaKey) : null;
      const baseX = owner && owner._orbitHomeX != null ? owner._orbitHomeX : 0;
      const baseY = owner && owner._orbitHomeY != null ? owner._orbitHomeY : 0;
      return {
        ...n,
        x: owner && n._orbitDx != null ? baseX + n._orbitDx : (n._orbitTx != null ? n._orbitTx : n.x),
        y: owner && n._orbitDy != null ? baseY + n._orbitDy : (n._orbitTy != null ? n._orbitTy : n.y),
      };
    });
  }

  return {
    state,
    nodes,
    edges,
    nodeMap,
    step,
    tick,
    setPrefs,
    setFocusedKey,
    getOrbitFocusNodes,
    beginDrag,
    dragTo,
    endDrag,
    replay,
    hitTestNode,
    exportPositionMap,
  };
}

function readThemePalette() {
  if (typeof document === 'undefined' || !document.documentElement) {
    return {
      appBg: '20, 20, 22',
      cardBg: '43, 43, 47',
      pillBg: '53, 53, 58',
      borderLine: '66, 66, 73',
      primaryText: '245, 245, 247',
      secondaryText: '161, 161, 170',
      mutedText: '116, 116, 125',
      accent: '242, 139, 130',
      success: '110, 176, 128',
      secondary1: '196, 112, 105',
      secondary2: '214, 164, 159',
      secondary3: '134, 134, 142',
    };
  }
  const styles = getComputedStyle(document.documentElement);
  const pick = (name, fallback) => {
    const raw = styles.getPropertyValue(name)?.trim();
    if (!raw) return fallback;
    return raw.includes(',') ? raw : raw.split(/\s+/).join(', ');
  };
  return {
    appBg: pick('--color-appbg', '20, 20, 22'),
    cardBg: pick('--color-cardbg', '43, 43, 47'),
    pillBg: pick('--color-pillbg', '53, 53, 58'),
    borderLine: pick('--color-borderline', '66, 66, 73'),
    primaryText: pick('--color-primarytext', '245, 245, 247'),
    secondaryText: pick('--color-secondarytext', '161, 161, 170'),
    mutedText: pick('--color-mutedtext', '116, 116, 125'),
    accent: pick('--color-accent', '242, 139, 130'),
    success: pick('--color-success', '110, 176, 128'),
    secondary1: pick('--color-secondary-1', '196, 112, 105'),
    secondary2: pick('--color-secondary-2', '214, 164, 159'),
    secondary3: pick('--color-secondary-3', '134, 134, 142'),
  };
}

function escapeHtmlSafe(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Mounts or returns a persistent, animated, HiDPI Obsidian Canvas Graph controller
 * inside `containerEl`. Preserves live camera, node positions, and physics across updates.
 */
export function mountObsidianCanvasGraph(containerEl, config = {}) {
  if (!containerEl) return null;

  const normalizeInteractMode = (m) => (m === 'link' ? 'link' : m === 'hierarchy' ? 'hierarchy' : 'move');
  const isGlobal = Boolean(config.isGlobal);
  let prefs = normalizeGraphPrefs(config.prefs);
  let interactMode = normalizeInteractMode(config.interactMode);
  let focusedKey = config.focusedKey || null;
  let hoveredKey = null;
  let rawGraph = config.graph || { nodes: [], edges: [], crossLinkCount: 0 };
  let callbacks = {
    onSelectNode: config.onSelectNode || (() => {}),
    onOpenNode: config.onOpenNode || (() => {}),
    onClearSelection: config.onClearSelection || (() => {}),
    onCreateLink: config.onCreateLink || (() => {}),
    onChangeHierarchy: config.onChangeHierarchy || (() => {}),
    onPrefsChange: config.onPrefsChange || (() => {}),
    onInteractModeChange: config.onInteractModeChange || (() => {}),
    onToggleExpand: config.onToggleExpand || null,
    onOpenLinkModal: config.onOpenLinkModal || null,
    onAddSkillModal: config.onAddSkillModal || null,
    onAddTopicModal: config.onAddTopicModal || null,
  };

  let sim = null;
  let filtered = { nodes: [], edges: [], matchedKeys: new Set(), hasSearch: false };
  let adjacencyMap = new Map();
  let camera = { x: 0, y: 0, zoom: 1 };
  let targetCamera = null;
  let viewW = Math.max(280, containerEl.clientWidth || 360);
  let viewH = Math.max(240, containerEl.clientHeight || (isGlobal ? 400 : 296));
  let settingsOpen = false;
  let isFullscreen = false;
  let userAdjustedCamera = false;
  let lastTapKey = null;
  let lastTapAt = 0;

  const initialStageHeight = isGlobal
    ? 'clamp(360px, 56vh, 480px)'
    : config.expanded
      ? 'clamp(420px, 60vh, 520px)'
      : 'clamp(300px, 42vh, 360px)';

  // Build crisp overlay DOM once
  containerEl.innerHTML = `
    <div data-og-shell class="obsidian-graph-shell bg-appbg border border-borderline rounded-[24px] overflow-hidden relative flex flex-col">
      <div class="flex items-center justify-between gap-2 px-3.5 pt-3 pb-2 border-b border-borderline/60 flex-wrap bg-appbg/95 relative z-20">
        <div class="min-w-0">
          <div class="flex items-center gap-1.5 min-w-0">
            <span data-og-title class="text-xs font-semibold text-primarytext whitespace-nowrap truncate">${escapeHtmlSafe(config.title || (isGlobal ? 'Global Knowledge Graph' : 'Local Graph'))}</span>
            <span class="text-xs text-mutedtext flex-shrink-0">·</span>
            <span data-og-stats class="text-[11px] text-secondarytext tabular-nums truncate">0 nodes</span>
          </div>
          <p data-og-hint class="text-[10.5px] text-mutedtext mt-0.5 truncate">Drag nodes with live physics · Tap to focus · Double-tap to open</p>
        </div>
        <div class="flex items-center gap-1.5 flex-shrink-0">
          ${isGlobal ? `<button type="button" data-og-action="toggle-life-areas" title="Show or hide Areas of Life in graph" aria-pressed="true" class="tactile-btn min-h-[30px] px-2.5 py-1 rounded-xl border text-[10.5px] font-semibold whitespace-nowrap transition">Areas</button>` : ''}
          <div class="inline-flex items-center p-0.5 rounded-xl bg-cardbg border border-borderline/80">
            <button type="button" data-og-mode="move" class="tactile-btn min-h-[28px] px-2.5 py-0.5 rounded-[8px] text-[10.5px] whitespace-nowrap transition">Move</button>
            <button type="button" data-og-mode="link" class="tactile-btn min-h-[28px] px-2.5 py-0.5 rounded-[8px] text-[10.5px] whitespace-nowrap transition">Link</button>
            <button type="button" data-og-mode="hierarchy" class="tactile-btn min-h-[28px] px-2.5 py-0.5 rounded-[8px] text-[10.5px] whitespace-nowrap transition">Hierarchy</button>
          </div>
          ${callbacks.onOpenLinkModal ? `<button type="button" data-og-action="add-link" class="tactile-btn min-h-[30px] px-2.5 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[10.5px] font-semibold text-primarytext whitespace-nowrap transition">+ Link</button>` : ''}
          ${callbacks.onAddSkillModal ? `<button type="button" data-og-action="add-skill" class="tactile-btn min-h-[30px] px-2.5 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[10.5px] font-semibold text-coral whitespace-nowrap transition">+ Skill</button>` : ''}
          ${callbacks.onAddTopicModal ? `<button type="button" data-og-action="add-topic" class="tactile-btn min-h-[30px] px-2.5 py-1 rounded-xl bg-pillbg border border-borderline hover:border-coral text-[10.5px] font-semibold text-coral whitespace-nowrap transition">+ Topic</button>` : ''}
          <button type="button" data-og-action="fullscreen" title="Toggle fullscreen graph" aria-label="Toggle fullscreen graph" class="tactile-btn w-8 h-8 rounded-xl bg-pillbg border border-borderline hover:border-coral text-secondarytext hover:text-primarytext flex items-center justify-center transition"><svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 8V4m0 0h4M4 4l5 5m11-5h-4m4 0v4m0-4l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg></button>
          <button type="button" data-og-action="gear" title="Obsidian Graph settings" aria-label="Graph settings" class="tactile-btn w-8 h-8 rounded-xl bg-pillbg border border-borderline hover:border-coral text-secondarytext hover:text-primarytext flex items-center justify-center transition">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" stroke-width="1.9" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M9.594 3.94c.09-.542.56-.94 1.11-.94h2.593c.55 0 1.02.398 1.11.94l.213 1.281c.063.374.313.686.645.87.074.04.147.083.22.127.324.196.72.257 1.075.124l1.217-.456a1.125 1.125 0 011.37.49l1.296 2.247a1.125 1.125 0 01-.26 1.431l-1.003.827c-.293.24-.438.613-.431.992a6.759 6.759 0 010 .255c-.007.378.138.75.43.99l1.005.828c.424.35.534.954.26 1.43l-1.298 2.247a1.125 1.125 0 01-1.369.491l-1.217-.456c-.355-.133-.75-.072-1.076.124a6.57 6.57 0 01-.22.128c-.331.183-.581.495-.644.869l-.213 1.28c-.09.543-.56.941-1.11.941h-2.594c-.55 0-1.02-.398-1.11-.94l-.213-1.281c-.062-.374-.312-.686-.644-.87a6.52 6.52 0 01-.22-.127c-.325-.196-.72-.257-1.076-.124l-1.217.456a1.125 1.125 0 01-1.369-.49l-1.297-2.247a1.125 1.125 0 01.26-1.431l1.004-.827c.292-.24.437-.613.43-.992a6.932 6.932 0 010-.255c.007-.378-.138-.75-.43-.99l-1.004-.828a1.125 1.125 0 01-.26-1.43l1.297-2.247a1.125 1.125 0 011.37-.491l1.216.456c.356.133.751.072 1.076-.124.072-.044.146-.087.22-.128.332-.183.582-.495.644-.869l.214-1.281z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/></svg>
          </button>
        </div>
      </div>

      <div data-og-stage style="height: ${initialStageHeight};" class="relative w-full touch-none select-none overflow-hidden bg-appbg">
        <canvas data-og-canvas class="w-full h-full block cursor-grab" style="touch-action: none;"></canvas>

        <!-- Floating Hover Pill -->
        <div data-og-hover-pill class="hidden pointer-events-none absolute top-2.5 left-3 max-w-[calc(100%-24px)] bg-cardbg/95 backdrop-blur-sm border border-borderline/90 rounded-full px-3 py-1 text-[11px] text-primarytext shadow-sm truncate z-10"></div>

        <!-- Obsidian Settings Popover -->
        <div data-og-settings-panel class="hidden absolute top-2.5 right-2.5 w-[228px] max-w-[calc(100%-20px)] max-h-[calc(100%-52px)] overflow-y-auto no-scrollbar bg-cardbg/95 backdrop-blur-md border border-borderline rounded-2xl p-3 space-y-2.5 shadow-xl z-20">
          <div class="flex items-center justify-between">
            <span class="text-[11px] font-bold uppercase tracking-wider text-secondarytext">Graph Controls</span>
            <button type="button" data-og-action="replay" class="px-2 py-0.5 rounded-lg bg-pillbg border border-borderline hover:border-coral text-[10.5px] font-semibold text-coral transition">Animate</button>
          </div>
          <div class="relative">
            <input type="text" data-og-search placeholder="Filter nodes..." class="w-full bg-sheetbg text-xs text-primarytext placeholder-mutedtext px-2.5 py-1.5 pr-6 rounded-xl border border-borderline focus:border-coral focus:outline-none" />
            <button type="button" data-og-clear-search class="hidden absolute right-1.5 top-1/2 -translate-y-1/2 text-mutedtext hover:text-primarytext text-xs px-1">×</button>
          </div>
          <div class="space-y-1.5 pt-0.5 text-[11.5px] text-primarytext">
            ${isGlobal ? `<label class="flex items-center justify-between cursor-pointer"><span>Areas of life</span><input type="checkbox" data-og-toggle="showLifeAreas" class="accent-coral w-3.5 h-3.5" /></label>` : ''}
            ${isGlobal ? `<label class="flex items-center justify-between cursor-pointer"><span>Sub-topics</span><input type="checkbox" data-og-toggle="showSubtopics" class="accent-coral w-3.5 h-3.5" /></label>` : ''}
            <label class="flex items-center justify-between cursor-pointer"><span>Orphans</span><input type="checkbox" data-og-toggle="showOrphans" class="accent-coral w-3.5 h-3.5" /></label>
            <label class="flex items-center justify-between cursor-pointer"><span>Arrows</span><input type="checkbox" data-og-toggle="showArrows" class="accent-coral w-3.5 h-3.5" /></label>
            <label class="flex items-center justify-between cursor-pointer"><span>Tonal areas</span><input type="checkbox" data-og-toggle="colorByArea" class="accent-coral w-3.5 h-3.5" /></label>
          </div>
          <div class="space-y-2 pt-1 border-t border-borderline/60 text-[10.5px] text-secondarytext">
            <div>
              <div class="flex justify-between"><span>Text fade</span><span data-og-val="textFade" class="tabular-nums"></span></div>
              <input type="range" data-og-range="textFade" min="0.15" max="1.4" step="0.05" class="w-full accent-coral h-1.5 cursor-pointer" />
            </div>
            <div>
              <div class="flex justify-between"><span>Center force</span><span data-og-val="centerForce" class="tabular-nums"></span></div>
              <input type="range" data-og-range="centerForce" min="0.05" max="1" step="0.05" class="w-full accent-coral h-1.5 cursor-pointer" />
            </div>
            <div>
              <div class="flex justify-between"><span>Repel force</span><span data-og-val="repelForce" class="tabular-nums"></span></div>
              <input type="range" data-og-range="repelForce" min="0.1" max="1" step="0.05" class="w-full accent-coral h-1.5 cursor-pointer" />
            </div>
            <div>
              <div class="flex justify-between"><span>Link distance</span><span data-og-val="linkDistance" class="tabular-nums"></span></div>
              <input type="range" data-og-range="linkDistance" min="60" max="240" step="5" class="w-full accent-coral h-1.5 cursor-pointer" />
            </div>
          </div>
          <button type="button" data-og-action="reset-prefs" class="w-full py-1.5 rounded-xl bg-sheetbg border border-borderline hover:border-coral text-[11px] font-medium text-secondarytext hover:text-primarytext transition">Reset defaults</button>
        </div>

        <!-- Bottom-Left Camera Controls -->
        <div class="absolute left-3 bottom-3 flex items-center gap-1 bg-cardbg/95 backdrop-blur-sm p-1 rounded-full border border-borderline z-10">
          <button type="button" data-og-action="zoom-out" aria-label="Zoom out graph" class="tactile-btn w-7 h-7 rounded-full text-secondarytext hover:text-primarytext text-xs font-bold flex items-center justify-center">−</button>
          <button type="button" data-og-action="fit" aria-label="Fit graph view" class="tactile-btn px-2 h-7 rounded-full text-[10px] font-semibold text-secondarytext hover:text-coral flex items-center justify-center">Fit</button>
          <button type="button" data-og-action="zoom-in" aria-label="Zoom in graph" class="tactile-btn w-7 h-7 rounded-full text-secondarytext hover:text-primarytext text-xs font-bold flex items-center justify-center">+</button>
        </div>

        <!-- Bottom-Right Legend -->
        <div class="hidden sm:flex absolute right-3 bottom-3 items-center gap-3 bg-cardbg/90 backdrop-blur-sm px-3 py-1.5 rounded-full border border-borderline text-[10.5px] text-secondarytext pointer-events-none z-10">
          ${isGlobal ? `<span data-og-area-legend class="inline-flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full bg-coral border border-appbg inline-block"></span>Area</span>` : ''}
          <span class="inline-flex items-center gap-1.5"><span class="w-4 h-[1.5px] bg-secondarytext inline-block"></span>Hierarchy</span>
          <span class="inline-flex items-center gap-1.5"><span class="w-4 border-t-[1.5px] border-dashed border-coral inline-block"></span>Cross-link</span>
        </div>
      </div>
    </div>
  `;

  const shellEl = containerEl.querySelector('[data-og-shell]');
  const stageEl = containerEl.querySelector('[data-og-stage]');
  const canvas = containerEl.querySelector('[data-og-canvas]');
  const ctx = canvas.getContext('2d');
  const titleEl = containerEl.querySelector('[data-og-title]');
  const statsEl = containerEl.querySelector('[data-og-stats]');
  const hintEl = containerEl.querySelector('[data-og-hint]');
  const hoverPillEl = containerEl.querySelector('[data-og-hover-pill]');
  const settingsPanelEl = containerEl.querySelector('[data-og-settings-panel]');
  const fullscreenBtn = containerEl.querySelector('[data-og-action="fullscreen"]');
  const gearBtn = containerEl.querySelector('[data-og-action="gear"]');
  const searchInputEl = containerEl.querySelector('[data-og-search]');
  const clearSearchBtn = containerEl.querySelector('[data-og-clear-search]');

  function setFullscreen(next) {
    isFullscreen = Boolean(next);
    if (shellEl) {
      if (isFullscreen && typeof document !== 'undefined' && document.body && shellEl.parentNode !== document.body) {
        document.body.appendChild(shellEl);
      } else if (!isFullscreen && shellEl.parentNode !== containerEl) {
        containerEl.appendChild(shellEl);
      }
      shellEl.className = isFullscreen
        ? 'obsidian-graph-shell bg-appbg border border-borderline rounded-2xl overflow-hidden fixed inset-3 z-[120] flex flex-col'
        : 'obsidian-graph-shell bg-appbg border border-borderline rounded-[24px] overflow-hidden relative flex flex-col';
      shellEl.style.boxShadow = isFullscreen ? '0 0 0 9999px rgba(0, 0, 0, 0.72)' : '';
    }
    if (stageEl) {
      if (isFullscreen) {
        stageEl.style.flex = '1 1 0%';
        stageEl.style.height = 'auto';
      } else {
        stageEl.style.flex = '';
        stageEl.style.height = isGlobal
          ? 'clamp(360px, 56vh, 480px)'
          : config.expanded
            ? 'clamp(420px, 60vh, 520px)'
            : 'clamp(300px, 42vh, 360px)';
      }
    }
    if (fullscreenBtn) {
      fullscreenBtn.classList.toggle('border-coral', isFullscreen);
      fullscreenBtn.classList.toggle('text-coral', isFullscreen);
    }
    updateCanvasResolution();
    if (!userAdjustedCamera && sim) {
      camera = computeFitCamera(sim.nodes, viewW, viewH, 54);
      targetCamera = null;
    }
    ensureAnimating();
  }

  function syncToolbarUI() {
    (shellEl || containerEl).querySelectorAll('[data-og-mode]').forEach((btn) => {
      const m = btn.getAttribute('data-og-mode');
      const active = m === interactMode;
      btn.className = active
        ? m === 'link' || m === 'hierarchy'
          ? 'tactile-btn min-h-[28px] px-2.5 py-0.5 rounded-[8px] text-[10.5px] whitespace-nowrap transition bg-coral text-onaccent font-semibold'
          : 'tactile-btn min-h-[28px] px-2.5 py-0.5 rounded-[8px] text-[10.5px] whitespace-nowrap transition bg-pillbg text-primarytext font-semibold'
        : 'tactile-btn min-h-[28px] px-2.5 py-0.5 rounded-[8px] text-[10.5px] whitespace-nowrap transition text-secondarytext hover:text-primarytext font-medium';
    });
    if (hintEl) {
      hintEl.textContent =
        interactMode === 'link'
          ? 'Link mode: drag any node onto another to connect'
          : interactMode === 'hierarchy'
            ? 'Hierarchy mode: drag a node onto a parent or Area to nest / move'
            : 'Drag nodes (Shift+drag link · Alt+drag hierarchy) · Scroll to zoom';
    }
    if (gearBtn) {
      gearBtn.classList.toggle('border-coral', settingsOpen);
      gearBtn.classList.toggle('text-coral', settingsOpen);
    }
    if (settingsPanelEl) {
      settingsPanelEl.classList.toggle('hidden', !settingsOpen);
    }
    if (searchInputEl && searchInputEl.value !== prefs.searchQuery) {
      searchInputEl.value = prefs.searchQuery;
    }
    if (clearSearchBtn) {
      clearSearchBtn.classList.toggle('hidden', !prefs.searchQuery);
    }
    ['showLifeAreas', 'showSubtopics', 'showOrphans', 'showArrows', 'colorByArea'].forEach((k) => {
      const inp = (shellEl || containerEl).querySelector(`[data-og-toggle="${k}"]`);
      if (inp) inp.checked = Boolean(prefs[k]);
    });
    const lifeAreasBtn = (shellEl || containerEl).querySelector('[data-og-action="toggle-life-areas"]');
    if (lifeAreasBtn) {
      const activeAreas = Boolean(prefs.showLifeAreas);
      lifeAreasBtn.setAttribute('aria-pressed', activeAreas ? 'true' : 'false');
      lifeAreasBtn.className = activeAreas
        ? 'tactile-btn min-h-[30px] px-2.5 py-1 rounded-xl bg-pillbg border border-coral/75 text-[10.5px] font-semibold text-coral whitespace-nowrap transition'
        : 'tactile-btn min-h-[30px] px-2.5 py-1 rounded-xl bg-cardbg border border-borderline/80 hover:border-borderline text-[10.5px] font-medium text-secondarytext hover:text-primarytext whitespace-nowrap transition';
    }
    const areaLegendEl = (shellEl || containerEl).querySelector('[data-og-area-legend]');
    if (areaLegendEl) {
      areaLegendEl.classList.toggle('hidden', !prefs.showLifeAreas);
    }
    ['textFade', 'centerForce', 'repelForce', 'linkDistance'].forEach((k) => {
      const inp = (shellEl || containerEl).querySelector(`[data-og-range="${k}"]`);
      const lbl = (shellEl || containerEl).querySelector(`[data-og-val="${k}"]`);
      if (inp) inp.value = String(prefs[k]);
      if (lbl) lbl.textContent = k === 'linkDistance' ? `${Math.round(prefs[k])}px` : prefs[k].toFixed(2);
    });
    if (statsEl) {
      const nCount = filtered.nodes.length;
      const crossCount = filtered.edges.filter((e) => e.edgeType === 'cross').length;
      const matchStr = filtered.hasSearch ? ` · ${filtered.matchedKeys.size} matched` : '';
      statsEl.textContent = `${nCount} nodes · ${crossCount} cross-links${matchStr}`;
    }
  }

  function rebuildFilteredSimulation(preservePositions = true, fitAfter = false) {
    const prevPos = preservePositions && sim ? sim.exportPositionMap() : new Map();
    filtered = filterGraphNodesAndEdges(rawGraph.nodes || [], rawGraph.edges || [], prefs, { isGlobal });
    sim = createObsidianForceSimulation(filtered.nodes, filtered.edges, {
      prefs,
      prevNodeMap: prevPos,
      focusedKey,
      initialAlpha: preservePositions && prevPos.size > 0 ? 0.42 : 0.92,
    });

    // Brief initial spread for fit bounding box, while keeping high alpha for live Obsidian physics bloom
    if (!preservePositions || prevPos.size === 0) {
      sim.tick(40);
      sim.state.alpha = 0.88;
      sim.state.settleBoostTicks = 0;
    }

    adjacencyMap = new Map();
    sim.nodes.forEach((n) => adjacencyMap.set(n.key, new Set()));
    sim.edges.forEach((e) => {
      adjacencyMap.get(e.sourceNode.key)?.add(e.targetNode.key);
      adjacencyMap.get(e.targetNode.key)?.add(e.sourceNode.key);
    });

    if (focusedKey && !sim.nodeMap.has(focusedKey)) {
      focusedKey = null;
    }
    if (hoveredKey && !sim.nodeMap.has(hoveredKey)) {
      hoveredKey = null;
    }

    if (fitAfter) {
      if (!preservePositions) userAdjustedCamera = false;
      const fit = computeFitCamera(sim.nodes, viewW, viewH, 54);
      if (!preservePositions) {
        camera = fit;
        targetCamera = null;
      } else {
        targetCamera = fit;
      }
    }
    syncToolbarUI();
    ensureAnimating();
  }

  function updateCanvasResolution() {
    if (!stageEl || !canvas) return;
    const rect = stageEl.getBoundingClientRect();
    const nextW = Math.max(240, Math.round(rect.width || stageEl.clientWidth || 360));
    const nextH = Math.max(200, Math.round(rect.height || stageEl.clientHeight || 300));
    const dpr = Math.max(1, Math.min(2.5, window.devicePixelRatio || 1));
    viewW = nextW;
    viewH = nextH;
    const targetPxW = Math.round(nextW * dpr);
    const targetPxH = Math.round(nextH * dpr);
    if (canvas.width !== targetPxW || canvas.height !== targetPxH) {
      canvas.width = targetPxW;
      canvas.height = targetPxH;
    }
  }

  // Per-node and per-edge smooth animated alpha/emphasis values
  const nodeLitMap = new Map();
  let linkDrag = null; // { sourceKey, wx, wy, targetKey }
  let gesture = null;
  const activeTouches = new Map();
  let pinchState = null;

  function findDragTargetAt(wx, wy, sourceKey, dragMode = 'link') {
    const srcNode = sim?.nodeMap.get(sourceKey);
    if (!srcNode) return null;
    const safeZoom = Math.max(0.05, Number(camera.zoom || 1));
    let best = null;
    let bestDist = Infinity;
    for (const n of sim.nodes) {
      if (n.key === sourceKey) continue;
      if (dragMode === 'hierarchy') {
        if (n.key.startsWith(`${sourceKey}>`)) continue;
        if (srcNode.parentKey && srcNode.parentKey === n.key) continue;
        if (n.isLifeArea && srcNode.isRootTopic && srcNode.lifeArea === n.lifeArea) continue;
      } else {
        if (n.isLifeArea) continue;
        if (window.ProgressSystemLogic?.isDirectParentChildKeys?.(sourceKey, n.key)) continue;
      }
      const screenDist = Math.hypot(n.x - wx, n.y - wy) * safeZoom;
      const screenR = computeScreenNodeRadius(n.radius, safeZoom);
      if (screenDist <= screenR + 9 && screenDist < bestDist) {
        bestDist = screenDist;
        best = n;
      }
    }
    return best;
  }

  function updateDragActionHoverPill(srcNode, snapNode, dragMode) {
    if (!hoverPillEl) return;
    if (dragMode === 'hierarchy' && srcNode) {
      if (snapNode) {
        if (snapNode.isLifeArea) {
          hoverPillEl.textContent = srcNode.isRootTopic
            ? `Move "${srcNode.title}" → Area: ${snapNode.title}`
            : `Promote "${srcNode.title}" → Top-level in ${snapNode.title}`;
        } else {
          hoverPillEl.textContent = `Nest "${srcNode.title}" inside "${snapNode.title}"`;
        }
      } else {
        hoverPillEl.textContent = `Drag "${srcNode.title}" onto a new parent or Area…`;
      }
      hoverPillEl.classList.remove('hidden');
      return;
    }
    updateHoverPill(snapNode || srcNode);
  }

  function updateHoverPill(node) {
    if (!hoverPillEl) return;
    if (!node) {
      hoverPillEl.classList.add('hidden');
      hoverPillEl.textContent = '';
      return;
    }
    if (node.isLifeArea) {
      const tCount = Number(node.topicCount || 0);
      const areaParts = [
        `${node.title} · Area of Life`,
        `${tCount} ${tCount === 1 ? 'topic' : 'topics'}`,
        node.rawCompletionPct > 0 ? `${node.rawCompletionPct}% progress` : null,
      ].filter(Boolean);
      hoverPillEl.textContent = areaParts.join(' · ');
      hoverPillEl.classList.remove('hidden');
      return;
    }
    const staleLabel = !node.isStale
      ? null
      : node.staleReason === 'no_milestones'
        ? 'No milestones'
        : node.staleReason === 'no_progress'
          ? 'No progress'
          : `Inactive ${Math.max(8, Number(node.idleDays) || 8)}d`;
    const parts = [
      node.title,
      node.lifeArea || null,
      node.level ? `L${node.level}` : null,
      typeof node.totalMilestones === 'number' && node.totalMilestones > 0 ? `${node.doneMilestones}/${node.totalMilestones}` : null,
      staleLabel,
      node.degree > 0 ? `${node.degree} links` : 'Isolated',
    ].filter(Boolean);
    hoverPillEl.textContent = parts.join(' · ');
    hoverPillEl.classList.remove('hidden');
  }

  let rafId = null;
  let lastDrawAt = 0;

  function resolveAreaTonalColor(area, pal) {
    const map = {
      Aesthetic: pal.accent,
      Knowledge: pal.secondary1,
      Portfolio: pal.secondary2,
      Personality: pal.primaryText,
      Social: pal.secondary3,
      Strength: pal.success,
      Karma: pal.secondaryText,
    };
    return `rgb(${map[area] || pal.secondary1})`;
  }

  function resolveNodeFillColor(node, pal) {
    if (node.isLifeArea) {
      if (prefs.colorByArea && node.lifeArea) {
        return resolveAreaTonalColor(node.lifeArea, pal);
      }
      return node.topicCount > 0 ? `rgb(${pal.accent})` : `rgb(${pal.mutedText})`;
    }
    const isStaleNode = Boolean(node.isStale && !node.isMaxLevel && (Number(node.rawCompletionPct) || 0) < 100);
    if (isStaleNode) return `rgb(${pal.mutedText})`;
    if (prefs.colorByArea && node.lifeArea) {
      if (node.status === 'locked' && !node.isRootTopic) {
        return `rgb(${pal.mutedText})`;
      }
      return resolveAreaTonalColor(node.lifeArea, pal);
    }
    if (node.isRoot || node.isRootTopic) return `rgb(${pal.accent})`;
    if (node.status === 'mastered') return `rgb(${pal.success})`;
    if (node.status === 'unlocked') return isGlobal ? `rgb(${pal.primaryText})` : `rgb(${pal.accent})`;
    return `rgb(${pal.mutedText})`;
  }

  function drawArrowHead(c, sx, sy, tx, ty, targetRadiusScreen, color, alpha) {
    const dx = tx - sx;
    const dy = ty - sy;
    const dist = Math.hypot(dx, dy);
    if (dist < targetRadiusScreen + 8) return;
    const ux = dx / dist;
    const uy = dy / dist;
    const tipX = tx - ux * (targetRadiusScreen + 3);
    const tipY = ty - uy * (targetRadiusScreen + 3);
    const len = 7;
    const wing = 3.4;
    c.save();
    c.globalAlpha = alpha;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(tipX, tipY);
    c.lineTo(tipX - ux * len - uy * wing, tipY - uy * len + ux * wing);
    c.lineTo(tipX - ux * len + uy * wing, tipY - uy * len - ux * wing);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawFrame(now) {
    rafId = null;
    updateCanvasResolution();
    const dpr = canvas.width / Math.max(1, viewW);
    const pal = readThemePalette();

    let needsMore = false;
    if (sim) {
      const stepped = sim.step();
      if (stepped) needsMore = true;
    }

    if (targetCamera) {
      camera.x += (targetCamera.x - camera.x) * 0.22;
      camera.y += (targetCamera.y - camera.y) * 0.22;
      camera.zoom += (targetCamera.zoom - camera.zoom) * 0.22;
      if (
        Math.abs(targetCamera.x - camera.x) < 0.35 &&
        Math.abs(targetCamera.y - camera.y) < 0.35 &&
        Math.abs(targetCamera.zoom - camera.zoom) < 0.004
      ) {
        camera = { ...targetCamera };
        targetCamera = null;
      } else {
        needsMore = true;
      }
    }

    const activeFocusKey = hoveredKey || focusedKey;
    const activeNeighbors = activeFocusKey ? adjacencyMap.get(activeFocusKey) || new Set() : null;

    ctx.save();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, viewW, viewH);

    // 1. Subtle world-locked Obsidian dot background
    const gridSpacingWorld = 34;
    const gridScreenSpacing = gridSpacingWorld * camera.zoom;
    if (gridScreenSpacing >= 12) {
      const startW = screenToWorld(0, 0, viewW, viewH, camera);
      const endW = screenToWorld(viewW, viewH, viewW, viewH, camera);
      const firstX = Math.floor(startW.x / gridSpacingWorld) * gridSpacingWorld;
      const firstY = Math.floor(startW.y / gridSpacingWorld) * gridSpacingWorld;
      const dotAlpha = clampNum((gridScreenSpacing - 12) / 28, 0.08, 0.36);
      ctx.fillStyle = `rgba(${pal.borderLine}, ${dotAlpha.toFixed(2)})`;
      for (let gx = firstX; gx <= endW.x; gx += gridSpacingWorld) {
        for (let gy = firstY; gy <= endW.y; gy += gridSpacingWorld) {
          const sp = worldToScreen(gx, gy, viewW, viewH, camera);
          ctx.fillRect(sp.x - 0.75, sp.y - 0.75, 1.5, 1.5);
        }
      }
    }

    // 2. Smooth highlight state interpolation
    let animAlphaChanged = false;
    if (sim) {
      for (const n of sim.nodes) {
        let targetLit = 1;
        if (filtered.hasSearch) {
          const isDirect = filtered.matchedKeys.has(n.key);
          const nbrMatch = Array.from(adjacencyMap.get(n.key) || []).some((k) => filtered.matchedKeys.has(k));
          targetLit = isDirect ? 1 : nbrMatch ? 0.62 : 0.24;
        }
        if (activeFocusKey) {
          const isLit = n.key === activeFocusKey || activeNeighbors.has(n.key);
          targetLit = isLit ? 1 : 0.28;
        }
        const curLit = nodeLitMap.has(n.key) ? nodeLitMap.get(n.key) : targetLit;
        const nextLit = curLit + (targetLit - curLit) * 0.24;
        if (Math.abs(targetLit - nextLit) > 0.012) {
          animAlphaChanged = true;
          nodeLitMap.set(n.key, nextLit);
        } else {
          nodeLitMap.set(n.key, targetLit);
        }
      }
    }
    if (animAlphaChanged) needsMore = true;

    // 3. Draw Edges
    if (sim) {
      for (const edge of sim.edges) {
        const s = edge.sourceNode;
        const t = edge.targetNode;
        const p1 = worldToScreen(s.x, s.y, viewW, viewH, camera);
        const p2 = worldToScreen(t.x, t.y, viewW, viewH, camera);
        if (
          (p1.x < -80 && p2.x < -80) ||
          (p1.x > viewW + 80 && p2.x > viewW + 80) ||
          (p1.y < -80 && p2.y < -80) ||
          (p1.y > viewH + 80 && p2.y > viewH + 80)
        ) {
          continue;
        }

        const isCross = edge.edgeType === 'cross';
        const isAreaEdge = edge.edgeType === 'area';
        const isEdgeActive = activeFocusKey && (s.key === activeFocusKey || t.key === activeFocusKey);
        const litS = nodeLitMap.get(s.key) ?? 1;
        const litT = nodeLitMap.get(t.key) ?? 1;
        let alpha = isEdgeActive ? 0.92 : Math.min(litS, litT) * (isCross ? 0.72 : isAreaEdge ? 0.34 : 0.42);
        if (filtered.hasSearch && !activeFocusKey) {
          alpha = filtered.matchedKeys.has(s.key) || filtered.matchedKeys.has(t.key) ? 0.76 : 0.1;
        }

        const strokeColor = isEdgeActive
          ? `rgb(${pal.accent})`
          : isCross
            ? `rgb(${pal.accent})`
            : isAreaEdge
              ? `rgb(${pal.secondaryText})`
              : edge.mastered
                ? `rgb(${pal.success})`
                : `rgb(${pal.secondaryText})`;

        ctx.save();
        ctx.globalAlpha = clampNum(alpha, 0.06, 0.96);
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = isEdgeActive ? 1.85 : isCross ? 1.3 : isAreaEdge ? 1.15 : 1.05;
        if (isCross) ctx.setLineDash([5, 4]);
        else if (isAreaEdge) ctx.setLineDash([2, 3]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        ctx.restore();

        if (prefs.showArrows) {
          const tScreenR = computeScreenNodeRadius(t.radius, camera.zoom);
          drawArrowHead(ctx, p1.x, p1.y, p2.x, p2.y, tScreenR, strokeColor, clampNum(alpha * 1.1, 0.08, 0.96));
        }
      }
    }

    // 4. Draw Link-Drag or Hierarchy-Drag preview tether if connecting / reparenting two nodes
    if (linkDrag && sim) {
      const srcNode = sim.nodeMap.get(linkDrag.sourceKey);
      if (srcNode) {
        const isHierarchyDrag = linkDrag.kind === 'hierarchy';
        const p1 = worldToScreen(srcNode.x, srcNode.y, viewW, viewH, camera);
        const targetNode = linkDrag.targetKey ? sim.nodeMap.get(linkDrag.targetKey) : null;
        const p2 = targetNode
          ? worldToScreen(targetNode.x, targetNode.y, viewW, viewH, camera)
          : worldToScreen(linkDrag.wx, linkDrag.wy, viewW, viewH, camera);
        ctx.save();
        ctx.strokeStyle = isHierarchyDrag && !targetNode ? `rgb(${pal.primaryText})` : `rgb(${pal.accent})`;
        ctx.lineWidth = isHierarchyDrag ? 2.4 : 2.2;
        if (!isHierarchyDrag) ctx.setLineDash([6, 4]);
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
        if (isHierarchyDrag) {
          const tR = targetNode ? computeScreenNodeRadius(targetNode.radius, camera.zoom) : 2;
          drawArrowHead(ctx, p1.x, p1.y, p2.x, p2.y, tR, ctx.strokeStyle, 0.96);
        }
        if (targetNode) {
          const rScreen = computeScreenNodeRadius(targetNode.radius, camera.zoom) + 4.5;
          ctx.setLineDash(isHierarchyDrag ? [] : [3, 3]);
          ctx.beginPath();
          ctx.arc(p2.x, p2.y, rScreen, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // 5. Draw Nodes (non-active first so discs layer naturally) then Labels (highest priority first so labels never overlap!)
    if (sim) {
      const sortedNodes = [...sim.nodes].sort((a, b) => {
        const aTop = a.key === hoveredKey || a.key === focusedKey ? 2 : activeNeighbors?.has(a.key) ? 1 : 0;
        const bTop = b.key === hoveredKey || b.key === focusedKey ? 2 : activeNeighbors?.has(b.key) ? 1 : 0;
        return aTop - bTop;
      });

      const labelCandidates = [];

      for (const n of sortedNodes) {
        const sp = worldToScreen(n.x, n.y, viewW, viewH, camera);
        if (sp.x < -90 || sp.x > viewW + 90 || sp.y < -60 || sp.y > viewH + 70) continue;

        const isHovered = n.key === hoveredKey;
        const isFocused = n.key === focusedKey;
        const isDragged = Boolean(sim?.state?.dragKey && sim.state.dragKey === n.key);
        const isDirectMatch = filtered.hasSearch && filtered.matchedKeys.has(n.key);
        const isHoverNeighbor = Boolean(activeNeighbors && activeNeighbors.has(n.key));
        const lit = nodeLitMap.get(n.key) ?? 1;
        const isStaleNode = Boolean(!n.isLifeArea && n.isStale && !n.isMaxLevel && (Number(n.rawCompletionPct) || 0) < 100);
        const isRootProgressNode = Boolean(!n.isLifeArea && !n.isExternal && (n.isRootTopic || n.isRoot));
        const screenR = computeScreenNodeRadius(n.radius, camera.zoom) + (isHovered || isFocused ? 1.1 : 0);
        const fillColor = resolveNodeFillColor(n, pal);
        const ringPad = isRootProgressNode || (n.isLifeArea && n.barPct > 0) ? 4.2 : 2.8;

        if (isFocused || isHovered || n.isLifeArea || n.isExternal) {
          ctx.save();
          ctx.globalAlpha = clampNum(
            lit * (isFocused || isHovered ? (isStaleNode ? 0.72 : 0.95) : n.isLifeArea ? 0.55 : isStaleNode ? 0.32 : 0.45),
            0.1,
            0.98
          );
          ctx.strokeStyle =
            isFocused || isHovered
              ? isStaleNode
                ? `rgb(${pal.secondaryText})`
                : `rgb(${pal.primaryText})`
              : n.isLifeArea
                ? `rgb(${pal.borderLine})`
                : isStaleNode
                  ? `rgb(${pal.mutedText})`
                  : `rgb(${pal.accent})`;
          ctx.lineWidth = isFocused || isHovered ? 1.65 : 1.05;
          if (n.isExternal) ctx.setLineDash([3, 2]);
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, screenR + ringPad, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = isStaleNode ? clampNum(lit * (isHovered || isFocused ? 0.88 : 0.72), 0.08, 0.95) : lit;
        if (n.isLifeArea) {
          // Whole circular disc filled solidly (matching Obsidian circles) with optional outer progress arc
          ctx.fillStyle = fillColor;
          ctx.strokeStyle = isFocused || isHovered ? `rgb(${pal.primaryText})` : `rgb(${pal.appBg})`;
          ctx.lineWidth = isFocused || isHovered ? 1.7 : 1.3;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, screenR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          if (n.barPct > 0 && screenR >= 3.2) {
            const areaRingR = screenR + 2.0;
            ctx.lineWidth = 1.6;
            ctx.strokeStyle = `rgba(${pal.borderLine}, 0.85)`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, areaRingR, 0, Math.PI * 2);
            ctx.stroke();

            ctx.strokeStyle = n.barPct >= 100 ? `rgb(${pal.success})` : `rgb(${pal.accent})`;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, areaRingR, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * Math.min(100, n.barPct)) / 100);
            ctx.stroke();
          }
        } else {
          ctx.fillStyle = n.isExternal ? `rgb(${pal.cardBg})` : fillColor;
          ctx.strokeStyle = n.isExternal
            ? isStaleNode
              ? `rgb(${pal.mutedText})`
              : `rgb(${pal.accent})`
            : `rgb(${pal.appBg})`;
          ctx.lineWidth = n.isExternal ? 1.5 : 1.1;
          ctx.beginPath();
          ctx.arc(sp.x, sp.y, screenR, 0, Math.PI * 2);
          ctx.fill();
          ctx.stroke();

          // Root Topics only: outer circular milestone % track + progress arc (grayed out when stale >7d like Habits)
          if (isRootProgressNode && screenR >= 2.2) {
            const pct = clampNum(Number(n.rawCompletionPct) || 0, 0, 100);
            const ringR = screenR + 2.0;
            const ringWidth = clampNum(screenR * 0.24, 1.25, 1.85);
            ctx.lineWidth = ringWidth;
            ctx.strokeStyle = isStaleNode ? `rgba(${pal.borderLine}, 0.55)` : `rgba(${pal.borderLine}, 0.88)`;
            ctx.beginPath();
            ctx.arc(sp.x, sp.y, ringR, 0, Math.PI * 2);
            ctx.stroke();

            if (pct > 0) {
              const isMasteredRing = pct >= 100 || n.isMaxLevel || n.status === 'mastered';
              ctx.strokeStyle = isStaleNode
                ? `rgb(${pal.mutedText})`
                : isMasteredRing
                  ? `rgb(${pal.success})`
                  : `rgb(${pal.accent})`;
              ctx.lineCap = 'round';
              ctx.beginPath();
              ctx.arc(sp.x, sp.y, ringR, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * pct) / 100);
              ctx.stroke();
            }
          }
        }
        ctx.restore();

        const labelAlpha =
          computeLabelOpacity(n, camera.zoom, prefs.textFade, {
            isHovered,
            isFocused,
            isDragged,
            isDirectMatch,
            isHoverNeighbor,
          }) *
          lit *
          (isStaleNode ? (isHovered || isFocused ? 0.88 : 0.74) : 1);

        if (labelAlpha > 0.04) {
          const priority =
            isHovered || isFocused || isDragged
              ? 4
              : isDirectMatch
                ? 3
                : activeFocusKey
                  ? 0
                  : n.isLifeArea
                    ? 2.5
                    : n.isRoot || n.isRootTopic
                      ? 2
                      : 1;
          labelCandidates.push({
            n,
            sp,
            screenR,
            labelAlpha,
            priority,
            isHovered,
            isFocused,
            isDragged,
            isDirectMatch,
          });
        }
      }

      // Draw highest-priority labels first and avoid AABB label collisions
      labelCandidates.sort((a, b) => b.priority - a.priority || b.n.degree - a.n.degree);
      const placedBoxes = [];

      for (const item of labelCandidates) {
        const { n, sp, screenR, labelAlpha, priority, isHovered, isFocused, isDragged, isDirectMatch } = item;
        const maxLen = isHovered || isFocused || isDragged ? 36 : 22;
        const labelText = n.title.length > maxLen ? `${n.title.slice(0, maxLen - 1)}…` : n.title;
        const fontPx = clampNum(10.8 * Math.pow(camera.zoom, 0.28), 9.5, 13.5);
        const weight = n.isLifeArea || n.isRoot || n.isRootTopic || isFocused || isHovered ? '600' : '500';

        ctx.save();
        ctx.font = `${weight} ${fontPx.toFixed(1)}px 'DM Sans', -apple-system, BlinkMacSystemFont, sans-serif`;
        const textW = ctx.measureText(labelText).width;
        const isStaleLabel = Boolean(!n.isLifeArea && n.isStale && !n.isMaxLevel && (Number(n.rawCompletionPct) || 0) < 100);
        const textY = sp.y + screenR + (n.isRootTopic || n.isRoot ? 7.2 : 5.5);
        const box = {
          left: sp.x - textW / 2 - 4,
          right: sp.x + textW / 2 + 4,
          top: textY - 2,
          bottom: textY + fontPx + 3,
        };

        const mustDraw = isHovered || isFocused || isDragged || isDirectMatch;
        if (!mustDraw && priority < 4) {
          const overlaps = placedBoxes.some(
            (b) => !(box.right < b.left || box.left > b.right || box.bottom < b.top || box.top > b.bottom)
          );
          if (overlaps) {
            ctx.restore();
            continue;
          }
        }
        placedBoxes.push(box);

        ctx.globalAlpha = clampNum(labelAlpha, 0, 1);
        ctx.textAlign = 'center';
        ctx.textBaseline = 'top';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 3.8;
        ctx.strokeStyle = `rgb(${pal.appBg})`;
        ctx.strokeText(labelText, sp.x, textY);
        ctx.fillStyle = isStaleLabel
          ? isHovered || isFocused
            ? `rgb(${pal.secondaryText})`
            : `rgb(${pal.mutedText})`
          : isHovered || isFocused || n.isRootTopic || n.isLifeArea
            ? `rgb(${pal.primaryText})`
            : `rgb(${pal.secondaryText})`;
        ctx.fillText(labelText, sp.x, textY);
        ctx.restore();
      }
    }

    ctx.restore();
    lastDrawAt = now;

    if (needsMore || linkDrag || targetCamera) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  function ensureAnimating() {
    if (rafId == null) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  function clientToCanvasPoint(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function openOrSelectNode(node) {
    if (!node) return;
    const now = Date.now();
    const isDoubleTap = lastTapKey === node.key && now - lastTapAt < 420;
    lastTapKey = node.key;
    lastTapAt = now;

    if (isDoubleTap || (!isGlobal && node.isRoot === false && focusedKey === node.key) || (isGlobal && focusedKey === node.key)) {
      callbacks.onOpenNode(node);
      return;
    }

    if (!isGlobal && node.isRoot) {
      focusedKey = null;
      callbacks.onClearSelection();
      ensureAnimating();
      return;
    }

    focusedKey = node.key;
    if (sim && typeof sim.setFocusedKey === 'function') {
      sim.setFocusedKey(focusedKey);
    }
    if (node.isLifeArea && sim && typeof sim.getOrbitFocusNodes === 'function') {
      const preview = sim.getOrbitFocusNodes(node.key);
      if (preview.length > 0) {
        targetCamera = computeFitCamera(preview, viewW, viewH, 58);
      }
    }
    callbacks.onSelectNode(node);
    ensureAnimating();
  }

  // Unified Mouse & Touch Handling (supports 1-finger drag/pan AND 2-finger pinch-zoom!)
  canvas.addEventListener('pointerdown', (e) => {
    if (settingsOpen && e.target === canvas) {
      settingsOpen = false;
      syncToolbarUI();
    }
    targetCamera = null;
    activeTouches.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (_) {}
    }

    if (activeTouches.size === 2) {
      // Transition cleanly into 2-finger pinch-zoom + two-finger pan
      if (sim && gesture?.mode === 'node') sim.endDrag();
      linkDrag = null;
      gesture = null;
      const pts = Array.from(activeTouches.values());
      const p0 = clientToCanvasPoint(pts[0].clientX, pts[0].clientY);
      const p1 = clientToCanvasPoint(pts[1].clientX, pts[1].clientY);
      pinchState = {
        dist: Math.max(10, Math.hypot(p1.x - p0.x, p1.y - p0.y)),
        midX: (p0.x + p1.x) / 2,
        midY: (p0.y + p1.y) / 2,
      };
      return;
    }

    if (activeTouches.size > 2) return;

    const pt = clientToCanvasPoint(e.clientX, e.clientY);
    const wpt = screenToWorld(pt.x, pt.y, viewW, viewH, camera);
    const hit = sim ? sim.hitTestNode(wpt.x, wpt.y, camera.zoom, { isTouch: e.pointerType === 'touch' }) : null;

    if (hit) {
      const dragActionMode = hit.isLifeArea
        ? 'node'
        : Boolean(e.altKey) || interactMode === 'hierarchy'
          ? 'hierarchy'
          : Boolean(e.shiftKey) || interactMode === 'link'
            ? 'link'
            : 'node';
      if (dragActionMode === 'link' || dragActionMode === 'hierarchy') {
        linkDrag = { kind: dragActionMode, sourceKey: hit.key, wx: wpt.x, wy: wpt.y, targetKey: null };
        gesture = { mode: dragActionMode, pointerId: e.pointerId, startX: pt.x, startY: pt.y, moved: false, sourceKey: hit.key };
        hoveredKey = hit.key;
        updateDragActionHoverPill(hit, null, dragActionMode);
        ensureAnimating();
      } else {
        sim.beginDrag(hit.key, hit.x, hit.y);
        hoveredKey = hit.key;
        updateHoverPill(hit);
        canvas.style.cursor = 'grabbing';
        gesture = { mode: 'node', pointerId: e.pointerId, startX: pt.x, startY: pt.y, key: hit.key, moved: false };
        ensureAnimating();
      }
    } else {
      canvas.style.cursor = 'grabbing';
      gesture = {
        mode: 'pan',
        pointerId: e.pointerId,
        startX: pt.x,
        startY: pt.y,
        lastX: pt.x,
        lastY: pt.y,
        moved: false,
      };
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (activeTouches.has(e.pointerId)) {
      activeTouches.set(e.pointerId, { clientX: e.clientX, clientY: e.clientY });
    }

    if (pinchState && activeTouches.size >= 2) {
      userAdjustedCamera = true;
      const pts = Array.from(activeTouches.values());
      const p0 = clientToCanvasPoint(pts[0].clientX, pts[0].clientY);
      const p1 = clientToCanvasPoint(pts[1].clientX, pts[1].clientY);
      const nextDist = Math.max(10, Math.hypot(p1.x - p0.x, p1.y - p0.y));
      const nextMidX = (p0.x + p1.x) / 2;
      const nextMidY = (p0.y + p1.y) / 2;
      const ratio = nextDist / pinchState.dist;
      camera = zoomCameraAtScreenPoint(camera, pinchState.midX, pinchState.midY, viewW, viewH, camera.zoom * ratio);
      camera.x += (pinchState.midX - nextMidX) / camera.zoom;
      camera.y += (pinchState.midY - nextMidY) / camera.zoom;
      pinchState = { dist: nextDist, midX: nextMidX, midY: nextMidY };
      ensureAnimating();
      return;
    }

    const pt = clientToCanvasPoint(e.clientX, e.clientY);
    const wpt = screenToWorld(pt.x, pt.y, viewW, viewH, camera);

    if (!gesture) {
      // Passive hover detection on desktop mouse
      if (e.pointerType !== 'touch' && sim) {
        const hit = sim.hitTestNode(wpt.x, wpt.y, camera.zoom, { isTouch: false });
        const nextHover = hit ? hit.key : null;
        canvas.style.cursor = hit
          ? interactMode === 'link' || interactMode === 'hierarchy' || e.shiftKey || e.altKey
            ? 'crosshair'
            : 'pointer'
          : 'grab';
        if (nextHover !== hoveredKey) {
          hoveredKey = nextHover;
          updateHoverPill(hit);
          ensureAnimating();
        }
      }
      return;
    }

    if (gesture.pointerId !== e.pointerId) return;
    if (Math.hypot(pt.x - gesture.startX, pt.y - gesture.startY) >= 5) {
      gesture.moved = true;
    }

    if ((gesture.mode === 'link' || gesture.mode === 'hierarchy') && linkDrag) {
      linkDrag.wx = wpt.x;
      linkDrag.wy = wpt.y;
      const srcNode = sim?.nodeMap.get(linkDrag.sourceKey) || null;
      const snap = sim ? findDragTargetAt(wpt.x, wpt.y, linkDrag.sourceKey, gesture.mode) : null;
      linkDrag.targetKey = snap ? snap.key : null;
      hoveredKey = snap ? snap.key : linkDrag.sourceKey;
      updateDragActionHoverPill(srcNode, snap, gesture.mode);
      ensureAnimating();
    } else if (gesture.mode === 'node' && sim) {
      sim.dragTo(wpt.x, wpt.y);
      ensureAnimating();
    } else if (gesture.mode === 'pan') {
      const dx = pt.x - gesture.lastX;
      const dy = pt.y - gesture.lastY;
      gesture.lastX = pt.x;
      gesture.lastY = pt.y;
      if (gesture.moved) userAdjustedCamera = true;
      camera.x -= dx / camera.zoom;
      camera.y -= dy / camera.zoom;
      ensureAnimating();
    }
  });

  function finishPointer(e) {
    activeTouches.delete(e.pointerId);
    if (activeTouches.size < 2) {
      pinchState = null;
    }
    if (canvas.releasePointerCapture) {
      try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    }

    if (!gesture || gesture.pointerId !== e.pointerId) return;
    const finished = gesture;
    gesture = null;
    canvas.style.cursor = 'grab';

    if (finished.mode === 'link' || finished.mode === 'hierarchy') {
      const targetKey = linkDrag?.targetKey;
      const sourceKey = finished.sourceKey;
      linkDrag = null;
      hoveredKey = focusedKey || null;
      updateHoverPill(hoveredKey ? sim?.nodeMap.get(hoveredKey) || null : null);
      ensureAnimating();
      if (finished.moved && targetKey) {
        if (finished.mode === 'hierarchy') {
          callbacks.onChangeHierarchy(sourceKey, targetKey);
        } else {
          callbacks.onCreateLink(sourceKey, targetKey);
        }
        return;
      }
      if (!finished.moved && sim) {
        openOrSelectNode(sim.nodeMap.get(sourceKey));
      }
      return;
    }

    if (finished.mode === 'node' && sim) {
      sim.endDrag();
      ensureAnimating();
      if (!finished.moved) {
        openOrSelectNode(sim.nodeMap.get(finished.key));
      }
      return;
    }

    if (finished.mode === 'pan' && !finished.moved && focusedKey) {
      const wasAreaFocus = String(focusedKey).startsWith('area:');
      focusedKey = null;
      if (sim && typeof sim.setFocusedKey === 'function') {
        sim.setFocusedKey(null);
      }
      if (wasAreaFocus && !userAdjustedCamera && sim && typeof sim.getOrbitFocusNodes === 'function') {
        const preview = sim.getOrbitFocusNodes(null);
        targetCamera = computeFitCamera(preview.length ? preview : sim.nodes, viewW, viewH, 54);
      }
      callbacks.onClearSelection();
      ensureAnimating();
    }
  }

  canvas.addEventListener('pointerup', finishPointer);
  canvas.addEventListener('pointercancel', finishPointer);
  canvas.addEventListener('pointerleave', (e) => {
    if (!gesture && e.pointerType !== 'touch' && hoveredKey) {
      hoveredKey = null;
      updateHoverPill(null);
      ensureAnimating();
    }
  });

  canvas.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      userAdjustedCamera = true;
      targetCamera = null;
      const pt = clientToCanvasPoint(e.clientX, e.clientY);
      const factor = Math.pow(0.998, clampNum(e.deltaY, -240, 240));
      camera = zoomCameraAtScreenPoint(camera, pt.x, pt.y, viewW, viewH, camera.zoom * factor);
      ensureAnimating();
    },
    { passive: false }
  );

  // Wire internal UI toolbar controls on shellEl (survives fullscreen document.body portal)
  (shellEl || containerEl).addEventListener('click', (e) => {
    const modeBtn = e.target.closest?.('[data-og-mode]');
    if (modeBtn) {
      interactMode = normalizeInteractMode(modeBtn.getAttribute('data-og-mode'));
      callbacks.onInteractModeChange(interactMode);
      syncToolbarUI();
      return;
    }
    const actionBtn = e.target.closest?.('[data-og-action]');
    if (!actionBtn) return;
    const act = actionBtn.getAttribute('data-og-action');
    if (act === 'gear') {
      settingsOpen = !settingsOpen;
      syncToolbarUI();
    } else if (act === 'toggle-life-areas') {
      prefs = normalizeGraphPrefs({ ...prefs, showLifeAreas: !prefs.showLifeAreas });
      callbacks.onPrefsChange(prefs);
      rebuildFilteredSimulation(true, true);
    } else if (act === 'fullscreen') {
      setFullscreen(!isFullscreen);
    } else if (act === 'fit') {
      if (sim) {
        userAdjustedCamera = false;
        targetCamera = computeFitCamera(sim.nodes, viewW, viewH, 54);
        ensureAnimating();
      }
    } else if (act === 'zoom-in') {
      userAdjustedCamera = true;
      const baseCam = targetCamera || camera;
      targetCamera = zoomCameraAtScreenPoint(baseCam, viewW / 2, viewH / 2, viewW, viewH, baseCam.zoom * 1.24);
      ensureAnimating();
    } else if (act === 'zoom-out') {
      userAdjustedCamera = true;
      const baseCam = targetCamera || camera;
      targetCamera = zoomCameraAtScreenPoint(baseCam, viewW / 2, viewH / 2, viewW, viewH, baseCam.zoom / 1.24);
      ensureAnimating();
    } else if (act === 'replay') {
      if (sim) {
        userAdjustedCamera = false;
        sim.replay();
        targetCamera = { x: 0, y: 0, zoom: 0.92 };
        ensureAnimating();
      }
    } else if (act === 'reset-prefs') {
      prefs = normalizeGraphPrefs({ ...DEFAULT_OBSIDIAN_GRAPH_PREFS, searchQuery: '' });
      callbacks.onPrefsChange(prefs);
      rebuildFilteredSimulation(true, true);
    } else if (act === 'expand' && callbacks.onToggleExpand) {
      callbacks.onToggleExpand();
    } else if (act === 'add-link' && callbacks.onOpenLinkModal) {
      callbacks.onOpenLinkModal();
    } else if (act === 'add-skill' && callbacks.onAddSkillModal) {
      callbacks.onAddSkillModal();
    } else if (act === 'add-topic' && callbacks.onAddTopicModal) {
      callbacks.onAddTopicModal();
    }
  });

  if (searchInputEl) {
    searchInputEl.addEventListener('input', () => {
      prefs = normalizeGraphPrefs({ ...prefs, searchQuery: searchInputEl.value });
      callbacks.onPrefsChange(prefs);
      filtered = filterGraphNodesAndEdges(rawGraph.nodes || [], rawGraph.edges || [], prefs, { isGlobal });
      syncToolbarUI();
      ensureAnimating();
    });
  }
  if (clearSearchBtn) {
    clearSearchBtn.addEventListener('click', () => {
      prefs = normalizeGraphPrefs({ ...prefs, searchQuery: '' });
      callbacks.onPrefsChange(prefs);
      filtered = filterGraphNodesAndEdges(rawGraph.nodes || [], rawGraph.edges || [], prefs, { isGlobal });
      syncToolbarUI();
      ensureAnimating();
    });
  }

  (shellEl || containerEl).querySelectorAll('[data-og-toggle]').forEach((inp) => {
    inp.addEventListener('change', () => {
      const k = inp.getAttribute('data-og-toggle');
      const structural = k === 'showLifeAreas' || k === 'showSubtopics' || k === 'showOrphans';
      prefs = normalizeGraphPrefs({ ...prefs, [k]: inp.checked });
      callbacks.onPrefsChange(prefs);
      if (structural) {
        rebuildFilteredSimulation(true, true);
      } else {
        syncToolbarUI();
        ensureAnimating();
      }
    });
  });

  (shellEl || containerEl).querySelectorAll('[data-og-range]').forEach((inp) => {
    inp.addEventListener('input', () => {
      const k = inp.getAttribute('data-og-range');
      prefs = normalizeGraphPrefs({ ...prefs, [k]: Number(inp.value) });
      callbacks.onPrefsChange(prefs);
      if (sim && (k === 'centerForce' || k === 'repelForce' || k === 'linkForce' || k === 'linkDistance')) {
        sim.setPrefs(prefs, 0.55);
      }
      syncToolbarUI();
      ensureAnimating();
    });
  });

  let resizeObserver = null;
  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => {
      const prevW = viewW;
      const prevH = viewH;
      updateCanvasResolution();
      if (!userAdjustedCamera && sim && (Math.abs(viewW - prevW) > 6 || Math.abs(viewH - prevH) > 6)) {
        camera = computeFitCamera(sim.nodes, viewW, viewH, 54);
        targetCamera = null;
      }
      ensureAnimating();
    });
    resizeObserver.observe(stageEl);
  }

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && isFullscreen) {
      setFullscreen(false);
    }
  };
  if (typeof window !== 'undefined') {
    window.addEventListener('keydown', onKeyDown);
  }

  updateCanvasResolution();
  rebuildFilteredSimulation(false, true);

  const controller = {
    updateData(nextGraph, nextOpts = {}) {
      rawGraph = nextGraph || { nodes: [], edges: [], crossLinkCount: 0 };
      if (nextOpts.title != null && titleEl) titleEl.textContent = nextOpts.title;
      if (nextOpts.interactMode != null) interactMode = normalizeInteractMode(nextOpts.interactMode);
      if (nextOpts.focusedKey !== undefined) focusedKey = nextOpts.focusedKey;
      if (nextOpts.prefs) prefs = normalizeGraphPrefs(nextOpts.prefs);
      if (nextOpts.callbacks) callbacks = { ...callbacks, ...nextOpts.callbacks };
      if (nextOpts.expanded !== undefined && stageEl && !isGlobal && !isFullscreen) {
        stageEl.style.height = nextOpts.expanded ? 'clamp(420px, 60vh, 520px)' : 'clamp(300px, 42vh, 360px)';
        updateCanvasResolution();
      }
      rebuildFilteredSimulation(!nextOpts.resetPositions, Boolean(nextOpts.fit));
    },
    setSelection(nextKey) {
      const normalized = nextKey || null;
      const wasAreaFocus = focusedKey && String(focusedKey).startsWith('area:');
      focusedKey = normalized;
      if (sim && typeof sim.setFocusedKey === 'function') {
        sim.setFocusedKey(focusedKey);
      }
      if (focusedKey && String(focusedKey).startsWith('area:') && sim && typeof sim.getOrbitFocusNodes === 'function') {
        const preview = sim.getOrbitFocusNodes(focusedKey);
        if (preview.length > 0) {
          targetCamera = computeFitCamera(preview, viewW, viewH, 58);
        }
      } else if (wasAreaFocus && !focusedKey && !userAdjustedCamera && sim && typeof sim.getOrbitFocusNodes === 'function') {
        const preview = sim.getOrbitFocusNodes(null);
        targetCamera = computeFitCamera(preview.length ? preview : sim.nodes, viewW, viewH, 54);
      }
      ensureAnimating();
    },
    setInteractMode(nextMode) {
      interactMode = normalizeInteractMode(nextMode);
      syncToolbarUI();
      ensureAnimating();
    },
    adjustZoom(deltaFactor) {
      userAdjustedCamera = true;
      const mult = deltaFactor >= 0 ? 1 + deltaFactor : 1 / (1 + Math.abs(deltaFactor));
      const baseCam = targetCamera || camera;
      targetCamera = zoomCameraAtScreenPoint(baseCam, viewW / 2, viewH / 2, viewW, viewH, baseCam.zoom * mult);
      ensureAnimating();
    },
    fitView() {
      if (!sim) return;
      userAdjustedCamera = false;
      targetCamera = computeFitCamera(sim.nodes, viewW, viewH, 54);
      ensureAnimating();
    },
    redraw() {
      ensureAnimating();
    },
    getContainer() {
      return containerEl;
    },
    getSnapshot() {
      return {
        focusedKey,
        camera: { ...camera },
        viewW,
        viewH,
        nodes: sim
          ? sim.nodes.map((n) => ({
              key: n.key,
              title: n.title,
              isLifeArea: Boolean(n.isLifeArea),
              isRootTopic: Boolean(n.isRootTopic),
              layer: n._orbitLayer,
              degree: n.degree,
              x: n.x,
              y: n.y,
              screen: worldToScreen(n.x, n.y, viewW, viewH, camera),
            }))
          : [],
      };
    },
    destroy() {
      if (rafId != null) cancelAnimationFrame(rafId);
      if (resizeObserver) resizeObserver.disconnect();
      if (typeof window !== 'undefined') {
        window.removeEventListener('keydown', onKeyDown);
      }
      if (shellEl && shellEl.parentNode && shellEl.parentNode !== containerEl) {
        shellEl.parentNode.removeChild(shellEl);
      }
      if (containerEl && containerEl.__obsidianGraph === controller) {
        delete containerEl.__obsidianGraph;
      }
    },
  };
  if (containerEl) {
    containerEl.__obsidianGraph = controller;
  }
  return controller;
}

if (typeof window !== 'undefined') {
  window.ObsidianGraphEngine = {
    DEFAULT_OBSIDIAN_GRAPH_PREFS,
    normalizeGraphPrefs,
    worldToScreen,
    screenToWorld,
    zoomCameraAtScreenPoint,
    computeFitCamera,
    computeLabelOpacity,
    filterGraphNodesAndEdges,
    computeObsidianNodeRadius,
    createObsidianForceSimulation,
    mountObsidianCanvasGraph,
  };
  if (typeof window.__onObsidianGraphEngineReady === 'function') {
    window.__onObsidianGraphEngineReady();
  }
}
