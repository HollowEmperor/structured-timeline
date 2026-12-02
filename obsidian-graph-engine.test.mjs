import test from 'node:test';
import assert from 'node:assert/strict';
import {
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
} from './obsidian-graph-engine.js';

test('camera coordinate transforms round-trip accurately and zoom-to-cursor keeps anchor fixed', () => {
  const cam = { x: 42, y: -18, zoom: 1.35 };
  const viewW = 600;
  const viewH = 400;
  const screenPt = worldToScreen(120, -64, viewW, viewH, cam);
  const backWorld = screenToWorld(screenPt.x, screenPt.y, viewW, viewH, cam);
  assert.ok(Math.abs(backWorld.x - 120) < 1e-6);
  assert.ok(Math.abs(backWorld.y - -64) < 1e-6);

  const cursorX = 435;
  const cursorY = 125;
  const worldBefore = screenToWorld(cursorX, cursorY, viewW, viewH, cam);
  const zoomedCam = zoomCameraAtScreenPoint(cam, cursorX, cursorY, viewW, viewH, 2.1);
  const worldAfter = screenToWorld(cursorX, cursorY, viewW, viewH, zoomedCam);

  assert.equal(zoomedCam.zoom, 2.1);
  assert.ok(Math.abs(worldBefore.x - worldAfter.x) < 1e-6, 'zooming around cursor must lock world anchor X');
  assert.ok(Math.abs(worldBefore.y - worldAfter.y) < 1e-6, 'zooming around cursor must lock world anchor Y');
});

test('force simulation repels overlapping nodes and pulls connected links tighter than disconnected pairs', () => {
  const rawNodes = [
    { key: 'a', id: 'a', title: 'Architecture', depth: 0, isRootTopic: true, status: 'unlocked', degree: 0 },
    { key: 'b', id: 'b', title: 'Drafting', depth: 1, isRootTopic: false, status: 'unlocked', degree: 0 },
    { key: 'c', id: 'c', title: 'Chemistry', depth: 0, isRootTopic: true, status: 'unlocked', degree: 0 },
  ];
  const rawEdges = [
    { id: 'a->b', source: 'a', target: 'b', edgeType: 'hierarchy', targetDepth: 1 },
  ];

  const sim = createObsidianForceSimulation(rawNodes, rawEdges, {
    prefs: { ...DEFAULT_OBSIDIAN_GRAPH_PREFS, linkDistance: 90, repelForce: 0.6 },
  });
  sim.tick(120);

  const [a, b, c] = sim.nodes;
  assert.ok(sim.nodeMap instanceof Map && sim.nodeMap.has('a') && sim.nodeMap.get('b') === b);
  assert.equal(a.degree, 1);
  assert.equal(c.degree, 0);
  const distAB = Math.hypot(b.x - a.x, b.y - a.y);
  const distAC = Math.hypot(c.x - a.x, c.y - a.y);
  const distBC = Math.hypot(c.x - b.x, c.y - b.y);

  assert.ok(distAB > 35 && distAB < 165, `linked nodes should settle near linkDistance (got ${distAB})`);
  assert.ok(distAC > a.radius + c.radius + 15, 'disconnected orphan must repel clear of hub');
  assert.ok(distBC > b.radius + c.radius + 15, 'orphan must repel clear of child node');

  // Verify live drag moves pinned node unboundedly far out and pulls its linked neighbor cleanly
  sim.beginDrag('a', 150, -80);
  sim.dragTo(1200, -900);
  sim.tick(45);
  assert.equal(a.x, 1200);
  assert.equal(a.y, -900);
  assert.ok(b.x > 600 && b.y < -400, `linked child must follow parent across unbounded space (got ${b.x}, ${b.y})`);
  sim.endDrag();
  let ticksAfterDrop = 0;
  while (sim.step() && ticksAfterDrop < 600) {
    ticksAfterDrop += 1;
  }
  assert.ok(Number.isFinite(a.x) && Number.isFinite(b.x) && Number.isFinite(c.x));
  const centroidAfterDrop = Math.hypot((a.x + b.x + c.x) / 3, (a.y + b.y + c.y) / 3);
  assert.ok(centroidAfterDrop < 35, `released graph string must return to center (got centroid offset ${centroidAfterDrop.toFixed(1)})`);
  const distABAfterDrop = Math.hypot(b.x - a.x, b.y - a.y);
  assert.ok(distABAfterDrop > 35 && distABAfterDrop < 165, `released connected nodes must spring back near linkDistance (got ${distABAfterDrop.toFixed(1)})`);
});

