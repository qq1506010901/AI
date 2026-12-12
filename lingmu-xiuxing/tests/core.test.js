const test = require('node:test');
const assert = require('node:assert/strict');
const Config = require('../js/config.js');
const Core = require('../js/core.js');

test('普通一级武器与传说十级戒指按公式生成', () => {
  const common = Core.createItem(1, 0, 0, 1);
  assert.equal(common.slot, 'weapon');
  assert.equal(common.rarity, 'common');
  assert.equal(common.level, 1);
  assert.deepEqual(common.stats, { attack: 8 });

  const legendary = Core.createItem(10, 5, 0.9999, 2);
  assert.equal(legendary.slot, 'ring');
  assert.equal(legendary.rarity, 'legendary');
  assert.deepEqual(legendary.stats, { attack: 15, hp: 74 });
});

test('品质随机数使用左闭右开区间', () => {
  assert.equal(Core.pickRarity(1, 0), 'common');
  assert.equal(Core.pickRarity(1, 0.6999), 'common');
  assert.equal(Core.pickRarity(1, 0.7), 'fine');
  assert.equal(Core.pickRarity(1, 0.9999), 'legendary');
});

test('项链暴击增量保留一位小数且不超过 15', () => {
  const necklace = Core.createItem(10, 4, 0.9999, 3);
  assert.equal(necklace.stats.crit, 14.8);
  assert.ok(necklace.stats.crit <= 15);
});

test('砍树消耗两个随机数并递增物品 ID', () => {
  const state = Core.createInitialState();
  const rolls = [0.9999, 0.9999];
  const result = Core.chop(state, () => rolls.shift());
  assert.equal(result.ok, true);
  assert.equal(result.item.id, 1);
  assert.equal(result.item.slot, 'ring');
  assert.equal(state.bag.length, 1);
  assert.equal(state.nextItemId, 2);
});

test('背包满时砍树失败且不改变状态', () => {
  const state = Core.createInitialState();
  state.bag = Array.from({ length: Config.BAG_LIMIT }, (_, i) => Core.createItem(1, 0, 0, i + 1));
  const before = structuredClone(state);
  assert.deepEqual(Core.chop(state, () => 0), { ok: false, reason: 'bag-full' });
  assert.deepEqual(state, before);
});

test('最终属性汇总装备并限制暴击率', () => {
  const state = Core.createInitialState();
  state.equipped.weapon = Core.createItem(1, 0, 0, 1);
  state.equipped.necklace = { id: 2, slot: 'necklace', rarity: 'legendary', level: 10, stats: { crit: 120 } };
  assert.deepEqual(Core.totalStats(state), { attack: 18, hp: 100, defense: 0, crit: 100 });
});

test('装备与换装会正确交换背包和槽位物品', () => {
  const state = Core.createInitialState();
  const first = Core.createItem(1, 0, 0, 1);
  const second = Core.createItem(1, 0, 0.7, 2);
  state.bag.push(first, second);

  assert.equal(Core.equip(state, 1), true);
  assert.equal(state.equipped.weapon, first);
  assert.deepEqual(state.bag, [second]);

  assert.equal(Core.equip(state, 2), true);
  assert.equal(state.equipped.weapon, second);
  assert.deepEqual(state.bag, [first]);
  assert.equal(Core.equip(state, 999), false);
});

test('卸下装备受背包容量限制', () => {
  const state = Core.createInitialState();
  state.equipped.weapon = Core.createItem(1, 0, 0, 1);
  state.bag = Array.from({ length: Config.BAG_LIMIT }, (_, i) => Core.createItem(1, 0, 0, i + 2));
  const before = structuredClone(state);
  assert.equal(Core.unequip(state, 'weapon'), false);
  assert.deepEqual(state, before);

  state.bag.pop();
  assert.equal(Core.unequip(state, 'weapon'), true);
  assert.equal(state.equipped.weapon, undefined);
  assert.equal(state.bag.length, Config.BAG_LIMIT);
});

test('分解仅处理背包物品并增加对应材料', () => {
  const state = Core.createInitialState();
  const equipped = Core.createItem(1, 0, 0, 1);
  const legendary = Core.createItem(1, 5, 0.9999, 2);
  state.equipped.weapon = equipped;
  state.bag.push(legendary);

  assert.equal(Core.salvage(state, 1), false);
  assert.equal(state.materials, 0);
  assert.equal(Core.salvage(state, 2), true);
  assert.equal(state.materials, 16);
  assert.deepEqual(state.bag, []);
  assert.equal(state.equipped.weapon, equipped);
});

test('灵木升级检查材料、扣费并限制最高等级', () => {
  const state = Core.createInitialState();
  assert.equal(Core.upgradeTree(state), false);
  assert.equal(state.treeLevel, 1);

  state.materials = 20;
  assert.equal(Core.upgradeTree(state), true);
  assert.equal(state.treeLevel, 2);
  assert.equal(state.materials, 0);

  state.treeLevel = 10;
  state.materials = 999;
  assert.equal(Core.upgradeTree(state), false);
  assert.equal(state.treeLevel, 10);
  assert.equal(state.materials, 999);
});
