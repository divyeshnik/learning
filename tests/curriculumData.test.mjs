import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeLearningDatasets } from '../src/utils/learningData.js';
import { readJson } from '../scripts/utils/fsHelpers.mjs';

describe('curriculum JSON datasets', () => {
  it('parses react.json and node.json with valid schemas and unique IDs', () => {
    const reactData = readJson('react.json');
    const nodeData = readJson('node.json');

    assert.ok(Array.isArray(reactData) && reactData.length > 0);
    assert.ok(Array.isArray(nodeData) && nodeData.length > 0);

    const normalized = normalizeLearningDatasets([
      { id: 'react', label: 'React', data: reactData },
      { id: 'node', label: 'Node.js', data: nodeData },
    ]);

    assert.ok(normalized.phases.length > 0);
    assert.ok(normalized.topics.length > 0);
    assert.equal(normalized.topics.length, normalized.topicMap.size);

    const reactTopics = normalized.topics.filter((t) => t.sourceId === 'react');
    const nodeTopics = normalized.topics.filter((t) => t.sourceId === 'node');
    assert.ok(reactTopics.length > 0, 'Expected React topics to be present');
    assert.ok(nodeTopics.length > 0, 'Expected Node.js topics to be present');

    for (const topic of normalized.topics) {
      assert.equal(typeof topic.title, 'string');
      assert.ok(topic.title.trim().length > 0, `Topic ${topic.id} missing title`);
      assert.equal(typeof topic.explanation, 'string');
      assert.ok(
        topic.explanation.trim().length > 0,
        `Topic "${topic.title}" missing explanation`
      );
      assert.equal(typeof topic.oneLineRevision, 'string');
      assert.ok(
        topic.oneLineRevision.trim().length > 0,
        `Topic "${topic.title}" missing oneLineRevision`
      );
      assert.ok(['Beginner', 'Intermediate', 'Advanced'].includes(topic.difficulty));
      assert.ok(Array.isArray(topic.keyPoints));
    }
  });
});
