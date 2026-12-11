import test from 'node:test';
import assert from 'node:assert/strict';
import {
  LEVEL_MIN,
  LEVEL_MAX,
  LEVEL_STEP_WEIGHTS,
  LEVEL_THRESHOLDS,
  DEFAULT_LIFE_AREAS,
  computeLevelFromRatio,
  collectTopicMilestones,
  computeTopicProgress,
  findTopicNodeByPath,
  ensureTopicTreeSchema,
  computeAreasOfLifeProgress,
  computeOverallProgressPct,
  recordDailyProgressChange,
  getPreviousDateKey,
  computeYesterdayProgressDelta,
  buildTopicSkillGraph,
  isValidTopicDateKey,
  formatTopicCreatedDate,
  indexAllTopicNodes,
  addTopicCrossLink,
  removeTopicCrossLink,
  sanitizeTopicLinks,
  getLinkedNodesForKey,
  buildGlobalTopicsGraph,
  computeTopicNodeStaleInfo,
} from './progress-system-logic.js';

test('slow-start curve: Level 1->2 requires strictly more progress than every higher level, capping at Level 10', () => {
  assert.equal(LEVEL_MIN, 1);
  assert.equal(LEVEL_MAX, 10);
  assert.equal(LEVEL_STEP_WEIGHTS.length, 9);
  assert.equal(LEVEL_THRESHOLDS.length, 10);

  // Strictly decreasing required milestone share per level transition
  for (let i = 0; i < LEVEL_STEP_WEIGHTS.length - 1; i++) {
    assert.ok(
      LEVEL_STEP_WEIGHTS[i] > LEVEL_STEP_WEIGHTS[i + 1],
      `Transition ${i + 1}->${i + 2} must be harder than ${i + 2}->${i + 3}`
    );
  }

  // 0% -> Level 1, 0%
  const r0 = computeLevelFromRatio(0);
  assert.equal(r0.level, 1);
  assert.equal(r0.levelProgressPct, 0);
  assert.equal(r0.isMaxLevel, false);

  // 10% (1/10 contents) -> still Level 1, 50% toward Level 2 (since L1->L2 takes 20%)
  const r10 = computeLevelFromRatio(0.1);
  assert.equal(r10.level, 1);
  assert.equal(r10.levelProgressPct, 50);

  // 20% (2/10 contents) -> Level 2, 0%
  const r20 = computeLevelFromRatio(0.2);
  assert.equal(r20.level, 2);
  assert.equal(r20.levelProgressPct, 0);

  // 50% (5/10 contents) -> still only Level 3 (slow start)
  const r50 = computeLevelFromRatio(0.5);
  assert.equal(r50.level, 3);

  // 90% (9/10 contents) -> Level 7 (accelerated late game)
  const r90 = computeLevelFromRatio(0.9);
  assert.equal(r90.level, 7);

  // 100% (10/10 contents) -> exact Level 10 MAX
  const r100 = computeLevelFromRatio(1);
  assert.equal(r100.level, 10);
  assert.equal(r100.isMaxLevel, true);
  assert.equal(r100.levelProgressPct, 100);

  // Over 100% still strictly clamps at Level 10 MAX
  const rOver = computeLevelFromRatio(1.5);
  assert.equal(rOver.level, 10);
  assert.equal(rOver.isMaxLevel, true);
});

test('10-content topic progresses slowly at start and accelerates to Level 10', () => {
  const lessons = Array.from({ length: 10 }, (_, i) => ({
    id: `l-${i + 1}`,
    title: `Content ${i + 1}`,
    done: false,
  }));
  const topic = {
    id: 1,
    title: 'Design Systems',
    lifeArea: 'Knowledge',
    milestones: [{ id: 'm-1', title: 'Core Curriculum', lessons }],
    subtopics: [],
  };

  let prevLevel = 1;
  const levelsAtEachCount = [computeTopicProgress(topic).level];
  for (let i = 0; i < 10; i++) {
    lessons[i].done = true;
    const stats = computeTopicProgress(topic);
    assert.equal(stats.doneMilestones, i + 1);
    assert.equal(stats.totalMilestones, 10);
    assert.ok(stats.level >= prevLevel, 'Level must be monotonically non-decreasing');
    prevLevel = stats.level;
    levelsAtEachCount.push(stats.level);
  }

  // First 5 milestones gain fewer levels than the last 5 milestones
  const firstHalfLevelsGained = levelsAtEachCount[5] - levelsAtEachCount[0];
  const secondHalfLevelsGained = levelsAtEachCount[10] - levelsAtEachCount[5];
  assert.ok(
    secondHalfLevelsGained > firstHalfLevelsGained,
    `Expected late levels gained (${secondHalfLevelsGained}) > early levels gained (${firstHalfLevelsGained})`
  );
  assert.equal(levelsAtEachCount[10], 10);
});

