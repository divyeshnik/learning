import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLearningDatasets } from '../src/utils/learningData.js';

describe('normalizeLearningDatasets', () => {
  it('handles null, undefined, and non-array inputs safely', () => {
    for (const badInput of [null, undefined, {}, 'invalid', 123]) {
      const result = normalizeLearningDatasets(badInput);
      assert.deepEqual(result.phases, []);
      assert.deepEqual(result.topics, []);
      assert.equal(result.topicMap.size, 0);
      assert.deepEqual(result.difficulties, ['Beginner', 'Intermediate', 'Advanced']);
    }
  });

  it('skips malformed sources, sections, and topics without throwing', () => {
    const result = normalizeLearningDatasets([
      null,
      { id: 'react', label: 'React', data: 'not-an-array' },
      {
        id: 'node',
        label: 'Node.js',
        data: [
          null,
          {
            technology: 'Node.js - Core',
            topics: [null, { title: '   ' }],
            additionalNotes: ['  ', 42, 'Use LTS releases'],
          },
        ],
      },
    ]);

    assert.equal(result.phases.length, 1);
    assert.equal(result.topics.length, 1);
    assert.equal(result.topics[0].title, 'Untitled Topic 2');
    assert.equal(result.phases[0].title, 'Phase 2: Core');
    assert.deepEqual(result.phases[0].additionalNotes, ['Use LTS releases']);
  });

  it('normalizes explicit difficulty and falls back by phase ratio', () => {
    const result = normalizeLearningDatasets([
      {
        id: 'react',
        label: 'React',
        data: [
          {
            technology: 'React',
            topics: [
              { title: 'Intro', difficulty: '  ADVANCED ' },
              { title: 'Basics' },
            ],
          },
          {
            technology: 'React - Hooks',
            topics: [{ title: 'useState' }],
          },
          {
            technology: 'React - State',
            level: 'Intermediate',
            topics: [{ title: 'Context' }],
          },
          {
            technology: 'React - Scale',
            topics: [{ title: 'Profiler' }],
          },
        ],
      },
    ]);

    assert.equal(result.phases[0].title, 'Phase 1: Intro');
    assert.equal(result.phases[2].title, 'Phase 3: State');
    assert.equal(result.topics[0].difficulty, 'Advanced');
    assert.equal(result.topics[0].hasExplicitDifficulty, true);
    assert.equal(result.topics[1].difficulty, 'Beginner');
    assert.equal(result.topics[1].hasExplicitDifficulty, false);
    assert.equal(result.topics[2].difficulty, 'Beginner');
    assert.equal(result.topics[3].difficulty, 'Intermediate');
    assert.equal(result.topics[4].difficulty, 'Advanced');
  });

  it('creates unique IDs, searchable text, and consistent topicMap entries', () => {
    const result = normalizeLearningDatasets([
      {
        id: 'react',
        label: 'React',
        data: [
          {
            technology: 'React',
            topics: [
              {
                title: '!!!',
                explanation: 'Special title',
                keyPoints: ['First point', '  '],
                oneLineRevision: 'Quick recall',
                code: 'const x = 1;',
              },
              {
                title: 'useState Hook',
                explanation: 'Manages local state',
                example: 'Counter example',
                keyPoints: ['Immutable updates'],
                oneLineRevision: 'State hook',
              },
            ],
          },
        ],
      },
    ]);

    assert.equal(result.topics.length, 2);
    assert.equal(result.topicMap.size, 2);
    assert.equal(result.topics[0].id, 'react-p1-t1-topic-1');
    assert.equal(result.topics[0].hasCode, true);
    assert.equal(result.topics[1].id, 'react-p1-t2-usestate-hook');
    assert.equal(result.topics[1].hasCode, false);
    assert.equal(result.topics[1].globalIndex, 1);
    assert.ok(result.topics[1].searchText.includes('immutable updates'));
    assert.strictEqual(result.topicMap.get(result.topics[1].id), result.topics[1]);
  });
});
