# 《灵木修行》离线单机版实施计划

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 制作一个无需网络、账号、服务器和第三方依赖，直接双击即可游玩的原创砍树养成游戏。

**Architecture:** 浏览器端使用普通脚本和单一命名空间，核心数值逻辑与 DOM 完全分离。核心模块同时提供 CommonJS 导出，使用 Node.js 内置测试运行器验证；界面通过统一状态对象驱动渲染和 `localStorage` 自动存档。

**Tech Stack:** HTML5、CSS、原生 JavaScript、内联 SVG、Node.js `node:test`、Python 静态预览服务器

---

## 文件结构

项目根目录为 `/workspace/lingmu-xiuxing`：

- `index.html`：页面结构、原创 SVG、脚本加载顺序和操作元素。
- `styles.css`：桌面多栏与窄屏单栏布局、装备品质和战斗状态样式。
- `js/config.js`：部位、品质、掉落权重、角色初始属性和 10 关敌人配置。
- `js/core.js`：装备生成、属性汇总、砍树、换装、卸下、分解和灵木升级。
- `js/combat.js`：伤害计算、30 回合战斗、胜利奖励和关卡解锁。
- `js/storage.js`：存档规范化、校验、读取、保存和损坏状态报告。
- `js/ui.js`：只读状态渲染、背包与战斗事件入口、提示和确认对话框。
- `js/main.js`：创建状态、连接操作、自动保存和初始化。
- `tests/config.test.js`：配置完整性与权重测试。
- `tests/core.test.js`：掉落、装备、背包和成长测试。
- `tests/combat.test.js`：伤害、胜负、奖励和解锁测试。
- `tests/storage.test.js`：存档读写、缺省字段和损坏数据测试。
- `tests/static.test.js`：离线资源、脚本顺序、必要元素和禁止外部 URL 测试。

所有浏览器模块采用相同的 UMD 外壳：Node.js 中使用 `module.exports`，浏览器中挂到 `window.Lingmu`。脚本按 `config → core → combat → storage → ui → main` 加载，不使用 `type="module"`、`fetch` 或外部资源。

### Task 1：项目骨架与配置数据

**Files:**
- Create: `lingmu-xiuxing/js/config.js`
- Create: `lingmu-xiuxing/tests/config.test.js`

- [ ] **Step 1：创建目录并编写失败测试**

创建 `js` 和 `tests` 目录，在 `tests/config.test.js` 中写入：

```javascript
const test = require('node:test');
const assert = require('node:assert/strict');
const Config = require('../js/config.js');

test('六个部位与五档品质完整且权重总和为 100', () => {
  assert.deepEqual(Config.SLOTS.map(x => x.id), ['weapon', 'helmet', 'armor', 'boots', 'necklace', 'ring']);
  assert.equal(Config.RARITIES.length, 5);
  for (const weights of Config.TREE_WEIGHTS) {
    assert.equal(weights.reduce((a, b) => a + b, 0), 100);
  }
});

test('十关配置与规格一致', () => {
  assert.equal(Config.STAGES.length, 10);
  assert.deepEqual(Config.STAGES[0], { id: 1, attack: 8, hp: 50, defense: 0 });
  assert.deepEqual(Config.STAGES[9], { id: 10, attack: 68, hp: 600, defense: 19 });
});
```

