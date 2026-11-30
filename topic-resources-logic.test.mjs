import test from 'node:test';
import assert from 'node:assert/strict';

import {
  normalizeResourceUrl,
  classifyResourceUrl,
  buildTopicCatalog,
  upsertTopicResourceEntry,
  syncPlaylistToLinkedMilestone,
  ingestExternalResourceEntries,
} from './topic-resources-logic.js';
import { computeTopicProgress, ensureTopicTreeSchema } from './progress-system-logic.js';

test('normalizeResourceUrl strips tracking params and rejects unsafe protocols', () => {
  assert.equal(normalizeResourceUrl('javascript:alert(1)'), '');
  assert.equal(normalizeResourceUrl('data:text/html,hello'), '');

  const cleaned = normalizeResourceUrl('https://www.youtube.com/watch?v=abc123&list=PL999&si=trackme&utm_source=x');
  assert.equal(cleaned, 'https://www.youtube.com/watch?v=abc123&list=PL999');

  assert.equal(normalizeResourceUrl('docs.python.org/3/library/'), 'https://docs.python.org/3/library/');
});

test('classifyResourceUrl detects YouTube playlists, Instagram reels, Facebook items, and Web categories', () => {
  const ytPlaylist = classifyResourceUrl('https://www.youtube.com/playlist?list=PL_NDK_101');
  assert.equal(ytPlaylist.platform, 'youtube');
  assert.equal(ytPlaylist.suggestedKind, 'Media');
  assert.equal(ytPlaylist.resourceType, 'playlist');
  assert.equal(ytPlaylist.playlistId, 'yt:PL_NDK_101');

  const ytChannel = classifyResourceUrl('https://www.youtube.com/@ThePrimeagen');
  assert.equal(ytChannel.platform, 'youtube');
  assert.equal(ytChannel.suggestedKind, 'Mentors');

  const igReel = classifyResourceUrl('https://www.instagram.com/reel/C8xyz123/');
  assert.equal(igReel.platform, 'instagram');
  assert.equal(igReel.suggestedKind, 'Media');

  const fbWatch = classifyResourceUrl('https://www.facebook.com/watch/?v=123456');
  assert.equal(fbWatch.platform, 'facebook');
  assert.equal(fbWatch.suggestedKind, 'Media');

  const ghRepo = classifyResourceUrl('https://github.com/hollowemperor/structured-timeline');
  assert.equal(ghRepo.platform, 'web');
  assert.equal(ghRepo.suggestedKind, 'Apps');
});