test('recursive skills (branches) act as full topics, roll up milestones to parent topic, and migrate legacy subtopics', () => {
  const topics = [
    {
      id: 10,
      title: 'Architecture',
      lifeArea: 'Aesthetic',
      milestones: [
        {
          id: 'm-root',
          title: 'Root Module',
          lessons: [
            { id: 'l-1', title: 'Plan Views', done: true },
            { id: 'l-2', title: 'Sections', done: false },
          ],
        },
      ],
      branches: [
        {
          id: 'skill-1',
          title: 'Perspective',
          tier: 1,
          status: 'unlocked',
          milestones: [
            {
              id: 'm-skill-1',
              title: 'Vanishing Points',
              lessons: [
                { id: 'l-3', title: '1-Point', done: true },
                { id: 'l-4', title: '2-Point', done: true },
              ],
            },
          ],
          branches: [
            {
              id: 'skill-1a',
              title: '3-Point Aerial',
              tier: 2,
              status: 'unlocked',
              milestones: [
                {
                  id: 'm-skill-1a',
                  title: 'Skyline Plate',
                  lessons: [{ id: 'l-5', title: 'Bird Eye Grid', done: false }],
                },
              ],
            },
          ],
        },
      ],
      subtopics: [
        {
          id: 'legacy-sub',
          title: 'Legacy Axonometric',
          milestones: [
            { id: 'm-leg', title: 'Iso', lessons: [{ id: 'l-6', title: 'Iso Grid', done: true }] },
          ],
        },
      ],
    },
  ];

  ensureTopicTreeSchema(topics[0]);
  assert.equal(topics[0].subtopics, undefined);
  assert.equal(topics[0].branches.length, 2);
  assert.equal(topics[0].branches[1].id, 'legacy-sub');

  const counts = collectTopicMilestones(topics[0]);
  assert.equal(counts.directDone, 1);
  assert.equal(counts.directTotal, 2);
  assert.equal(counts.done, 4);
  assert.equal(counts.total, 6);
  assert.equal(counts.skillCount, 2);
  assert.equal(counts.descendantSkillCount, 3);

  // Deep path resolution: Architecture -> Perspective -> 3-Point Aerial
  const deep = findTopicNodeByPath(topics, [10, 'skill-1', 'skill-1a']);
  assert.ok(deep);
  assert.equal(deep.rootTopic.title, 'Architecture');
  assert.equal(deep.activeNode.title, '3-Point Aerial');
  assert.equal(deep.chain.length, 3);
  assert.deepEqual(
    deep.chain.map((n) => n.title),
    ['Architecture', 'Perspective', '3-Point Aerial']
  );

  // Skill has its own independent progress stats
  const skillStats = computeTopicProgress(deep.chain[1]);
  assert.equal(skillStats.doneMilestones, 2);
  assert.equal(skillStats.totalMilestones, 3);
  assert.equal(skillStats.rawCompletionPct, 67);
});