test('filterGraphNodesAndEdges collapses subtopics with promoted cross-links, hides orphans, and highlights search matches', () => {
  const nodes = [
    { key: '1', id: 1, title: 'Design', lifeArea: 'Aesthetic', isRootTopic: true, pathIds: [1] },
    { key: '1>s1', id: 's1', title: 'Perspective', lifeArea: 'Aesthetic', isRootTopic: false, pathIds: [1, 's1'] },
    { key: '2', id: 2, title: 'BIM Systems', lifeArea: 'Portfolio', isRootTopic: true, pathIds: [2] },
    { key: '3', id: 3, title: 'Orphan Topic', lifeArea: 'Knowledge', isRootTopic: true, pathIds: [3] },
  ];
  const edges = [
    { id: '1->1>s1', source: '1', target: '1>s1', edgeType: 'hierarchy' },
    { id: 'cross:1>s1<->2', source: '1>s1', target: '2', edgeType: 'cross' },
  ];

  const collapsed = filterGraphNodesAndEdges(nodes, edges, {
    showSubtopics: false,
    showOrphans: false,
    searchQuery: 'bim',
  }, { isGlobal: true });

  // Root topic '3' is orphan so hidden; '1>s1' collapsed -> promoted cross-link 1<->2 keeps both 1 and 2 alive!
  assert.equal(collapsed.nodes.length, 2);
  assert.equal(collapsed.edges.length, 1);
  assert.equal(collapsed.edges[0].source, '1');
  assert.equal(collapsed.edges[0].target, '2');
  assert.equal(collapsed.hasSearch, true);
  assert.equal(collapsed.matchedKeys.has('2'), true);
  assert.equal(collapsed.matchedKeys.has('1'), false);
});

