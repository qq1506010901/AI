(function (root, factory) {
  const api = factory(root.Lingmu.Config, root.Lingmu.Core);
  root.Lingmu.UI = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function (Config, Core) {
  const STAT_NAMES = { attack: '攻击', hp: '生命', defense: '防御', crit: '暴击' };
  const $ = id => document.getElementById(id);

  function element(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }

  function rarityOf(item) {
    return Config.RARITIES.find(rarity => rarity.id === item.rarity);
  }

  function slotOf(item) {
    return Config.SLOTS.find(slot => slot.id === item.slot);
  }

  function itemName(item) {
    return `${rarityOf(item).name}·${slotOf(item).name}`;
  }

  function formatStats(stats) {
    return Object.entries(stats).map(([key, value]) => {
      return `${STAT_NAMES[key]} +${value}${key === 'crit' ? '%' : ''}`;
    }).join(' · ');
  }

  function comparison(item, current) {
    if (!current) return '当前槽位为空，装备后直接增加属性。';
    const keys = new Set([...Object.keys(item.stats), ...Object.keys(current.stats)]);
    const changes = [];
    for (const key of keys) {
      const delta = (item.stats[key] || 0) - (current.stats[key] || 0);
      if (delta !== 0) {
        const value = Math.round(delta * 10) / 10;
        changes.push(`${STAT_NAMES[key]} ${value > 0 ? '+' : ''}${value}${key === 'crit' ? '%' : ''}`);
      }
    }
    return changes.length ? `对比当前：${changes.join(' · ')}` : '对比当前：属性相同';
  }

  function actionButton(text, action, id, className = 'button secondary') {
    const button = element('button', className, text);
    button.type = 'button';
    button.dataset.action = action;
    if (id !== undefined) button.dataset.id = String(id);
    return button;
  }

  function renderStats(state) {
    const container = $('stats');
    const stats = Core.totalStats(state);
    container.replaceChildren();
    for (const key of ['attack', 'hp', 'defense', 'crit']) {
      const card = element('div', 'stat');
      card.append(element('span', '', STAT_NAMES[key]));
      card.append(element('strong', '', `${stats[key]}${key === 'crit' ? '%' : ''}`));
      container.append(card);
    }
  }

  function renderEquipment(state) {
    const container = $('equipment');
    container.replaceChildren();
    for (const slot of Config.SLOTS) {
      const item = state.equipped[slot.id];
      const card = element('div', `equipment-slot${item ? ` filled rarity-${item.rarity}` : ''}`);
      const top = element('div', 'slot-top');
      top.append(element('span', 'slot-name', slot.name));
      if (item) {
        top.append(element('span', 'item-meta', `Lv.${item.level}`));
        card.append(top);
        card.append(element('div', 'item-name', rarityOf(item).name));
        card.append(element('p', 'item-stats', formatStats(item.stats)));
        const remove = actionButton('卸下', 'unequip');
        remove.dataset.slot = slot.id;
        remove.className = 'slot-action';
        card.append(remove);
      } else {
        top.append(element('span', 'item-meta', '未装备'));
        card.append(top);
      }
      container.append(card);
    }
  }

  function renderDrop(state, item) {
    const container = $('drop');
    container.replaceChildren();
    if (!item) {
      container.className = 'drop-card';
      container.append(element('span', 'empty-note', '挥斧之后，新获得的机缘会在这里显现。'));
      return;
    }
    container.className = `drop-card has-drop rarity-${item.rarity}`;
    const header = element('div', 'drop-header');
    header.append(element('strong', 'item-name', itemName(item)));
    header.append(element('span', 'item-meta', `Lv.${item.level}`));
    container.append(header);
    container.append(element('p', 'item-stats', formatStats(item.stats)));
    container.append(element('p', 'drop-comparison', comparison(item, state.equipped[item.slot])));
  }

  function renderBag(state) {
    $('bag-count').textContent = `${state.bag.length} / ${Config.BAG_LIMIT}`;
    const container = $('bag');
    container.replaceChildren();
    if (!state.bag.length) {
      container.append(element('span', 'empty-note', '行囊空空，去砍一次灵木吧。'));
      return;
    }

    for (const item of [...state.bag].reverse()) {
      const card = element('article', `item-card rarity-${item.rarity}`);
      const header = element('div', 'drop-header');
      header.append(element('strong', 'item-name', itemName(item)));
      header.append(element('span', 'item-meta', `Lv.${item.level}`));
      card.append(header);
      card.append(element('p', 'item-stats', formatStats(item.stats)));
      card.append(element('p', 'drop-comparison', comparison(item, state.equipped[item.slot])));
      const actions = element('div', 'item-actions');
      actions.append(actionButton('装备', 'equip', item.id));
      actions.append(actionButton(`分解 +${rarityOf(item).salvage}`, 'salvage', item.id, 'button secondary'));
      card.append(actions);
      container.append(card);
    }
  }

  function renderStages(state) {
    const container = $('stages');
    container.replaceChildren();
    for (const stage of Config.STAGES) {
      const button = actionButton(`第 ${stage.id} 关`, 'battle', stage.id, 'stage-button');
      button.disabled = stage.id > state.unlockedStage;
      button.title = `攻击 ${stage.attack} · 生命 ${stage.hp} · 防御 ${stage.defense}`;
      if (stage.id <= state.completedStage) button.classList.add('completed');
      if (stage.id === state.unlockedStage && stage.id > state.completedStage) button.classList.add('current');
      button.setAttribute('aria-label', `第 ${stage.id} 关，${button.disabled ? '未解锁' : stage.id <= state.completedStage ? '已通关，可重复挑战' : '可挑战'}`);
      container.append(button);
    }
  }

  function hpRow(label, value, max, enemy = false) {
    const row = element('div', 'hp-row');
    row.append(element('span', '', `${label} ${value}`));
    const track = element('div', 'hp-track');
    const fill = element('div', `hp-fill${enemy ? ' enemy' : ''}`);
    fill.style.width = `${Math.max(0, Math.min(100, value / max * 100))}%`;
    track.append(fill);
    row.append(track);
    return row;
  }

  function renderBattle(battle) {
    const container = $('battle-log');
    container.replaceChildren();
    if (!battle) {
      container.append(element('span', 'empty-note', '选择已解锁的关卡开始挑战。'));
      return;
    }
    const summary = element('div', 'battle-summary');
    summary.append(element('h3', '', `第 ${battle.stageId} 关 · ${battle.won ? '修行有成' : '尚需磨砺'}`));
    summary.append(hpRow('你', battle.playerHp, battle.playerMaxHp));
    summary.append(hpRow('敌人', battle.enemyHp, battle.enemyMaxHp, true));
    summary.append(element('p', '', battle.won ? `获得 ${battle.reward} 点灵木材料，共用时 ${battle.rounds} 回合。` : `坚持 ${battle.rounds} 回合，调整装备后再试一次。`));
    container.append(summary);

    for (const log of battle.logs) {
      const row = element('div', `log-entry${log.crit ? ' critical' : ''}`);
      row.append(element('span', '', `回合 ${log.round} · ${log.actor === 'player' ? '你' : '敌人'}`));
      row.append(element('strong', '', `${log.damage} 伤害${log.crit ? ' · 暴击' : ''}`));
      container.append(row);
    }
  }

  function render(state, view) {
    $('tree-level').textContent = `${state.treeLevel} 级`;
    $('materials').textContent = String(state.materials);
    $('stage-progress').textContent = `${state.completedStage} / ${Config.STAGES.length}`;
    $('chop').disabled = state.bag.length >= Config.BAG_LIMIT;
    $('chop').textContent = state.bag.length >= Config.BAG_LIMIT ? '背包已满' : '砍伐灵木';
    $('upgrade').disabled = state.treeLevel >= Config.TREE_MAX_LEVEL || state.materials < Config.treeCost(state.treeLevel);
    $('upgrade-cost').textContent = state.treeLevel >= Config.TREE_MAX_LEVEL ? '已达最高境界' : `消耗 ${Config.treeCost(state.treeLevel)} 材料`;
    renderStats(state);
    renderEquipment(state);
    renderDrop(state, view.lastDrop);
    renderBag(state);
    renderStages(state);
    renderBattle(view.battle);
  }

  function notify(message, tone = '') {
    const notice = $('notice');
    notice.textContent = message;
    notice.dataset.tone = tone;
  }

  function setSaveStatus(message, tone = '') {
    const status = $('save-status');
    status.textContent = message;
    status.dataset.tone = tone;
  }

  return { render, notify, setSaveStatus };
});
