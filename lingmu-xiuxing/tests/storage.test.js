const test = require('node:test');
const assert = require('node:assert/strict');
const Core = require('../js/core.js');
const Storage = require('../js/storage.js');

class MemoryStorage {
  constructor() {
    this.values = new Map();
    this.writes = 0;
  }

  getItem(key) {
    return this.values.has(key) ? this.values.get(key) : null;
  }

  setItem(key, value) {
    this.writes += 1;
    this.values.set(key, String(value));
  }
}

test('无存档时创建新游戏且不写入', () => {
  const storage = new MemoryStorage();
  const result = Storage.loadGame(storage);
  assert.equal(result.status, 'new');
  assert.deepEqual(result.state, Core.createInitialState());
  assert.equal(storage.writes, 0);
});

test('合法存档可以完整保存和读取', () => {
  const storage = new MemoryStorage();
  const state = Core.createInitialState();
  state.treeLevel = 2;
  state.materials = 8;
  state.completedStage = 1;
  state.unlockedStage = 2;
  state.equipped.weapon = Core.createItem(2, 0, 0, 1);
  state.bag.push(Core.createItem(2, 5, 0.7, 2));
  state.nextItemId = 3;

  assert.equal(Storage.saveGame(storage, state), true);
  assert.equal(storage.writes, 1);
  assert.deepEqual(Storage.loadGame(storage), { state, status: 'loaded' });
});

test('合法缺省字段补齐且物品 ID 从最大值恢复', () => {
  const item = Core.createItem(2, 0, 0, 7);
  const normalized = Storage.normalizeState({ version: 1, treeLevel: 2, bag: [item] });
  assert.equal(normalized.materials, 0);
  assert.equal(normalized.unlockedStage, 1);
  assert.equal(normalized.completedStage, 0);
  assert.equal(normalized.nextItemId, 8);
  assert.deepEqual(normalized.equipped, {});
});

test('损坏 JSON 和非法状态只读报告 corrupt', () => {
  for (const text of ['{bad json', JSON.stringify({ ...Core.createInitialState(), materials: -1 })]) {
    const storage = new MemoryStorage();
    storage.values.set(Storage.STORAGE_KEY, text);
    const result = Storage.loadGame(storage);
    assert.equal(result.status, 'corrupt');
    assert.deepEqual(result.state, Core.createInitialState());
    assert.equal(storage.writes, 0);
    assert.equal(storage.values.get(Storage.STORAGE_KEY), text);
  }
});

test('错误装备部位和背包超量均视为损坏', () => {
  const badSlot = Core.createInitialState();
  badSlot.bag.push({ ...Core.createItem(1, 0, 0, 1), slot: 'unknown' });
  assert.equal(Storage.normalizeState(badSlot), null);

  const full = Core.createInitialState();
  full.bag = Array.from({ length: 31 }, (_, i) => Core.createItem(1, 0, 0, i + 1));
  full.nextItemId = 32;
  assert.equal(Storage.normalizeState(full), null);
});

test('存储不可读时返回 unavailable', () => {
  const storage = { getItem() { throw new Error('blocked'); } };
  const result = Storage.loadGame(storage);
  assert.equal(result.status, 'unavailable');
  assert.deepEqual(result.state, Core.createInitialState());
});

test('写入异常和非法状态不会伪报保存成功', () => {
  const storage = { setItem() { throw new Error('quota'); } };
  assert.equal(Storage.saveGame(storage, Core.createInitialState()), false);

  const memory = new MemoryStorage();
  const invalid = { ...Core.createInitialState(), materials: -1 };
  assert.equal(Storage.saveGame(memory, invalid), false);
  assert.equal(memory.writes, 0);
});
