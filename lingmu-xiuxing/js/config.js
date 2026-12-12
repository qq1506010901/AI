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
    { id: 1, attack: 8, hp: 50, defense: 0 },
    { id: 2, attack: 11, hp: 75, defense: 1 },
    { id: 3, attack: 14, hp: 105, defense: 2 },
    { id: 4, attack: 18, hp: 140, defense: 3 },
    { id: 5, attack: 23, hp: 185, defense: 5 },
    { id: 6, attack: 29, hp: 240, defense: 7 },
    { id: 7, attack: 36, hp: 305, defense: 9 },
    { id: 8, attack: 44, hp: 385, defense: 12 },
    { id: 9, attack: 55, hp: 480, defense: 15 },
    { id: 10, attack: 68, hp: 600, defense: 19 }
  ];

  return {
    SLOTS,
    RARITIES,
    TREE_WEIGHTS,
    BASE_STATS,
    STAGES,
    TREE_MAX_LEVEL: 10,
    BAG_LIMIT: 30,
    treeCost: level => 20 * level
  };
});