- [ ] **Step 2：确认测试因模块不存在而失败**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/config.test.js`
Expected: FAIL，`Cannot find module '../js/config.js'`。

- [ ] **Step 3：实现完整配置模块**

`config.js` 导出 `SLOTS`、`RARITIES`、`TREE_WEIGHTS`、`BASE_STATS`、`STAGES`、`TREE_MAX_LEVEL = 10`、`BAG_LIMIT = 30` 和 `treeCost(level) = 20 * level`。各对象按已批准规格填写，浏览器导出方式统一为：

```javascript
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Lingmu = root.Lingmu || {};
  root.Lingmu.Config = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  const SLOTS = [
    { id: 'weapon', name: '武器', base: { attack: 8 } },
    { id: 'helmet', name: '头盔', base: { hp: 35 } },
    { id: 'armor', name: '护甲', base: { defense: 4, hp: 20 } },
    { id: 'boots', name: '靴子', base: { defense: 3 } },
    { id: 'necklace', name: '项链', base: { crit: 3 } },
    { id: 'ring', name: '戒指', base: { attack: 3, hp: 15 } }
  ];
  const RARITIES = [
    { id: 'common', name: '普通', multiplier: 1, salvage: 1 },
    { id: 'fine', name: '精良', multiplier: 1.2, salvage: 2 },
    { id: 'rare', name: '稀有', multiplier: 1.45, salvage: 4 },
    { id: 'epic', name: '史诗', multiplier: 1.75, salvage: 8 },
    { id: 'legendary', name: '传说', multiplier: 2.1, salvage: 16 }
  ];
  const TREE_WEIGHTS = [
    [70, 22, 6, 1.5, 0.5], [70, 22, 6, 1.5, 0.5],
    [55, 28, 12, 4, 1], [55, 28, 12, 4, 1],
    [40, 30, 20, 8, 2], [40, 30, 20, 8, 2],
    [25, 30, 27, 14, 4], [25, 30, 27, 14, 4],
    [15, 25, 30, 22, 8], [15, 25, 30, 22, 8]
  ];
  const BASE_STATS = { attack: 10, hp: 100, defense: 0, crit: 5 };
  const STAGES = [
    { id: 1, attack: 8, hp: 50, defense: 0 }, { id: 2, attack: 11, hp: 75, defense: 1 },
    { id: 3, attack: 14, hp: 105, defense: 2 }, { id: 4, attack: 18, hp: 140, defense: 3 },
    { id: 5, attack: 23, hp: 185, defense: 5 }, { id: 6, attack: 29, hp: 240, defense: 7 },
    { id: 7, attack: 36, hp: 305, defense: 9 }, { id: 8, attack: 44, hp: 385, defense: 12 },
    { id: 9, attack: 55, hp: 480, defense: 15 }, { id: 10, attack: 68, hp: 600, defense: 19 }
  ];
  return { SLOTS, RARITIES, TREE_WEIGHTS, BASE_STATS, STAGES, TREE_MAX_LEVEL: 10, BAG_LIMIT: 30, treeCost: level => 20 * level };
});
```

- [ ] **Step 4：运行配置测试**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/config.test.js`
Expected: 2 项测试全部通过。

### Task 2：装备生成与砍树

**Files:**
- Create: `lingmu-xiuxing/js/core.js`
- Create: `lingmu-xiuxing/tests/core.test.js`

- [ ] **Step 1：编写掉落、属性和背包上限测试**

测试固定随机序列，至少覆盖：随机数 `0` 选择第一个部位和普通品质、随机数接近 `1` 选择最后一个部位和传说品质、装备等级等于灵木等级、项链暴击增量不超过 15、背包 30 件时 `chop` 返回 `{ ok: false, reason: 'bag-full' }`。核心断言为：

```javascript
const common = Core.createItem(1, 0, 0, 1);
assert.equal(common.slot, 'weapon');
assert.equal(common.rarity, 'common');
assert.deepEqual(common.stats, { attack: 8 });
const legendary = Core.createItem(10, 5, 0.9999, 2);
assert.equal(legendary.slot, 'ring');
assert.equal(legendary.rarity, 'legendary');
assert.deepEqual(legendary.stats, { attack: 15, hp: 74 });
```