test('computeFitCamera, computeObsidianNodeRadius, and computeLabelOpacity enforce intuitive Obsidian scaling', () => {
  const nodes = [
    { x: -180, y: -120, radius: 12, isRootTopic: true, degree: 6 },
    { x: 240, y: 160, radius: 6, isRootTopic: false, degree: 1 },
  ];
  const fit = computeFitCamera(nodes, 480, 320, 40);
  assert.ok(fit.zoom >= 0.28 && fit.zoom <= 1.38);
  assert.ok(fit.x > 20 && fit.x < 40);
  assert.ok(fit.y > 15 && fit.y < 35);
  for (const n of nodes) {
    const sp = worldToScreen(n.x, n.y, 480, 320, fit);
    assert.ok(sp.x > 20 && sp.x < 460);
    assert.ok(sp.y > 20 && sp.y < 300);
  }

  // Higher connection degree scales dot radius while staying compact like Obsidian (~3px leaves up to ~15px max hubs)
  const r0 = computeObsidianNodeRadius({ degree: 0, isRootTopic: false });
  const r1 = computeObsidianNodeRadius({ degree: 1, isRootTopic: false });
  const r4 = computeObsidianNodeRadius({ degree: 4, isRootTopic: false });
  const r16 = computeObsidianNodeRadius({ degree: 16, isRootTopic: false });
  const r50 = computeObsidianNodeRadius({ degree: 50, isRootTopic: false });
  const areaR0 = computeObsidianNodeRadius({ degree: 0, isLifeArea: true });
  const areaR25 = computeObsidianNodeRadius({ degree: 25, isLifeArea: true });
  assert.ok(r0 <= 3.5 && r50 <= 15 && areaR25 <= 16);
  assert.ok(r1 > r0 + 1 && r4 > r1 + 1.2 && r16 > r4 * 1.3 && r50 > r16 * 1.3);
  assert.ok(areaR25 > areaR0 * 2.3);

  // Tight hit testing avoids accidentally catching nearby nodes or empty pan canvas
  const hitSim = createObsidianForceSimulation([{ key: 'leaf', id: 'leaf', title: 'Leaf', degree: 0 }], []);
  const leafNode = hitSim.nodeMap.get('leaf');
  assert.equal(hitSim.hitTestNode(leafNode.x + 2, leafNode.y, 1, { isTouch: false })?.key, 'leaf');
  assert.equal(hitSim.hitTestNode(leafNode.x + 16, leafNode.y, 0.5, { isTouch: false }), null);

  // Hovered/focused/dragged/matched labels stay visible at low zoom, while zoomed-out passive & neighbor labels hide like Obsidian
  const hoverAlpha = computeLabelOpacity(nodes[1], 0.3, 0.72, { isHovered: true });
  const focusedAlpha = computeLabelOpacity(nodes[0], 0.3, 0.72, { isFocused: true });
  const draggedAlpha = computeLabelOpacity(nodes[1], 0.3, 0.72, { isDragged: true });
  const searchAlpha = computeLabelOpacity(nodes[1], 0.3, 0.72, { isDirectMatch: true });
  const neighborOutAlpha = computeLabelOpacity(nodes[1], 0.45, 0.72, { isHoverNeighbor: true });
  const areaFarAlpha = computeLabelOpacity({ isLifeArea: true }, 0.45, 0.72, {});
  const rootFarAlpha = computeLabelOpacity(nodes[0], 0.55, 0.72, {});
  const leafFarAlpha = computeLabelOpacity(nodes[1], 0.3, 0.72, {});
  const midZoomAlpha = computeLabelOpacity(nodes[1], 0.92, 0.72, {});
  const closeZoomAlpha = computeLabelOpacity(nodes[1], 1.18, 0.72, {});
  const looseFadeSlider = computeLabelOpacity(nodes[1], 0.55, 1.4, {});
  const tightFadeSlider = computeLabelOpacity(nodes[1], 1.0, 0.15, {});

  assert.equal(hoverAlpha, 1);
  assert.equal(focusedAlpha, 1);
  assert.equal(draggedAlpha, 1);
  assert.equal(searchAlpha, 1);
  assert.equal(neighborOutAlpha, 0);
  assert.equal(areaFarAlpha, 0);
  assert.equal(rootFarAlpha, 0);
  assert.equal(leafFarAlpha, 0);
  assert.ok(midZoomAlpha > 0.1 && midZoomAlpha < 0.9);
  assert.equal(closeZoomAlpha, 1);
  assert.ok(looseFadeSlider > 0.5);
  assert.equal(tightFadeSlider, 0);

  // Preference normalization clamps out-of-range inputs cleanly
  const prefs = normalizeGraphPrefs({ repelForce: 99, linkDistance: 5, textFade: -1 });
  assert.equal(prefs.repelForce, 1.0);
  assert.equal(prefs.linkDistance, 52);
  assert.equal(prefs.textFade, 0.15);
  assert.equal(prefs.showOrphans, DEFAULT_OBSIDIAN_GRAPH_PREFS.showOrphans);
  assert.equal(prefs.showLifeAreas, true);
});