test('Areas of Life linearly sum associated topics (no levels), include Karma, and move up/down on add/remove/toggle', () => {
  const topics = [
    {
      id: 1,
      title: 'Mindful Ethics',
      lifeArea: 'Karma',
      milestones: [
        {
          id: 'm-k1',
          title: 'Daily Practice',
          lessons: [
            { id: 'lk-1', title: 'Generosity', done: true },
            { id: 'lk-2', title: 'Patience', done: false },
          ],
        },
      ],
      subtopics: [],
    },
    {
      id: 2,
      title: 'Drafting',
      lifeArea: 'Aesthetic',
      milestones: [
        {
          id: 'm-a1',
          title: 'Basics',
          lessons: [
            { id: 'la-1', title: 'Line Weight', done: true },
            { id: 'la-2', title: 'Elevation', done: true },
          ],
        },
      ],
      subtopics: [],
    },
  ];

  const areas1 = computeAreasOfLifeProgress(topics, DEFAULT_LIFE_AREAS);
  assert.equal(areas1.length, 8);
  const karma1 = areas1.find((a) => a.label === 'Karma');
  const aesthetic1 = areas1.find((a) => a.label === 'Aesthetic');
  const social1 = areas1.find((a) => a.label === 'Social');
  const mental1 = areas1.find((a) => a.label === 'Mental');

  assert.equal(karma1.linearSum, 50);
  assert.equal(karma1.radarValue, 50);
  assert.equal(aesthetic1.linearSum, 100);
  assert.equal(aesthetic1.radarValue, 100);
  assert.equal(social1.linearSum, 0);
  assert.equal(social1.radarValue, 0);
  assert.ok(mental1, 'Mental area should be present in default life areas');
  assert.equal(mental1.linearSum, 0);
  assert.equal(mental1.radarValue, 0);

  // Add a second Karma topic with 100% completion -> Karma linearly sums to 150!
  topics.push({
    id: 3,
    title: 'Community Service',
    lifeArea: 'Karma',
    milestones: [
      {
        id: 'm-k2',
        title: 'Volunteering',
        lessons: [{ id: 'lk-3', title: 'Local Drive', done: true }],
      },
    ],
    subtopics: [],
  });

  const areas2 = computeAreasOfLifeProgress(topics, DEFAULT_LIFE_AREAS);
  const karma2 = areas2.find((a) => a.label === 'Karma');
  const aesthetic2 = areas2.find((a) => a.label === 'Aesthetic');
  assert.equal(karma2.linearSum, 150);
  assert.equal(karma2.radarValue, 100); // New max scale cap = 150
  assert.equal(aesthetic2.linearSum, 100);
  assert.equal(aesthetic2.radarValue, 67); // 100 / 150

  // Uncheck a milestone -> Karma goes DOWN
  topics[0].milestones[0].lessons[0].done = false;
  const areas3 = computeAreasOfLifeProgress(topics, DEFAULT_LIFE_AREAS);
  assert.equal(areas3.find((a) => a.label === 'Karma').linearSum, 100);

  // Remove the second Karma topic -> Karma goes DOWN to 0
  topics.pop();
  const areas4 = computeAreasOfLifeProgress(topics, DEFAULT_LIFE_AREAS);
  assert.equal(areas4.find((a) => a.label === 'Karma').linearSum, 0);
  assert.equal(areas4.find((a) => a.label === 'Karma').radarValue, 0);
});

test('daily progress log tracks today delta and computes yesterday progress percentage accurately', () => {
  assert.equal(getPreviousDateKey('2026-11-23'), '2026-11-22');
  assert.equal(getPreviousDateKey('2026-03-01'), '2026-02-28');
  assert.equal(getPreviousDateKey('2026-01-01'), '2025-12-31');

  // No yesterday data -> 0% yesterday
  const emptyYesterday = computeYesterdayProgressDelta({}, '2026-11-23');
  assert.equal(emptyYesterday.deltaPct, 0);
  assert.equal(emptyYesterday.label, '0% yesterday');
  assert.equal(emptyYesterday.hasData, false);

  // Simulate completing milestones yesterday (2026-11-22): 40% -> 52% (+12%)
  let log = {};
  log = recordDailyProgressChange(log, '2026-11-22', 40, 46);
  log = recordDailyProgressChange(log, '2026-11-22', 46, 52);
  assert.equal(log['2026-11-22'].startPct, 40);
  assert.equal(log['2026-11-22'].endPct, 52);
  assert.equal(log['2026-11-22'].deltaPct, 12);

  // Today (2026-11-23) queries yesterday -> +12% yesterday
  const yest = computeYesterdayProgressDelta(log, '2026-11-23');
  assert.equal(yest.yesterdayKey, '2026-11-22');
  assert.equal(yest.deltaPct, 12);
  assert.equal(yest.label, '+12% yesterday');
  assert.equal(yest.hasData, true);

  // Negative progress yesterday (e.g. unchecked milestones): 50% -> 45% (-5%)
  const negLog = recordDailyProgressChange({}, '2026-11-22', 50, 45);
  const negYest = computeYesterdayProgressDelta(negLog, '2026-11-23');
  assert.equal(negYest.deltaPct, -5);
  assert.equal(negYest.label, '-5% yesterday');

  // Overall progress calculation across multiple topics
  const overall = computeOverallProgressPct([
    { milestones: [{ lessons: [{ done: true }, { done: false }] }], subtopics: [] },
    { milestones: [{ lessons: [{ done: true }, { done: true }] }], subtopics: [] },
  ]);
  assert.equal(overall, 75);
});

