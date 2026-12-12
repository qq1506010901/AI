const test = require('node:test');
const assert = require('node:assert/strict');
const Config = require('../js/config.js');

test('六个部位与五档品质完整且权重总和为 100', () => {
  assert.deepEqual(Config.SLOTS.map(x => x.id), ['weapon', 'helmet', 'armor', 'boots', 'necklace', 'ring']);
  assert.equal(Config.RARITIES.length, 5);
  assert.equal(Config.TREE_WEIGHTS.length, 10);
  for (const weights of Config.TREE_WEIGHTS) {
    assert.equal(weights.reduce((a, b) => a + b, 0), 100);
  }
});

test('十关配置与规格一致', () => {
  assert.equal(Config.STAGES.length, 10);
  assert.deepEqual(Config.STAGES[0], { id: 1, attack: 8, hp: 50, defense: 0 });
  assert.deepEqual(Config.STAGES[9], { id: 10, attack: 68, hp: 600, defense: 19 });
});

test('基础常量与升级费用符合设计', () => {
  assert.deepEqual(Config.BASE_STATS, { attack: 10, hp: 100, defense: 0, crit: 5 });
  assert.equal(Config.TREE_MAX_LEVEL, 10);
  assert.equal(Config.BAG_LIMIT, 30);
  assert.equal(Config.treeCost(1), 20);
  assert.equal(Config.treeCost(9), 180);
});