test('filterGraphNodesAndEdges toggles Areas of Life on and off cleanly alongside subtopics and orphans', () => {
  const rawNodes = [
    { key: 'area:Aesthetic', id: 'area:Aesthetic', title: 'Aesthetic', isLifeArea: true, isRootTopic: false, degree: 1 },
    { key: 'area:Karma', id: 'area:Karma', title: 'Karma', isLifeArea: true, isRootTopic: false, degree: 0 },
    { key: 't1', id: 't1', title: 'Drawing', isRootTopic: true, pathIds: ['t1'], degree: 2 },
    { key: 't1>s1', id: 's1', title: 'Perspective', isRootTopic: false, pathIds: ['t1', 's1'], degree: 1 },
  ];
  const rawEdges = [
    { id: 'area:Aesthetic->t1', source: 'area:Aesthetic', target: 't1', edgeType: 'area' },
    { id: 't1->t1>s1', source: 't1', target: 't1>s1', edgeType: 'hierarchy' },
  ];

  // With Areas ON + Orphans ON + Subtopics ON -> all 4 nodes
  const allOn = filterGraphNodesAndEdges(rawNodes, rawEdges, { showLifeAreas: true, showOrphans: true, showSubtopics: true }, { isGlobal: true });
  assert.equal(allOn.nodes.length, 4);
  assert.equal(allOn.edges.length, 2);

  // With Areas ON + Subtopics OFF + Orphans OFF -> Area hub + Root Topic connected by area edge (empty Karma & Perspective hidden)
  const macroAreas = filterGraphNodesAndEdges(rawNodes, rawEdges, { showLifeAreas: true, showOrphans: false, showSubtopics: false }, { isGlobal: true });
  assert.deepEqual(macroAreas.nodes.map((n) => n.key).sort(), ['area:Aesthetic', 't1']);
  assert.equal(macroAreas.edges.length, 1);
  assert.equal(macroAreas.edges[0].edgeType, 'area');

  // With Areas OFF -> strips Area hubs and area edges while recomputing topic degree accurately
  const areasOff = filterGraphNodesAndEdges(rawNodes, rawEdges, { showLifeAreas: false, showOrphans: true, showSubtopics: true }, { isGlobal: true });
  assert.equal(areasOff.nodes.some((n) => n.isLifeArea), false);
  assert.equal(areasOff.edges.some((e) => e.edgeType === 'area'), false);
  assert.equal(areasOff.nodes.find((n) => n.key === 't1')?.degree, 1);
});