test('buildTopicSkillGraph shows all multi-depth connections on main topic and only subtree connections on a skill page', () => {
  const mainTopic = {
    id: 1,
    title: 'Architectural Drafting',
    lifeArea: 'Aesthetic',
    milestones: [],
    branches: [
      {
        id: 'sk-1',
        title: 'Orthographic',
        tier: 1,
        status: 'mastered',
        milestones: [{ id: 'm1', lessons: [{ id: 'l1', title: 'Plans', done: true }] }],
        branches: [
          {
            id: 'sk-1a',
            title: 'Section Cuts',
            tier: 2,
            status: 'unlocked',
            milestones: [],
            branches: [],
          },
          {
            id: 'sk-1b',
            title: 'Elevation Scale',
            tier: 2,
            status: 'locked',
            milestones: [],
            branches: [],
          },
        ],
      },
      {
        id: 'sk-2',
        title: 'Lighting',
        tier: 1,
        status: 'unlocked',
        milestones: [],
        branches: [],
      },
    ],
  };

  ensureTopicTreeSchema(mainTopic);

  // Main topic graph includes root + both direct skills + both nested sub-skills = 5 nodes, 4 edges
  const fullGraph = buildTopicSkillGraph(mainTopic, [1]);
  assert.equal(fullGraph.nodes.length, 5);
  assert.equal(fullGraph.edges.length, 4);
  const deepNode = fullGraph.nodes.find((n) => n.id === 'sk-1a');
  assert.ok(deepNode);
  assert.equal(deepNode.depth, 2);
  assert.deepEqual(deepNode.pathIds, [1, 'sk-1', 'sk-1a']);

  // Subtopic/Skill page graph for sk-1 shows ONLY sk-1 + sk-1a + sk-1b = 3 nodes, 2 edges (no main topic or sk-2!)
  const subGraph = buildTopicSkillGraph(mainTopic.branches[0], [1, 'sk-1']);
  assert.equal(subGraph.nodes.length, 3);
  assert.equal(subGraph.edges.length, 2);
  assert.equal(subGraph.nodes[0].id, 'sk-1');
  assert.equal(subGraph.nodes[0].isRoot, true);
  assert.equal(subGraph.nodes.some((n) => n.id === 'sk-2' || n.id === 1), false);
  const subChild = subGraph.nodes.find((n) => n.id === 'sk-1a');
  assert.deepEqual(subChild.pathIds, [1, 'sk-1', 'sk-1a']);
});

test('Obsidian two-way topic/subtopic links normalize, deduplicate, prevent self/parent-child links, and prune deleted nodes', () => {
  const topics = [
    {
      id: 1,
      title: 'Drawing',
      lifeArea: 'Aesthetic',
      createdAt: '2026-11-10',
      branches: [
        { id: 's-1', title: 'Perspective', createdAt: '2026-11-12', milestones: [], branches: [] },
      ],
    },
    {
      id: 2,
      title: 'Architecture',
      lifeArea: 'Portfolio',
      createdAt: '2026-11-15',
      branches: [
        { id: 's-2', title: 'Spatial Grids', createdAt: '2026-11-16', milestones: [], branches: [] },
      ],
    },
  ];
  topics.forEach((t) => ensureTopicTreeSchema(t));

  // Self-link rejected
  const selfRes = addTopicCrossLink(topics, [], '1>s-1', '1>s-1');
  assert.equal(selfRes.added, false);

  // Direct parent-child link rejected (already structurally connected)
  const pcRes = addTopicCrossLink(topics, [], '1', '1>s-1');
  assert.equal(pcRes.added, false);
  assert.equal(pcRes.reason, 'already_parent_child');

  // Cross-link subtopic "Drawing > Perspective" <-> root topic "Architecture"
  const r1 = addTopicCrossLink(topics, [], '1>s-1', '2', '2026-11-29');
  assert.equal(r1.added, true);
  assert.equal(r1.links.length, 1);

  // Reverse direction deduplicated automatically
  const rDup = addTopicCrossLink(topics, r1.links, '2', '1>s-1');
  assert.equal(rDup.added, false);
  assert.equal(rDup.reason, 'already_linked');

  // Backlinks appear symmetrically on BOTH endpoints
  const fromPerspective = getLinkedNodesForKey(topics, r1.links, '1>s-1');
  const fromArch = getLinkedNodesForKey(topics, r1.links, '2');
  assert.equal(fromPerspective.length, 1);
  assert.equal(fromPerspective[0].entry.title, 'Architecture');
  assert.equal(fromArch.length, 1);
  assert.equal(fromArch[0].entry.title, 'Perspective');

  // Removing works from either direction
  const removed = removeTopicCrossLink(r1.links, '2', '1>s-1');
  assert.equal(removed.removed, true);
  assert.equal(removed.links.length, 0);

  // Deleting a referenced subtopic prunes orphaned links cleanly
  const r2 = addTopicCrossLink(topics, [], '1>s-1', '2>s-2', '2026-11-29');
  assert.equal(r2.links.length, 1);
  topics[0].branches = [];
  const pruned = sanitizeTopicLinks(topics, r2.links);
  assert.equal(pruned.length, 0);
});