- [ ] **Step 2：运行测试并确认失败**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/core.test.js`
Expected: FAIL，核心模块不存在。

- [ ] **Step 3：实现纯计算和砍树操作**

`core.js` 使用与配置一致的 UMD 外壳，Node.js 中 `require('./config.js')`，浏览器中读取 `root.Lingmu.Config`。实现并导出：

```javascript
function pickRarity(treeLevel, roll) {
  const weights = Config.TREE_WEIGHTS[treeLevel - 1];
  let cursor = 0;
  for (let i = 0; i < weights.length; i += 1) {
    cursor += weights[i] / 100;
    if (roll < cursor) return Config.RARITIES[i].id;
  }
  return Config.RARITIES.at(-1).id;
}

function createItem(treeLevel, slotIndex, rarityRoll, id) {
  const slot = Config.SLOTS[slotIndex];
  const rarityId = pickRarity(treeLevel, rarityRoll);
  const rarity = Config.RARITIES.find(x => x.id === rarityId);
  const factor = (1 + 0.15 * (treeLevel - 1)) * rarity.multiplier;
  const stats = {};
  for (const [key, value] of Object.entries(slot.base)) {
    stats[key] = key === 'crit' ? Math.min(15, Math.round(value * factor * 10) / 10) : Math.round(value * factor);
  }
  return { id, slot: slot.id, rarity: rarityId, level: treeLevel, stats };
}

function createInitialState() {
  return { version: 1, treeLevel: 1, materials: 0, equipped: {}, bag: [], unlockedStage: 1, completedStage: 0, nextItemId: 1 };
}

function chop(state, rng = Math.random) {
  if (state.bag.length >= Config.BAG_LIMIT) return { ok: false, reason: 'bag-full' };
  const slotIndex = Math.min(Config.SLOTS.length - 1, Math.floor(rng() * Config.SLOTS.length));
  const item = createItem(state.treeLevel, slotIndex, rng(), state.nextItemId);
  state.nextItemId += 1;
  state.bag.push(item);
  return { ok: true, item };
}
```

同时实现 `totalStats(state)`，将 `Config.BASE_STATS` 与全部已装备物品的 `stats` 相加，最终暴击率限制在 0–100。

- [ ] **Step 4：运行核心测试**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/core.test.js`
Expected: 掉落与属性测试全部通过。

### Task 3：换装、分解与灵木升级

**Files:**
- Modify: `lingmu-xiuxing/js/core.js`
- Modify: `lingmu-xiuxing/tests/core.test.js`

- [ ] **Step 1：添加状态操作失败测试**

测试以下完整行为：装备后物品从背包进入对应槽位；换装时旧装备回到背包；背包满时不能卸下；已装备物品不能通过背包分解；分解增加对应材料；材料不足不能升级；升级正确扣费；10 级不能继续升级。

- [ ] **Step 2：运行新增测试并确认失败**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/core.test.js`
Expected: 新增测试因状态操作方法不存在而失败。

- [ ] **Step 3：实现状态操作**

实现并导出以下接口，所有物品均通过数字 `id` 查找，找不到目标时返回 `false`，不修改状态：

```javascript
function equip(state, itemId) {
  const index = state.bag.findIndex(item => item.id === itemId);
  if (index < 0) return false;
  const item = state.bag.splice(index, 1)[0];
  const previous = state.equipped[item.slot];
  if (previous) state.bag.push(previous);
  state.equipped[item.slot] = item;
  return true;
}

function unequip(state, slotId) {
  const item = state.equipped[slotId];
  if (!item || state.bag.length >= Config.BAG_LIMIT) return false;
  state.bag.push(item);
  delete state.equipped[slotId];
  return true;
}

function salvage(state, itemId) {
  const index = state.bag.findIndex(item => item.id === itemId);
  if (index < 0) return false;
  const [item] = state.bag.splice(index, 1);
  state.materials += Config.RARITIES.find(x => x.id === item.rarity).salvage;
  return true;
}

function upgradeTree(state) {
  if (state.treeLevel >= Config.TREE_MAX_LEVEL) return false;
  const cost = Config.treeCost(state.treeLevel);
  if (state.materials < cost) return false;
  state.materials -= cost;
  state.treeLevel += 1;
  return true;
}
```

- [ ] **Step 4：运行全部核心测试**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/core.test.js`
Expected: 全部通过。