test('createObsidianForceSimulation pulls Areas into central heptagon, then Topics, then Sub-topics ordered by connection count', () => {
  const areaNames = ['Karma', 'Social', 'Knowledge', 'Personality', 'Strength', 'Portfolio', 'Aesthetic'];
  const nodes = areaNames.map((name) => ({
    key: `area:${name}`,
    id: `area:${name}`,
    title: name,
    lifeArea: name,
    isLifeArea: true,
    topicCount: name === 'Knowledge' ? 3 : 0,
  }));

  nodes.push(
    { key: 'topic:high', id: 'high', title: 'Alpha High', lifeArea: 'Knowledge', isRootTopic: true, depth: 0, parentKey: null },
    { key: 'topic:mid', id: 'mid', title: 'Beta Mid', lifeArea: 'Knowledge', isRootTopic: true, depth: 0, parentKey: null },
    { key: 'topic:low', id: 'low', title: 'Gamma Low', lifeArea: 'Knowledge', isRootTopic: true, depth: 0, parentKey: null },
    { key: 'sub:h1', id: 'h1', title: 'High Sub 1', lifeArea: 'Knowledge', isRootTopic: false, depth: 1, parentKey: 'topic:high' },
    { key: 'sub:h2', id: 'h2', title: 'High Sub 2', lifeArea: 'Knowledge', isRootTopic: false, depth: 1, parentKey: 'topic:high' },
    { key: 'sub:h3', id: 'h3', title: 'High Sub 3', lifeArea: 'Knowledge', isRootTopic: false, depth: 1, parentKey: 'topic:high' },
    { key: 'sub:m1', id: 'm1', title: 'Mid Sub 1', lifeArea: 'Knowledge', isRootTopic: false, depth: 1, parentKey: 'topic:mid' }
  );

  const edges = [
    { source: 'area:Knowledge', target: 'topic:high', edgeType: 'area' },
    { source: 'area:Knowledge', target: 'topic:mid', edgeType: 'area' },
    { source: 'area:Knowledge', target: 'topic:low', edgeType: 'area' },
    { source: 'topic:high', target: 'sub:h1', edgeType: 'hierarchy' },
    { source: 'topic:high', target: 'sub:h2', edgeType: 'hierarchy' },
    { source: 'topic:high', target: 'sub:h3', edgeType: 'hierarchy' },
    { source: 'topic:mid', target: 'sub:m1', edgeType: 'hierarchy' },
    { source: 'topic:high', target: 'topic:mid', edgeType: 'cross' },
  ];

  const sim = createObsidianForceSimulation(nodes, edges);
  sim.tick(320);

  const areaNodes = areaNames.map((name) => sim.nodeMap.get(`area:${name}`));
  const areaRadii = areaNodes.map((a) => Math.hypot(a.x, a.y));
  const minAreaR = Math.min(...areaRadii);
  const maxAreaR = Math.max(...areaRadii);
  assert.ok(minAreaR > 60 && maxAreaR < 220, `expected central heptagon radii, got [${minAreaR.toFixed(1)}, ${maxAreaR.toFixed(1)}]`);
  assert.ok(maxAreaR - minAreaR < 30, `expected balanced regular heptagon radii, diff=${(maxAreaR - minAreaR).toFixed(1)}`);

  const knowArea = sim.nodeMap.get('area:Knowledge');
  const topicHigh = sim.nodeMap.get('topic:high');
  const topicMid = sim.nodeMap.get('topic:mid');
  const topicLow = sim.nodeMap.get('topic:low');
  const subs = ['sub:h1', 'sub:h2', 'sub:h3', 'sub:m1'].map((k) => sim.nodeMap.get(k));

  const areaOriginDist = Math.hypot(knowArea.x, knowArea.y);
  const topicOriginDists = [topicHigh, topicMid, topicLow].map((t) => Math.hypot(t.x, t.y));
  const subOriginDists = subs.map((s) => Math.hypot(s.x, s.y));

  assert.ok(areaOriginDist < Math.min(...topicOriginDists), `Areas should sit closer to center (${areaOriginDist.toFixed(1)}) than Topics (${Math.min(...topicOriginDists).toFixed(1)})`);
  assert.ok(Math.max(...topicOriginDists) < Math.min(...subOriginDists), `Topics max origin dist (${Math.max(...topicOriginDists).toFixed(1)}) should be closer than Sub-topics (${Math.min(...subOriginDists).toFixed(1)})`);

  const distHighToArea = Math.hypot(topicHigh.x - knowArea.x, topicHigh.y - knowArea.y);
  const distLowToArea = Math.hypot(topicLow.x - knowArea.x, topicLow.y - knowArea.y);
  assert.ok(distHighToArea + 20 < distLowToArea, `Most connected topic (${distHighToArea.toFixed(1)}) should be closer to Area than least connected (${distLowToArea.toFixed(1)})`);

  // Dragging & releasing a node must still spring back cleanly toward its cluster
  sim.beginDrag('topic:low', topicLow.x, topicLow.y);
  sim.dragTo(1400, -1100);
  sim.endDrag();
  sim.tick(340);
  assert.ok(Math.hypot(topicLow.x, topicLow.y) < 700, `Released topic should spring back toward heptagon constellation, got r=${Math.hypot(topicLow.x, topicLow.y).toFixed(1)}`);
});