test('linked subtopics roll progress into both topics safely without cycles or double-counting', () => {
  const topics = [
    {
      id: 1,
      title: 'Drawing',
      lifeArea: 'Aesthetic',
      milestones: [{ id: 'm1', lessons: [{ id: 'l1', title: 'Gesture', done: true }] }],
      branches: [
        {
          id: 'persp',
          title: 'Perspective',
          milestones: [
            {
              id: 'm-p',
              lessons: [
                { id: 'lp1', title: '1-Point', done: true },
                { id: 'lp2', title: '2-Point', done: false },
              ],
            },
          ],
          branches: [],
        },
      ],
    },
    {
      id: 2,
      title: 'Architecture',
      lifeArea: 'Portfolio',
      milestones: [{ id: 'm2', lessons: [{ id: 'l2', title: 'Floor Plan', done: false }] }],
      branches: [
        {
          id: 'cad',
          title: 'CAD',
          milestones: [{ id: 'm-c', lessons: [{ id: 'lc1', title: 'Layers', done: true }] }],
          branches: [],
        },
      ],
    },
  ];
  topics.forEach((t) => ensureTopicTreeSchema(t, 'Knowledge', DEFAULT_LIFE_AREAS, '2026-11-20'));

  // Link Drawing>Perspective <-> Architecture, AND Drawing>Perspective <-> Architecture>CAD (creates cycle!)
  let links = addTopicCrossLink(topics, [], '1>persp', '2').links;
  links = addTopicCrossLink(topics, links, '1>persp', '2>cad').links;

  // Architecture natively has 1/2 (Floor Plan 0/1 + CAD 1/1), plus linked Perspective (1/2) => 2/4 total!
  const archStats = computeTopicProgress(topics[1], { topics, topicLinks: links, nodeKey: '2' });
  assert.equal(archStats.doneMilestones, 2);
  assert.equal(archStats.totalMilestones, 4);
  assert.equal(archStats.linkedDoneMilestones, 1);
  assert.equal(archStats.linkedTotalMilestones, 2);
  assert.equal(archStats.linkedSkillCount, 1);

  // Drawing natively has 2/3 (Gesture 1/1 + Perspective 1/2), plus linked CAD (1/1) => 3/4 total (no double-counting Perspective!)
  const drawStats = computeTopicProgress(topics[0], { topics, topicLinks: links, nodeKey: '1' });
  assert.equal(drawStats.doneMilestones, 3);
  assert.equal(drawStats.totalMilestones, 4);

  // Overall workspace completion counts each native milestone once (3/5 = 60%), never inflated >100%
  assert.equal(computeOverallProgressPct(topics), 60);

  // Local graph for Architecture shows Architecture + CAD + 1-hop external Perspective with dashed cross-edges
  const localArchGraph = buildTopicSkillGraph(topics[1], [2], { allTopics: topics, topicLinks: links });
  const extNode = localArchGraph.nodes.find((n) => n.key === '1>persp');
  assert.ok(extNode);
  assert.equal(extNode.isExternal, true);
  assert.equal(extNode.externalOrigin, 'Drawing');
  assert.ok(localArchGraph.edges.some((e) => e.edgeType === 'cross'));

  // Global graph includes all 4 nodes across both topics + 2 hierarchy edges + 2 cross edges
  const globalGraph = buildGlobalTopicsGraph(topics, links, { areaFilter: 'All' });
  assert.equal(globalGraph.nodes.length, 4);
  assert.equal(globalGraph.crossLinkCount, 2);
  assert.equal(globalGraph.edges.filter((e) => e.edgeType === 'cross').length, 2);

  // Creation date normalization & formatting
  assert.equal(isValidTopicDateKey(topics[0].createdAt), true);
  assert.equal(topics[0].branches[0].createdAt, '2026-11-20');
  assert.equal(formatTopicCreatedDate('2026-11-29'), 'Nov 29, 2026');

  // Including Areas of Life adds all 7 Area hubs + 'area' edges linking topics to their Area
  const withAreasGraph = buildGlobalTopicsGraph(topics, links, { areaFilter: 'All', includeLifeAreas: true });
  const areaNodes = withAreasGraph.nodes.filter((n) => n.isLifeArea);
  const areaEdges = withAreasGraph.edges.filter((e) => e.edgeType === 'area');
  assert.equal(areaNodes.length, DEFAULT_LIFE_AREAS.length);
  assert.equal(areaEdges.length, 2);
  assert.ok(areaEdges.some((e) => e.source === 'area:Aesthetic' && e.target === '1'));
  assert.ok(areaEdges.some((e) => e.source === 'area:Portfolio' && e.target === '2'));

  // Scoped area filter with includeLifeAreas shows only that active Area hub
  const scopedAreaGraph = buildGlobalTopicsGraph(topics, links, { areaFilter: 'Aesthetic', includeLifeAreas: true });
  assert.equal(scopedAreaGraph.nodes.filter((n) => n.isLifeArea).length, 1);
  assert.equal(scopedAreaGraph.nodes.find((n) => n.isLifeArea)?.title, 'Aesthetic');
});

