(function (root) {
  const { Config, Core, Combat, Storage, UI } = root.Lingmu;
  let storage;
  try {
    storage = root.localStorage;
  } catch {
    storage = {
      getItem() { throw new Error('localStorage unavailable'); },
      setItem() { throw new Error('localStorage unavailable'); }
    };
  }
  const loaded = Storage.loadGame(storage);
  let state = loaded.state;
  let protectCorruptSave = loaded.status === 'corrupt';
  const view = { lastDrop: null, battle: null };

  function save() {
    if (protectCorruptSave) {
      UI.setSaveStatus('损坏存档未覆盖', 'error');
      return false;
    }
    const saved = Storage.saveGame(storage, state);
    UI.setSaveStatus(saved ? '已自动保存' : '当前无法保存', saved ? '' : 'error');
    return saved;
  }

  function update(message, tone = '') {
    UI.render(state, view);
    save();
    if (message) UI.notify(message, tone);
  }

  function itemLabel(item) {
    const slot = Config.SLOTS.find(entry => entry.id === item.slot);
    const rarity = Config.RARITIES.find(entry => entry.id === item.rarity);
    return `${rarity.name}·${slot.name}`;
  }

  document.getElementById('chop').addEventListener('click', () => {
    const result = Core.chop(state);
    if (!result.ok) {
      UI.notify('背包已满，请先换装或分解装备。', 'error');
      return;
    }
    view.lastDrop = result.item;
    const tree = document.getElementById('tree-visual');
    tree.classList.remove('chopping');
    void tree.getBoundingClientRect();
    tree.classList.add('chopping');
    update(`获得 ${itemLabel(result.item)}，已放入背包。`, 'success');
  });

  document.getElementById('tree-visual').addEventListener('animationend', event => {
    event.currentTarget.classList.remove('chopping');
  });

  document.getElementById('upgrade').addEventListener('click', () => {
    if (!Core.upgradeTree(state)) {
      UI.notify('材料不足，或灵木已达到最高境界。', 'error');
      return;
    }
    update(`灵木已提升至 ${state.treeLevel} 级，新的掉落会更强。`, 'success');
  });

  document.getElementById('equipment').addEventListener('click', event => {
    const button = event.target.closest('button[data-action="unequip"]');
    if (!button) return;
    if (Core.unequip(state, button.dataset.slot)) update('装备已卸下并放回背包。');
    else UI.notify('背包已满，暂时无法卸下装备。', 'error');
  });

  document.getElementById('bag').addEventListener('click', event => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;
    const itemId = Number(button.dataset.id);
    if (button.dataset.action === 'equip') {
      if (Core.equip(state, itemId)) update('装备已更换，角色属性已重新计算。', 'success');
    } else if (button.dataset.action === 'salvage') {
      if (Core.salvage(state, itemId)) update('装备已分解为灵木材料。', 'success');
    }
  });

  document.getElementById('stages').addEventListener('click', event => {
    const button = event.target.closest('button[data-action="battle"]');
    if (!button || button.disabled) return;
    const stageId = Number(button.dataset.id);
    const stage = Config.STAGES.find(entry => entry.id === stageId);
    const player = Core.totalStats(state);
    const result = Combat.runBattle(player, stage);
    const reward = Combat.completeBattle(state, stageId, result);
    view.battle = {
      ...result,
      stageId,
      reward,
      playerMaxHp: player.hp,
      enemyMaxHp: stage.hp
    };
    update(result.won ? `第 ${stageId} 关挑战成功，获得 ${reward} 点材料。` : '这次未能取胜，调整装备后再试一次。', result.won ? 'success' : 'error');
  });

  document.querySelectorAll('[data-tab]').forEach(button => {
    button.addEventListener('click', () => {
      document.querySelectorAll('[data-tab]').forEach(tab => {
        const selected = tab === button;
        tab.classList.toggle('active', selected);
        tab.setAttribute('aria-selected', String(selected));
        document.getElementById(tab.dataset.tab).hidden = !selected;
      });
    });
  });

  const dialog = document.getElementById('reset-dialog');
  document.getElementById('reset').addEventListener('click', () => {
    if (typeof dialog.showModal === 'function') dialog.showModal();
    else dialog.setAttribute('open', '');
  });

  document.getElementById('confirm-reset').addEventListener('click', () => {
    state = Core.createInitialState();
    protectCorruptSave = false;
    view.lastDrop = null;
    view.battle = null;
    update('新的修行已经开始。', 'success');
  });

  UI.render(state, view);
  if (loaded.status === 'new') {
    save();
  } else if (loaded.status === 'loaded') {
    UI.setSaveStatus('进度已读取');
    UI.notify('欢迎回来，修行进度已恢复。', 'success');
  } else if (loaded.status === 'corrupt') {
    UI.setSaveStatus('损坏存档未覆盖', 'error');
    UI.notify('检测到损坏存档，原数据已保留。确认“重新开始”后才会覆盖。', 'error');
  } else {
    UI.setSaveStatus('当前无法保存', 'error');
    UI.notify('浏览器禁止本地存储，本次进度只能在当前页面保留。', 'error');
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