test('upsertTopicResourceEntry + syncPlaylistToLinkedMilestone keeps Resources, Milestones, and Topic XP in 2-way sync', () => {
  const topic = {
    id: 2,
    title: 'Android NDK & OpenGL',
    lifeArea: 'Portfolio',
    createdAt: '2026-11-30',
    pinned: true,
    branches: [],
    milestones: [],
    achievements: [],
    resources: [],
  };

  // 1. Save a playlist with 2 episodes
  const firstSave = upsertTopicResourceEntry(
    topic,
    {
      title: 'Vulkan C++ Course',
      url: 'https://www.youtube.com/playlist?list=PL_VULKAN',
      kind: 'Media',
      resourceType: 'playlist',
      savedVia: 'gatherer',
      items: [
        { title: '01 • Instance & Device', url: 'https://www.youtube.com/watch?v=vid1' },
        { title: '02 • Swapchain Setup', url: 'https://www.youtube.com/watch?v=vid2' },
      ],
    },
    { nowTs: 1000 }
  );

  assert.equal(firstSave.action, 'added');
  assert.equal(topic.resources.length, 1);
  assert.equal(topic.milestones.length, 1);
  assert.equal(topic.milestones[0].lessons.length, 2);
  assert.equal(topic.milestones[0].linkedResourceId, topic.resources[0].id);

  // 2. Check off lesson 1 in Milestones -> sync back to Playlist episode 1 + gain XP
  topic.milestones[0].lessons[0].done = true;
  syncPlaylistToLinkedMilestone(topic, topic.resources[0].id, 'milestone', 2000);
  assert.equal(topic.resources[0].items[0].done, true);
  assert.equal(topic.resources[0].items[1].done, false);
  assert.equal(computeTopicProgress(topic).doneMilestones, 1);

  // 3. Resync playlist with a 3rd new video -> episode 1 stays checked, episode 3 added cleanly
  const resync = upsertTopicResourceEntry(
    topic,
    {
      title: 'Vulkan C++ Course',
      url: 'https://www.youtube.com/playlist?list=PL_VULKAN',
      kind: 'Media',
      resourceType: 'playlist',
      items: [
        { title: '01 • Instance & Device (HD)', url: 'https://www.youtube.com/watch?v=vid1' },
        { title: '02 • Swapchain Setup', url: 'https://www.youtube.com/watch?v=vid2' },
        { title: '03 • Render Passes', url: 'https://www.youtube.com/watch?v=vid3' },
      ],
    },
    { nowTs: 3000 }
  );

  assert.equal(resync.action, 'updated');
  assert.equal(resync.addedCount, 1);
  assert.equal(topic.resources[0].items.length, 3);
  assert.equal(topic.resources[0].items[0].done, true);
  assert.equal(topic.resources[0].items[2].done, false);
  assert.equal(topic.milestones[0].lessons.length, 3);
  assert.equal(topic.milestones[0].lessons[0].done, true);
});

test('ingestExternalResourceEntries supports nested subtopics, on-the-fly topic creation, and deduplication', () => {
  const topics = [
    ensureTopicTreeSchema({
      id: 1,
      title: 'Architectural Sketching',
      lifeArea: 'Creation',
      createdAt: '2026-11-30',
      branches: [
        {
          id: 'b-101',
          title: 'Perspective Grids',
          tier: 1,
          status: 'unlocked',
          xp: 100,
          branches: [],
          drills: [],
          milestones: [],
          achievements: [],
          resources: [],
        },
      ],
      milestones: [],
      achievements: [],
      resources: [],
    }),
  ];

  const catalog = buildTopicCatalog(topics);
  assert.equal(catalog.length, 2);
  assert.equal(catalog[1].key, '1/b-101');
  assert.equal(catalog[1].fullLabel, 'Architectural Sketching -> Perspective Grids');

  const summary = ingestExternalResourceEntries(
    topics,
    [
      {
        inboxId: 'ext-1',
        topicKey: '1/b-101',
        title: '2-Point Perspective Study',
        url: 'https://www.instagram.com/reel/P2PERSP/?igsh=abc',
        savedVia: 'hunter',
      },
      {
        inboxId: 'ext-2',
        topicKey: '1/b-101',
        title: '2-Point Perspective Study',
        url: 'https://www.instagram.com/reel/P2PERSP/',
        savedVia: 'hunter',
      },
      {
        inboxId: 'ext-3',
        createTopicTitle: 'Motion Design',
        createLifeArea: 'Creation',
        title: 'After Effects Expressions Guide',
        url: 'https://docs.schoolofmotion.com/expressions',
        savedVia: 'gatherer',
      },
    ],
    { nowTs: 5000, todayKey: '2026-11-30' }
  );

  assert.deepEqual(summary.processedIds, ['ext-1', 'ext-2', 'ext-3']);
  assert.equal(summary.added, 2);
  assert.equal(summary.duplicate, 1);
  assert.equal(summary.createdTopics, 1);
  assert.equal(topics[1].branches[0].resources.length, 1);
  assert.equal(topics[1].branches[0].resources[0].savedVia, 'hunter');
  assert.equal(topics[0].title, 'Motion Design');
  assert.equal(topics[0].resources[0].url, 'https://docs.schoolofmotion.com/expressions');
});