import { reparentTopicNode, deleteTopicNode, repairDuplicateTopicTreeIds } from './progress-system-logic.js';

test('reparentTopicNode moves subtopics, promotes to Area, nests root topics, blocks cycles, and rewrites cross-links', () => {
  const topics = [
    {
      id: 1,
      title: 'Drawing',
      lifeArea: 'Aesthetic',
      createdAt: '2026-11-10',
      branches: [
        {
          id: 'persp',
          title: 'Perspective',
          createdAt: '2026-11-12',
          milestones: [{ id: 'mp', lessons: [{ id: 'lp1', title: 'Vanishing Point', done: true }] }],
          branches: [
            { id: 'axon', title: 'Axonometric', createdAt: '2026-11-13', milestones: [], branches: [] },
          ],
        },
      ],
    },
    {
      id: 2,
      title: 'Architecture',
      lifeArea: 'Portfolio',
      createdAt: '2026-11-15',
      branches: [],
    },
  ];
  topics.forEach((t) => ensureTopicTreeSchema(t));

  // Cross-link grandchild '1>persp>axon' <-> '2'
  let links = addTopicCrossLink(topics, [], '1>persp>axon', '2').links;
  assert.equal(links.length, 1);

  // Reject nesting a parent into its own descendant
  const cycleRes = reparentTopicNode(topics, links, '1', '1>persp');
  assert.equal(cycleRes.changed, false);
  assert.equal(cycleRes.reason, 'descendant_cycle');

  // 1. Reparent '1>persp' (with child 'axon' & cross-link!) under '2' (Architecture)
  const moved = reparentTopicNode(topics, links, '1>persp', '2');
  assert.equal(moved.changed, true);
  assert.equal(moved.action, 'reparented');
  assert.equal(moved.newKey, '2>persp');
  assert.equal(moved.topics[0].branches.length, 0);
  assert.equal(moved.topics[1].branches[0].id, 'persp');
  assert.equal(moved.topics[1].branches[0].lifeArea, 'Portfolio');
  // Cross-link on child 'axon' automatically updated to '2>persp>axon' <-> '2'!
  assert.equal(moved.links.length, 1);
  assert.deepEqual([moved.links[0].a, moved.links[0].b].sort(), ['2', '2>persp>axon']);

  // 2. Promote '2>persp' out to its own Root Topic inside 'Strength'
  const promoted = reparentTopicNode(moved.topics, moved.links, '2>persp', 'area:Strength');
  assert.equal(promoted.changed, true);
  assert.equal(promoted.action, 'promoted_topic');
  assert.equal(promoted.topics.length, 3);
  const promotedTopic = promoted.topics.find((t) => t.title === 'Perspective');
  assert.ok(promotedTopic);
  assert.equal(promotedTopic.lifeArea, 'Strength');
  assert.equal(promotedTopic.branches[0].id, 'axon');
  const promotedKey = `${promotedTopic.id}>axon`;
  assert.ok(promoted.links.some((l) => [l.a, l.b].includes(promotedKey) && [l.a, l.b].includes('2')));

  // 3. Reassign root topic 'Drawing' directly to 'Knowledge' Area
  const reassigned = reparentTopicNode(promoted.topics, promoted.links, '1', 'area:Knowledge');
  assert.equal(reassigned.changed, true);
  assert.equal(reassigned.action, 'assigned_area');
  assert.equal(reassigned.topics.find((t) => String(t.id) === '1')?.lifeArea, 'Knowledge');
});