test('setFocusedKey on an Area centers it and orbits its Topics & Sub-topics equally around 360deg with high-degree points closer', () => {
  const areaNames = ['Karma', 'Social', 'Knowledge', 'Personality', 'Strength', 'Portfolio', 'Aesthetic'];
  const nodes = areaNames.map((name) => ({
    key: `area:${name}`,
    id: `area:${name}`,
    title: name,
    lifeArea: name,
    isLifeArea: true,
    topicCount: name === 'Aesthetic' ? 6 : 0,
  }));

  const topics = ['Drawing', 'Color', 'Sculpting', 'Fashion', 'Origami', 'Calligraphy'];
  topics.forEach((label, i) => {
    nodes.push({
      key: `topic:a${i}`,
      id: `a${i}`,
      title: label,
      lifeArea: 'Aesthetic',
      isRootTopic: true,
      depth: 0,
      parentKey: null,
    });
  });

  // Give Drawing (a0) the most connections (4 subtopics + 1 cross), Color (a1) medium (2 subtopics), others 0 subtopics
  for (let i = 0; i < 4; i += 1) {
    nodes.push({
      key: `sub:a0_${i}`,
      id: `a0_${i}`,
      title: `Draw Sub ${i}`,
      lifeArea: 'Aesthetic',
      isRootTopic: false,
      depth: 1,
      parentKey: 'topic:a0',
    });
  }
  for (let i = 0; i < 2; i += 1) {
    nodes.push({
      key: `sub:a1_${i}`,
      id: `a1_${i}`,
      title: `Color Sub ${i}`,
      lifeArea: 'Aesthetic',
      isRootTopic: false,
      depth: 1,
      parentKey: 'topic:a1',
    });
  }

  const edges = topics.map((_, i) => ({
    source: 'area:Aesthetic',
    target: `topic:a${i}`,
    edgeType: 'area',
  }));
  for (let i = 0; i < 4; i += 1) {
    edges.push({ source: 'topic:a0', target: `sub:a0_${i}`, edgeType: 'hierarchy' });
  }
  for (let i = 0; i < 2; i += 1) {
    edges.push({ source: 'topic:a1', target: `sub:a1_${i}`, edgeType: 'hierarchy' });
  }
  edges.push({ source: 'topic:a0', target: 'topic:a1', edgeType: 'cross' });

  const sim = createObsidianForceSimulation(nodes, edges);
  sim.tick(180);
  sim.setFocusedKey('area:Aesthetic');
  sim.tick(340);

  const areaNode = sim.nodeMap.get('area:Aesthetic');
  assert.ok(Math.hypot(areaNode.x, areaNode.y) < 12, `Clicked Area should center near (0,0), got (${areaNode.x.toFixed(1)}, ${areaNode.y.toFixed(1)})`);

  const topicNodes = topics.map((_, i) => sim.nodeMap.get(`topic:a${i}`));
  const angles = topicNodes
    .map((t) => Math.atan2(t.y - areaNode.y, t.x - areaNode.x))
    .sort((a, b) => a - b);
  const gaps = angles.map((ang, i) => (i + 1 < angles.length ? angles[i + 1] - ang : angles[0] + Math.PI * 2 - ang));
  const idealGap = (Math.PI * 2) / topics.length;
  assert.ok(Math.max(...gaps) < idealGap * 1.45 && Math.min(...gaps) > idealGap * 0.55, `Expected equal circular angle gaps around ~${idealGap.toFixed(2)}, got ${gaps.map((g) => g.toFixed(2)).join(',')}`);

  const topicDists = topicNodes.map((t) => Math.hypot(t.x - areaNode.x, t.y - areaNode.y));
  const distHigh = topicDists[0]; // a0: degree 6
  const distMid = topicDists[1];  // a1: degree 4
  const distLow = topicDists[5];  // a5: degree 1
  assert.ok(distHigh + 20 < distLow, `High-connection topic (${distHigh.toFixed(1)}) must orbit closer than low-connection topic (${distLow.toFixed(1)})`);
  assert.ok(distMid + 10 < distLow, `Mid-connection topic (${distMid.toFixed(1)}) must orbit closer than low-connection topic (${distLow.toFixed(1)})`);

  const subKeys = ['sub:a0_0', 'sub:a0_1', 'sub:a0_2', 'sub:a0_3', 'sub:a1_0', 'sub:a1_1'];
  const subDists = subKeys.map((k) => {
    const s = sim.nodeMap.get(k);
    return Math.hypot(s.x - areaNode.x, s.y - areaNode.y);
  });
  assert.ok(Math.max(...topicDists) + 20 < Math.min(...subDists), `Sub-topics (${Math.min(...subDists).toFixed(1)}) should orbit outside Topics (${Math.max(...topicDists).toFixed(1)})`);

  // Unfocus returns Areas back to the central heptagon
  sim.setFocusedKey(null);
  sim.tick(340);
  const unfocusAreaDist = Math.hypot(areaNode.x, areaNode.y);
  assert.ok(unfocusAreaDist > 60 && unfocusAreaDist < 220, `Unfocused Area should return to central heptagon vertex, got r=${unfocusAreaDist.toFixed(1)}`);
});
