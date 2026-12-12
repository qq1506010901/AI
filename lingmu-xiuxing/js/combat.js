(function (root, factory) {
  const config = typeof module === 'object' && module.exports ? require('./config.js') : root.Lingmu.Config;
  const api = factory(config);
  if (typeof module === 'object' && module.exports) module.exports = api;
  root.Lingmu = root.Lingmu || {};
  root.Lingmu.Combat = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Config) {
  function calculateDamage(attacker, defender, roll) {
    const normal = Math.max(1, attacker.attack - defender.defense);
    const crit = roll < (attacker.crit || 0) / 100;
    return { damage: Math.round(normal * (crit ? 1.5 : 1)), crit };
  }

  function runBattle(player, stage, rng = Math.random) {
    let playerHp = player.hp;
    let enemyHp = stage.hp;
    let rounds = 0;
    const logs = [];
    const enemy = { attack: stage.attack, defense: stage.defense, crit: 0 };

    for (let round = 1; round <= 30; round += 1) {
      rounds = round;
      const playerHit = calculateDamage(player, enemy, rng());
      enemyHp = Math.max(0, enemyHp - playerHit.damage);
      logs.push({ round, actor: 'player', damage: playerHit.damage, crit: playerHit.crit, playerHp, enemyHp });
      if (enemyHp === 0) break;

      const enemyHit = calculateDamage(enemy, player, 1);
      playerHp = Math.max(0, playerHp - enemyHit.damage);
      logs.push({ round, actor: 'enemy', damage: enemyHit.damage, crit: false, playerHp, enemyHp });
      if (playerHp === 0) break;
    }

    return { won: enemyHp === 0, rounds, logs, playerHp, enemyHp };
  }

  function completeBattle(state, stageId, result) {
    if (!result || !result.won || stageId < 1 || stageId > state.unlockedStage || stageId > Config.STAGES.length) {
      return 0;
    }
    const reward = 10 * stageId;
    state.materials += reward;
    state.completedStage = Math.max(state.completedStage, stageId);
    state.unlockedStage = Math.min(Config.STAGES.length, Math.max(state.unlockedStage, stageId + 1));
    return reward;
  }

  return { calculateDamage, runBattle, completeBattle };
});