test('deleteTopicNode removes only the specific node by default (stitching children) and repairs duplicate IDs', () => {
  // Repair duplicate IDs across sibling/root topics so deleting one never removes unrelated strings
  const dupTopics = [
    { id: 100, title: 'Topic A', lifeArea: 'Knowledge', branches: [{ id: 'b1', title: 'Skill 1', branches: [{ id: 'c1', title: 'Leaf 1', branches: [] }] }] },
    { id: 100, title: 'Topic B', lifeArea: 'Knowledge', branches: [] },
  ];
  dupTopics.forEach((t) => ensureTopicTreeSchema(t));
  const repaired = repairDuplicateTopicTreeIds(dupTopics, []);
  assert.equal(repaired.repairedCount, 1);
  assert.notEqual(String(repaired.topics[0].id), String(repaired.topics[1].id));

  // Deleting Topic A with node_only promotes Skill 1 -> Root Topic, keeping Leaf 1 & Topic B completely intact!
  const withLink = addTopicCrossLink(repaired.topics, [], '100>b1>c1', String(repaired.topics[1].id)).links;
  const delRootOnly = deleteTopicNode(repaired.topics, withLink, '100', { mode: 'node_only' });
  assert.equal(delRootOnly.deleted, true);
  assert.equal(delRootOnly.promotedCount, 1);
  const idx1 = indexAllTopicNodes(delRootOnly.topics);
  assert.equal(idx1.list.some((e) => e.title === 'Topic A'), false);
  assert.equal(idx1.list.some((e) => e.title === 'Topic B'), true);
  const promotedSkill = delRootOnly.topics.find((t) => t.title === 'Skill 1');
  assert.ok(promotedSkill);
  assert.equal(promotedSkill.branches[0].title, 'Leaf 1');
  const survivingLeafKey = `${promotedSkill.id}>c1`;
  assert.equal(delRootOnly.links.length, 1);
  assert.ok([delRootOnly.links[0].a, delRootOnly.links[0].b].includes(survivingLeafKey));

  // Deleting an intermediate branch ('node_only') stitches its children under the parent without losing downstream nodes
  const chainTopics = [
    {
      id: 1,
      title: 'Music',
      lifeArea: 'Aesthetic',
      branches: [
        { id: 'guitar', title: 'Guitar', branches: [{ id: 'chords', title: 'Chords', branches: [{ id: 'triads', title: 'Triads', branches: [] }] }] },
      ],
    },
  ];
  chainTopics.forEach((t) => ensureTopicTreeSchema(t));
  const delMidOnly = deleteTopicNode(chainTopics, [], '1>guitar', { mode: 'node_only' });
  assert.equal(delMidOnly.deleted, true);
  assert.equal(delMidOnly.topics[0].branches.length, 1);
  assert.equal(delMidOnly.topics[0].branches[0].title, 'Chords');
  assert.equal(delMidOnly.topics[0].branches[0].branches[0].title, 'Triads');

  // Explicit 'cascade' mode deletes the whole subtree when chosen
  const delCascade = deleteTopicNode(chainTopics, [], '1>guitar', { mode: 'cascade' });
  assert.equal(delCascade.deleted, true);
  assert.equal(delCascade.topics[0].branches.length, 0);
});

