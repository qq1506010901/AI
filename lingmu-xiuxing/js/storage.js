(function (root, factory) {
  const isNode = typeof module === 'object' && module.exports;
  const config = isNode ? require('./config.js') : root.Lingmu.Config;
  const core = isNode ? require('./core.js') : root.Lingmu.Core;
  const api = factory(config, core);
  if (isNode) module.exports = api;
  root.Lingmu = root.Lingmu || {};
  root.Lingmu.Storage = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Config, Core) {
  const STORAGE_KEY = 'lingmu-xiuxing-save-v1';

  function isObject(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function isIntegerIn(value, min, max) {
    return Number.isInteger(value) && value >= min && value <= max;
  }

  function canonicalItem(item) {
    if (!isObject(item) || !Number.isInteger(item.id) || item.id < 1) return null;
    if (!isIntegerIn(item.level, 1, Config.TREE_MAX_LEVEL)) return null;
    const slotIndex = Config.SLOTS.findIndex(slot => slot.id === item.slot);
    const rarityIndex = Config.RARITIES.findIndex(rarity => rarity.id === item.rarity);
    if (slotIndex < 0 || rarityIndex < 0 || !isObject(item.stats)) return null;

    let rarityRoll = 0;
    for (let i = 0; i < rarityIndex; i += 1) {
      rarityRoll += Config.TREE_WEIGHTS[item.level - 1][i] / 100;
    }
    const expected = Core.createItem(item.level, slotIndex, rarityRoll, item.id);
    if (JSON.stringify(expected.stats) !== JSON.stringify(item.stats)) return null;
    return { id: item.id, slot: item.slot, rarity: item.rarity, level: item.level, stats: { ...item.stats } };
  }

  function normalizeState(raw) {
    if (!isObject(raw) || raw.version !== 1) return null;
    const initial = Core.createInitialState();
    const fallback = (key) => raw[key] === undefined ? initial[key] : raw[key];
    const state = {
      version: 1,
      treeLevel: fallback('treeLevel'),
      materials: fallback('materials'),
      equipped: fallback('equipped'),
      bag: fallback('bag'),
      unlockedStage: fallback('unlockedStage'),
      completedStage: fallback('completedStage'),
      nextItemId: fallback('nextItemId')
    };

    if (!isIntegerIn(state.treeLevel, 1, Config.TREE_MAX_LEVEL)) return null;
    if (!Number.isInteger(state.materials) || state.materials < 0) return null;
    if (!isIntegerIn(state.unlockedStage, 1, Config.STAGES.length)) return null;
    if (!isIntegerIn(state.completedStage, 0, Config.STAGES.length)) return null;
    if (!Array.isArray(state.bag) || state.bag.length > Config.BAG_LIMIT || !isObject(state.equipped)) return null;

    const items = [];
    const bag = [];
    for (const rawItem of state.bag) {
      const item = canonicalItem(rawItem);
      if (!item) return null;
      bag.push(item);
      items.push(item);
    }

    const equipped = {};
    for (const slot of Config.SLOTS) {
      const rawItem = state.equipped[slot.id];
      if (rawItem === undefined) continue;
      const item = canonicalItem(rawItem);
      if (!item || item.slot !== slot.id) return null;
      equipped[slot.id] = item;
      items.push(item);
    }
    if (Object.keys(state.equipped).some(key => !Config.SLOTS.some(slot => slot.id === key))) return null;

    const ids = items.map(item => item.id);
    if (new Set(ids).size !== ids.length) return null;
    const maxId = ids.length ? Math.max(...ids) : 0;
    if (raw.nextItemId === undefined) state.nextItemId = maxId + 1;
    if (!Number.isInteger(state.nextItemId) || state.nextItemId <= maxId) return null;

    state.bag = bag;
    state.equipped = equipped;
    return state;
  }

  function loadGame(storage) {
    let text;
    try {
      text = storage.getItem(STORAGE_KEY);
    } catch {
      return { state: Core.createInitialState(), status: 'unavailable' };
    }
    if (text === null) return { state: Core.createInitialState(), status: 'new' };

    try {
      const state = normalizeState(JSON.parse(text));
      if (!state) return { state: Core.createInitialState(), status: 'corrupt' };
      return { state, status: 'loaded' };
    } catch {
      return { state: Core.createInitialState(), status: 'corrupt' };
    }
  }

  function saveGame(storage, rawState) {
    const state = normalizeState(rawState);
    if (!state) return false;
    try {
      storage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch {
      return false;
    }
  }

  return { STORAGE_KEY, normalizeState, loadGame, saveGame };
});