### Task 4：自动战斗与关卡进度

**Files:**
- Create: `lingmu-xiuxing/js/combat.js`
- Create: `lingmu-xiuxing/tests/combat.test.js`

- [ ] **Step 1：编写战斗失败测试**

覆盖防御后最低伤害为 1、暴击倍率与取整、玩家先手、敌人死亡后不再反击、30 回合失败、胜利奖励、重复挑战奖励、下一关解锁和未解锁关卡不能领奖。关键断言：

```javascript
assert.deepEqual(Combat.calculateDamage({ attack: 20, crit: 100 }, { defense: 5 }, 0), { damage: 23, crit: true });
assert.deepEqual(Combat.calculateDamage({ attack: 3, crit: 0 }, { defense: 99 }, 0.99), { damage: 1, crit: false });
const result = Combat.runBattle({ attack: 100, hp: 50, defense: 10, crit: 0 }, Config.STAGES[0], () => 0.99);
assert.equal(result.won, true);
assert.equal(result.rounds, 1);
```

- [ ] **Step 2：运行测试并确认失败**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/combat.test.js`
Expected: FAIL，战斗模块不存在。

- [ ] **Step 3：实现战斗模块**

`calculateDamage(attacker, defender, roll)` 返回 `{ damage, crit }`。`runBattle(player, stage, rng)` 使用局部生命副本，敌人暴击率固定为 0，最多执行 30 个玩家回合，记录每回合玩家与敌人的行动并返回 `{ won, rounds, logs, playerHp, enemyHp }`。`completeBattle(state, stageId, result)` 只在 `result.won` 且关卡已解锁时发放 `10 * stageId` 材料，把 `completedStage` 更新为历史最高通关关卡，并把 `unlockedStage` 更新为不超过 10 的下一关。测试同时断言第 10 关胜利后 `completedStage === 10`。

- [ ] **Step 4：运行战斗测试**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/combat.test.js`
Expected: 全部通过。

### Task 5：版本化本地存档

**Files:**
- Create: `lingmu-xiuxing/js/storage.js`
- Create: `lingmu-xiuxing/tests/storage.test.js`

- [ ] **Step 1：使用内存存储编写失败测试**

实现一个仅用于测试的 `Map` 存储替身，覆盖：无存档返回新游戏、合法存档往返、合法缺省字段补齐、错误 JSON 返回 `corrupt`、错误部位或负材料返回 `corrupt`、存储写入抛错时返回 `false`。损坏读取必须只读，不得调用 `setItem` 或 `removeItem`。

- [ ] **Step 2：运行测试并确认失败**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/storage.test.js`
Expected: FAIL，存档模块不存在。

- [ ] **Step 3：实现存档模块**

导出 `STORAGE_KEY = 'lingmu-xiuxing-save-v1'`、`normalizeState(raw)`、`loadGame(storage)` 和 `saveGame(storage, state)`：

- `normalizeState` 以 `Core.createInitialState()` 补齐合法缺省字段，再检查版本、整数范围、背包容量、部位、品质和物品属性；`nextItemId` 必须大于背包及装备中的最大物品 ID，缺省时按最大 ID 加 1 重建。
- `loadGame` 分别返回 `{ state, status: 'new' | 'loaded' | 'corrupt' | 'unavailable' }`；损坏状态提供初始状态供查看，但由入口禁止自动覆盖。
- `saveGame` 只在规范化成功后调用一次 `JSON.stringify` 和 `setItem`，异常时返回 `false`。

- [ ] **Step 4：运行存档测试**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/storage.test.js`
Expected: 全部通过。

### Task 6：离线页面、原创界面与操作整合