test('computeTopicNodeStaleInfo & graph builders gray out >7d inactive nodes like Habits while exempting mastered 100% topics', () => {
  const todayKey = '2026-12-02';
  const topics = [
    {
      id: 'active_old_parent',
      title: 'Architecture',
      lifeArea: 'Knowledge',
      createdAt: '2026-11-01',
      milestones: [
        { id: 'm1', title: 'M1', lessons: [{ id: 'l1', title: 'L1', done: true }, { id: 'l2', title: 'L2', done: false }] },
      ],
      branches: [
        {
          id: 'fresh_sub',
          title: 'Joinery',
          createdAt: '2026-11-01',
          lastProgressDateKey: '2026-11-28',
          drills: [{ id: 'd1', title: 'Tenon', done: false }],
        },
        {
          id: 'idle_sub',
          title: 'Vaulting',
          createdAt: '2026-11-01',
          drills: [{ id: 'd2', title: 'Ribs', done: false }],
        },
      ],
    },
    {
      id: 'idle_topic',
      title: 'Latin',
      lifeArea: 'Knowledge',
      createdAt: '2026-11-10',
      milestones: [
        { id: 'm2', title: 'Declensions', lessons: [{ id: 'l3', title: '1st', done: true }, { id: 'l4', title: '2nd', done: false }, { id: 'l5', title: '3rd', done: false }] },
      ],
      branches: [],
    },
    {
      id: 'mastered_old',
      title: 'Geometry',
      lifeArea: 'Aesthetic',
      createdAt: '2026-10-01',
      milestones: [
        { id: 'm3', title: 'Shapes', lessons: [{ id: 'l6', title: 'Done', done: true }] },
      ],
      branches: [],
    },
    {
      id: 'empty_today',
      title: 'Empty Topic',
      lifeArea: 'Knowledge',
      createdAt: todayKey,
      milestones: [],
      branches: [],
    },
    {
      id: 'unstarted_today',
      title: 'Unstarted Topic',
      lifeArea: 'Knowledge',
      createdAt: todayKey,
      milestones: [
        { id: 'm4', title: 'Setup', lessons: [{ id: 'l7', title: 'Step 1', done: false }] },
      ],
      branches: [],
    },
  ];
  topics.forEach((t) => ensureTopicTreeSchema(t, t.lifeArea, DEFAULT_LIFE_AREAS, t.createdAt));

  // Verify topicProgressLog date resolution works even without lastProgressDateKey field
  const logOnlyInfo = computeTopicNodeStaleInfo(
    { id: 'x1', title: 'Via Log', createdAt: '2026-10-01', milestones: [{ id: 'm', lessons: [{ id: 'a', done: false }] }] },
    {
      todayKey,
      pathIds: ['x1'],
      topicProgressLog: [{ dateKey: '2026-11-26', topicId: 'x1', itemId: 'm' }],
    }
  );
  assert.equal(logOnlyInfo.isStale, false);
  assert.equal(logOnlyInfo.idleDays, 6);

  const gGraph = buildGlobalTopicsGraph(topics, [], {
    todayKey,
    includeLifeAreas: true,
    lifeAreas: DEFAULT_LIFE_AREAS,
  });

  const nArch = gGraph.nodes.find((n) => n.key === 'active_old_parent');
  const nFreshSub = gGraph.nodes.find((n) => n.key === 'active_old_parent>fresh_sub');
  const nIdleSub = gGraph.nodes.find((n) => n.key === 'active_old_parent>idle_sub');
  const nIdleTopic = gGraph.nodes.find((n) => n.key === 'idle_topic');
  const nMastered = gGraph.nodes.find((n) => n.key === 'mastered_old');
  const nEmptyToday = gGraph.nodes.find((n) => n.key === 'empty_today');
  const nUnstartedToday = gGraph.nodes.find((n) => n.key === 'unstarted_today');

  assert.equal(nArch.isStale, false, 'Parent topic stays active via child progress within 7 days');
  assert.equal(nFreshSub.isStale, false);
  assert.equal(nIdleSub.isStale, true);
  assert.equal(nIdleSub.idleDays, 31);
  assert.equal(nIdleTopic.isStale, true);
  assert.equal(nIdleTopic.staleReason, 'idle');
  assert.equal(nIdleTopic.idleDays, 22);
  assert.equal(nIdleTopic.rawCompletionPct, 33);
  assert.equal(nMastered.isStale, false, 'Mastered 100% topic stays exempt from stale graying');
  assert.equal(nEmptyToday.isStale, true, 'Topic with 0 milestones created today must gray out immediately');
  assert.equal(nEmptyToday.staleReason, 'no_milestones');
  assert.equal(nUnstartedToday.isStale, true, 'Topic with 0 completed progress created today must gray out immediately');
  assert.equal(nUnstartedToday.staleReason, 'no_progress');

  // Local Topic Graph must propagate the exact same stale flags
  const lGraph = buildTopicSkillGraph(topics[0], ['active_old_parent'], {
    allTopics: topics,
    topicLinks: [],
    todayKey,
  });
  assert.equal(lGraph.nodes.find((n) => n.key === 'active_old_parent>idle_sub')?.isStale, true);
  assert.equal(lGraph.nodes.find((n) => n.key === 'active_old_parent>fresh_sub')?.isStale, false);
});



