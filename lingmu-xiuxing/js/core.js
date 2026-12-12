(function (root, factory) {
  const config = typeof module === 'object' && module.exports ? require('./config.js') : root.Lingmu.Config;
  const api = factory(config);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Lingmu = root.Lingmu || {};
  root.Lingmu.Core = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Config) {
  function pickRarity(treeLevel, roll) {
    const weights = Config.TREE_WEIGHTS[treeLevel - 1];
    let cursor = 0;
    for (let i = 0; i < weights.length; i += 1) {
      cursor += weights[i] / 100;
      if (roll < cursor) return Config.RARITIES[i].id;
    }
    return Config.RARITIES[Config.RARITIES.length - 1].id;
  }

  function createItem(treeLevel, slotIndex, rarityRoll, id) {
    const slot = Config.SLOTS[slotIndex];
    const rarityId = pickRarity(treeLevel, rarityRoll);
    const rarity = Config.RARITIES.find(x => x.id === rarityId);
    const factor = (1 + 0.15 * (treeLevel - 1)) * rarity.multiplier;
    const stats = {};
    for (const [key, value] of Object.entries(slot.base)) {
      stats[key] = key === 'crit'
        ? Math.min(15, Math.round(value * factor * 10) / 10)
        : Math.round(value * factor);
    }
    return { id, slot: slot.id, rarity: rarityId, level: treeLevel, stats };
  }

  function createInitialState() {
    return {
      version: 1,
      treeLevel: 1,
      materials: 0,
      equipped: {},
      bag: [],
      unlockedStage: 1,
      completedStage: 0,
      nextItemId: 1
    };
  }

  function chop(state, rng = Math.random) {
    if (state.bag.length >= Config.BAG_LIMIT) return { ok: false, reason: 'bag-full' };
    const slotIndex = Math.min(Config.SLOTS.length - 1, Math.floor(rng() * Config.SLOTS.length));
    const item = createItem(state.treeLevel, slotIndex, rng(), state.nextItemId);
    state.nextItemId += 1;
    state.bag.push(item);
    return { ok: true, item };
  }

  function totalStats(state) {
    const total = { ...Config.BASE_STATS };
    for (const item of Object.values(state.equipped)) {
      for (const [key, value] of Object.entries(item.stats)) {
        total[key] = (total[key] || 0) + value;
      }
    }
    total.crit = Math.max(0, Math.min(100, total.crit));
    return total;
  }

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

  return {
    pickRarity,
    createItem,
    createInitialState,
    chop,
    totalStats,
    equip,
    unequip,
    salvage,
    upgradeTree
  };
});