**Files:**
- Create: `lingmu-xiuxing/index.html`
- Create: `lingmu-xiuxing/styles.css`
- Create: `lingmu-xiuxing/js/ui.js`
- Create: `lingmu-xiuxing/js/main.js`
- Create: `lingmu-xiuxing/tests/static.test.js`

- [ ] **Step 1：编写静态离线契约测试**

使用 `node:fs` 和 `node:assert/strict` 检查：页面不含 `http://`、`https://`、`type="module"` 和 `fetch(`；六个脚本顺序正确；存在 `chop`、`upgrade`、`equipment`、`bag`、`stages`、`battle-log`、`save-status`、`notice` 和 `reset-dialog` 元素；SVG 包含 `viewBox`；CSS 包含最大宽度 720 像素的响应式媒体查询。

- [ ] **Step 2：运行静态测试并确认失败**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/static.test.js`
Expected: FAIL，页面文件不存在。

- [ ] **Step 3：实现页面与原创视觉**

页面按顶部状态栏、角色装备区、中央灵木区、背包/战斗区布局。内联 SVG 只绘制原创角色、树干、枝叶和地面，不引用外部图片。CSS 使用统一颜色变量、清晰按钮状态、五档品质颜色、生命条和 `@media (max-width: 720px)` 单栏布局；所有按钮具有可见焦点样式，触控目标至少 44 像素。

脚本加载结构固定为：

```html
<script src="js/config.js"></script>
<script src="js/core.js"></script>
<script src="js/combat.js"></script>
<script src="js/storage.js"></script>
<script src="js/ui.js"></script>
<script src="js/main.js"></script>
```

- [ ] **Step 4：实现渲染与入口控制**

`ui.js` 提供 `render(state, view)` 和 `notify(message)`。渲染内容包括最终属性、装备槽、背包对比、升级费用、已解锁关卡、战斗日志和保存状态；所有动态文本使用 `textContent`，操作按钮通过 `data-action`、`data-id` 和 `data-slot` 委托处理。

`main.js` 初始化存档并绑定砍树、换装、卸下、分解、升级、战斗、标签切换和重开操作。有效状态变更后统一执行 `render` 与 `saveGame`；`corrupt` 存档在用户确认重开前禁止自动保存。重开使用页面内 `<dialog>` 二次确认。

- [ ] **Step 5：运行全部自动化测试**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/*.test.js`
Expected: 配置、核心、战斗、存档和静态测试全部通过。

### Task 7：浏览器游玩与离线验收

**Files:**
- Modify only when verification exposes a defect: `lingmu-xiuxing/index.html`
- Modify only when verification exposes a defect: `lingmu-xiuxing/styles.css`
- Modify only when verification exposes a defect: `lingmu-xiuxing/js/ui.js`
- Modify only when verification exposes a defect: `lingmu-xiuxing/js/main.js`

- [ ] **Step 1：启动本地预览**

Run: `cd /workspace/lingmu-xiuxing && python3 -m http.server 8080`
Expected: 可通过 `http://localhost:8080` 打开游戏。

- [ ] **Step 2：执行完整游玩检查**

在浏览器完成一次砍树、换装、分解、升级和战斗；检查失败重试、背包满提示、重复挑战奖励、10 关解锁和战斗日志。刷新后确认装备、材料、灵木和关卡进度保持一致。

- [ ] **Step 3：检查响应式与可访问性**

分别检查桌面宽度和约 360 像素宽度；所有核心按钮可见可操作，没有横向溢出，键盘焦点清晰，背包与战斗标签可切换。

- [ ] **Step 4：检查断网和直接打开**

停用网络后刷新，全部功能仍可用。随后直接通过 `file:///workspace/lingmu-xiuxing/index.html` 打开，确认没有模块跨域错误、外部资源请求或控制台错误，存档与重开仍按设计工作。

- [ ] **Step 5：最终回归**

Run: `cd /workspace/lingmu-xiuxing && node --test tests/*.test.js`
Expected: 全部测试通过；浏览器验收无阻断问题，游戏可直接交付游玩。
