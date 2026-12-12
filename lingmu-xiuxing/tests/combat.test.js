const test = require('node:test');
const assert = require('node:assert/strict');
const Config = require('../js/config.js');
const Core = require('../js/core.js');
const Combat = require('../js/combat.js');

test('伤害包含防御、最低值、暴击和四舍五入', () => {
  assert.deepEqual(
    Combat.calculateDamage({ attack: 20, crit: 100 }, { defense: 5 }, 0),
    { damage: 23, crit: true }
  );
  assert.deepEqual(
    Combat.calculateDamage({ attack: 3, crit: 0 }, { defense: 99 }, 0.99),
    { damage: 1, crit: false }
  );
});

test('玩家先手且敌人死亡后不再反击', () => {
  const result = Combat.runBattle(
    { attack: 100, hp: 50, defense: 10, crit: 0 },
    Config.STAGES[0],
    () => 0.99
  );
  assert.equal(result.won, true);
  assert.equal(result.rounds, 1);
  assert.equal(result.playerHp, 50);
  assert.equal(result.enemyHp, 0);
  assert.equal(result.logs.length, 1);
  assert.equal(result.logs[0].actor, 'player');
});

test('玩家生命归零时战斗立即失败', () => {
  const result = Combat.runBattle(
    { attack: 1, hp: 5, defense: 0, crit: 0 },
    { id: 99, attack: 10, hp: 20, defense: 0 },
    () => 0.99
  );
  assert.equal(result.won, false);
  assert.equal(result.rounds, 1);
  assert.equal(result.playerHp, 0);
  assert.equal(result.logs.length, 2);
});

test('三十个玩家回合后仍未击败敌人则失败', () => {
  const result = Combat.runBattle(
    { attack: 1, hp: 1000, defense: 0, crit: 0 },
    { id: 99, attack: 0, hp: 1000, defense: 99 },
    () => 0.99
  );
  assert.equal(result.won, false);
  assert.equal(result.rounds, 30);
  assert.equal(result.enemyHp, 970);
  assert.equal(result.logs.length, 60);
});

test('胜利发放奖励、记录通关并解锁下一关', () => {
  const state = Core.createInitialState();
  assert.equal(Combat.completeBattle(state, 1, { won: true }), 10);
  assert.equal(state.materials, 10);
  assert.equal(state.unlockedStage, 2);
  assert.equal(state.completedStage, 1);

  assert.equal(Combat.completeBattle(state, 1, { won: true }), 10);
  assert.equal(state.materials, 20);
  assert.equal(state.completedStage, 1);
});

test('失败和未解锁关卡不会获得奖励', () => {
  const state = Core.createInitialState();
  const before = structuredClone(state);
  assert.equal(Combat.completeBattle(state, 1, { won: false }), 0);
  assert.equal(Combat.completeBattle(state, 3, { won: true }), 0);
  assert.deepEqual(state, before);
});

test('第十关胜利会保存最高通关记录', () => {
  const state = Core.createInitialState();
  state.unlockedStage = 10;
  assert.equal(Combat.completeBattle(state, 10, { won: true }), 100);
  assert.equal(state.materials, 100);
  assert.equal(state.unlockedStage, 10);
  assert.equal(state.completedStage, 10);
});
