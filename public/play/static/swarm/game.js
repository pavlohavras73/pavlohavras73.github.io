/* Lobby.gg — Swarm: UI Shell, Difficulty Selector, Active Skill / Dash / Early Boss Controls,
 * Stage Transitions, Relics / Cursed Altar / Upgrade Modals, Shop, Settings & __solo Debug API */
(function (w) {
  'use strict';

  const Solo = w.Solo;
  const Data = w.SwarmData;
  const GAME_ID = 'swarm';

  const save = Solo.loadSave(GAME_ID, {
    best: 0,
    bestByDiff: { normal: 0, hard: 0, nightmare: 0 },
    wins: { normal: 0, hard: 0, nightmare: 0 },
    diff: 'normal',
    coins: 0,
    coinsMigrated: false,
    heroIdx: 0,
    shop: { hp: 0, spd: 0, magnet: 0, revive: 0, dmg: 0, reroll: 0 },
    run: null
  });
  if (!save.shop || typeof save.shop !== 'object') {
    save.shop = { hp: 0, spd: 0, magnet: 0, revive: 0, dmg: 0, reroll: 0 };
  }
  if (!save.bestByDiff || typeof save.bestByDiff !== 'object') {
    save.bestByDiff = { normal: save.best || 0, hard: 0, nightmare: 0 };
  }
  if (!save.wins || typeof save.wins !== 'object') {
    save.wins = { normal: 0, hard: 0, nightmare: 0 };
  }
  if (!save.diff || !Data.byId(Data.DIFFICULTIES, save.diff)) {
    save.diff = 'normal';
  }
  if (Solo.Shop && !save.coinsMigrated && (save.coins || 0) > 0) {
    Solo.Shop.earn(save.coins);
    save.coins = 0;
    save.coinsMigrated = true;
    Solo.writeSave(GAME_ID, save, save.best);
  }

  function isDiffUnlocked(diffId) {
    if (Solo.DEBUG) return true;
    const d = Data.byId(Data.DIFFICULTIES, diffId);
    if (!d || !d.unlockReq) return true;
    return (save.wins[d.unlockReq] || 0) > 0;
  }
  if (!isDiffUnlocked(save.diff)) save.diff = 'normal';

  function getHand() {
    try { return localStorage.getItem('jg_hand') === 'left' ? 'left' : 'right'; } catch (_) { return 'right'; }
  }
  function setHand(v) {
    if (!Solo.DEBUG) {
      try { localStorage.setItem('jg_hand', v === 'left' ? 'left' : 'right'); } catch (_) {}
    }
    applyHandLayout();
  }
  function getShowDmg() {
    try { return localStorage.getItem('jg_swarm_dmg') !== '0'; } catch (_) { return true; }
  }
  function setShowDmg(on) {
    if (!Solo.DEBUG) {
      try { localStorage.setItem('jg_swarm_dmg', on ? '1' : '0'); } catch (_) {}
    }
  }

  const stage = document.getElementById('stage');
  const glCv = document.getElementById('glCv');
  const hudCv = document.getElementById('hudCv');
  const hudCtx = hudCv.getContext('2d');
  const stageHud = document.getElementById('stageHud');
  const actionDock = document.getElementById('actionDock');
  const xpFill = document.getElementById('xpFill');
  const swBanner = document.getElementById('swBanner');

  const btnSkill = document.getElementById('btnSkill');
  const btnSkillLbl = document.getElementById('btnSkillLbl');
  const skillCdNum = document.getElementById('skillCdNum');
  const btnDash = document.getElementById('btnDash');
  const dashCdNum = document.getElementById('dashCdNum');
  const btnCallBoss = document.getElementById('btnCallBoss');

  const menuOverlay = document.getElementById('menuOverlay');
  const upgradeOverlay = document.getElementById('upgradeOverlay');
  const upgTitle = document.getElementById('upgTitle');
  const upgCards = document.getElementById('upgCards');
  const diffRow = document.getElementById('diffRow');
  const heroGrid = document.getElementById('heroGrid');

  const hudSub = document.getElementById('hudSub');
  const hudLvl = document.getElementById('hudLvl');
  const hudKills = document.getElementById('hudKills');
  const hudCoins = document.getElementById('hudCoins');
  const sideTime = document.getElementById('sideTime');
  const sideKills = document.getElementById('sideKills');
  const sideHp = document.getElementById('sideHp');
  const sideCoins = document.getElementById('sideCoins');
  const sideLoadout = document.getElementById('sideLoadout');

  const mContinue = document.getElementById('mContinue');
  const mContinueMeta = document.getElementById('mContinueMeta');
  const mPlay = document.getElementById('mPlay');
  const mPlayMeta = document.getElementById('mPlayMeta');
  const mShop = document.getElementById('mShop');
  const mShopMeta = document.getElementById('mShopMeta');
  const btnReroll = document.getElementById('btnReroll');

  function curArenaId() {
    return (Solo.Shop && Solo.Shop.equipped('swarm.arena')) || 'rooftops';
  }
  function curOutfitId() {
    return (Solo.Shop && Solo.Shop.equipped('swarm.outfit')) || 'classic';
  }
  function ownedArenas() {
    return Data.ARENAS.filter((a) => !Solo.Shop || Solo.Shop.owns('swarm.arena', a.id));
  }

  let loadedArenaId = curArenaId();
  let loadedOutfitId = curOutfitId();
  let atlas = w.SwarmAtlas.build(loadedArenaId, loadedOutfitId);
  const glr = w.SwarmGL.create(glCv, atlas.canvas);
  if (w.SwarmAtlas.loadArt) {
    w.SwarmAtlas.loadArt((sheetIdx, entry) => {
      if (glr.setArtSheet) glr.setArtSheet(sheetIdx, entry.albedo, entry.normal, entry.emission);
      if (typeof renderHeroes === 'function' && menuOverlay && menuOverlay.classList.contains('on')) {
        renderHeroes();
      }
    });
  }

  let vw = 800, vh = 600, dpr = 1;
  let bannerTimer = 0;
  let hudTick = 0;
  let saveTick = 0;
  let accum = 0;
  let demoMode = false;
  let demoTick = 0;
  const gpPrevButtons = new Uint8Array(24);

  function showBanner(text) {
    swBanner.textContent = text;
    swBanner.classList.add('on');
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => swBanner.classList.remove('on'), 2100);
  }

  function applyHandLayout() {
    const hand = getHand();
    stageHud.classList.toggle('side-left', hand === 'right');
    stageHud.classList.toggle('side-right', hand === 'left');
    actionDock.classList.toggle('side-left', hand === 'right');
    actionDock.classList.toggle('side-right', hand === 'left');
  }

  function syncArenaVisuals(arenaId) {
    const outId = curOutfitId();
    if (arenaId !== loadedArenaId || outId !== loadedOutfitId) {
      loadedArenaId = arenaId;
      loadedOutfitId = outId;
      atlas = w.SwarmAtlas.build(arenaId, outId);
      if (glr.updateTexture) glr.updateTexture(atlas.canvas);
    }
    const ar = Data.byId(Data.ARENAS, arenaId) || Data.ARENAS[0];
    if (glr.setClearColor && ar) glr.setClearColor(ar.clear[0], ar.clear[1], ar.clear[2], ar.clearHex);
    return ar;
  }

  const sim = w.SwarmSim.create({
    onLevelUp: function (choices, kind) {
      if (demoMode) { sim.pickBotUpgrade(); return; }
      openUpgradeModal(choices, kind || 'upgrade');
    },
    onStageChange: function (_stageIdx, arenaId, silentSwap) {
      if (demoMode) return;
      syncArenaVisuals(arenaId);
      if (!silentSwap) {
        renderLoadout();
        syncHud();
      }
    },
    onBanner: function (key) {
      if (demoMode) return;
      showBanner(Solo.t(key));
    },
    onBossSpawn: function (bossDef) {
      if (demoMode) return;
      const tag = bossDef.isMiniBoss ? Solo.t('miniboss') : Solo.t('boss');
      showBanner(tag + ': ' + Solo.t(bossDef.nameKey));
    },
    onRevive: function () {
      if (demoMode) return;
      showBanner(Solo.t('revive_banner'));
      syncHud();
    },
    onBossWin: function () {
      if (demoMode) { startDemo(); return; }
      sim.state.paused = true;
      Solo.sfx.win();
      // Record difficulty win (unlocks Hard / Nightmare)
      const diff = sim.state.difficulty || 'normal';
      save.wins[diff] = (save.wins[diff] || 0) + 1;
      bankRunCoins();

      const owned = ownedArenas();
      let chosenEndlessArena = curArenaId();
      const arenaChips = owned.length > 1
        ? '<div class="subtitle" style="margin-top:8px">' + Solo.esc(Solo.t('endless_arena')) + '</div>' +
          '<div class="sw-endless-arenas">' +
          owned.map((a) =>
            '<button type="button" class="sw-ar-chip' + (a.id === chosenEndlessArena ? ' on' : '') + '" data-endless-ar="' + a.id + '">' +
              Solo.esc(Solo.t(a.nameKey)) +
            '</button>'
          ).join('') +
          '</div>'
        : '';

      const card = Solo.openModal(
        '<h3>' + Solo.esc(Solo.t('win')) + '</h3>' +
        '<div class="subtitle">' + Solo.esc(Solo.t('b_apex')) + ' • ' + Solo.esc(Solo.t('diff_' + diff)) + '</div>' +
        '<div class="big-val">' + Solo.esc(sim.state.score) + '</div>' +
        '<div class="chips">' +
          '<span>' + Solo.esc(Solo.t('kills')) + ': <b>' + sim.state.kills + '</b></span>' +
          '<span>' + Solo.esc(Solo.t('coins')) + ': <b>+' + sim.state.coins + '</b></span>' +
        '</div>' +
        arenaChips +
        '<div class="solo-btns">' +
          '<button class="solo-cta" id="swEndlessBtn" type="button">' + Solo.esc(Solo.t('endless_btn')) + '</button>' +
          '<button class="solo-sub-btn" id="swFinishBtn" type="button">' + Solo.esc(Solo.t('finish_btn')) + '</button>' +
        '</div>',
        { dismissable: false }
      );
      card.querySelectorAll('[data-endless-ar]').forEach((b) => {
        b.onclick = () => {
          chosenEndlessArena = b.dataset.endlessAr;
          card.querySelectorAll('[data-endless-ar]').forEach((x) => x.classList.toggle('on', x === b));
          Solo.sfx.tap();
        };
      });
      document.getElementById('swEndlessBtn').onclick = () => {
        Solo.closeModal();
        sim.enterEndless(chosenEndlessArena);
        loop.wake();
      };
      document.getElementById('swFinishBtn').onclick = () => {
        Solo.closeModal();
        finishRun(true);
      };
    },
    onChest: function (coinsBonus, evoWeapon) {
      if (demoMode) return;
      const msg = evoWeapon
        ? Solo.t('evo_tag') + ': ' + Solo.t(evoWeapon.evoNameKey) + ' (+' + coinsBonus + ')'
        : Solo.t('chest_title') + ' +' + coinsBonus;
      showBanner(msg);
      renderLoadout();
    },
    onPickupBanner: function (key) {
      if (demoMode) return;
      showBanner(Solo.t(key));
    },
    onGameOver: function () {
      if (demoMode) { startDemo(); return; }
      Solo.sfx.lose();
      finishRun(false);
    }
  });

  let coinsBankedInRun = 0;
  function bankRunCoins(skipWallet) {
    const delta = Math.max(0, sim.state.coins - coinsBankedInRun);
    if (delta > 0) {
      if (!skipWallet && Solo.Shop) Solo.Shop.earn(delta);
      coinsBankedInRun = sim.state.coins;
    }
    const diff = sim.state.difficulty || 'normal';
    if (sim.state.score > (save.bestByDiff[diff] || 0)) save.bestByDiff[diff] = sim.state.score;
    if (sim.state.score > (save.best || 0)) save.best = sim.state.score;
    Solo.writeSave(GAME_ID, save, save.best);
    return delta;
  }

  function finishRun(won) {
    sim.state.running = false;
    sim.state.over = true;
    const diff = sim.state.difficulty || 'normal';
    const prevBest = save.bestByDiff[diff] || 0;
    const unbanked = bankRunCoins(true);
    save.run = null;
    Solo.writeSave(GAME_ID, save, save.best);
    document.body.classList.remove('solo-playing');
    const isNew = sim.state.score >= prevBest && sim.state.score > 0;
    const payCoins = Math.max(won ? 28 : 8, unbanked + (won ? 24 : 0) + (isNew ? 10 : 0));
    Solo.showResult({
      win: won,
      coins: payCoins,
      title: won ? Solo.t('win') : Solo.t('game_over'),
      subtitle: Solo.t('diff_' + diff) + ' • ' + Solo.t('stage_lbl') + ' ' + (sim.state.stage + 1) + ' • ' + Solo.formatTime(sim.state.time),
      isNewRecord: isNew,
      bigValue: sim.state.score,
      chips: [
        { label: Solo.t('kills'), value: sim.state.kills },
        { label: Solo.t('lvl'), value: sim.state.level },
        { label: Solo.t('coins'), value: '+' + payCoins }
      ],
      onRetry: () => startGame(save.heroIdx, false),
      onMenu: () => showMenu(),
      shareText: Solo.t('title') + ' (' + Solo.t('diff_' + diff) + '): ' + sim.state.score + ' (' + Solo.formatTime(sim.state.time) + ')'
    });
  }

  // ── Upgrade / Boss Relic / Cursed Altar Choice Modal ──
  function openUpgradeModal(choices, kind) {
    upgCards.innerHTML = '';
    if (upgTitle) {
      upgTitle.textContent = kind === 'relic'
        ? Solo.t('choose_relic')
        : (kind === 'altar' ? Solo.t('choose_altar') : Solo.t('choose_upg'));
    }
    choices.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const extraCls = c.kind === 'evo' ? ' evo' : (c.kind === 'asc' ? ' asc' : (c.kind === 'relic' ? ' relic' : ''));
      btn.className = 'sw-upg-card' + extraCls;
      let color = '#00f0ff', iconId = 'dart', name = '', desc = '', tag = '';
      if (c.kind === 'evo') {
        const wp = Data.WEAPONS[c.idx];
        color = '#ffd23f'; iconId = wp.id;
        name = Solo.t(wp.evoNameKey);
        desc = Solo.t(wp.evoDescKey);
        tag = Solo.t('evo_tag');
      } else if (c.kind === 'asc') {
        const wp = Data.WEAPONS[c.idx];
        color = '#ff2e63'; iconId = wp.id;
        name = Solo.t(wp.evoNameKey) + ' II';
        desc = Solo.t('asc_desc');
        tag = Solo.t('asc_tag');
      } else if (c.kind === 'weapon') {
        const wp = Data.WEAPONS[c.idx];
        const cur = sim.state.weapons[c.idx];
        color = wp.color; iconId = wp.id;
        name = Solo.t(wp.nameKey);
        desc = Solo.t(wp.descKey);
        tag = cur === 0 ? Solo.t('new_tag') : (Solo.t('lvl') + ' ' + (cur + 1));
      } else if (c.kind === 'passive') {
        const ps = Data.PASSIVES[c.idx];
        const cur = sim.state.passives[c.idx];
        color = ps.color; iconId = ps.id;
        name = Solo.t(ps.nameKey);
        desc = Solo.t(ps.descKey);
        tag = cur === 0 ? Solo.t('new_tag') : (Solo.t('lvl') + ' ' + (cur + 1));
      } else if (c.kind === 'relic') {
        const rl = Data.byId(Data.RELICS, c.id) || Data.RELICS[0];
        color = rl.color; iconId = rl.icon || 'relic';
        name = Solo.t(rl.nameKey);
        desc = Solo.t(rl.descKey);
        tag = Solo.t('relic_tag');
      } else if (c.kind === 'pact') {
        const pc = Data.byId(Data.CURSED_PACTS, c.id) || Data.CURSED_PACTS[0];
        color = pc.color; iconId = 'altar';
        name = Solo.t(pc.nameKey);
        desc = Solo.t(pc.descKey);
        tag = Solo.t('pact_tag');
      } else if (c.kind === 'decline') {
        color = '#94a3b8'; iconId = 'armor';
        name = Solo.t('altar_decline');
        desc = '';
        tag = '0';
      } else if (c.kind === 'endless') {
        const eb = Data.byId(Data.ENDLESS_BONUSES, c.id) || Data.ENDLESS_BONUSES[0];
        color = eb.color; iconId = eb.icon || 'might';
        name = Solo.t(eb.nameKey);
        desc = Solo.t(eb.descKey);
        tag = Solo.t('bonus_tag');
      }
      btn.style.setProperty('--uc', color);
      btn.innerHTML =
        '<span class="sw-upg-key">' + (idx + 1) + '</span>' +
        '<span class="sw-upg-tag">' + Solo.esc(tag) + '</span>' +
        '<span class="sw-upg-ic">' + Data.iconSvg(iconId, color, 30) + '</span>' +
        '<b>' + Solo.esc(name) + '</b>' +
        '<small>' + Solo.esc(desc) + '</small>';
      btn.onclick = () => pickUpgrade(idx);
      upgCards.appendChild(btn);
    });
    if (btnReroll) {
      if (kind === 'upgrade' && sim.state.rerollsLeft > 0) {
        btnReroll.style.display = '';
        btnReroll.textContent = Solo.t('reroll_btn') + ' (' + sim.state.rerollsLeft + ')';
        btnReroll.onclick = () => {
          const next = sim.rerollChoices();
          if (next) { Solo.sfx.tap(); openUpgradeModal(next, 'upgrade'); }
        };
      } else {
        btnReroll.style.display = 'none';
      }
    }
    upgradeOverlay.classList.add('on');
    const first = upgCards.querySelector('button');
    if (first) setTimeout(() => { try { first.focus({ preventScroll: true }); } catch (_) {} }, 30);
  }

  function pickUpgrade(idx) {
    if (!sim.state.pendingChoices || !sim.state.pendingChoices[idx]) return;
    sim.applyChoice(idx);
    upgradeOverlay.classList.remove('on');
    Solo.sfx.tap();
    renderLoadout();
    syncHud();
    loop.wake();
  }

  function applyCosmetics() {
    const arId = curArenaId();
    const ar = syncArenaVisuals(arId);
    sim.setArena(arId);
    if (sim.setOutfit) sim.setOutfit(curOutfitId());
    if (menuOverlay) menuOverlay.style.background = (ar && ar.menuBg) || '';
    renderHeroes();
  }

  // ── Menu: Difficulty Selector & Hero Grid ──
  const LOCK_SVG = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

  function renderDifficulties() {
    if (!diffRow) return;
    diffRow.innerHTML = '';
    Data.DIFFICULTIES.forEach((d) => {
      const unlocked = isDiffUnlocked(d.id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw-diff-btn' + (save.diff === d.id ? ' on' : '') + (unlocked ? '' : ' locked');
      b.style.setProperty('--dc', d.color);
      b.innerHTML = (unlocked ? '' : LOCK_SVG) + '<span>' + Solo.esc(Solo.t(d.nameKey)) + '</span>';
      if (!unlocked) {
        b.title = Solo.t(d.id === 'hard' ? 'diff_lock_hard' : 'diff_lock_nightmare');
      }
      b.onclick = () => {
        if (!unlocked) {
          Solo.toast(Solo.t(d.id === 'hard' ? 'diff_lock_hard' : 'diff_lock_nightmare'));
          return;
        }
        save.diff = d.id;
        Solo.writeSave(GAME_ID, save, save.best);
        Solo.sfx.tap();
        refreshMenu();
      };
      diffRow.appendChild(b);
    });
  }

  const portraitCropCache = Object.create(null);
  let portraitProbeCv = null;
  let portraitProbeCtx = null;

  function getHeroPortraitCrop(heroId, img, fx, fy, fw, fh) {
    if (portraitCropCache[heroId]) return portraitCropCache[heroId];
    const fallback = {
      sx: fx + fw * 0.27,
      sy: fy + fh * 0.18,
      sw: fw * 0.46,
      sh: fh * 0.46
    };
    try {
      const pw = Math.max(1, Math.round(fw));
      const ph = Math.max(1, Math.round(fh));
      if (!portraitProbeCv) {
        portraitProbeCv = document.createElement('canvas');
        portraitProbeCtx = portraitProbeCv.getContext('2d', { willReadFrequently: true });
      }
      portraitProbeCv.width = pw;
      portraitProbeCv.height = ph;
      portraitProbeCtx.clearRect(0, 0, pw, ph);
      portraitProbeCtx.drawImage(img, fx, fy, fw, fh, 0, 0, pw, ph);
      const data = portraitProbeCtx.getImageData(0, 0, pw, ph).data;
      let minY = ph, maxY = -1;
      for (let y = 0; y < ph; y++) {
        const row = y * pw * 4;
        for (let x = 0; x < pw; x++) {
          if (data[row + x * 4 + 3] > 28) {
            if (y < minY) minY = y;
            if (y > maxY) maxY = y;
          }
        }
      }
      if (maxY > minY + 12) {
        const figH = maxY - minY;
        const upperEnd = Math.min(ph - 1, Math.round(minY + figH * 0.52));
        let sumX = 0, cnt = 0;
        for (let y = minY; y <= upperEnd; y++) {
          const row = y * pw * 4;
          for (let x = 0; x < pw; x++) {
            if (data[row + x * 4 + 3] > 64) { sumX += x; cnt++; }
          }
        }
        const cx = cnt > 0 ? (sumX / cnt) : (pw * 0.5);
        const cropSz = Math.max(24, Math.min(Math.min(pw, ph), figH * 0.54));
        const lx = Math.max(0, Math.min(pw - cropSz, cx - cropSz * 0.5));
        const ty = Math.max(0, Math.min(ph - cropSz, minY - cropSz * 0.08));
        const res = {
          sx: fx + (lx / pw) * fw,
          sy: fy + (ty / ph) * fh,
          sw: (cropSz / pw) * fw,
          sh: (cropSz / ph) * fh
        };
        portraitCropCache[heroId] = res;
        return res;
      }
    } catch (_) {}
    portraitCropCache[heroId] = fallback;
    return fallback;
  }

  function renderHeroes() {
    const outId = curOutfitId();
    const hasKeyboard = !!(w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches);
    heroGrid.innerHTML = '';
    Data.HEROES.forEach((h, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'sw-hero-btn' + (save.heroIdx === i ? ' on' : '');
      b.style.setProperty('--hc', h.color);
      const cv = document.createElement('canvas');
      cv.className = 'sw-hero-cv';
      cv.width = 92; cv.height = 92;
      const c2 = cv.getContext('2d');
      const fr3d = w.SwarmAtlas.getArtFrame ? w.SwarmAtlas.getArtFrame(h.id, 2, 'walk_0') : null;
      const sh3d = fr3d && w.SwarmAtlas.art && w.SwarmAtlas.art.sheets[fr3d.sheet];
      if (fr3d && sh3d && sh3d.albedo) {
        const aw = sh3d.albedo.naturalWidth || sh3d.width || 2048;
        const ah = sh3d.albedo.naturalHeight || sh3d.height || 2048;
        const fx = fr3d.u0 * aw;
        const fy = fr3d.v0 * ah;
        const fw = (fr3d.u1 - fr3d.u0) * aw;
        const fh = (fr3d.v1 - fr3d.v0) * ah;
        const crop = getHeroPortraitCrop(h.id, sh3d.albedo, fx, fy, fw, fh);
        c2.imageSmoothingEnabled = true;
        try { c2.imageSmoothingQuality = 'high'; } catch (_) {}
        c2.save();
        try { c2.filter = 'brightness(1.30) contrast(1.08) saturate(1.12)'; } catch (_) {}
        c2.drawImage(sh3d.albedo, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, 92, 92);
        c2.restore();
        if (sh3d.emission) {
          c2.save();
          c2.globalCompositeOperation = 'lighter';
          c2.globalAlpha = 0.58;
          c2.drawImage(sh3d.emission, crop.sx, crop.sy, crop.sw, crop.sh, 0, 0, 92, 92);
          c2.restore();
        }
      } else {
        c2.translate(46, 46);
        c2.scale(0.92, 0.92);
        w.SwarmAtlas.drawHero(c2, i, outId);
      }
      const desc = Solo.t(h.descKey) + (hasKeyboard ? ' (Space)' : '');
      const txt = document.createElement('span');
      txt.innerHTML = '<b>' + Solo.esc(Solo.t(h.nameKey)) + '</b><small>' + Solo.esc(desc) + '</small>';
      b.appendChild(cv);
      b.appendChild(txt);
      b.onclick = () => {
        save.heroIdx = i;
        Solo.writeSave(GAME_ID, save, save.best);
        renderHeroes();
        if (demoMode) startDemo();
      };
      heroGrid.appendChild(b);
    });
  }

  function refreshMenu() {
    renderDifficulties();
    renderHeroes();
    if (Solo.Shop) Solo.Shop.paint();
    const diffBest = save.bestByDiff[save.diff] || 0;
    mPlayMeta.textContent = diffBest ? (Solo.t('best') + ' ' + diffBest) : '3x4:00';
    let bought = 0;
    Data.SHOP_ITEMS.forEach((it) => { bought += (save.shop[it.id] || 0); });
    mShopMeta.textContent = bought + '/' + (Data.SHOP_ITEMS.length * 5);
    if (save.run && !Solo.DEBUG) {
      mContinue.style.display = '';
      const st = (save.run.stage != null ? (save.run.stage + 1) : 1);
      mContinueMeta.textContent = Solo.t('stage_lbl') + ' ' + st + ' • ' + Solo.formatTime(save.run.time);
    } else {
      mContinue.style.display = 'none';
    }
  }

  function startDemo() {
    demoMode = true;
    demoTick = 0;
    sim.setSilent(true);
    sim.startNew(save.heroIdx || 0, save.shop, 'normal');
    syncArenaVisuals(curArenaId());
    sim.setArena(curArenaId());
    sim.state.weapons[1] = Math.max(sim.state.weapons[1], 2);
    sim.state.weapons[2] = Math.max(sim.state.weapons[2], 2);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * Math.PI * 2;
      const dist = 260 + (i % 3) * 90;
      sim.spawnEnemy(i % 10, Math.cos(a) * dist, Math.sin(a) * dist, false);
    }
    resize();
    accum = 0;
    if (Solo.reducedMotion()) {
      for (let s = 0; s < 45; s++) {
        if ((s % 6) === 0) sim.computeBotInput();
        sim.step(sim.FIXED_DT);
      }
      hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.render(glr, hudCtx, vw, vh, false);
      loop.stop();
    } else {
      loop.wake();
    }
  }

  function showMenu() {
    upgradeOverlay.classList.remove('on');
    document.body.classList.remove('solo-playing');
    menuOverlay.classList.add('on');
    applyCosmetics();
    refreshMenu();
    startDemo();
  }

  function openShop() {
    const COIN = Solo.Shop ? Solo.Shop.COIN : '';
    const render = () => {
      const bal = Solo.Shop ? Solo.Shop.coins() : 0;
      const html =
        '<h3>' + Solo.esc(Solo.t('shop')) + '</h3>' +
        '<div class="subtitle" style="display:inline-flex;align-items:center;gap:6px;justify-content:center">' + COIN + ' <b>' + bal + '</b> ' + Solo.esc(Solo.t('coins')) + '</div>' +
        '<div class="sw-shop-grid">' +
        Data.SHOP_ITEMS.map((it) => {
          const lv = save.shop[it.id] || 0;
          const maxed = lv >= it.maxLv;
          const cost = it.costs[Math.min(lv, it.costs.length - 1)];
          const canBuy = !maxed && bal >= cost;
          return '<div class="sw-shop-item">' +
            '<div><b>' + Solo.esc(Solo.t(it.nameKey)) + '</b><br><small>' + it.perLv + ' • ' + lv + '/' + it.maxLv + '</small></div>' +
            '<button class="sw-shop-btn" data-shop="' + it.id + '" type="button"' + (canBuy ? '' : ' disabled') + '>' +
              (maxed ? Solo.esc(Solo.t('shop_max')) : (COIN + ' ' + cost)) +
            '</button></div>';
        }).join('') +
        '</div>' +
        '<div class="solo-btns"><button class="solo-cta" id="swShopClose" type="button">' + Solo.esc(Solo.t('close')) + '</button></div>';
      const card = Solo.openModal(html, { dismissable: true });
      card.querySelectorAll('[data-shop]').forEach((btn) => {
        btn.onclick = () => {
          const id = btn.dataset.shop;
          const it = Data.byId(Data.SHOP_ITEMS, id);
          if (!it) return;
          const lv = save.shop[id] || 0;
          const cost = it.costs[Math.min(lv, it.costs.length - 1)];
          if (lv < it.maxLv && Solo.Shop && Solo.Shop.spend(cost)) {
            save.shop[id] = lv + 1;
            Solo.writeSave(GAME_ID, save, save.best);
            Data.Sfx.coin();
            refreshMenu();
            render();
          }
        };
      });
      document.getElementById('swShopClose').onclick = () => Solo.closeModal();
    };
    render();
  }

  function openSettingsModal(inGame) {
    Solo.openSettings({
      inGame: inGame,
      extraHtml: function () {
        const hand = getHand();
        const dmgOn = getShowDmg();
        return '<div class="solo-set-row"><span>' + Solo.esc(Solo.t('hand_lbl')) + '</span>' +
          '<button class="solo-toggle on" id="swSetHand" type="button">' + Solo.esc(hand === 'left' ? Solo.t('hand_left') : Solo.t('hand_right')) + '</button></div>' +
          '<div class="solo-set-row"><span>' + Solo.esc(Solo.t('dmg_nums')) + '</span>' +
          '<button class="solo-toggle' + (dmgOn ? ' on' : '') + '" id="swSetDmg" type="button">' + Solo.esc(dmgOn ? Solo.t('on') : Solo.t('off')) + '</button></div>';
      },
      bindExtra: function (_card, rerender) {
        const hb = document.getElementById('swSetHand');
        if (hb) hb.onclick = () => { setHand(getHand() === 'left' ? 'right' : 'left'); rerender(); };
        const db = document.getElementById('swSetDmg');
        if (db) db.onclick = () => { setShowDmg(!getShowDmg()); rerender(); };
      },
      onRestart: () => startGame(save.heroIdx, false),
      onMenu: () => {
        if (sim.state.running && !sim.state.over) {
          save.run = sim.exportRun();
          bankRunCoins();
        }
        showMenu();
      }
    });
  }

  function startGame(heroIdx, restoreSaved, diffOverride) {
    demoMode = false;
    sim.setSilent(false);
    save.heroIdx = heroIdx != null ? heroIdx : (save.heroIdx || 0);
    const diff = diffOverride || save.diff || 'normal';
    menuOverlay.classList.remove('on');
    upgradeOverlay.classList.remove('on');
    document.body.classList.add('solo-playing');
    resize();

    if (restoreSaved && save.run) {
      sim.importRun(save.run, save.shop);
      coinsBankedInRun = sim.state.coins;
    } else {
      sim.startNew(save.heroIdx, save.shop, diff);
      coinsBankedInRun = 0;
      save.run = null;
      showBanner(Solo.t(Data.STAGES[0].enterKey));
    }
    const h = Data.HEROES[sim.state.heroIdx] || Data.HEROES[0];
    if (btnSkillLbl) btnSkillLbl.textContent = Solo.t(h.skillKey);
    if (btnSkill) btnSkill.style.setProperty('--ac', h.color);
    accum = 0;
    renderLoadout();
    syncHud();
    loop.wake();
  }

  // ── HUD Sync ──
  function renderLoadout() {
    let html = '';
    for (let i = 0; i < Data.WEAPONS.length; i++) {
      const lv = sim.state.weapons[i];
      if (!lv) continue;
      const wp = Data.WEAPONS[i];
      const ev = sim.state.evolved[i];
      const cls = ev >= 2 ? ' asc' : (ev === 1 ? ' evo' : '');
      const lbl = ev >= 2 ? 'II' : (ev === 1 ? 'EVO' : String(lv));
      html += '<span class="sw-slot' + cls + '">' + Data.iconSvg(wp.id, ev >= 1 ? '#ffd23f' : wp.color, 14) + ' ' + lbl + '</span>';
    }
    for (let i = 0; i < Data.PASSIVES.length; i++) {
      const lv = sim.state.passives[i];
      if (!lv) continue;
      const ps = Data.PASSIVES[i];
      html += '<span class="sw-slot">' + Data.iconSvg(ps.id, ps.color, 14) + ' ' + lv + '</span>';
    }
    for (let i = 0; i < sim.state.relics.length; i++) {
      const rl = Data.byId(Data.RELICS, sim.state.relics[i]);
      if (!rl) continue;
      html += '<span class="sw-slot relic" title="' + Solo.esc(Solo.t(rl.nameKey)) + '">' + Data.iconSvg(rl.icon || 'relic', rl.color, 14) + '</span>';
    }
    sideLoadout.innerHTML = html;
  }

  function syncHud() {
    const st = sim.state;
    const tStr = Solo.formatTime(st.time);
    const stStr = Solo.formatTime(st.stageTime);
    const subHtml = st.endless
      ? ('<span class="sw-sub-time">' + Solo.esc(tStr) + '</span> <span class="sw-sub-sep">•</span> <span class="sw-sub-lbl">' + Solo.esc(Solo.t('endless')) + '</span>')
      : ('<span class="sw-sub-lbl">' + Solo.esc(Solo.t('stage_lbl')) + ' ' + (st.stage + 1) + '</span> <span class="sw-sub-sep">•</span> <span class="sw-sub-time">' + Solo.esc(stStr) + '<span class="sw-sub-cap"> / 4:00</span></span>');
    if (hudSub._lastHtml !== subHtml) {
      hudSub._lastHtml = subHtml;
      hudSub.innerHTML = subHtml;
    }
    hudLvl.textContent = st.level;
    hudKills.textContent = st.kills;
    hudCoins.textContent = st.coins;
    sideTime.textContent = tStr;
    sideKills.textContent = st.kills;
    sideHp.textContent = Math.ceil(st.hp) + '/' + st.maxHp;
    sideCoins.textContent = st.coins;
    xpFill.style.width = Math.min(100, (st.xp / Math.max(1, st.xpNext)) * 100).toFixed(1) + '%';

    // Active Skill / Dash cooldown badges & Call Boss button
    if (btnSkill && skillCdNum) {
      const cd = st.skillCd > 0;
      btnSkill.classList.toggle('cd', cd);
      skillCdNum.textContent = cd ? Math.ceil(st.skillCd) : '';
    }
    if (btnDash && dashCdNum) {
      const cd = st.dashCd > 0;
      btnDash.classList.toggle('cd', cd);
      dashCdNum.textContent = cd ? Math.ceil(st.dashCd) : '';
    }
    if (btnCallBoss) {
      btnCallBoss.style.display = sim.canCallBossEarly() ? '' : 'none';
    }
  }

  // ── Input: Keyboard + Floating Touch Stick + Thumb Action Buttons + Gamepad ──
  const keys = Object.create(null);
  w.addEventListener('keydown', (e) => {
    keys[e.code] = true;
    if (sim.state.pendingChoices) {
      if (e.key === '1') { e.preventDefault(); pickUpgrade(0); }
      else if (e.key === '2') { e.preventDefault(); pickUpgrade(1); }
      else if (e.key === '3') { e.preventDefault(); pickUpgrade(2); }
      else if ((e.key === 'r' || e.key === 'R') && sim.state.pendingKind === 'upgrade' && sim.state.rerollsLeft > 0) {
        e.preventDefault();
        const next = sim.rerollChoices();
        if (next) { Solo.sfx.tap(); openUpgradeModal(next, 'upgrade'); }
      }
      return;
    }
    if (sim.state.running && !sim.state.paused && !Solo.isModalOpen()) {
      if (e.code === 'Space') { e.preventDefault(); sim.triggerSkill(); syncHud(); return; }
      if (e.code === 'ShiftLeft' || e.code === 'ShiftRight') { e.preventDefault(); sim.triggerDash(); syncHud(); return; }
      if (e.code === 'KeyB') { e.preventDefault(); sim.callBossEarly(); syncHud(); return; }
    }
    if (e.key === 'Escape' && sim.state.running && !Solo.isModalOpen()) {
      e.preventDefault();
      openSettingsModal(true);
    }
  });
  w.addEventListener('keyup', (e) => { keys[e.code] = false; });

  if (btnSkill) btnSkill.onclick = () => { sim.triggerSkill(); syncHud(); };
  if (btnDash) btnDash.onclick = () => { sim.triggerDash(); syncHud(); };
  if (btnCallBoss) btnCallBoss.onclick = () => { sim.callBossEarly(); syncHud(); };

  const stick = { active: false, id: -1, ox: 0, oy: 0, cx: 0, cy: 0, dx: 0, dy: 0 };
  const STICK_R = 44;

  glCv.addEventListener('pointerdown', (e) => {
    if (!sim.state.running || sim.state.paused) return;
    if (stick.active) return;
    const rect = glCv.getBoundingClientRect();
    stick.active = true;
    stick.id = e.pointerId;
    stick.ox = e.clientX - rect.left;
    stick.oy = e.clientY - rect.top;
    stick.cx = stick.ox;
    stick.cy = stick.oy;
    stick.dx = 0; stick.dy = 0;
    try { glCv.setPointerCapture(e.pointerId); } catch (_) {}
  });
  glCv.addEventListener('pointermove', (e) => {
    if (!stick.active || e.pointerId !== stick.id) return;
    const rect = glCv.getBoundingClientRect();
    const x = e.clientX - rect.left, y = e.clientY - rect.top;
    const dx = x - stick.ox, dy = y - stick.oy;
    const d = Math.hypot(dx, dy);
    if (d > STICK_R) {
      stick.cx = stick.ox + (dx / d) * STICK_R;
      stick.cy = stick.oy + (dy / d) * STICK_R;
      stick.dx = dx / d; stick.dy = dy / d;
    } else if (d > 5) {
      stick.cx = x; stick.cy = y;
      const mag = Math.min(1, d / 18);
      stick.dx = (dx / d) * mag;
      stick.dy = (dy / d) * mag;
    } else {
      stick.cx = x; stick.cy = y;
      stick.dx = 0; stick.dy = 0;
    }
  });
  function releaseStick(e) {
    if (!stick.active || (e && e.pointerId !== stick.id)) return;
    stick.active = false; stick.id = -1; stick.dx = 0; stick.dy = 0;
  }
  glCv.addEventListener('pointerup', releaseStick);
  glCv.addEventListener('pointercancel', releaseStick);

  function pollInput() {
    let ix = 0, iy = 0;
    if (keys.KeyW || keys.ArrowUp) iy -= 1;
    if (keys.KeyS || keys.ArrowDown) iy += 1;
    if (keys.KeyA || keys.ArrowLeft) ix -= 1;
    if (keys.KeyD || keys.ArrowRight) ix += 1;

    if (stick.active) {
      ix += stick.dx;
      iy += stick.dy;
    }

    try {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads && pads[0];
      if (gp) {
        const ax = gp.axes[0] || 0, ay = gp.axes[1] || 0;
        if (Math.abs(ax) > 0.18) ix += ax;
        if (Math.abs(ay) > 0.18) iy += ay;
        if (gp.buttons[12] && gp.buttons[12].pressed) iy -= 1;
        if (gp.buttons[13] && gp.buttons[13].pressed) iy += 1;
        if (gp.buttons[14] && gp.buttons[14].pressed) ix -= 1;
        if (gp.buttons[15] && gp.buttons[15].pressed) ix += 1;

        const pressed = (idx) => gp.buttons[idx] && gp.buttons[idx].pressed && !gpPrevButtons[idx];
        if (sim.state.pendingChoices) {
          if (pressed(2)) pickUpgrade(0);
          else if (pressed(0)) pickUpgrade(1);
          else if (pressed(1)) pickUpgrade(2);
        } else if (sim.state.running && !sim.state.paused && !Solo.isModalOpen()) {
          if (pressed(5) || pressed(0)) sim.triggerSkill();
          if (pressed(4) || pressed(1)) sim.triggerDash();
          if (pressed(3)) sim.callBossEarly();
          if (pressed(9)) openSettingsModal(true);
        } else if (pressed(9) && sim.state.running && Solo.isModalOpen()) {
          Solo.closeModal();
        }
        const bn = Math.min(24, gp.buttons.length);
        for (let bi = 0; bi < bn; bi++) gpPrevButtons[bi] = gp.buttons[bi].pressed ? 1 : 0;
      }
    } catch (_) {}

    sim.state.inX = ix;
    sim.state.inY = iy;
  }

  function drawStick() {
    if (!stick.active || !hudCtx) return;
    hudCtx.save();
    hudCtx.strokeStyle = 'rgba(0, 240, 255, 0.5)';
    hudCtx.lineWidth = 3;
    hudCtx.beginPath();
    hudCtx.arc(stick.ox, stick.oy, STICK_R, 0, Math.PI * 2);
    hudCtx.stroke();
    hudCtx.fillStyle = 'rgba(0, 240, 255, 0.42)';
    hudCtx.beginPath();
    hudCtx.arc(stick.cx, stick.cy, 22, 0, Math.PI * 2);
    hudCtx.fill();
    hudCtx.restore();
  }

  // ── Main Loop ──
  function resize() {
    const r1 = Solo.fitCanvas(glCv, stage);
    Solo.fitCanvas(hudCv, stage);
    vw = r1.w; vh = r1.h; dpr = r1.dpr;
    hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  w.addEventListener('resize', resize);

  const loop = Solo.createLoop((dt) => {
    if (demoMode) {
      accum += Math.min(0.05, dt);
      let steps = 0;
      while (accum >= sim.FIXED_DT && steps < 4) {
        if (sim.state.pendingChoices) sim.pickBotUpgrade();
        if ((demoTick++ % 6) === 0) sim.computeBotInput();
        sim.step(sim.FIXED_DT);
        accum -= sim.FIXED_DT;
        steps++;
        if (sim.state.over || sim.state.time > 45) {
          startDemo();
          break;
        }
      }
      hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sim.render(glr, hudCtx, vw, vh, false);
      return demoMode;
    }

    if (!sim.state.running) return false;
    pollInput();
    if (!sim.state.paused && !Solo.isModalOpen()) {
      accum += Math.min(0.05, dt);
      let steps = 0;
      while (accum >= sim.FIXED_DT && steps < 4) {
        sim.step(sim.FIXED_DT);
        accum -= sim.FIXED_DT;
        steps++;
      }
      hudTick += dt;
      if (hudTick >= 0.12) { hudTick = 0; syncHud(); }
      saveTick += dt;
      if (saveTick >= 6 && !Solo.DEBUG) {
        saveTick = 0;
        save.run = sim.exportRun();
        Solo.writeSave(GAME_ID, save, save.best);
      }
    }
    hudCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sim.render(glr, hudCtx, vw, vh, getShowDmg());
    drawStick();
    return sim.state.running;
  });

  // ── Buttons & Kit Init ──
  document.getElementById('btnSettings').onclick = () => openSettingsModal(sim.state.running);
  document.getElementById('menuSettings').onclick = () => openSettingsModal(false);
  document.getElementById('btnPauseHud').onclick = () => openSettingsModal(true);
  document.getElementById('sideRestart').onclick = () => startGame(save.heroIdx, false);
  document.getElementById('sideMenu').onclick = () => {
    if (sim.state.running && !sim.state.over) {
      save.run = sim.exportRun();
      bankRunCoins();
    }
    showMenu();
  };
  mPlay.onclick = () => startGame(save.heroIdx, false);
  mContinue.onclick = () => startGame(save.heroIdx, true);
  mShop.onclick = () => openShop();

  const howToPlay = [
    {
      titleKey: 'how1_t', textKey: 'how1_d',
      draw: (c, cw, ch, t) => {
        c.fillStyle = '#0c0d16'; c.fillRect(0, 0, cw, ch);
        const hx = cw * 0.5 + Math.cos(t * 2) * 44, hy = ch * 0.5 + Math.sin(t * 2) * 20;
        c.fillStyle = 'rgba(0,240,255,0.16)'; c.beginPath(); c.arc(hx, hy, 38, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#00f0ff'; c.beginPath(); c.arc(hx, hy, 10, 0, Math.PI * 2); c.fill();
        for (let i = 0; i < 6; i++) {
          const a = i * 1.05 + t * 0.4;
          const ex = cw * 0.5 + Math.cos(a) * 100, ey = ch * 0.5 + Math.sin(a) * 42;
          c.fillStyle = '#ff2e63'; c.beginPath(); c.arc(ex, ey, 7, 0, Math.PI * 2); c.fill();
        }
      }
    },
    {
      titleKey: 'how2_t', textKey: 'how2_d',
      draw: (c, cw, ch, t) => {
        c.fillStyle = '#0c0d16'; c.fillRect(0, 0, cw, ch);
        const pulse = 1 + Math.sin(t * 5) * 0.08;
        c.fillStyle = '#1d2236'; c.fillRect(cw * 0.14, ch * 0.25, 58, 66);
        c.fillStyle = '#1d2236'; c.fillRect(cw * 0.42, ch * 0.25, 58, 66);
        c.fillStyle = 'rgba(255,210,63,0.22)'; c.fillRect(cw * 0.72, ch * 0.22, 64 * pulse, 72 * pulse);
        c.strokeStyle = '#ffd23f'; c.lineWidth = 2; c.strokeRect(cw * 0.72, ch * 0.22, 64, 72);
        c.fillStyle = '#fff'; c.font = '800 18px Inter,sans-serif'; c.textAlign = 'center';
        c.fillText('LV 8', cw * 0.14 + 29, ch * 0.58);
        c.fillText('+', cw * 0.36, ch * 0.58);
        c.fillText('LV 1', cw * 0.42 + 29, ch * 0.58);
        c.fillText('=', cw * 0.66, ch * 0.58);
        c.fillStyle = '#ffd23f'; c.fillText('EVO', cw * 0.72 + 32, ch * 0.58);
      }
    },
    {
      titleKey: 'how3_t', textKey: 'how3_d',
      draw: (c, cw, ch, t) => {
        c.fillStyle = '#0c0d16'; c.fillRect(0, 0, cw, ch);
        const r = 14 + ((t * 42) % 44);
        c.strokeStyle = '#2ee59d'; c.lineWidth = 3;
        c.beginPath(); c.arc(cw * 0.5, ch * 0.5, r, 0, Math.PI * 2); c.stroke();
        c.fillStyle = '#d946ef'; c.beginPath(); c.arc(cw * 0.5, ch * 0.5, 18, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#00f0ff'; c.beginPath(); c.arc(cw * 0.5 + 68, ch * 0.5, 8, 0, Math.PI * 2); c.fill();
      }
    }
  ];

  Solo.init({
    accent: '#ff2e63',
    accent2: '#00f0ff',
    titleKey: 'title',
    dict: Data.DICT,
    howToPlay,
    onLangChange: () => {
      refreshMenu();
      syncHud();
      const h = Data.HEROES[sim.state.heroIdx] || Data.HEROES[0];
      if (btnSkillLbl) btnSkillLbl.textContent = Solo.t(h.skillKey);
    },
    onPause: (paused) => {
      if (sim.state.running && !sim.state.pendingChoices) {
        sim.state.paused = paused;
      }
    }
  });

  if (Solo.Shop) {
    Solo.Shop.register({
      dict: Data.DICT,
      tabs: [
        {
          slot: 'swarm.outfit',
          nameKey: 'tab_outfit',
          items: Data.OUTFITS.map((o) => ({
            id: o.id,
            nameKey: o.nameKey,
            price: o.price,
            draw: function (c, w0, h0) {
              w.SwarmAtlas.drawArenaPreview(c, curArenaId(), w0, h0);
              c.save();
              c.translate(w0 * 0.5, h0 * 0.52);
              c.scale(0.72, 0.72);
              w.SwarmAtlas.drawHero(c, save.heroIdx || 0, o.id);
              c.restore();
            }
          }))
        },
        {
          slot: 'swarm.arena',
          nameKey: 'tab_arena',
          items: Data.ARENAS.map((a) => ({
            id: a.id,
            nameKey: a.nameKey,
            price: a.price,
            draw: function (c, w0, h0) {
              w.SwarmAtlas.drawArenaPreview(c, a.id, w0, h0);
            }
          }))
        }
      ],
      onChange: function () {
        applyCosmetics();
      }
    });
  }

  applyCosmetics();
  applyHandLayout();
  resize();
  refreshMenu();
  startDemo();

  // Portfolio bridge: the page plays itself until the visitor takes over.
  if (new URLSearchParams(location.search).has('attract')) {
    const root = document.documentElement; root.classList.add('attract');
    w.addEventListener('message', (e) => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.type === 'takeover') { root.classList.remove('attract'); startGame(0, false, 'normal'); }
      if (e.data.type === 'attract') { root.classList.add('attract'); showMenu(); }
    });
    w.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.classList.contains('attract')) { e.preventDefault(); e.stopImmediatePropagation(); w.parent.postMessage({ type: 'leave' }, location.origin); } }, true);
  }

  // ── Debug API (?debug=1) ──
  if (Solo.DEBUG) {
    w.__solo = {
      state: function () {
        return {
          running: sim.state.running,
          paused: sim.state.paused,
          over: sim.state.over,
          won: sim.state.won,
          endless: sim.state.endless,
          difficulty: sim.state.difficulty,
          stage: sim.state.stage + 1,
          stageTime: sim.state.stageTime,
          arenaId: sim.state.arenaId,
          gateOpen: sim.state.gate.active,
          event: sim.state.event ? sim.state.event.kind : null,
          relics: sim.state.relics.slice(),
          upgradeShare: Math.round(sim.getUpgradeShare() * 1000) / 1000,
          skillCd: sim.state.skillCd,
          dashCd: sim.state.dashCd,
          webgl2: glr.isWebGL2,
          artLoaded: !!(w.SwarmAtlas.art && w.SwarmAtlas.art.loaded),
          time: sim.state.time,
          level: sim.state.level,
          hp: sim.state.hp,
          maxHp: sim.state.maxHp,
          kills: sim.state.kills,
          coins: sim.state.coins,
          score: sim.state.score,
          enemies: sim.state.activeEnemies,
          maxEnemies: sim.maxActiveEnemies,
          pos: [sim.state.px, sim.state.py],
          pendingChoices: sim.state.pendingChoices ? sim.state.pendingChoices.length : 0,
          pendingKind: sim.state.pendingKind
        };
      },
      start: function (diff, heroIdx) {
        startGame(heroIdx || 0, false, typeof diff === 'string' ? diff : undefined);
        return this.state();
      },
      move: function (dx, dy, steps) {
        sim.state.inX = dx || 0;
        sim.state.inY = dy || 0;
        const n = steps || 15;
        for (let i = 0; i < n; i++) sim.step(sim.FIXED_DT);
        sim.state.inX = 0; sim.state.inY = 0;
        syncHud();
        return this.state();
      },
      skill: function () { sim.triggerSkill(); syncHud(); return this.state(); },
      dash: function () { sim.triggerDash(); syncHud(); return this.state(); },
      callBoss: function () { sim.callBossEarly(); syncHud(); return this.state(); },
      choose: function (idx) {
        pickUpgrade(idx || 0);
        return this.state();
      },
      spawn: function (type, count) {
        const n = count || 10;
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2;
          sim.spawnEnemy(type || 0, sim.state.px + Math.cos(a) * 320, sim.state.py + Math.sin(a) * 320, false);
        }
        return this.state();
      },
      bot: function (seconds, heroIdx, isMobile, diff) {
        return w.SwarmSim.bot(seconds, heroIdx, isMobile, diff);
      },
      balance: function (optsOrDiff, hero, runs, shopLevel) {
        return w.SwarmSim.balance(optsOrDiff, hero, runs, shopLevel);
      },
      win: function () {
        finishRun(true);
        return this.state();
      },
      lose: function () {
        finishRun(false);
        return this.state();
      }
    };
  }
})(window);
