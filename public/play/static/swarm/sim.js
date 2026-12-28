/* Lobby.gg — Swarm: Zero-Allocation Fixed-Step (1/60s) Simulation Engine
 * 3 Difficulties, 3 Stages (Rooftops/Metro/Harbour) with unique map hazards & Stage Gate,
 * Early Boss Call, 4 Mid-Stage Events, 16 Weapons (Lv 8) + 16 Evolutions + Ascension,
 * 18 Boss Relics, Endless Bonuses, 8 Hero Active Skills + Dash, Headless Balance Runner.
 */
(function (w) {
  'use strict';

  const FIXED_DT = 1 / 60;
  const ARENA_HALF = 1600;
  const CELL = 64;
  const GRID_W = Math.ceil((ARENA_HALF * 2) / CELL);
  const GRID_N = GRID_W * GRID_W;

  const MAX_EN = 1600;
  const MAX_PR = 1024;
  const MAX_PK = 1024;
  const MAX_ZN = 160;
  const MAX_SG = 96;
  const MAX_PT = 1024;
  const MAX_LT = 192;
  const MAX_DM = 200;
  const MAX_DC = 320;
  const MAX_CP = 64;
  const MAX_ART_Q = 2048;
  const WALK_POSES = ['walk_0', 'walk_1', 'walk_2', 'walk_3'];
  const OUTFIT_TINTS = {
    classic: [1.0, 1.0, 1.0],
    stealth: [0.64, 0.72, 0.84],
    gilded: [1.22, 1.06, 0.74]
  };
  const STAGE_OBS_PROPS = {
    rooftops: ['prop_roof_ac_unit', 'prop_roof_hvac', 'prop_roof_hatch', 'prop_roof_vent', 'prop_roof_cable_spool', 'prop_roof_barricade'],
    metro:    ['prop_metro_turnstile', 'prop_metro_pillar', 'prop_metro_ticket_kiosk', 'prop_metro_bench', 'prop_metro_cable_rack', 'prop_metro_flood_lamp'],
    harbour:  ['prop_harbour_container', 'prop_harbour_bollard', 'prop_harbour_crate', 'prop_harbour_ice_chunk', 'prop_harbour_winch', 'prop_harbour_barrel_stack']
  };
  const STAGE_LM_PROPS = {
    rooftops: {
      lm_water_tower: 'prop_roof_water_tank',
      lm_billboard:   'prop_roof_billboard',
      lm_antenna:     'prop_roof_antenna',
      lm_atrium:      'prop_roof_hatch',
      lm_pipes:       'prop_roof_hvac',
      lm_laundry:     'prop_roof_cable_spool'
    },
    metro: {
      lm_water_tower: 'prop_metro_pillar',
      lm_billboard:   'prop_metro_derailed_bogie',
      lm_antenna:     'prop_metro_signal_post',
      lm_atrium:      'prop_metro_turnstile',
      lm_pipes:       'prop_metro_drain_grate',
      lm_laundry:     'prop_metro_cable_rack'
    },
    harbour: {
      lm_water_tower: 'prop_harbour_beacon',
      lm_billboard:   'prop_harbour_container',
      lm_antenna:     'prop_harbour_crane_hook',
      lm_atrium:      'prop_harbour_boat',
      lm_pipes:       'prop_harbour_winch',
      lm_laundry:     'prop_harbour_barrel_stack'
    }
  };

  // Total core upgrade steps for upgradeShare metric:
  // 6 weapons * 8 lv + 6 evolutions + 6 ascensions + 6 passives * 5 lv = 90
  const TOTAL_CORE_UPGRADES = 90;

  function createSim(callbacks, opts) {
    const cb = callbacks || {};
    const Data = w.SwarmData;
    const HERO_RGB = Data.HEROES.map((h) => {
      const v = parseInt((h.color || '#00f0ff').slice(1), 16);
      return [((v >> 16) & 255) / 255, ((v >> 8) & 255) / 255, (v & 255) / 255];
    });
    const headless = !!(opts && opts.headless);
    let silent = headless;
    const isMobile = (opts && opts.isMobile != null)
      ? !!opts.isMobile
      : ((w.innerWidth < 900) || (('ontouchstart' in w) && (navigator.maxTouchPoints > 0)));
    const maxActiveEnemies = isMobile ? 480 : 1500;

    // ── Static Props, Landmarks, Obstacles & Ice Patches ──
    const obstacles = [];
    const landmarks = [];
    const markings = [];
    const puddles = [];
    const vents = [];
    const signs = [];
    const cables = [];
    const lightPools = [];
    const icePatches = [];

    (function buildArenaLayout() {
      const rng = w.Solo.mulberry32(26012026);
      const NEON_COLS = [
        [1.0, 0.18, 0.56],
        [0.0, 0.92, 1.0],
        [1.0, 0.68, 0.16]
      ];

      markings.push({ kind: 'lm_helipad', x: 0, y: 0, w: 300, h: 225, rot: 0 });
      lightPools.push({ x: 0, y: 0, rad: 340, r: 1.0, g: 0.72, b: 0.22, a: 0.24 });

      const lmKinds = ['lm_billboard', 'lm_water_tower', 'lm_atrium', 'lm_antenna', 'lm_pipes', 'lm_laundry'];
      let lmIdx = 0;
      const STEP = 740;
      for (let gy = -ARENA_HALF + 380; gy <= ARENA_HALF - 380; gy += STEP) {
        for (let gx = -ARENA_HALF + 380; gx <= ARENA_HALF - 380; gx += STEP) {
          const x = gx + (rng() - 0.5) * 180;
          const y = gy + (rng() - 0.5) * 180;
          if (x * x + y * y < 340 * 340) continue;
          const kind = lmKinds[lmIdx % lmKinds.length];
          const col = NEON_COLS[lmIdx % NEON_COLS.length];
          lmIdx++;
          const rot = (kind === 'lm_pipes' || kind === 'lm_laundry' || kind === 'lm_billboard')
            ? ((lmIdx % 2 === 0) ? 0 : Math.PI * 0.5)
            : 0;
          let w0 = 220, h0 = 220;
          if (kind === 'lm_water_tower') {
            w0 = 210; h0 = 210;
            obstacles.push({ x, y, hw: 54, hh: 54, kind: null });
            lightPools.push({ x, y, rad: 260, r: col[0], g: col[1], b: col[2], a: 0.24 });
          } else if (kind === 'lm_billboard') {
            w0 = 260; h0 = 164;
            const sw = rot === 0 ? 105 : 32;
            const sh = rot === 0 ? 32 : 105;
            obstacles.push({ x, y, hw: sw, hh: sh, kind: null });
            const spillX = x + (rot === 0 ? 0 : -65);
            const spillY = y + (rot === 0 ? 65 : 0);
            lightPools.push({ x: spillX, y: spillY, rad: 390, r: col[0], g: col[1], b: col[2], a: 0.44 });
          } else if (kind === 'lm_antenna') {
            w0 = 200; h0 = 200;
            obstacles.push({ x, y, hw: 34, hh: 34, kind: null });
            lightPools.push({ x, y, rad: 280, r: col[0], g: col[1], b: col[2], a: 0.28 });
          } else if (kind === 'lm_atrium') {
            w0 = 260; h0 = 196;
            obstacles.push({ x, y, hw: 94, hh: 68, kind: null });
            lightPools.push({ x, y, rad: 360, r: 0.15, g: 0.78, b: 1.0, a: 0.38 });
            lightPools.push({ x: x + 40, y: y + 25, rad: 240, r: 1.0, g: 0.68, b: 0.18, a: 0.26 });
          } else if (kind === 'lm_pipes') {
            w0 = 250; h0 = 124;
            lightPools.push({ x, y, rad: 250, r: col[0], g: col[1], b: col[2], a: 0.24 });
          } else if (kind === 'lm_laundry') {
            w0 = 240; h0 = 152;
            lightPools.push({ x, y, rad: 260, r: col[0], g: col[1], b: col[2], a: 0.26 });
          }
          landmarks.push({ kind, x, y, w: w0, h: h0, rot, overhead: kind === 'lm_laundry' });
        }
      }

      for (let i = 0; i < 28; i++) {
        const x = (rng() * 2 - 1) * (ARENA_HALF - 220);
        const y = (rng() * 2 - 1) * (ARENA_HALF - 220);
        if (x * x + y * y < 220 * 220) continue;
        const isArrow = (i % 2 === 0);
        markings.push({
          kind: isArrow ? 'mark_arrow' : 'mark_num',
          x, y,
          w: isArrow ? 112 : 104,
          h: isArrow ? 112 : 104,
          rot: isArrow ? (((i >> 1) % 4) * Math.PI * 0.5) : 0
        });
      }

      for (let i = 0; i < 26; i++) {
        const x = (rng() * 2 - 1) * (ARENA_HALF - 180);
        const y = (rng() * 2 - 1) * (ARENA_HALF - 180);
        if (x * x + y * y < 260 * 260) continue;
        let ok = true;
        for (let j = 0; j < obstacles.length; j++) {
          const dx = obstacles[j].x - x, dy = obstacles[j].y - y;
          if (dx * dx + dy * dy < 230 * 230) { ok = false; break; }
        }
        if (!ok) continue;
        obstacles.push({
          x, y, hw: 44, hh: 40,
          kind: i % 3 === 0 ? 'obs_sky' : 'obs_ac'
        });
      }

      for (let i = 0; i < 24; i++) {
        const side = i % 4;
        const pos = -ARENA_HALF + 260 + ((i >> 2) * 520);
        let x = 0, y = 0, rot = 0;
        if (side === 0) { x = pos; y = -ARENA_HALF + 42; rot = 0; }
        else if (side === 1) { x = pos; y = ARENA_HALF - 42; rot = Math.PI; }
        else if (side === 2) { x = -ARENA_HALF + 42; y = pos; rot = Math.PI * 0.5; }
        else { x = ARENA_HALF - 42; y = pos; rot = -Math.PI * 0.5; }
        const col = NEON_COLS[i % NEON_COLS.length];
        signs.push({ x, y, rot, r: col[0], g: col[1], b: col[2] });
        lightPools.push({ x, y, rad: 340, r: col[0], g: col[1], b: col[2], a: 0.34 });
      }

      for (let i = 0; i < obstacles.length; i++) {
        if (obstacles[i].kind === 'obs_sky') {
          lightPools.push({ x: obstacles[i].x, y: obstacles[i].y, rad: 270, r: 0.14, g: 0.82, b: 1.0, a: 0.30 });
        }
      }
      for (let i = 0; i < 18; i++) {
        const col = NEON_COLS[i % NEON_COLS.length];
        lightPools.push({
          x: (rng() * 2 - 1) * (ARENA_HALF - 200),
          y: (rng() * 2 - 1) * (ARENA_HALF - 200),
          rad: 260 + rng() * 140,
          r: col[0], g: col[1], b: col[2], a: 0.24
        });
      }

      for (let i = 0; i < 42; i++) {
        const px0 = (rng() * 2 - 1) * (ARENA_HALF - 140);
        const py0 = (rng() * 2 - 1) * (ARENA_HALF - 140);
        let bestC = NEON_COLS[i % NEON_COLS.length];
        let bestD2 = 1e12;
        for (let j = 0; j < lightPools.length; j++) {
          const lp = lightPools[j];
          const d2 = (lp.x - px0) * (lp.x - px0) + (lp.y - py0) * (lp.y - py0);
          if (d2 < bestD2) { bestD2 = d2; bestC = [lp.r, lp.g, lp.b]; }
        }
        puddles.push({
          x: px0, y: py0,
          w: 130 + rng() * 105, h: 96 + rng() * 76,
          rot: (rng() - 0.5) * 1.1,
          r: bestC[0], g: bestC[1], b: bestC[2]
        });
      }

      for (let i = 0; i < 34; i++) {
        vents.push({
          x: (rng() * 2 - 1) * (ARENA_HALF - 140),
          y: (rng() * 2 - 1) * (ARENA_HALF - 140),
          s: 66 + (i % 2) * 16, phase: rng() * 6.28
        });
      }

      for (let i = 0; i < obstacles.length; i++) {
        const a = obstacles[i];
        let best = -1, bestD = 420;
        for (let j = i + 1; j < obstacles.length; j++) {
          const d = Math.hypot(obstacles[j].x - a.x, obstacles[j].y - a.y);
          if (d < bestD && d > 130) { bestD = d; best = j; }
        }
        if (best >= 0) {
          cables.push({ x1: a.x, y1: a.y, x2: obstacles[best].x, y2: obstacles[best].y, w: 6 });
        }
      }

      // 8 Harbour Ice Patches (active when arenaId === 'harbour')
      for (let i = 0; i < 8; i++) {
        const a = (i / 8) * Math.PI * 2 + 0.3;
        const d = 460 + (i % 2) * 380;
        icePatches.push({ x: Math.cos(a) * d, y: Math.sin(a) * d, r: 155 });
      }
    })();

    // ── Typed-Array Pools ──
    const enAlive = new Uint8Array(MAX_EN);
    const enType = new Uint8Array(MAX_EN);
    const enElite = new Uint8Array(MAX_EN);
    const enMarked = new Uint8Array(MAX_EN); // Elite Hunt target marker
    const enX = new Float32Array(MAX_EN);
    const enY = new Float32Array(MAX_EN);
    const enVx = new Float32Array(MAX_EN);
    const enVy = new Float32Array(MAX_EN);
    const enHp = new Float32Array(MAX_EN);
    const enMaxHp = new Float32Array(MAX_EN);
    const enR = new Float32Array(MAX_EN);
    const enFlash = new Float32Array(MAX_EN);
    const enSlow = new Float32Array(MAX_EN);
    const enState = new Uint8Array(MAX_EN);
    const enTimer = new Float32Array(MAX_EN);
    const enEliteTimer = new Float32Array(MAX_EN);
    const enDirX = new Float32Array(MAX_EN);
    const enDirY = new Float32Array(MAX_EN);
    const enAngle = new Float32Array(MAX_EN);

    const gridHead = new Int32Array(GRID_N);
    gridHead.fill(-1);
    const gridNext = new Int32Array(MAX_EN);

    const prAlive = new Uint8Array(MAX_PR);
    const prKind = new Uint8Array(MAX_PR);
    const prEvo = new Uint8Array(MAX_PR);
    const prOwner = new Uint8Array(MAX_PR);
    const prX = new Float32Array(MAX_PR);
    const prY = new Float32Array(MAX_PR);
    const prVx = new Float32Array(MAX_PR);
    const prVy = new Float32Array(MAX_PR);
    const prR = new Float32Array(MAX_PR);
    const prDmg = new Float32Array(MAX_PR);
    const prPierce = new Int16Array(MAX_PR);
    const prLife = new Float32Array(MAX_PR);
    const prMaxLife = new Float32Array(MAX_PR);
    const prRot = new Float32Array(MAX_PR);
    const prTx = new Float32Array(MAX_PR);
    const prTy = new Float32Array(MAX_PR);
    const prLastHit = new Int32Array(MAX_PR);

    const pkAlive = new Uint8Array(MAX_PK);
    const pkKind = new Uint8Array(MAX_PK);
    const pkMag = new Uint8Array(MAX_PK);
    const pkX = new Float32Array(MAX_PK);
    const pkY = new Float32Array(MAX_PK);
    const pkVal = new Float32Array(MAX_PK);

    // znKind: 0=acid, 1=nova_ring, 2=explosion, 3=heal_ring, 4=boss_slam_tele, 5=prox_mine,
    // 6=vortex, 7=frost_nova, 8=turret, 9=rooftop_lightning_tele, 10=harbour_crane_tele
    const znAlive = new Uint8Array(MAX_ZN);
    const znKind = new Uint8Array(MAX_ZN);
    const znX = new Float32Array(MAX_ZN);
    const znY = new Float32Array(MAX_ZN);
    const znR = new Float32Array(MAX_ZN);
    const znMaxR = new Float32Array(MAX_ZN);
    const znLife = new Float32Array(MAX_ZN);
    const znMaxLife = new Float32Array(MAX_ZN);
    const znDmg = new Float32Array(MAX_ZN);
    const znTick = new Float32Array(MAX_ZN);
    const znAngle = new Float32Array(MAX_ZN);

    const sgAlive = new Uint8Array(MAX_SG);
    const sgX1 = new Float32Array(MAX_SG);
    const sgY1 = new Float32Array(MAX_SG);
    const sgX2 = new Float32Array(MAX_SG);
    const sgY2 = new Float32Array(MAX_SG);
    const sgLife = new Float32Array(MAX_SG);
    const sgMaxLife = new Float32Array(MAX_SG);
    const sgW = new Float32Array(MAX_SG);
    const sgR = new Float32Array(MAX_SG);
    const sgG = new Float32Array(MAX_SG);
    const sgB = new Float32Array(MAX_SG);

    const ptAlive = new Uint8Array(MAX_PT);
    const ptKind = new Uint8Array(MAX_PT);
    const ptX = new Float32Array(MAX_PT);
    const ptY = new Float32Array(MAX_PT);
    const ptVx = new Float32Array(MAX_PT);
    const ptVy = new Float32Array(MAX_PT);
    const ptSize = new Float32Array(MAX_PT);
    const ptLife = new Float32Array(MAX_PT);
    const ptMaxLife = new Float32Array(MAX_PT);
    const ptR = new Float32Array(MAX_PT);
    const ptG = new Float32Array(MAX_PT);
    const ptB = new Float32Array(MAX_PT);

    const ltAlive = new Uint8Array(MAX_LT);
    const ltX = new Float32Array(MAX_LT);
    const ltY = new Float32Array(MAX_LT);
    const ltRad = new Float32Array(MAX_LT);
    const ltLife = new Float32Array(MAX_LT);
    const ltMaxLife = new Float32Array(MAX_LT);
    const ltR = new Float32Array(MAX_LT);
    const ltG = new Float32Array(MAX_LT);
    const ltB = new Float32Array(MAX_LT);

    const dmAlive = new Uint8Array(MAX_DM);
    const dmCrit = new Uint8Array(MAX_DM);
    const dmEnemy = new Int32Array(MAX_DM);
    const dmX = new Float32Array(MAX_DM);
    const dmY = new Float32Array(MAX_DM);
    const dmVy = new Float32Array(MAX_DM);
    const dmVal = new Int32Array(MAX_DM);
    const dmLife = new Float32Array(MAX_DM);

    // Persistent ground decals (blood-dark stains on kills, blast scorch marks)
    const dcAlive = new Uint8Array(MAX_DC);
    const dcKind = new Uint8Array(MAX_DC); // 0=blood, 1=scorch
    const dcX = new Float32Array(MAX_DC);
    const dcY = new Float32Array(MAX_DC);
    const dcSize = new Float32Array(MAX_DC);
    const dcRot = new Float32Array(MAX_DC);
    const dcAlpha = new Float32Array(MAX_DC);

    // Short-lived 3D death-pose corpses
    const cpAlive = new Uint8Array(MAX_CP);
    const cpType = new Uint8Array(MAX_CP);
    const cpDir = new Uint8Array(MAX_CP);
    const cpX = new Float32Array(MAX_CP);
    const cpY = new Float32Array(MAX_CP);
    const cpSize = new Float32Array(MAX_CP);
    const cpLife = new Float32Array(MAX_CP);
    const cpMaxLife = new Float32Array(MAX_CP);

    // Pre-allocated dynamic light buffers for gl.js normal-mapped lighting
    const dynLightPosRad = new Float32Array(24 * 4);
    const dynLightCol = new Float32Array(24 * 4);

    // Pre-allocated 3D art render queue (zero per-frame GC)
    const artQSp = new Array(MAX_ART_Q);
    const artQSheet = new Uint8Array(MAX_ART_Q);
    const artQX = new Float32Array(MAX_ART_Q);
    const artQY = new Float32Array(MAX_ART_Q);
    const artQSz = new Float32Array(MAX_ART_Q);
    const artQR = new Float32Array(MAX_ART_Q);
    const artQG = new Float32Array(MAX_ART_Q);
    const artQB = new Float32Array(MAX_ART_Q);
    const artQA = new Float32Array(MAX_ART_Q);
    const artQFlash = new Float32Array(MAX_ART_Q);
    const artQRimR = new Float32Array(MAX_ART_Q);
    const artQRimG = new Float32Array(MAX_ART_Q);
    const artQRimB = new Float32Array(MAX_ART_Q);
    const artQRimStr = new Float32Array(MAX_ART_Q);
    const artQEmis = new Float32Array(MAX_ART_Q);
    let artQCount = 0;

    // Live camera half-extents (updated in render(); defaults preserve headless balance)
    let viewHalfW = headless ? 500 : (isMobile ? 320 : 640);
    let viewHalfH = headless ? 420 : (isMobile ? 690 : 380);
    function edgeSpawnDist(ang, pad) {
      const ca = Math.abs(Math.cos(ang));
      const sa = Math.abs(Math.sin(ang));
      const dx = ca > 0.001 ? (viewHalfW + pad) / ca : 1e9;
      const dy = sa > 0.001 ? (viewHalfH + pad) / sa : 1e9;
      return Math.min(dx, dy);
    }

    let enCursor = 0, prCursor = 0, pkCursor = 0, znCursor = 0, sgCursor = 0, ptCursor = 0, ltCursor = 0, dmCursor = 0, dcCursor = 0, cpCursor = 0;

    // ── Player & Run State ──
    const state = {
      running: false,
      paused: false,
      over: false,
      won: false,
      endless: false,
      difficulty: 'normal',
      stage: 0,           // 0=rooftops, 1=metro, 2=harbour
      stageTime: 0,       // time in current stage (0..240+)
      stageBossSpawned: false,
      miniBossSpawned: false,
      earlyBossBonus: false,
      endlessBossTimer: 180,
      gate: { active: false, x: 0, y: 0 },
      hazardTimer: 12,
      train: { state: 0, y: 0, x: 0, dir: 1, timer: 0 }, // Metro train hazard
      eventTimer: 48,
      eventCounter: 0,
      event: null, // { kind: 'hunt'|'beacon'|'altar'|'supply', x, y, r, progress, target, timer, left }
      heroIdx: 0,
      time: 0,
      kills: 0,
      coins: 0,
      score: 0,
      level: 1,
      xp: 0,
      xpNext: 16,
      px: 0, py: 0,
      iceVx: 0, iceVy: 0,
      aimX: 1, aimY: 0,
      hp: 100, maxHp: 100,
      invuln: 0,
      hitFlash: 0,
      shake: 0,
      hitStop: 0,
      activeEnemies: 0,
      activeBoss: -1,
      bossSpawned: [false, false, false, false, false],
      spawnTimer: 0,
      spawnBudget: 0,
      eliteTimer: 45,
      pickupTimer: 26,
      sawAngle: 0,
      droneAngle: 0,
      weapons: new Uint8Array(16),   // 0 = unowned, 1..8 = level
      evolved: new Uint8Array(16),   // 0 = base, 1 = evolved, 2 = ascended
      wTimers: new Float32Array(16),
      passives: new Uint8Array(8),   // 0..5
      relics: [],
      relicSet: Object.create(null),
      pacts: Object.create(null),
      endlessBonuses: { might: 0, haste: 0, vital: 0, crit: 0, greed: 0 },
      // Active Skill & Dash
      skillCd: 0,
      skillMaxCd: 10,
      dashCd: 0,
      dashMaxCd: 4.2,
      dashTimer: 0,
      dashDirX: 1,
      dashDirY: 0,
      overdriveTimer: 0,
      shieldTimer: 0,
      kineticShieldCd: 0,
      timeDilateTimer: 0,
      stillTimer: 0,
      moveTimer: 0,
      xpShardCount: 0,
      fireCount: 0,
      shop: { hp: 0, spd: 0, magnet: 0, revive: 0, dmg: 0, reroll: 0 },
      revivesLeft: 0,
      rerollsLeft: 0,
      arenaId: 'rooftops',
      outfitId: 'classic',
      animTime: 0,
      attackFlash: 0,
      pendingChoices: null,
      pendingKind: 'upgrade', // 'upgrade' | 'relic' | 'altar'
      camX: 0, camY: 0,
      inX: 0, inY: 0
    };

    const stats = {
      speed: 205,
      dmgMul: 1,
      cdMul: 1,
      areaMul: 1,
      magnetR: 92,
      armor: 0,
      regen: 0,
      critChance: 0.08,
      critMul: 1.75,
      coinMul: 1,
      xpMul: 1,
      dmgTakenMul: 1,
      enemySpdMul: 1
    };

    function getDiff() {
      return Data.byId(Data.DIFFICULTIES, state.difficulty) || Data.DIFFICULTIES[0];
    }

    function hasRelic(id) {
      return !!state.relicSet[id];
    }

    function setArena(arenaId) {
      state.arenaId = arenaId || 'rooftops';
      const ar = Data.byId(Data.ARENAS, state.arenaId) || Data.ARENAS[0];
      const cols = ar.neonCols;
      for (let i = 0; i < lightPools.length; i++) {
        const c = cols[i % cols.length];
        lightPools[i].r = c[0]; lightPools[i].g = c[1]; lightPools[i].b = c[2];
      }
      for (let i = 0; i < puddles.length; i++) {
        const c = cols[i % cols.length];
        puddles[i].r = c[0]; puddles[i].g = c[1]; puddles[i].b = c[2];
      }
      return ar;
    }

    function setOutfit(outfitId) {
      state.outfitId = outfitId || 'classic';
    }

    function angleToDir(ang) {
      return ((Math.round(ang / (Math.PI * 0.25)) % 8) + 8) % 8;
    }

    function addDecal(kind, x, y, size, alpha) {
      if (headless) return;
      const i = dcCursor;
      dcCursor = (dcCursor + 1) % MAX_DC;
      dcAlive[i] = 1;
      dcKind[i] = kind;
      dcX[i] = x;
      dcY[i] = y;
      dcSize[i] = size;
      dcRot[i] = Math.random() * Math.PI * 2;
      dcAlpha[i] = alpha != null ? alpha : (kind === 0 ? (0.62 + Math.random() * 0.24) : 0.72);
    }

    function addCorpse(type, x, y, size, ang) {
      if (headless) return;
      const i = cpCursor;
      cpCursor = (cpCursor + 1) % MAX_CP;
      cpAlive[i] = 1;
      cpType[i] = type;
      cpDir[i] = angleToDir(ang);
      cpX[i] = x;
      cpY[i] = y;
      cpSize[i] = size;
      cpMaxLife[i] = 0.7;
      cpLife[i] = 0.7;
    }

    function recomputeStats() {
      const h = Data.HEROES[state.heroIdx] || Data.HEROES[0];
      const sh = state.shop;
      const eb = state.endlessBonuses;
      const d = getDiff();
      const oldMax = state.maxHp;

      let maxHp = 100 + h.hpBonus + (sh.hp || 0) * 20 + state.passives[5] * 15 + (eb.vital || 0) * 18;
      if (hasRelic('titan_plating')) maxHp += 40;
      if (hasRelic('glass_reactor')) maxHp *= 0.75;
      if (state.pacts.blood) maxHp *= 0.80;
      state.maxHp = Math.max(40, Math.round(maxHp));
      if (state.maxHp > oldMax) state.hp += (state.maxHp - oldMax);
      if (state.hp > state.maxHp) state.hp = state.maxHp;

      let speed = 205 * h.speedMul * (1 + state.passives[0] * 0.10 + (sh.spd || 0) * 0.06 + (eb.haste || 0) * 0.04);
      if (state.pacts.frenzy) speed *= 1.15;
      stats.speed = speed;

      let cdMul = h.cdMul * Math.pow(0.91, state.passives[1]) * Math.pow(0.95, eb.haste || 0);
      if (state.pacts.frenzy) cdMul *= 0.82;
      stats.cdMul = Math.max(0.26, cdMul);

      let dmgMul = 1 + (h.dmgBonus || 0) + state.passives[2] * 0.14 + (sh.dmg || 0) * 0.10 + (eb.might || 0) * 0.08;
      if (hasRelic('glass_reactor')) dmgMul += 0.40;
      if (state.pacts.blood) dmgMul += 0.30;
      stats.dmgMul = dmgMul;

      stats.areaMul = h.areaMul * (1 + state.passives[3] * 0.12);
      stats.magnetR = 92 * h.magnetMul * (1 + state.passives[4] * 0.25 + (sh.magnet || 0) * 0.20);

      let armor = h.armorBonus + state.passives[5] * 1.5 + (sh.arm || 0) * 0.8;
      if (hasRelic('titan_plating')) armor += 5;
      if (state.pacts.glass) armor -= 3;
      stats.armor = armor;

      stats.regen = hasRelic('blood_engine') ? 0 : (state.passives[6] * 0.6);

      let critChance = 0.08 + h.critBonus + state.passives[7] * 0.08 + (eb.crit || 0) * 0.04;
      let critMul = 1.75 + state.passives[7] * 0.20 + (eb.crit || 0) * 0.12;
      if (state.pacts.glass) { critChance += 0.25; critMul += 0.40; }
      stats.critChance = Math.min(0.92, critChance);
      stats.critMul = critMul;

      let coinMul = d.coinMul * (1 + (sh.greed || 0) * 0.15);
      if (hasRelic('greed_catalyst')) coinMul *= 1.35;
      if (state.pacts.greed) coinMul *= 1.60;
      if (state.earlyBossBonus) coinMul *= 1.25;
      stats.coinMul = coinMul;

      let xpMul = 1 + (h.xpBonus || 0) + (sh.xp || 0) * 0.10;
      if (state.pacts.greed) xpMul *= 1.25;
      if (state.earlyBossBonus) xpMul *= 1.25;
      stats.xpMul = xpMul;

      stats.dmgTakenMul = state.pacts.frenzy ? 1.25 : 1.0;
      stats.enemySpdMul = state.pacts.greed ? 1.20 : 1.0;

      state.skillMaxCd = h.skillCd * (hasRelic('overdrive_core') ? 0.65 : 1.0);
      state.dashMaxCd = Math.max(2.2, 4.2 * Math.pow(0.95, state.passives[0]));
    }

    function dynamicDmgMul() {
      let m = stats.dmgMul;
      if (hasRelic('berserk_heart')) {
        const ratio = state.hp / Math.max(1, state.maxHp);
        if (ratio < 0.6) m *= (1 + ((0.6 - ratio) / 0.6) * 0.60);
      }
      if (hasRelic('greed_catalyst')) {
        m *= (1 + Math.min(0.50, Math.floor(state.coins / 25) * 0.01));
      }
      return m;
    }

    function dynamicCdMul() {
      let c = stats.cdMul;
      if (state.overdriveTimer > 0) c *= 0.48;
      if (hasRelic('turret_overclock') && state.stillTimer >= 1.0) c *= 0.65;
      return Math.max(0.18, c);
    }

    function dynamicSpeed() {
      let s = stats.speed;
      if (hasRelic('berserk_heart')) {
        const ratio = state.hp / Math.max(1, state.maxHp);
        if (ratio < 0.6) s *= (1 + ((0.6 - ratio) / 0.6) * 0.25);
      }
      if (hasRelic('momentum_drive')) {
        s *= (1 + Math.min(0.30, state.moveTimer * 0.08));
      }
      return s;
    }

    function dynamicCritChance() {
      let c = stats.critChance;
      if (hasRelic('momentum_drive')) c += Math.min(0.30, state.moveTimer * 0.08);
      return Math.min(0.96, c);
    }

    function clearPools() {
      enAlive.fill(0); enMarked.fill(0); prAlive.fill(0); pkAlive.fill(0);
      znAlive.fill(0); sgAlive.fill(0); ptAlive.fill(0);
      ltAlive.fill(0); dmAlive.fill(0); dmEnemy.fill(-1); dcAlive.fill(0); cpAlive.fill(0);
      state.activeEnemies = 0;
      state.activeBoss = -1;
      state.train.state = 0;
      state.train.timer = 0;
    }

    function spawnWelcomePacks() {
      for (let p = 0; p < 2; p++) {
        const baseA = p * Math.PI + 0.45;
        const cx0 = Math.cos(baseA) * 410;
        const cy0 = Math.sin(baseA) * 410;
        for (let i = 0; i < 8; i++) {
          const oa = (i / 8) * Math.PI * 2;
          const or = 24 + (i % 3) * 18;
          spawnEnemy(i % 2 === 0 ? 0 : 9, cx0 + Math.cos(oa) * or, cy0 + Math.sin(oa) * or, false);
        }
      }
    }

    function startNew(heroIdx, shopUpgrades, difficultyId) {
      clearPools();
      state.heroIdx = heroIdx || 0;
      state.difficulty = (difficultyId && Data.byId(Data.DIFFICULTIES, difficultyId)) ? difficultyId : 'normal';
      state.shop = Object.assign({ hp: 0, spd: 0, magnet: 0, revive: 0, dmg: 0, reroll: 0 }, shopUpgrades || {});
      state.revivesLeft = Math.max(0, state.shop.revive | 0);
      state.rerollsLeft = Math.max(0, state.shop.reroll | 0);
      state.running = true;
      state.paused = false;
      state.over = false;
      state.won = false;
      state.endless = false;
      state.stage = 0;
      state.stageTime = 0;
      state.stageBossSpawned = false;
      state.miniBossSpawned = false;
      state.earlyBossBonus = false;
      state.endlessBossTimer = 180;
      state.gate.active = false;
      state.hazardTimer = 11;
      state.eventTimer = 46;
      state.eventCounter = 0;
      state.event = null;
      state.time = 0;
      state.kills = 0;
      state.coins = 0;
      state.score = 0;
      state.level = 1;
      state.xp = 0;
      state.xpNext = 16;
      state.px = 0; state.py = 0;
      state.iceVx = 0; state.iceVy = 0;
      state.camX = 0; state.camY = 0;
      state.aimX = 1; state.aimY = 0;
      state.invuln = 0;
      state.hitFlash = 0;
      state.shake = 0;
      state.hitStop = 0;
      for (let i = 0; i < state.bossSpawned.length; i++) state.bossSpawned[i] = false;
      state.spawnTimer = 0.4;
      state.spawnBudget = 0;
      state.eliteTimer = 44;
      state.pickupTimer = 24;
      state.weapons.fill(0);
      state.evolved.fill(0);
      state.wTimers.fill(0);
      state.passives.fill(0);
      state.relics = [];
      state.relicSet = Object.create(null);
      state.pacts = Object.create(null);
      state.endlessBonuses = { might: 0, haste: 0, vital: 0, crit: 0, greed: 0 };
      state.skillCd = 0;
      state.dashCd = 0;
      state.dashTimer = 0;
      state.overdriveTimer = 0;
      state.shieldTimer = 0;
      state.kineticShieldCd = 0;
      state.timeDilateTimer = 0;
      state.stillTimer = 0;
      state.moveTimer = 0;
      state.xpShardCount = 0;
      state.fireCount = 0;
      state.pendingChoices = null;
      state.pendingKind = 'upgrade';

      setArena(Data.STAGES[0].arenaId);

      const hero = Data.HEROES[state.heroIdx] || Data.HEROES[0];
      const sw = Data.byId(Data.WEAPONS, hero.weapon);
      if (sw) state.weapons[sw.idx] = 1;
      state.maxHp = 100;
      recomputeStats();
      state.hp = state.maxHp;

      spawnWelcomePacks();
      if (cb.onStageChange) cb.onStageChange(0, state.arenaId, true);
    }

    function advanceStage() {
      if (state.stage >= 2) return;
      state.stage++;
      state.stageTime = 0;
      state.stageBossSpawned = false;
      state.miniBossSpawned = false;
      state.earlyBossBonus = false;
      state.gate.active = false;
      state.event = null;
      state.eventTimer = 44;
      state.hazardTimer = 10;
      state.spawnBudget = 0;
      clearPools();
      state.px = 0; state.py = 0;
      state.camX = 0; state.camY = 0;
      state.iceVx = 0; state.iceVy = 0;
      state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.25));
      state.invuln = 1.5;

      const stDef = Data.STAGES[state.stage];
      setArena(stDef.arenaId);
      recomputeStats();
      spawnWelcomePacks();
      if (!silent) Data.Sfx.levelUp();
      if (cb.onStageChange) cb.onStageChange(state.stage, state.arenaId, false);
      if (cb.onBanner) cb.onBanner(stDef.enterKey);
    }

    function enterEndless(arenaId) {
      state.endless = true;
      state.paused = false;
      state.gate.active = false;
      state.endlessBossTimer = 180;
      if (arenaId && arenaId !== state.arenaId) {
        setArena(arenaId);
        if (cb.onStageChange) cb.onStageChange(state.stage, state.arenaId, false);
      }
    }

    // ── Allocators ──
    function allocSlot(arr, max, cursorRef) {
      for (let k = 0; k < max; k++) {
        const idx = (cursorRef + k) % max;
        if (arr[idx] === 0) return idx;
      }
      return -1;
    }

    function addLight(x, y, rad, life, r, g, b) {
      if (headless || w.Solo.reducedMotion()) return;
      const i = allocSlot(ltAlive, MAX_LT, ltCursor);
      if (i < 0) return;
      ltCursor = (i + 1) % MAX_LT;
      ltAlive[i] = 1;
      ltX[i] = x; ltY[i] = y; ltRad[i] = rad;
      ltLife[i] = life; ltMaxLife[i] = life;
      ltR[i] = r; ltG[i] = g; ltB[i] = b;
    }

    function addParticles(x, y, count, speed, r, g, b, kind) {
      if (headless || w.Solo.reducedMotion()) return;
      for (let n = 0; n < count; n++) {
        const i = allocSlot(ptAlive, MAX_PT, ptCursor);
        if (i < 0) return;
        ptCursor = (i + 1) % MAX_PT;
        const a = Math.random() * Math.PI * 2;
        const sp = speed * (0.4 + Math.random() * 0.8);
        ptAlive[i] = 1;
        ptKind[i] = kind || 0;
        ptX[i] = x; ptY[i] = y;
        ptVx[i] = Math.cos(a) * sp;
        ptVy[i] = Math.sin(a) * sp;
        ptSize[i] = 5 + Math.random() * 6;
        ptMaxLife[i] = 0.25 + Math.random() * 0.28;
        ptLife[i] = ptMaxLife[i];
        ptR[i] = r; ptG[i] = g; ptB[i] = b;
      }
    }

    function addSegment(x1, y1, x2, y2, width, life, r, g, b) {
      const i = allocSlot(sgAlive, MAX_SG, sgCursor);
      if (i < 0) return;
      sgCursor = (i + 1) % MAX_SG;
      sgAlive[i] = 1;
      sgX1[i] = x1; sgY1[i] = y1; sgX2[i] = x2; sgY2[i] = y2;
      sgW[i] = width; sgLife[i] = life; sgMaxLife[i] = life;
      sgR[i] = r; sgG[i] = g; sgB[i] = b;
    }

    function addZone(kind, x, y, r, maxR, life, dmg, angle) {
      const i = allocSlot(znAlive, MAX_ZN, znCursor);
      if (i < 0) return -1;
      znCursor = (i + 1) % MAX_ZN;
      znAlive[i] = 1;
      znKind[i] = kind;
      znX[i] = x; znY[i] = y;
      znR[i] = r; znMaxR[i] = maxR;
      znLife[i] = life; znMaxLife[i] = life;
      znDmg[i] = dmg; znTick[i] = 0;
      znAngle[i] = angle || 0;
      return i;
    }

    function addDmgNum(x, y, val, crit, enemyIdx) {
      if (silent) return;
      const amt = Math.max(1, Math.round(val));
      const eid = (enemyIdx != null && enemyIdx >= 0) ? enemyIdx : -1;
      const maxActive = isMobile ? 25 : 64;
      let aliveCount = 0;
      let evictIdx = -1;
      let evictLife = 1e9;
      let evictNonCritIdx = -1;
      let evictNonCritLife = 1e9;

      for (let j = 0; j < MAX_DM; j++) {
        if (!dmAlive[j]) continue;
        if (eid >= 0 && dmEnemy[j] === eid && Math.abs(dmX[j] - x) < 90 && Math.abs(dmY[j] - y) < 90) {
          dmVal[j] += amt;
          if (crit) dmCrit[j] = 1;
          dmX[j] = x;
          dmY[j] = Math.min(dmY[j], y - 8);
          dmVy[j] = dmCrit[j] ? -44 : -32;
          dmLife[j] = Math.max(dmLife[j], dmCrit[j] ? 0.54 : 0.42);
          return;
        }
        aliveCount++;
        if (dmLife[j] < evictLife) { evictLife = dmLife[j]; evictIdx = j; }
        if (!dmCrit[j] && dmLife[j] < evictNonCritLife) { evictNonCritLife = dmLife[j]; evictNonCritIdx = j; }
      }

      let i = -1;
      if (aliveCount >= maxActive) {
        if (evictNonCritIdx >= 0) i = evictNonCritIdx;
        else if (crit && evictIdx >= 0) i = evictIdx;
        else return;
      } else {
        i = allocSlot(dmAlive, MAX_DM, dmCursor);
        if (i < 0) return;
        dmCursor = (i + 1) % MAX_DM;
      }
      dmAlive[i] = 1;
      dmCrit[i] = crit ? 1 : 0;
      dmEnemy[i] = eid;
      dmX[i] = x + (Math.random() - 0.5) * 10;
      dmY[i] = y - 10;
      dmVy[i] = crit ? -44 : -32;
      dmVal[i] = amt;
      dmLife[i] = crit ? 0.54 : 0.42;
    }

    function spawnPickup(kind, x, y, val) {
      const i = allocSlot(pkAlive, MAX_PK, pkCursor);
      if (i < 0) return;
      pkCursor = (i + 1) % MAX_PK;
      pkAlive[i] = 1;
      pkKind[i] = kind;
      pkMag[i] = 0;
      pkX[i] = Math.max(-ARENA_HALF + 32, Math.min(ARENA_HALF - 32, x));
      pkY[i] = Math.max(-ARENA_HALF + 32, Math.min(ARENA_HALF - 32, y));
      pkVal[i] = val || 1;
    }

    function spawnProj(kind, owner, x, y, vx, vy, r, dmg, pierce, life, evo, tx, ty) {
      const i = allocSlot(prAlive, MAX_PR, prCursor);
      if (i < 0) return -1;
      prCursor = (i + 1) % MAX_PR;
      const prism = (owner === 0 && hasRelic('ricochet_prism'));
      prAlive[i] = 1;
      prKind[i] = kind;
      prOwner[i] = owner;
      prEvo[i] = evo ? 1 : 0;
      prX[i] = x; prY[i] = y;
      prVx[i] = prism ? vx * 1.2 : vx;
      prVy[i] = prism ? vy * 1.2 : vy;
      prR[i] = r; prDmg[i] = dmg;
      prPierce[i] = prism ? (pierce + 2) : pierce;
      prLife[i] = life; prMaxLife[i] = life;
      prRot[i] = Math.atan2(vy, vx);
      prTx[i] = tx || 0; prTy[i] = ty || 0;
      prLastHit[i] = -1;
      return i;
    }

    function spawnEnemy(type, x, y, elite, marked) {
      const def = Data.ENEMIES[type];
      if (!def) return -1;
      if (!def.isBoss && !marked && state.activeEnemies >= maxActiveEnemies) return -1;
      const i = allocSlot(enAlive, MAX_EN, enCursor);
      if (i < 0) return -1;
      enCursor = (i + 1) % MAX_EN;

      const d = getDiff();
      const curve = Data.sampleDensity(state.time, isMobile, d, state.stage);
      const hpScale = def.isBoss ? (curve.hpMul / d.hpMul) * d.bossHpMul : curve.hpMul;
      const hpMul = elite ? 3.2 : 1;
      enAlive[i] = 1;
      enType[i] = type;
      enElite[i] = elite ? 1 : 0;
      enMarked[i] = marked ? 1 : 0;
      const rad = def.r * (elite ? 1.28 : 1);
      enX[i] = Math.max(-ARENA_HALF + rad, Math.min(ARENA_HALF - rad, x));
      enY[i] = Math.max(-ARENA_HALF + rad, Math.min(ARENA_HALF - rad, y));
      enVx[i] = 0; enVy[i] = 0;
      enMaxHp[i] = def.hp * hpScale * hpMul;
      enHp[i] = enMaxHp[i];
      enR[i] = rad;
      enFlash[i] = 0;
      enSlow[i] = 0;
      enState[i] = 0;
      enTimer[i] = 0.8 + Math.random() * 1.4;
      enEliteTimer[i] = 3.5 + Math.random() * 1.5;
      enDirX[i] = 1; enDirY[i] = 0;
      enAngle[i] = 0;
      state.activeEnemies++;
      if (def.isBoss) state.activeBoss = i;
      return i;
    }

    // ── Spatial Grid ──
    function cellIdx(x, y) {
      let cx = ((x + ARENA_HALF) / CELL) | 0;
      let cy = ((y + ARENA_HALF) / CELL) | 0;
      if (cx < 0) cx = 0; else if (cx >= GRID_W) cx = GRID_W - 1;
      if (cy < 0) cy = 0; else if (cy >= GRID_W) cy = GRID_W - 1;
      return cy * GRID_W + cx;
    }

    function rebuildGrid() {
      gridHead.fill(-1);
      for (let i = 0; i < MAX_EN; i++) {
        if (enAlive[i] === 0) continue;
        const c = cellIdx(enX[i], enY[i]);
        gridNext[i] = gridHead[c];
        gridHead[c] = i;
      }
    }

    function findNearestEnemy(x, y, maxDist, excludeIdx) {
      let best = -1;
      let bestD2 = maxDist * maxDist;
      const radCells = Math.min(12, Math.ceil(maxDist / CELL));
      const cx0 = Math.max(0, Math.min(GRID_W - 1, ((x + ARENA_HALF) / CELL) | 0));
      const cy0 = Math.max(0, Math.min(GRID_W - 1, ((y + ARENA_HALF) / CELL) | 0));
      const minX = Math.max(0, cx0 - radCells), maxX = Math.min(GRID_W - 1, cx0 + radCells);
      const minY = Math.max(0, cy0 - radCells), maxY = Math.min(GRID_W - 1, cy0 + radCells);
      for (let cy = minY; cy <= maxY; cy++) {
        const row = cy * GRID_W;
        for (let cx = minX; cx <= maxX; cx++) {
          let e = gridHead[row + cx];
          while (e !== -1) {
            if (e !== excludeIdx && enAlive[e]) {
              const dx = enX[e] - x, dy = enY[e] - y;
              const d2 = dx * dx + dy * dy;
              if (d2 < bestD2) { bestD2 = d2; best = e; }
            }
            e = gridNext[e];
          }
        }
      }
      return best;
    }

    function pushShake(amt) {
      if (silent || w.Solo.reducedMotion()) return;
      state.shake = Math.min(14, Math.max(state.shake, amt));
    }

    // ── Damage & Kills ──
    function damageEnemy(idx, baseDmg, kbX, kbY, isAoE, forceCrit, isChain) {
      if (!enAlive[idx]) return false;
      const def = Data.ENEMIES[enType[idx]];
      let dmg = baseDmg * dynamicDmgMul();

      if (enType[idx] === 6 && !isAoE) {
        const fx = Math.cos(enAngle[idx]), fy = Math.sin(enAngle[idx]);
        const dot = (kbX * fx + kbY * fy);
        if (dot < -0.1) dmg *= 0.45;
      }

      if (hasRelic('frostbite_touch')) {
        if (enSlow[idx] > 0) dmg *= 1.25;
        enSlow[idx] = Math.max(enSlow[idx], 1.5);
      }

      if (hasRelic('executioner_edge') && def.isBoss && enHp[idx] < enMaxHp[idx] * 0.30) {
        dmg *= 1.30;
      }

      const crit = forceCrit || (Math.random() < dynamicCritChance());
      if (crit) {
        dmg *= stats.critMul;
        if (hasRelic('vampiric_crits') && !isChain) {
          state.hp = Math.min(state.maxHp, state.hp + 2);
          state.skillCd = Math.max(0, state.skillCd - 0.25);
        }
      }

      enHp[idx] -= dmg;
      enFlash[idx] = 0.06;
      const kb = (1 - def.kbRes);
      enVx[idx] += kbX * kb;
      enVy[idx] += kbY * kb;

      addParticles(enX[idx], enY[idx], crit ? 4 : 2, crit ? 180 : 130, crit ? 1 : def.rC, crit ? 0.85 : def.gC, crit ? 0.25 : def.bC, 1);
      addDmgNum(enX[idx], enY[idx] - enR[idx] * 0.75, dmg, crit, idx);
      if (!silent) Data.Sfx.hit(crit);

      if (hasRelic('executioner_edge') && !def.isBoss && enHp[idx] > 0 && enHp[idx] < enMaxHp[idx] * 0.18) {
        enHp[idx] = 0;
      }

      if (enHp[idx] <= 0) {
        killEnemy(idx, isChain);
        return true;
      }
      return false;
    }

    function killEnemy(idx, isChain) {
      if (!enAlive[idx]) return;
      const type = enType[idx];
      const def = Data.ENEMIES[type];
      const x = enX[idx], y = enY[idx];
      const maxHp = enMaxHp[idx];
      const wasElite = enElite[idx] === 1;
      const wasMarked = enMarked[idx] === 1;
      enAlive[idx] = 0;
      enMarked[idx] = 0;
      state.activeEnemies--;
      state.kills++;
      const scoreMul = 1 + (state.endlessBonuses.greed || 0) * 0.10;
      state.score += Math.round((def.isBoss ? 2500 : (wasElite ? 180 : 12 + def.xp * 2)) * scoreMul);

      if (hasRelic('blood_engine')) {
        state.hp = Math.min(state.maxHp, state.hp + 1.5);
      }

      addParticles(x, y, def.isBoss ? 36 : (wasElite ? 16 : 6), def.isBoss ? 290 : 165, def.rC, def.gC, def.bC, 0);
      addDecal(0, x, y, def.isBoss ? 128 : (wasElite ? 68 : (34 + Math.random() * 20)));
      addCorpse(type, x, y, enR[idx] * (def.isBoss ? 4.9 : 4.5), enAngle[idx]);
      if (def.isBoss || wasElite) {
        addLight(x, y, def.isBoss ? 280 : 140, 0.35, def.rC, def.gC, def.bC);
        pushShake(def.isBoss ? 12 : 6);
        if (!silent && !w.Solo.reducedMotion()) state.hitStop = def.isBoss ? 0.055 : 0.032;
      }
      if (!silent) Data.Sfx.kill();

      // Chain Detonator relic: enemies explode on death (non-recursive)
      if (hasRelic('chain_detonator') && !isChain) {
        addZone(2, x, y, 12, 70, 0.22, 0, 0);
        applyAreaDamage(x, y, 70, Math.min(220, maxHp * 0.35), 90, false, true);
      }

      if (type === 3) {
        spawnEnemy(9, x - 14, y, false);
        spawnEnemy(9, x + 14, y, false);
      }
      if (type === 5) {
        addZone(2, x, y, 16, 76, 0.25, 0, 0);
        addLight(x, y, 150, 0.25, 1, 0.65, 0.15);
        if (!silent) Data.Sfx.explode(false);
        const dx = state.px - x, dy = state.py - y;
        if (dx * dx + dy * dy < 76 * 76) {
          const dmgMul = Data.sampleDensity(state.time, isMobile, getDiff(), state.stage).dmgMul;
          hurtPlayer(def.dmg * dmgMul);
        }
      }

      // Elite Hunt event progress
      if (wasMarked && state.event && state.event.kind === 'hunt') {
        state.event.left = Math.max(0, state.event.left - 1);
        if (state.event.left <= 0) {
          spawnPickup(4, x, y, 1);
          state.coins += Math.round(40 * stats.coinMul);
          state.event = null;
          if (cb.onBanner) cb.onBanner('ev_hunt_done');
        }
      }

      // Drops & Stage Progression
      if (def.isBoss) {
        if (state.activeBoss === idx) state.activeBoss = -1;
        spawnPickup(4, x, y, 1);
        for (let c = 0; c < 8; c++) {
          const a = (c / 8) * Math.PI * 2;
          spawnPickup(3, x + Math.cos(a) * 34, y + Math.sin(a) * 34, 9);
        }
        const isStageBoss = !def.isMiniBoss && !state.endless;
        if (type === 12 && !state.won) {
          state.won = true;
          if (cb.onBossWin) cb.onBossWin();
        } else {
          // Open stage gate for Stage 0 or Stage 1 main boss
          if (isStageBoss && state.stage < 2) {
            state.gate.active = true;
            state.gate.x = Math.max(-ARENA_HALF + 220, Math.min(ARENA_HALF - 220, x));
            state.gate.y = Math.max(-ARENA_HALF + 220, Math.min(ARENA_HALF - 220, y));
            if (cb.onBanner) cb.onBanner('gate_open');
          }
          // Offer 1-of-3 Boss Relic!
          offerRelicChoice();
        }
      } else if (wasElite) {
        spawnPickup(4, x, y, 1);
      } else {
        const tier = def.xp >= 9 ? 2 : (def.xp >= 6 ? 1 : 0);
        spawnPickup(tier, x, y, def.xp);
        if (Math.random() < 0.085) spawnPickup(3, x + 8, y - 6, 3);
      }
    }

    function hurtPlayer(rawDmg, attackerIdx) {
      if (state.invuln > 0 || state.over || state.shieldTimer > 0) return;

      // Kinetic Shield relic absorbs 1 hit every 12s
      if (hasRelic('kinetic_shield') && state.kineticShieldCd <= 0) {
        state.kineticShieldCd = 12;
        state.invuln = 0.8;
        addZone(1, state.px, state.py, 18, 180, 0.32, 0, 0);
        addLight(state.px, state.py, 220, 0.35, 0.35, 0.72, 1);
        applyAreaDamage(state.px, state.py, 180, 38, 340, false, true);
        if (!silent) Data.Sfx.pickup();
        return;
      }

      const effArmor = stats.armor + (hasRelic('turret_overclock') && state.stillTimer >= 1.0 ? 4 : 0);
      const dmg = Math.max(1, (rawDmg - effArmor) * stats.dmgTakenMul);
      state.hp -= dmg;
      state.invuln = 0.48;
      state.hitFlash = 0.06;
      pushShake(7);

      if (hasRelic('time_dilator')) {
        state.timeDilateTimer = 2.5;
      }
      if (hasRelic('titan_plating') && attackerIdx != null && attackerIdx >= 0 && enAlive[attackerIdx]) {
        damageEnemy(attackerIdx, 45, 0, 0, true, false, true);
      }

      if (!silent) {
        Data.Sfx.hurt();
        w.Solo.vibrate(18);
      }
      if (state.hp <= 0) {
        if (state.revivesLeft > 0) {
          state.revivesLeft--;
          state.hp = Math.max(25, Math.round(state.maxHp * 0.65));
          state.invuln = 2.4;
          state.hitFlash = 0.25;
          pushShake(12);
          addZone(1, state.px, state.py, 20, 260, 0.42, 0, 0);
          addLight(state.px, state.py, 320, 0.55, 1, 0.84, 0.22);
          applyAreaDamage(state.px, state.py, 260, 48, 380, false, true);
          if (!silent) Data.Sfx.levelUp();
          if (cb.onRevive) cb.onRevive(state.revivesLeft);
          return;
        }
        state.hp = 0;
        state.over = true;
        state.running = false;
        if (cb.onGameOver) cb.onGameOver();
      }
    }

    // ── Obstacle Circle-vs-AABB resolution ──
    let obsOutX = 0, obsOutY = 0;
    function resolveObstacles(x, y, r) {
      let nx = x, ny = y;
      for (let i = 0; i < obstacles.length; i++) {
        const o = obstacles[i];
        const cx = Math.max(o.x - o.hw, Math.min(nx, o.x + o.hw));
        const cy = Math.max(o.y - o.hh, Math.min(ny, o.y + o.hh));
        const dx = nx - cx, dy = ny - cy;
        const d2 = dx * dx + dy * dy;
        if (d2 < r * r) {
          if (d2 > 0.0001) {
            const d = Math.sqrt(d2);
            const push = r - d;
            nx += (dx / d) * push;
            ny += (dy / d) * push;
          } else {
            nx += r;
          }
        }
      }
      const lim = ARENA_HALF - r - 12;
      if (nx < -lim) nx = -lim; else if (nx > lim) nx = lim;
      if (ny < -lim) ny = -lim; else if (ny > lim) ny = lim;
      obsOutX = nx;
      obsOutY = ny;
    }

    // ── Hero Active Skills (8 unique) & Dash ──
    function triggerDash() {
      if (!state.running || state.paused || state.over || state.dashCd > 0) return false;
      const len = Math.hypot(state.inX, state.inY);
      if (len > 0.05) {
        state.dashDirX = state.inX / len;
        state.dashDirY = state.inY / len;
      } else {
        state.dashDirX = state.aimX;
        state.dashDirY = state.aimY;
      }
      state.dashCd = state.dashMaxCd;
      state.dashTimer = 0.16;
      state.invuln = Math.max(state.invuln, 0.24);
      addParticles(state.px, state.py, 10, 180, 0, 0.94, 1, 1);
      addLight(state.px, state.py, 140, 0.18, 0, 0.94, 1);
      if (hasRelic('dash_nova')) {
        addZone(7, state.px, state.py, 16, 135 * stats.areaMul, 0.30, 0, 0);
        applyAreaDamage(state.px, state.py, 135 * stats.areaMul, 42 + state.level * 2, 220, true, true);
      }
      if (!silent) Data.Sfx.dash();
      return true;
    }

    function triggerSkill() {
      if (!state.running || state.paused || state.over || state.skillCd > 0) return false;
      const h = Data.HEROES[state.heroIdx] || Data.HEROES[0];
      state.skillCd = state.skillMaxCd;
      const px = state.px, py = state.py;
      const area = stats.areaMul;
      const baseAng = Math.atan2(state.aimY, state.aimX);
      const lvBonus = 1 + state.level * 0.04;

      if (h.id === 'kira') {
        state.attackFlash = 0.28;
        // Phase Barrage: 12 piercing rail-bolts + 2.5s hyper fire-rate overdrive
        state.overdriveTimer = 2.6;
        for (let k = 0; k < 12; k++) {
          const a = baseAng + (k - 5.5) * 0.11;
          spawnProj(0, 0, px, py, Math.cos(a) * 820, Math.sin(a) * 820, 10, 42 * lvBonus, 5, 1.0, true);
        }
        addLight(px, py, 200, 0.3, 0, 0.94, 1);
      } else if (h.id === 'bram') {
        // Iron Bastion: 3.5s invuln shield + massive radial crush slam
        state.shieldTimer = 3.5;
        addZone(1, px, py, 24, 240 * area, 0.42, 0, 0);
        applyAreaDamage(px, py, 240 * area, 68 * lvBonus, 420, false, true);
        addLight(px, py, 280, 0.45, 1, 0.45, 0.18);
      } else if (h.id === 'vex') {
        // Arc Tempest: 8 chained lightning strikes around the arena
        let cx = px, cy = py, lastE = -1;
        for (let j = 0; j < 8; j++) {
          const e = findNearestEnemy(cx, cy, 420 * area, lastE);
          if (e < 0) break;
          const tx = enX[e], ty = enY[e];
          addSegment(cx, cy, tx, ty, 10, 0.32, 1, 0.88, 0.22);
          addZone(1, tx, ty, 14, 75 * area, 0.24, 0, 0);
          applyAreaDamage(tx, ty, 75 * area, 54 * lvBonus, 140, true, true);
          cx = tx; cy = ty; lastE = e;
        }
        addLight(px, py, 260, 0.35, 1, 0.88, 0.22);
      } else if (h.id === 'nyx') {
        // Phantom Cleave: blink forward 190px with invuln + guaranteed-crit rift slash
        const nx = px + Math.cos(baseAng) * 190;
        const ny = py + Math.sin(baseAng) * 190;
        resolveObstacles(nx, ny, 15);
        addSegment(px, py, obsOutX, obsOutY, 26, 0.28, 0.88, 0.28, 1);
        applyLineDamage(px, py, obsOutX, obsOutY, 44 * area, 76 * lvBonus, true);
        state.px = obsOutX; state.py = obsOutY;
        state.invuln = Math.max(state.invuln, 0.85);
        addLight(state.px, state.py, 220, 0.3, 0.88, 0.28, 1);
      } else if (h.id === 'kael') {
        // Orbital Salvo: 6 incendiary mortar shells around hero
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2 + Math.random() * 0.3;
          const dist = 110 + (s % 2) * 90;
          const tx = px + Math.cos(a) * dist, ty = py + Math.sin(a) * dist;
          const dur = 0.38;
          spawnProj(2, 0, px, py, (tx - px) / dur, (ty - py) / dur, 110 * area, 74 * lvBonus, 1, dur, true, tx, ty);
        }
        addLight(px, py, 240, 0.35, 1, 0.55, 0.12);
      } else if (h.id === 'freya') {
        // Glacial Prison: 320px cryo freeze wave (4s slow + shatter damage)
        const rad = 320 * area;
        addZone(7, px, py, 24, rad, 0.45, 0, 0);
        applyAreaDamage(px, py, rad, 56 * lvBonus, 180, true, true);
        for (let i = 0; i < MAX_EN; i++) {
          if (!enAlive[i]) continue;
          const dx = enX[i] - px, dy = enY[i] - py;
          if (dx * dx + dy * dy < rad * rad) enSlow[i] = Math.max(enSlow[i], 4.2);
        }
        addLight(px, py, 300, 0.4, 0.38, 0.85, 1);
      } else if (h.id === 'sable') {
        // Drone Swarm: deploy 3 heavy turrets + global XP magnet pull
        for (let s = 0; s < 3; s++) {
          const a = (s / 3) * Math.PI * 2;
          const tx = Math.max(-ARENA_HALF + 56, Math.min(ARENA_HALF - 56, px + Math.cos(a) * 68));
          const ty = Math.max(-ARENA_HALF + 56, Math.min(ARENA_HALF - 56, py + Math.sin(a) * 68));
          addZone(8, tx, ty, 22, 22, 9.0, 26 * lvBonus, 1);
        }
        for (let j = 0; j < MAX_PK; j++) if (pkAlive[j] && pkKind[j] <= 3) pkMag[j] = 1;
        addLight(px, py, 220, 0.35, 0.2, 0.92, 0.62);
      } else {
        // Orin — Blade Vortex: 6 giant ricocheting chakrams + 15% heal
        for (let s = 0; s < 6; s++) {
          const a = (s / 6) * Math.PI * 2;
          spawnProj(7, 0, px, py, Math.cos(a) * 580, Math.sin(a) * 580, 22 * area, 50 * lvBonus, 9, 2.2, true);
        }
        state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.15));
        addLight(px, py, 220, 0.35, 1, 0.28, 0.45);
      }

      if (hasRelic('overdrive_core')) {
        addZone(1, px, py, 20, 210 * area, 0.32, 0, 0);
        applyAreaDamage(px, py, 210 * area, 46 * lvBonus, 260, false, true);
      }
      pushShake(6);
      if (!silent) Data.Sfx.skill();
      return true;
    }

    function callBossEarly() {
      if (!state.running || state.paused || state.over) return false;
      if (state.endless || state.stageBossSpawned || state.activeBoss >= 0 || state.gate.active) return false;
      if (state.stageTime < 60) return false;
      state.stageBossSpawned = true;
      state.earlyBossBonus = true;
      recomputeStats();
      const bonusCoins = Math.round((30 + state.stage * 20) * stats.coinMul);
      state.coins += bonusCoins;
      state.score += 500;
      const stDef = Data.STAGES[state.stage] || Data.STAGES[0];
      spawnBoss(stDef.bossType);
      if (cb.onBanner) cb.onBanner('boss_called');
      return true;
    }

    function canCallBossEarly() {
      return state.running && !state.over && !state.endless && !state.stageBossSpawned &&
        state.activeBoss < 0 && !state.gate.active && state.stageTime >= 60;
    }

    // ── Weapons Firing (Lv 1..8, 16 Evolutions + Ascension) ──
    function onWeaponFired(px, py) {
      if (!hasRelic('double_echo')) return;
      state.fireCount++;
      if (state.fireCount >= 6) {
        state.fireCount = 0;
        const rad = 115 * stats.areaMul;
        addZone(1, px, py, 14, rad, 0.24, 0, 0);
        applyAreaDamage(px, py, rad, 24 + state.level * 1.4, 150, false, true);
      }
    }

    function updateWeapons(dt) {
      const px = state.px, py = state.py;
      const area = stats.areaMul;
      const cdScale = dynamicCdMul();

      // Helper for ascension bonus: evoLevel === 2 -> +45% dmg, 0.82 cd, +20% area
      // 0: Pulse Dart / Evo: Railstorm
      if (state.weapons[0] > 0) {
        const lv = state.weapons[0], ev = state.evolved[0], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[0] -= dt;
        if (state.wTimers[0] <= 0) {
          state.wTimers[0] = (evo ? (asc ? 0.115 : 0.14) : Math.max(0.18, 0.60 - lv * 0.052)) * cdScale;
          const target = findNearestEnemy(px, py, 580, -1);
          let dx = state.aimX, dy = state.aimY;
          if (target >= 0) {
            const tx = enX[target] - px, ty = enY[target] - py;
            const len = Math.hypot(tx, ty) || 1;
            dx = tx / len; dy = ty / len;
          }
          const shots = asc ? 3 : (evo ? 2 : (lv >= 5 ? 2 : 1));
          const dmg = (evo ? 44 : (14 + lv * 4.5)) * (asc ? 1.45 : 1);
          const pierce = asc ? 7 : (evo ? 5 : (lv >= 4 ? 2 : 1));
          const spd = evo ? 800 : 570;
          for (let s = 0; s < shots; s++) {
            const spread = shots === 1 ? 0 : ((s - (shots - 1) * 0.5) * 0.12);
            const c = Math.cos(spread), sn = Math.sin(spread);
            spawnProj(0, 0, px + dx * 16, py + dy * 16, (dx * c - dy * sn) * spd, (dx * sn + dy * c) * spd, evo ? 10 : 7, dmg, pierce, 1.1, evo);
          }
          addLight(px + dx * 20, py + dy * 20, evo ? 115 : 80, 0.09, 0, 0.94, 1);
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('dart', evo);
        }
      }

      // 1: Saw Ring / Evo: Grinder Halo
      if (state.weapons[1] > 0) {
        const lv = state.weapons[1], ev = state.evolved[1], evo = ev >= 1, asc = ev >= 2;
        state.sawAngle += dt * (asc ? 6.8 : (evo ? 5.8 : (2.7 + lv * 0.30)));
        const count = asc ? 7 : (evo ? 6 : Math.min(6, 1 + Math.ceil(lv * 0.65)));
        const orbitR = (evo ? 112 : (70 + lv * 5)) * area * (asc ? 1.12 : 1);
        const sawR = (evo ? 25 : (13 + lv * 1.4)) * area * (asc ? 1.15 : 1);
        state.wTimers[1] -= dt;
        if (state.wTimers[1] <= 0) {
          state.wTimers[1] = asc ? 0.115 : (evo ? 0.14 : 0.22);
          const dmg = (evo ? 36 : (10 + lv * 3.8)) * (asc ? 1.45 : 1);
          let hitAny = false;
          for (let s = 0; s < count; s++) {
            const a = state.sawAngle + (s / count) * Math.PI * 2;
            const sx = px + Math.cos(a) * orbitR;
            const sy = py + Math.sin(a) * orbitR;
            const e = findNearestEnemy(sx, sy, sawR + 24, -1);
            if (e >= 0) {
              const dx = enX[e] - px, dy = enY[e] - py;
              const d = Math.hypot(dx, dy) || 1;
              damageEnemy(e, dmg, (dx / d) * 185, (dy / d) * 185, true, false);
              hitAny = true;
            }
          }
          if (hitAny && !silent) Data.Sfx.weapon('saw', evo);
        }
      }

      // 2: Arc Coil / Evo: Tesla Tempest
      if (state.weapons[2] > 0) {
        const lv = state.weapons[2], ev = state.evolved[2], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[2] -= dt;
        if (state.wTimers[2] <= 0) {
          state.wTimers[2] = (evo ? (asc ? 0.50 : 0.62) : Math.max(0.68, 1.38 - lv * 0.085)) * cdScale;
          const jumps = asc ? 8 : (evo ? 6 : (2 + Math.ceil(lv * 0.55)));
          const dmg = (evo ? 52 : (15 + lv * 5.2)) * (asc ? 1.45 : 1);
          let curX = px, curY = py, lastE = -1;
          let fired = false;
          for (let j = 0; j < jumps; j++) {
            const e = findNearestEnemy(curX, curY, (evo ? 330 : 250) * area, lastE);
            if (e < 0) break;
            fired = true;
            const tx = enX[e], ty = enY[e];
            addSegment(curX, curY, tx, ty, asc ? 10 : (evo ? 8 : 5), 0.18, 1, 0.85, 0.25);
            addLight(tx, ty, evo ? 120 : 85, 0.16, 1, 0.85, 0.25);
            damageEnemy(e, dmg, 0, 0, true, false);
            if (evo) {
              const zR = (asc ? 68 : 54) * area;
              addZone(1, tx, ty, 12, zR, 0.18, 0, 0);
              applyAreaDamage(tx, ty, zR, dmg * 0.45, 70, false, true);
            }
            curX = tx; curY = ty; lastE = e;
          }
          if (fired) { onWeaponFired(px, py); if (!silent) Data.Sfx.weapon('arc', evo); }
        }
      }

      // 3: Rift Scythe / Evo: Eclipse Reaper
      if (state.weapons[3] > 0) {
        const lv = state.weapons[3], ev = state.evolved[3], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[3] -= dt;
        if (state.wTimers[3] <= 0) {
          state.wTimers[3] = (evo ? (asc ? 0.74 : 0.90) : Math.max(0.88, 1.58 - lv * 0.09)) * cdScale;
          const count = asc ? 3 : (evo ? 2 : (lv >= 5 ? 2 : 1));
          const dmg = (evo ? 58 : (19 + lv * 5.8)) * (asc ? 1.45 : 1);
          const spd = evo ? 530 : 445;
          for (let s = 0; s < count; s++) {
            const ang = Math.atan2(state.aimY, state.aimX) + (s / count) * Math.PI * 2;
            spawnProj(1, 0, px, py, Math.cos(ang) * spd, Math.sin(ang) * spd, (evo ? 27 : (16 + lv * 1.1)) * area * (asc ? 1.15 : 1), dmg, 99, 1.5, evo);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('scythe', evo);
        }
      }

      // 4: Slag Mortar / Evo: Hellfire Rain
      if (state.weapons[4] > 0) {
        const lv = state.weapons[4], ev = state.evolved[4], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[4] -= dt;
        if (state.wTimers[4] <= 0) {
          state.wTimers[4] = (evo ? (asc ? 0.78 : 0.95) : Math.max(1.05, 2.15 - lv * 0.14)) * cdScale;
          const count = asc ? 4 : (evo ? 3 : (lv >= 5 ? 2 : 1));
          const dmg = (evo ? 70 : (26 + lv * 8.5)) * (asc ? 1.45 : 1);
          for (let s = 0; s < count; s++) {
            const e = findNearestEnemy(px + (Math.random() - 0.5) * 200, py + (Math.random() - 0.5) * 200, 420, -1);
            const tx = e >= 0 ? enX[e] : px + (Math.random() - 0.5) * 320;
            const ty = e >= 0 ? enY[e] : py + (Math.random() - 0.5) * 320;
            const dur = 0.45;
            spawnProj(2, 0, px, py, (tx - px) / dur, (ty - py) / dur, (evo ? 98 : (64 + lv * 3.5)) * area * (asc ? 1.15 : 1), dmg, 1, dur, evo, tx, ty);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('mortar', evo);
        }
      }

      // 5: Pulse Nova / Evo: Supernova
      if (state.weapons[5] > 0) {
        const lv = state.weapons[5], ev = state.evolved[5], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[5] -= dt;
        if (state.wTimers[5] <= 0) {
          state.wTimers[5] = (evo ? (asc ? 0.95 : 1.18) : Math.max(1.10, 2.25 - lv * 0.14)) * cdScale;
          const rad = (evo ? 235 : (112 + lv * 14)) * area * (asc ? 1.18 : 1);
          const dmg = (evo ? 58 : (15 + lv * 6.2)) * (asc ? 1.45 : 1);
          addZone(1, px, py, 16, rad, 0.34, dmg, 0);
          if (evo) addZone(2, px, py, 24, rad * 0.68, 0.28, 0, 0);
          addLight(px, py, rad * 1.3, 0.28, 1, 0.18, 0.39);
          applyAreaDamage(px, py, rad, dmg, evo ? 380 : 285, false);
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('nova', evo);
        }
      }

      // 6: Prism Beam / Evo: Helios Sweeper
      if (state.weapons[6] > 0) {
        const lv = state.weapons[6], ev = state.evolved[6], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[6] -= dt;
        if (state.wTimers[6] <= 0) {
          state.wTimers[6] = (evo ? (asc ? 0.78 : 0.96) : Math.max(0.95, 1.95 - lv * 0.12)) * cdScale;
          const target = findNearestEnemy(px, py, 560, -1);
          const baseAng = target >= 0 ? Math.atan2(enY[target] - py, enX[target] - px) : Math.atan2(state.aimY, state.aimX);
          const beams = asc ? 3 : (evo ? 2 : 1);
          const len = (evo ? 620 : (350 + lv * 30)) * area;
          const dmg = (evo ? 68 : (22 + lv * 7.8)) * (asc ? 1.45 : 1);
          const w0 = (evo ? 26 : (12 + lv * 1.5)) * area * (asc ? 1.15 : 1);
          for (let b = 0; b < beams; b++) {
            const ang = baseAng + (beams === 1 ? 0 : (b - (beams - 1) * 0.5) * 0.24);
            const ex = px + Math.cos(ang) * len, ey = py + Math.sin(ang) * len;
            addSegment(px, py, ex, ey, w0, 0.24, evo ? 1 : 0.22, evo ? 0.85 : 0.78, evo ? 0.35 : 1);
            addLight(px + Math.cos(ang) * len * 0.5, py + Math.sin(ang) * len * 0.5, 180, 0.2, 0.22, 0.78, 1);
            applyLineDamage(px, py, ex, ey, w0 + 6, dmg, evo);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('laser', evo);
        }
      }

      // 7: Viper Drone / Evo: Swarm Carrier
      if (state.weapons[7] > 0) {
        const lv = state.weapons[7], ev = state.evolved[7], evo = ev >= 1, asc = ev >= 2;
        state.droneAngle += dt * (evo ? 2.8 : 2.1);
        state.wTimers[7] -= dt;
        if (state.wTimers[7] <= 0) {
          state.wTimers[7] = (evo ? (asc ? 0.14 : 0.18) : Math.max(0.20, 0.50 - lv * 0.038)) * cdScale;
          const drones = evo ? 2 : 1;
          const dmg = (evo ? 32 : (12 + lv * 3.8)) * (asc ? 1.45 : 1);
          let fired = false;
          for (let dIdx = 0; dIdx < drones; dIdx++) {
            const a = state.droneAngle + dIdx * Math.PI;
            const dx0 = px + Math.cos(a) * 62;
            const dy0 = py + Math.sin(a) * 62;
            const e = findNearestEnemy(dx0, dy0, 520, -1);
            if (e >= 0) {
              fired = true;
              const tx = enX[e] - dx0, ty = enY[e] - dy0;
              const d = Math.hypot(tx, ty) || 1;
              const shots = asc ? 2 : 1;
              for (let s = 0; s < shots; s++) {
                const sp = shots === 1 ? 0 : (s === 0 ? -0.1 : 0.1);
                const c = Math.cos(sp), sn = Math.sin(sp);
                const ux = (tx / d), uy = (ty / d);
                spawnProj(3, 0, dx0, dy0, (ux * c - uy * sn) * 650, (ux * sn + uy * c) * 650, evo ? 9 : 7, dmg, evo ? 2 : 1, 0.95, evo);
              }
              addLight(dx0, dy0, 75, 0.08, 0.2, 0.88, 0.6);
            }
          }
          if (fired) { onWeaponFired(px, py); if (!silent) Data.Sfx.weapon('drone', evo); }
        }
      }

      // 8: Cryo Shards / Evo: Absolute Zero
      if (state.weapons[8] > 0) {
        const lv = state.weapons[8], ev = state.evolved[8], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[8] -= dt;
        if (state.wTimers[8] <= 0) {
          state.wTimers[8] = (evo ? (asc ? 0.92 : 1.12) : Math.max(0.68, 1.28 - lv * 0.075)) * cdScale;
          const count = asc ? 18 : (evo ? 14 : (3 + Math.ceil(lv * 0.7)));
          const baseAng = Math.atan2(state.aimY, state.aimX);
          const dmg = (evo ? 34 : (10 + lv * 3.4)) * (asc ? 1.45 : 1);
          for (let s = 0; s < count; s++) {
            const a = evo ? (s / count) * Math.PI * 2 : baseAng + (s - (count - 1) * 0.5) * 0.16;
            spawnProj(4, 0, px, py, Math.cos(a) * 470, Math.sin(a) * 470, 8 * area, dmg, evo ? 4 : 1, 0.95, evo);
          }
          if (evo) addZone(7, px, py, 16, (asc ? 210 : 175) * area, 0.32, 0, 0);
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('frost', evo);
        }
      }

      // 9: Acid Flask / Evo: Plague Vat
      if (state.weapons[9] > 0) {
        const lv = state.weapons[9], ev = state.evolved[9], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[9] -= dt;
        if (state.wTimers[9] <= 0) {
          state.wTimers[9] = (evo ? (asc ? 1.05 : 1.30) : Math.max(1.25, 2.35 - lv * 0.13)) * cdScale;
          const count = asc ? 4 : (evo ? 3 : (lv >= 5 ? 2 : 1));
          const rad = (evo ? 115 : (52 + lv * 7)) * area * (asc ? 1.15 : 1);
          const dmg = (evo ? 28 : (7 + lv * 3.0)) * (asc ? 1.45 : 1);
          for (let s = 0; s < count; s++) {
            const ang = Math.random() * Math.PI * 2;
            const dist = 70 + Math.random() * 160;
            const tx = Math.max(-ARENA_HALF + 60, Math.min(ARENA_HALF - 60, px + Math.cos(ang) * dist));
            const ty = Math.max(-ARENA_HALF + 60, Math.min(ARENA_HALF - 60, py + Math.sin(ang) * dist));
            addZone(0, tx, ty, rad, rad, evo ? 5.6 : (3.8 + lv * 0.3), dmg, evo ? 1 : 0);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('acid', evo);
        }
      }

      // 10: Pyro Jet / Evo: Solar Flare
      if (state.weapons[10] > 0) {
        const lv = state.weapons[10], ev = state.evolved[10], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[10] -= dt;
        if (state.wTimers[10] <= 0) {
          state.wTimers[10] = (evo ? (asc ? 0.075 : 0.09) : Math.max(0.09, 0.18 - lv * 0.011)) * cdScale;
          const baseAng = Math.atan2(state.aimY, state.aimX);
          const jets = asc ? 4 : (evo ? 3 : 1);
          const dmg = (evo ? 25 : (8 + lv * 2.8)) * (asc ? 1.45 : 1);
          for (let j = 0; j < jets; j++) {
            const a = baseAng + (jets > 1 ? (j / jets) * Math.PI * 2 : 0) + (Math.random() - 0.5) * 0.32;
            const spd = (evo ? 400 : 325) + Math.random() * 60;
            spawnProj(6, 0, px + Math.cos(a) * 18, py + Math.sin(a) * 18, Math.cos(a) * spd, Math.sin(a) * spd, (evo ? 25 : (13 + lv * 1.5)) * area * (asc ? 1.15 : 1), dmg, 6, evo ? 0.55 : 0.42, evo);
          }
          addLight(px + Math.cos(baseAng) * 42, py + Math.sin(baseAng) * 42, evo ? 150 : 100, 0.12, 1, 0.48, 0.14);
          if (!silent) Data.Sfx.weapon('flame', evo);
        }
      }

      // 11: Ricochet Disc / Evo: Hyper Chakram
      if (state.weapons[11] > 0) {
        const lv = state.weapons[11], ev = state.evolved[11], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[11] -= dt;
        if (state.wTimers[11] <= 0) {
          state.wTimers[11] = (evo ? (asc ? 0.58 : 0.72) : Math.max(0.68, 1.32 - lv * 0.08)) * cdScale;
          const count = asc ? 4 : (evo ? 3 : (lv >= 5 ? 2 : 1));
          const dmg = (evo ? 48 : (16 + lv * 5.2)) * (asc ? 1.45 : 1);
          const bounces = asc ? 13 : (evo ? 10 : (3 + Math.ceil(lv * 0.7)));
          const spd = evo ? 630 : 485;
          const target = findNearestEnemy(px, py, 540, -1);
          const baseAng = target >= 0 ? Math.atan2(enY[target] - py, enX[target] - px) : Math.atan2(state.aimY, state.aimX);
          for (let s = 0; s < count; s++) {
            const a = baseAng + (s - (count - 1) * 0.5) * 0.28;
            spawnProj(7, 0, px, py, Math.cos(a) * spd, Math.sin(a) * spd, (evo ? 20 : 14) * area * (asc ? 1.15 : 1), dmg, bounces, evo ? 2.4 : 1.7, evo);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('chakram', evo);
        }
      }

      // 12: Prox Mines / Evo: Cluster Field
      if (state.weapons[12] > 0) {
        const lv = state.weapons[12], ev = state.evolved[12], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[12] -= dt;
        if (state.wTimers[12] <= 0) {
          state.wTimers[12] = (evo ? (asc ? 0.92 : 1.15) : Math.max(1.15, 2.30 - lv * 0.14)) * cdScale;
          const count = asc ? 3 : (evo ? 2 : (lv >= 5 ? 2 : 1));
          const blastR = (evo ? 130 : (78 + lv * 7)) * area * (asc ? 1.15 : 1);
          const dmg = (evo ? 78 : (28 + lv * 9.5)) * (asc ? 1.45 : 1);
          for (let s = 0; s < count; s++) {
            const a = Math.random() * Math.PI * 2;
            const d = 24 + Math.random() * 48;
            const mx = Math.max(-ARENA_HALF + 48, Math.min(ARENA_HALF - 48, px + Math.cos(a) * d));
            const my = Math.max(-ARENA_HALF + 48, Math.min(ARENA_HALF - 48, py + Math.sin(a) * d));
            addZone(5, mx, my, 36 * area, blastR, 12.0, dmg, evo ? 1 : 0);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('mine', evo);
        }
      }

      // 13: Rail Lance / Evo: Valkyrie Pike
      if (state.weapons[13] > 0) {
        const lv = state.weapons[13], ev = state.evolved[13], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[13] -= dt;
        if (state.wTimers[13] <= 0) {
          state.wTimers[13] = (evo ? (asc ? 0.68 : 0.85) : Math.max(0.82, 1.58 - lv * 0.095)) * cdScale;
          const target = findNearestEnemy(px, py, 640, -1);
          const baseAng = target >= 0 ? Math.atan2(enY[target] - py, enX[target] - px) : Math.atan2(state.aimY, state.aimX);
          const count = asc ? 4 : (evo ? 3 : (lv >= 6 ? 2 : 1));
          const dmg = (evo ? 62 : (24 + lv * 7.8)) * (asc ? 1.45 : 1);
          const spd = evo ? 940 : 760;
          for (let s = 0; s < count; s++) {
            const a = baseAng + (s - (count - 1) * 0.5) * 0.14;
            spawnProj(8, 0, px + Math.cos(a) * 18, py + Math.sin(a) * 18, Math.cos(a) * spd, Math.sin(a) * spd, (evo ? 14 : 10) * area, dmg, evo ? 99 : (4 + lv * 2), 1.0, evo);
          }
          addLight(px + Math.cos(baseAng) * 28, py + Math.sin(baseAng) * 28, 120, 0.12, 1, 0.9, 0.5);
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('spear', evo);
        }
      }

      // 14: Gravity Well / Evo: Black Hole
      if (state.weapons[14] > 0) {
        const lv = state.weapons[14], ev = state.evolved[14], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[14] -= dt;
        if (state.wTimers[14] <= 0) {
          state.wTimers[14] = (evo ? (asc ? 1.95 : 2.4) : Math.max(1.9, 3.45 - lv * 0.18)) * cdScale;
          const e = findNearestEnemy(px, py, 380, -1);
          const tx = e >= 0 ? enX[e] : px + state.aimX * 150;
          const ty = e >= 0 ? enY[e] : py + state.aimY * 150;
          const rad = (evo ? 160 : (84 + lv * 10)) * area * (asc ? 1.18 : 1);
          const dmg = (evo ? 29 : (9 + lv * 3.0)) * (asc ? 1.45 : 1);
          addZone(6, tx, ty, rad, rad, evo ? 4.4 : (2.6 + lv * 0.25), dmg, evo ? 1 : 0);
          addLight(tx, ty, rad * 1.4, 0.35, 0.65, 0.32, 1);
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('vortex', evo);
        }
      }

      // 15: Auto Sentry / Evo: Gatling Bastion
      if (state.weapons[15] > 0) {
        const lv = state.weapons[15], ev = state.evolved[15], evo = ev >= 1, asc = ev >= 2;
        state.wTimers[15] -= dt;
        if (state.wTimers[15] <= 0) {
          state.wTimers[15] = (evo ? (asc ? 3.1 : 3.8) : Math.max(2.8, 5.4 - lv * 0.32)) * cdScale;
          const count = asc ? 3 : (evo ? 2 : 1);
          const dmg = (evo ? 32 : (11 + lv * 3.8)) * (asc ? 1.45 : 1);
          for (let s = 0; s < count; s++) {
            const ang = Math.atan2(state.aimY, state.aimX) + (s - (count - 1) * 0.5) * 0.85;
            const tx = Math.max(-ARENA_HALF + 56, Math.min(ARENA_HALF - 56, px + Math.cos(ang) * 58));
            const ty = Math.max(-ARENA_HALF + 56, Math.min(ARENA_HALF - 56, py + Math.sin(ang) * 58));
            addZone(8, tx, ty, 22, 22, evo ? 8.8 : (5.5 + lv * 0.45), dmg, evo ? 1 : 0);
          }
          onWeaponFired(px, py);
          if (!silent) Data.Sfx.weapon('turret', evo);
        }
      }
    }

    function applyAreaDamage(x, y, rad, dmg, kbForce, chill, isChain) {
      const rc = Math.ceil(rad / CELL) + 1;
      const cx0 = ((x + ARENA_HALF) / CELL) | 0;
      const cy0 = ((y + ARENA_HALF) / CELL) | 0;
      const minX = Math.max(0, cx0 - rc), maxX = Math.min(GRID_W - 1, cx0 + rc);
      const minY = Math.max(0, cy0 - rc), maxY = Math.min(GRID_W - 1, cy0 + rc);
      for (let cy = minY; cy <= maxY; cy++) {
        const row = cy * GRID_W;
        for (let cx = minX; cx <= maxX; cx++) {
          let e = gridHead[row + cx];
          while (e !== -1) {
            const next = gridNext[e];
            if (enAlive[e]) {
              const dx = enX[e] - x, dy = enY[e] - y;
              const d2 = dx * dx + dy * dy;
              const rr = rad + enR[e];
              if (d2 < rr * rr) {
                const d = Math.sqrt(d2) || 1;
                if (chill) enSlow[e] = Math.max(enSlow[e], 2.2);
                damageEnemy(e, dmg, (dx / d) * kbForce, (dy / d) * kbForce, true, false, isChain);
              }
            }
            e = next;
          }
        }
      }
    }

    function applyLineDamage(x1, y1, x2, y2, width, dmg, forceCrit) {
      const dx = x2 - x1, dy = y2 - y1;
      const l2 = dx * dx + dy * dy || 1;
      const invL = 1 / Math.sqrt(l2);
      for (let i = 0; i < MAX_EN; i++) {
        if (!enAlive[i]) continue;
        const t = Math.max(0, Math.min(1, ((enX[i] - x1) * dx + (enY[i] - y1) * dy) / l2));
        const lx = x1 + t * dx, ly = y1 + t * dy;
        const ddx = enX[i] - lx, ddy = enY[i] - ly;
        const rr = width + enR[i];
        if (ddx * ddx + ddy * ddy < rr * rr) {
          damageEnemy(i, dmg, dx * invL * 90, dy * invL * 90, true, !!forceCrit);
        }
      }
    }

    // ── Stage Hazards (Rooftops Lightning, Metro Train, Harbour Crane & Ice) ──
    function updateHazards(dt) {
      const d = getDiff();
      const ar = state.arenaId;

      // Metro Train active update
      if (state.train.state === 1) {
        state.train.timer -= dt;
        if (state.train.timer <= 0) {
          state.train.state = 2;
          state.train.x = state.train.dir > 0 ? (-ARENA_HALF - 420) : (ARENA_HALF + 420);
          pushShake(9);
          if (!silent) Data.Sfx.explode(true);
        }
      } else if (state.train.state === 2) {
        state.train.x += state.train.dir * 2100 * dt;
        const ty = state.train.y;
        const tx = state.train.x;
        // Hit player
        if (Math.abs(state.py - ty) < 54 && Math.abs(state.px - tx) < 320) {
          hurtPlayer(32 * d.hazardMul);
        }
        // Crush enemies on track
        for (let i = 0; i < MAX_EN; i++) {
          if (!enAlive[i] || Data.ENEMIES[enType[i]].isBoss) continue;
          if (Math.abs(enY[i] - ty) < 56 && Math.abs(enX[i] - tx) < 330) {
            damageEnemy(i, 420, 0, (enY[i] < ty ? -350 : 350), true, false, true);
          }
        }
        if ((state.train.dir > 0 && tx > ARENA_HALF + 520) || (state.train.dir < 0 && tx < -ARENA_HALF - 520)) {
          state.train.state = 0;
        }
      }

      state.hazardTimer -= dt;
      if (state.hazardTimer > 0) return;

      if (ar === 'rooftops') {
        state.hazardTimer = Math.max(7, 13.5 / d.hazardMul);
        const count = d.patternTier >= 1 ? 3 : 2;
        for (let k = 0; k < count; k++) {
          const a = Math.random() * Math.PI * 2;
          const dist = k === 0 ? 40 : (130 + Math.random() * 140);
          const hx = Math.max(-ARENA_HALF + 120, Math.min(ARENA_HALF - 120, state.px + Math.cos(a) * dist));
          const hy = Math.max(-ARENA_HALF + 120, Math.min(ARENA_HALF - 120, state.py + Math.sin(a) * dist));
          addZone(9, hx, hy, 12, 92, 1.35, 22 * d.hazardMul, 0);
        }
        if (cb.onBanner && state.stageTime > 15 && state.activeBoss < 0 && !state.event) {
          cb.onBanner('haz_lightning');
        }
      } else if (ar === 'metro') {
        state.hazardTimer = Math.max(9.5, 16 / d.hazardMul);
        if (state.train.state === 0) {
          state.train.state = 1;
          state.train.timer = 2.2;
          state.train.dir = Math.random() < 0.5 ? 1 : -1;
          state.train.y = Math.max(-ARENA_HALF + 160, Math.min(ARENA_HALF - 160, state.py + (Math.random() - 0.5) * 140));
          if (!silent) Data.Sfx.bossWarn();
          if (cb.onBanner) cb.onBanner('haz_train');
        }
      } else if (ar === 'harbour') {
        state.hazardTimer = Math.max(7.5, 13 / d.hazardMul);
        const count = d.patternTier >= 1 ? 2 : 1;
        for (let k = 0; k < count; k++) {
          const hx = Math.max(-ARENA_HALF + 150, Math.min(ARENA_HALF - 150, state.px + (Math.random() - 0.5) * 160));
          const hy = Math.max(-ARENA_HALF + 150, Math.min(ARENA_HALF - 150, state.py + (Math.random() - 0.5) * 160));
          addZone(10, hx, hy, 18, 132, 1.5, 28 * d.hazardMul, 0);
        }
        if (cb.onBanner && state.activeBoss < 0 && !state.event) {
          cb.onBanner('haz_crane');
        }
      }
    }

    // ── Mid-Stage Events (Elite Hunt, Defend Beacon, Cursed Altar, Supply Drop) ──
    function startMidEvent() {
      const kinds = ['hunt', 'beacon', 'altar', 'supply'];
      const kind = kinds[state.eventCounter % kinds.length];
      state.eventCounter++;
      const a = Math.random() * Math.PI * 2;
      const dist = 250 + Math.random() * 90;
      const ex = Math.max(-ARENA_HALF + 180, Math.min(ARENA_HALF - 180, state.px + Math.cos(a) * dist));
      const ey = Math.max(-ARENA_HALF + 180, Math.min(ARENA_HALF - 180, state.py + Math.sin(a) * dist));

      if (kind === 'hunt') {
        const count = getDiff().patternTier >= 1 ? 3 : 2;
        const pool = [1, 4, 6, 13, 14];
        let spawned = 0;
        for (let k = 0; k < count; k++) {
          const ea = a + (k - 0.5) * 0.9;
          const tp = pool[(Math.random() * pool.length) | 0];
          if (spawnEnemy(tp, state.px + Math.cos(ea) * 420, state.py + Math.sin(ea) * 420, true, true) >= 0) {
            spawned++;
          }
        }
        if (spawned === 0) return;
        state.event = { kind: 'hunt', x: ex, y: ey, r: 0, progress: 0, target: spawned, timer: 48, left: spawned };
        if (cb.onBanner) cb.onBanner('ev_hunt');
      } else if (kind === 'beacon') {
        state.event = { kind: 'beacon', x: ex, y: ey, r: 118, progress: 0, target: 10, timer: 42, left: 0 };
        for (let k = 0; k < 10; k++) {
          const ea = (k / 10) * Math.PI * 2;
          spawnEnemy(k % 2 === 0 ? 0 : 4, ex + Math.cos(ea) * 240, ey + Math.sin(ea) * 240, false);
        }
        if (cb.onBanner) cb.onBanner('ev_beacon');
      } else if (kind === 'altar') {
        state.event = { kind: 'altar', x: ex, y: ey, r: 48, progress: 0, target: 1, timer: 36, left: 0 };
        if (cb.onBanner) cb.onBanner('ev_altar');
      } else {
        state.event = { kind: 'supply', x: ex, y: ey, r: 68, progress: 0, target: 2.4, timer: 34, left: 0 };
        for (let k = 0; k < 8; k++) {
          const ea = (k / 8) * Math.PI * 2;
          spawnEnemy(k % 3 === 0 ? 5 : 0, ex + Math.cos(ea) * 120, ey + Math.sin(ea) * 120, false);
        }
        addZone(9, ex, ey, 14, 90, 1.5, 18 * getDiff().hazardMul, 0);
        if (cb.onBanner) cb.onBanner('ev_supply');
      }
    }

    function updateEvents(dt) {
      if (state.gate.active) return;

      if (!state.event) {
        if (state.activeBoss < 0 && (!state.stageBossSpawned || state.endless)) {
          state.eventTimer -= dt;
          if (state.eventTimer <= 0) {
            state.eventTimer = 68;
            startMidEvent();
          }
        }
        return;
      }

      const ev = state.event;
      ev.timer -= dt;
      if (ev.timer <= 0) {
        if (ev.kind === 'hunt') {
          for (let i = 0; i < MAX_EN; i++) enMarked[i] = 0;
        }
        state.event = null;
        return;
      }

      const dx = state.px - ev.x, dy = state.py - ev.y;
      const dist2 = dx * dx + dy * dy;

      if (ev.kind === 'beacon') {
        if (dist2 < ev.r * ev.r) {
          ev.progress += dt;
          if (ev.progress >= ev.target) {
            addZone(1, ev.x, ev.y, 20, 280, 0.4, 0, 0);
            applyAreaDamage(ev.x, ev.y, 280, 85, 360, false, true);
            state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.25));
            spawnPickup(4, ev.x, ev.y, 1);
            for (let k = 0; k < 6; k++) {
              const a = (k / 6) * Math.PI * 2;
              spawnPickup(2, ev.x + Math.cos(a) * 44, ev.y + Math.sin(a) * 44, 14);
            }
            state.event = null;
            if (!silent) Data.Sfx.levelUp();
            if (cb.onBanner) cb.onBanner('ev_beacon_done');
          }
        } else {
          ev.progress = Math.max(0, ev.progress - dt * 0.25);
        }
      } else if (ev.kind === 'altar') {
        if (dist2 < ev.r * ev.r) {
          state.event = null;
          offerAltarChoice();
        }
      } else if (ev.kind === 'supply') {
        if (dist2 < ev.r * ev.r) {
          ev.progress += dt;
          if (ev.progress >= ev.target) {
            state.coins += Math.round(45 * stats.coinMul);
            state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.25));
            for (let j = 0; j < MAX_PK; j++) if (pkAlive[j] && pkKind[j] <= 3) pkMag[j] = 1;
            openChest();
            state.event = null;
            if (cb.onBanner) cb.onBanner('ev_supply_done');
          }
        }
      }
    }

    // ── Wave Director ──
    function updateSpawning(dt) {
      const d = getDiff();
      const stDef = Data.STAGES[state.stage] || Data.STAGES[0];

      // Stage bosses & mini-bosses
      if (!state.endless) {
        if (!state.miniBossSpawned && state.stageTime >= 135 && !state.stageBossSpawned && state.stage >= 1) {
          state.miniBossSpawned = true;
          spawnBoss(stDef.miniBossType);
        }
        if (!state.stageBossSpawned && state.stageTime >= stDef.duration) {
          state.stageBossSpawned = true;
          spawnBoss(stDef.bossType);
        }
      } else {
        state.endlessBossTimer -= dt;
        if (state.endlessBossTimer <= 0 && state.activeBoss < 0) {
          state.endlessBossTimer = 165;
          const bossPool = [10, 11, 12, 16, 17];
          spawnBoss(bossPool[(Math.random() * bossPool.length) | 0]);
        }
      }

      // Periodic world pickups
      state.pickupTimer -= dt;
      if (state.pickupTimer <= 0) {
        state.pickupTimer = 28 + Math.random() * 14;
        const a = Math.random() * Math.PI * 2;
        const dist = 260 + Math.random() * 240;
        const r = Math.random();
        const kind = r < 0.35 ? 7 : (r < 0.68 ? 5 : 6);
        spawnPickup(kind, state.px + Math.cos(a) * dist, state.py + Math.sin(a) * dist, 1);
      }

      // Elite spawns scaled by difficulty
      state.eliteTimer -= dt;
      if (state.eliteTimer <= 0) {
        state.eliteTimer = Math.max(16, (44 - (state.time / 60) * 2.0) / d.eliteMul);
        const a = Math.random() * Math.PI * 2;
        const pool = state.stage === 0 ? [1, 3, 4] : (state.stage === 1 ? [1, 4, 6, 13] : [1, 4, 6, 13, 14, 15]);
        const tp = pool[(Math.random() * pool.length) | 0];
        const eDist = edgeSpawnDist(a, 90);
        spawnEnemy(tp, state.px + Math.cos(a) * eDist, state.py + Math.sin(a) * eDist, true);
      }

      // Regular horde spawning
      const curve = Data.sampleDensity(state.time, isMobile, d, state.stage);
      state.spawnBudget += curve.rate * dt;
      const cap = Math.min(maxActiveEnemies, curve.maxAlive);
      if (state.spawnBudget >= 6 && state.activeEnemies < cap) {
        const wts = curve.weights;
        let wSum = 0;
        for (let k = 0; k < wts.length; k++) wSum += wts[k];

        let packs = 0;
        while (state.spawnBudget >= 6 && state.activeEnemies < cap && packs < 4) {
          const wantPack = Math.min(12, 6 + ((Math.random() * 7) | 0));
          const count = Math.min(wantPack, Math.floor(state.spawnBudget), cap - state.activeEnemies);
          if (count < 6 && state.activeEnemies + count < cap) break;
          state.spawnBudget -= count;
          packs++;

          let r = Math.random() * wSum;
          let mainIdx = 0;
          for (let k = 0; k < wts.length; k++) {
            r -= wts[k];
            if (r <= 0) { mainIdx = k; break; }
          }
          const mainTp = Data.SPAWN_TYPES[mainIdx] != null ? Data.SPAWN_TYPES[mainIdx] : 0;
          const baseA = Math.random() * Math.PI * 2;
          const baseDist = edgeSpawnDist(baseA, 70) + Math.random() * 110;
          const cx0 = state.px + Math.cos(baseA) * baseDist;
          const cy0 = state.py + Math.sin(baseA) * baseDist;

          for (let b = 0; b < count; b++) {
            if (state.activeEnemies >= cap) break;
            const oa = (b / Math.max(1, count)) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
            const or = 20 + Math.random() * 58;
            const tp = (b < 2 || mainTp === 0 || mainTp === 9) ? mainTp : (Math.random() < 0.72 ? mainTp : (Math.random() < 0.5 ? 0 : 9));
            spawnEnemy(tp, cx0 + Math.cos(oa) * or, cy0 + Math.sin(oa) * or, false);
          }
        }
      }
    }

    function spawnBoss(type) {
      const a = Math.random() * Math.PI * 2;
      const bDist = Math.min(540, edgeSpawnDist(a, 50));
      spawnEnemy(type, state.px + Math.cos(a) * bDist, state.py + Math.sin(a) * bDist, false);
      if (!silent) Data.Sfx.bossWarn();
      pushShake(10);
      if (cb.onBossSpawn) cb.onBossSpawn(Data.ENEMIES[type]);
    }

    // ── Level Up, Upgrades, Relics & Cursed Altar ──
    function gainXp(amount) {
      state.xp += amount * stats.xpMul;
      while (state.xp >= state.xpNext && !state.pendingChoices) {
        state.xp -= state.xpNext;
        state.level++;
        state.xpNext = Math.round(12 + state.level * 10 + Math.pow(state.level, 1.74) * 3.0);
        if (!silent) Data.Sfx.levelUp();
        const choices = buildUpgradeChoices();
        state.pendingChoices = choices;
        state.pendingKind = 'upgrade';
        state.paused = true;
        if (cb.onLevelUp) cb.onLevelUp(choices, 'upgrade');
        break;
      }
    }

    function buildUpgradeChoices() {
      const candidates = [];
      const maxLv = Data.WEAPON_MAX_LV;
      // 1. Evolutions & Ascensions (high priority!)
      for (let i = 0; i < Data.WEAPONS.length; i++) {
        const wp = Data.WEAPONS[i];
        if (state.weapons[i] >= maxLv && state.evolved[i] === 0 && wp.evoPassive) {
          const ps = Data.byId(Data.PASSIVES, wp.evoPassive);
          if (ps && state.passives[ps.idx] >= 1) {
            candidates.push({ kind: 'evo', idx: i, weight: 100 });
          }
        } else if (state.evolved[i] === 1) {
          candidates.push({ kind: 'asc', idx: i, weight: 75 });
        }
      }
      // 2. Weapons (Lv 1..8, limit 6 weapons)
      const numW = Data.WEAPONS.length;
      let ownedW = 0;
      for (let i = 0; i < numW; i++) if (state.weapons[i] > 0) ownedW++;
      for (let i = 0; i < numW; i++) {
        if (state.weapons[i] > 0 && state.weapons[i] < maxLv) {
          candidates.push({ kind: 'weapon', idx: i, weight: 22 });
        } else if (state.weapons[i] === 0 && ownedW < 6) {
          candidates.push({ kind: 'weapon', idx: i, weight: 10 });
        }
      }
      // 3. Passives (Lv 1..5, limit 6 passives)
      let ownedP = 0;
      for (let i = 0; i < 8; i++) if (state.passives[i] > 0) ownedP++;
      for (let i = 0; i < 8; i++) {
        if (state.passives[i] > 0 && state.passives[i] < 5) {
          candidates.push({ kind: 'passive', idx: i, weight: 18 });
        } else if (state.passives[i] === 0 && ownedP < 6) {
          candidates.push({ kind: 'passive', idx: i, weight: 11 });
        }
      }

      const picked = [];
      while (picked.length < 3 && candidates.length > 0) {
        let total = 0;
        for (let i = 0; i < candidates.length; i++) total += candidates[i].weight;
        let r = Math.random() * total;
        let pickIdx = 0;
        for (let i = 0; i < candidates.length; i++) {
          r -= candidates[i].weight;
          if (r <= 0) { pickIdx = i; break; }
        }
        picked.push(candidates.splice(pickIdx, 1)[0]);
      }

      // 4. Pad with Endless Bonuses so choice list is NEVER empty!
      if (picked.length < 3) {
        const ebPool = Data.ENDLESS_BONUSES.slice();
        while (picked.length < 3 && ebPool.length > 0) {
          const ri = (Math.random() * ebPool.length) | 0;
          const eb = ebPool.splice(ri, 1)[0];
          picked.push({ kind: 'endless', id: eb.id, weight: 1 });
        }
      }
      return picked;
    }

    function offerRelicChoice() {
      if (state.pendingChoices) return;
      const pool = Data.RELICS.filter((r) => !state.relicSet[r.id]);
      if (!pool.length) return;
      const picked = [];
      while (picked.length < 3 && pool.length > 0) {
        const ri = (Math.random() * pool.length) | 0;
        picked.push({ kind: 'relic', id: pool.splice(ri, 1)[0].id });
      }
      state.pendingChoices = picked;
      state.pendingKind = 'relic';
      state.paused = true;
      if (cb.onLevelUp) cb.onLevelUp(picked, 'relic');
    }

    function offerAltarChoice() {
      if (state.pendingChoices) return;
      const pool = Data.CURSED_PACTS.filter((p) => !state.pacts[p.id]);
      if (!pool.length) return;
      const picked = [];
      while (picked.length < 2 && pool.length > 0) {
        const ri = (Math.random() * pool.length) | 0;
        picked.push({ kind: 'pact', id: pool.splice(ri, 1)[0].id });
      }
      picked.push({ kind: 'decline', id: 'decline' });
      state.pendingChoices = picked;
      state.pendingKind = 'altar';
      state.paused = true;
      if (cb.onLevelUp) cb.onLevelUp(picked, 'altar');
    }

    function applyChoice(choiceIdx) {
      if (!state.pendingChoices || !state.pendingChoices[choiceIdx]) return false;
      const c = state.pendingChoices[choiceIdx];
      if (c.kind === 'evo') {
        state.evolved[c.idx] = 1;
      } else if (c.kind === 'asc') {
        state.evolved[c.idx] = 2;
      } else if (c.kind === 'weapon') {
        state.weapons[c.idx] = Math.min(Data.WEAPON_MAX_LV, state.weapons[c.idx] + 1);
      } else if (c.kind === 'passive') {
        state.passives[c.idx] = Math.min(5, state.passives[c.idx] + 1);
      } else if (c.kind === 'relic') {
        if (!state.relicSet[c.id]) {
          state.relicSet[c.id] = 1;
          state.relics.push(c.id);
        }
      } else if (c.kind === 'pact') {
        state.pacts[c.id] = 1;
      } else if (c.kind === 'endless') {
        state.endlessBonuses[c.id] = (state.endlessBonuses[c.id] || 0) + 1;
        if (c.id === 'vital') state.hp = Math.min(state.maxHp, state.hp + Math.round(state.maxHp * 0.35));
        if (c.id === 'greed') state.coins += Math.round(35 * stats.coinMul);
      }
      recomputeStats();
      state.pendingChoices = null;
      state.pendingKind = 'upgrade';
      state.paused = false;
      return true;
    }

    function rerollChoices() {
      if (!state.pendingChoices || state.rerollsLeft <= 0 || state.pendingKind !== 'upgrade') return null;
      state.rerollsLeft--;
      const next = buildUpgradeChoices();
      if (next.length > 0) state.pendingChoices = next;
      return state.pendingChoices;
    }

    function openChest() {
      const coinsBonus = Math.round((24 + state.level * 2) * stats.coinMul);
      state.coins += coinsBonus;
      state.hp = Math.min(state.maxHp, state.hp + state.maxHp * 0.25);
      let evolvedItem = null;
      for (let i = 0; i < Data.WEAPONS.length; i++) {
        const wp = Data.WEAPONS[i];
        if (wp.evoPassive && state.weapons[i] >= Data.WEAPON_MAX_LV && state.evolved[i] === 0) {
          const ps = Data.byId(Data.PASSIVES, wp.evoPassive);
          if (ps && state.passives[ps.idx] >= 1) {
            state.evolved[i] = 1;
            evolvedItem = wp;
            break;
          }
        }
      }
      if (!evolvedItem) {
        for (let i = 0; i < Data.WEAPONS.length; i++) {
          if (state.weapons[i] > 0 && state.weapons[i] < Data.WEAPON_MAX_LV) {
            state.weapons[i]++;
            break;
          }
        }
      }
      recomputeStats();
      if (!silent) Data.Sfx.levelUp();
      addLight(state.px, state.py, 240, 0.45, 1, 0.82, 0.25);
      if (cb.onChest) cb.onChest(coinsBonus, evolvedItem);
    }

    function getUpgradeShare() {
      let taken = 0;
      for (let i = 0; i < 16; i++) taken += state.weapons[i] + state.evolved[i];
      for (let i = 0; i < 8; i++) taken += state.passives[i];
      return Math.min(1, taken / TOTAL_CORE_UPGRADES);
    }

    // ── Main Fixed-Step Update (1/60s) ──
    function step(dt) {
      if (!state.running || state.paused || state.over) return;

      if (!state.pendingChoices && state.xp >= state.xpNext) {
        gainXp(0);
        if (state.paused) return;
      }

      if (state.hitStop > 0) {
        state.hitStop -= dt;
        return;
      }

      state.time += dt;
      state.stageTime += dt;
      if (state.invuln > 0) state.invuln = Math.max(0, state.invuln - dt);
      if (state.hitFlash > 0) state.hitFlash = Math.max(0, state.hitFlash - dt);
      if (state.attackFlash > 0) state.attackFlash = Math.max(0, state.attackFlash - dt);
      if (state.shake > 0) state.shake = Math.max(0, state.shake - dt * 36);
      if (state.skillCd > 0) state.skillCd = Math.max(0, state.skillCd - dt);
      if (state.dashCd > 0) state.dashCd = Math.max(0, state.dashCd - dt);
      if (state.overdriveTimer > 0) state.overdriveTimer = Math.max(0, state.overdriveTimer - dt);
      if (state.shieldTimer > 0) state.shieldTimer = Math.max(0, state.shieldTimer - dt);
      if (state.kineticShieldCd > 0) state.kineticShieldCd = Math.max(0, state.kineticShieldCd - dt);
      if (state.timeDilateTimer > 0) state.timeDilateTimer = Math.max(0, state.timeDilateTimer - dt);

      if (stats.regen > 0 && state.hp < state.maxHp) {
        state.hp = Math.min(state.maxHp, state.hp + stats.regen * dt);
      }

      // 1. Move player (with Dash & Harbour Ice drift)
      const ix = state.inX, iy = state.inY;
      const ilen = Math.hypot(ix, iy);
      let onIce = false;
      if (state.arenaId === 'harbour') {
        for (let i = 0; i < icePatches.length; i++) {
          const ip = icePatches[i];
          const dx = state.px - ip.x, dy = state.py - ip.y;
          if (dx * dx + dy * dy < ip.r * ip.r) { onIce = true; break; }
        }
      }

      if (state.dashTimer > 0) {
        state.dashTimer = Math.max(0, state.dashTimer - dt);
        resolveObstacles(state.px + state.dashDirX * 680 * dt, state.py + state.dashDirY * 680 * dt, 15);
        state.px = obsOutX; state.py = obsOutY;
        state.moveTimer = Math.min(4, state.moveTimer + dt);
        state.animTime += dt * (680 / 190);
        state.stillTimer = 0;
      } else if (ilen > 0.02) {
        const nx = ix / Math.max(1, ilen);
        const ny = iy / Math.max(1, ilen);
        state.aimX = nx; state.aimY = ny;
        const spd = dynamicSpeed();
        if (onIce) {
          state.iceVx += (nx * spd - state.iceVx) * Math.min(1, dt * 4.5);
          state.iceVy += (ny * spd - state.iceVy) * Math.min(1, dt * 4.5);
          resolveObstacles(state.px + state.iceVx * dt, state.py + state.iceVy * dt, 15);
        } else {
          state.iceVx = nx * spd; state.iceVy = ny * spd;
          resolveObstacles(state.px + nx * spd * dt, state.py + ny * spd * dt, 15);
        }
        state.px = obsOutX; state.py = obsOutY;
        state.moveTimer = Math.min(4, state.moveTimer + dt);
        state.animTime += dt * (spd / 190);
        state.stillTimer = 0;
      } else {
        if (onIce && Math.hypot(state.iceVx, state.iceVy) > 8) {
          state.iceVx *= 0.94; state.iceVy *= 0.94;
          resolveObstacles(state.px + state.iceVx * dt, state.py + state.iceVy * dt, 15);
          state.px = obsOutX; state.py = obsOutY;
        } else {
          state.iceVx = 0; state.iceVy = 0;
        }
        state.stillTimer = Math.min(4, state.stillTimer + dt);
        state.moveTimer = Math.max(0, state.moveTimer - dt * 2.5);
      }

      // Check Stage Gate transition
      if (state.gate.active) {
        const gdx = state.px - state.gate.x, gdy = state.py - state.gate.y;
        if (gdx * gdx + gdy * gdy < 56 * 56) {
          advanceStage();
          return;
        }
      }

      state.camX += (state.px - state.camX) * Math.min(1, dt * 10);
      state.camY += (state.py - state.camY) * Math.min(1, dt * 10);

      // 2. Rebuild Spatial Grid
      rebuildGrid();

      // 3. Spawning, Hazards, Events & Weapons
      updateSpawning(dt);
      updateHazards(dt);
      updateEvents(dt);
      updateWeapons(dt);

      // 4. Update Enemies
      const px = state.px, py = state.py;
      const d = getDiff();
      const curCurve = Data.sampleDensity(state.time, isMobile, d, state.stage);
      const timeSlow = state.timeDilateTimer > 0 ? 0.50 : 1.0;
      const spdScale = curCurve.speedMul * stats.enemySpdMul * timeSlow;
      const dmgScale = curCurve.dmgMul;

      for (let i = 0; i < MAX_EN; i++) {
        if (!enAlive[i]) continue;
        const type = enType[i];
        const def = Data.ENEMIES[type];
        if (enFlash[i] > 0) enFlash[i] = Math.max(0, enFlash[i] - dt);
        if (enSlow[i] > 0) enSlow[i] = Math.max(0, enSlow[i] - dt);

        // Harbour ice slows enemies too
        if (state.arenaId === 'harbour') {
          for (let ipi = 0; ipi < icePatches.length; ipi++) {
            const ip = icePatches[ipi];
            const idx0 = enX[i] - ip.x, idy0 = enY[i] - ip.y;
            if (idx0 * idx0 + idy0 * idy0 < ip.r * ip.r) {
              enSlow[i] = Math.max(enSlow[i], 0.35);
              break;
            }
          }
        }

        const dx = px - enX[i], dy = py - enY[i];
        const d2 = dx * dx + dy * dy;

        if (!def.isBoss && !enMarked[i] && d2 > 1350 * 1350) {
          const a = Math.random() * Math.PI * 2;
          const wDist = edgeSpawnDist(a, 90);
          enX[i] = Math.max(-ARENA_HALF + 32, Math.min(ARENA_HALF - 32, px + Math.cos(a) * wDist));
          enY[i] = Math.max(-ARENA_HALF + 32, Math.min(ARENA_HALF - 32, py + Math.sin(a) * wDist));
          continue;
        }

        const dist = Math.sqrt(d2) || 1;
        const nx = dx / dist, ny = dy / dist;
        const spd = def.spd * spdScale * (enSlow[i] > 0 ? 0.45 : 1);
        let moveX = nx * spd, moveY = ny * spd;

        // Nightmare pattern: Elites fire a 6-orb ring periodically
        if (d.patternTier >= 2 && enElite[i] === 1 && !def.isBoss) {
          enEliteTimer[i] -= dt;
          if (enEliteTimer[i] <= 0 && dist < 440) {
            enEliteTimer[i] = 4.6;
            for (let k = 0; k < 6; k++) {
              const a = state.time + (k / 6) * Math.PI * 2;
              spawnProj(5, 1, enX[i], enY[i], Math.cos(a) * 225, Math.sin(a) * 225, 7, def.dmg * dmgScale * 0.8, 1, 2.2, false);
            }
          }
        }

        if (type === 2) {
          if (dist < 260) { moveX *= 0.15; moveY *= 0.15; }
          enTimer[i] -= dt;
          if (enTimer[i] <= 0 && dist < 440) {
            enTimer[i] = d.patternTier >= 1 ? 2.1 : 2.4;
            const shots = d.patternTier >= 1 ? 3 : 1;
            const baseA = Math.atan2(ny, nx);
            for (let s = 0; s < shots; s++) {
              const a = baseA + (shots === 1 ? 0 : (s - 1) * 0.22);
              spawnProj(5, 1, enX[i], enY[i], Math.cos(a) * 245, Math.sin(a) * 245, 7, def.dmg * dmgScale, 1, 2.4, false);
            }
          }
        } else if (type === 4) {
          enTimer[i] -= dt;
          if (enState[i] === 0 && dist < 310 && enTimer[i] <= 0) {
            enState[i] = 1; enTimer[i] = d.patternTier >= 1 ? 0.46 : 0.6;
            enDirX[i] = nx; enDirY[i] = ny;
            addSegment(enX[i], enY[i], enX[i] + nx * 270, enY[i] + ny * 270, 6, 0.5, 1, 0.2, 0.25);
          } else if (enState[i] === 1) {
            moveX = 0; moveY = 0;
            if (enTimer[i] <= 0) { enState[i] = 2; enTimer[i] = 0.48; }
          } else if (enState[i] === 2) {
            const cSpd = d.patternTier >= 1 ? 440 : 380;
            moveX = enDirX[i] * cSpd * timeSlow; moveY = enDirY[i] * cSpd * timeSlow;
            if (enTimer[i] <= 0) { enState[i] = 0; enTimer[i] = 2.0; }
          }
        } else if (type === 5) {
          if (dist < 44) {
            enHp[i] = 0;
            killEnemy(i);
            continue;
          }
        } else if (type === 7) {
          if (dist < 220) { moveX = -nx * spd * 0.4; moveY = -ny * spd * 0.4; }
          enTimer[i] -= dt;
          if (enTimer[i] <= 0) {
            enTimer[i] = 3.2;
            addZone(3, enX[i], enY[i], 14, 120, 0.35, 0, 0);
            const c0 = cellIdx(enX[i], enY[i]);
            let e2 = gridHead[c0];
            while (e2 !== -1) {
              if (enAlive[e2] && enHp[e2] < enMaxHp[e2]) {
                enHp[e2] = Math.min(enMaxHp[e2], enHp[e2] + enMaxHp[e2] * 0.14);
              }
              e2 = gridNext[e2];
            }
          }
        } else if (type === 13) {
          const snipRange = isMobile ? 390 : 500;
          if (dist < (isMobile ? 270 : 340)) { moveX *= 0.1; moveY *= 0.1; }
          enTimer[i] -= dt;
          if (enState[i] === 0 && dist < snipRange && enTimer[i] <= 0) {
            enState[i] = 1; enTimer[i] = d.patternTier >= 1 ? 0.56 : 0.72;
            enDirX[i] = nx; enDirY[i] = ny;
            addSegment(enX[i], enY[i], enX[i] + nx * 420, enY[i] + ny * 420, 4, 0.65, 1, 0.18, 0.32);
          } else if (enState[i] === 1) {
            moveX = 0; moveY = 0;
            if (enTimer[i] <= 0) {
              enState[i] = 0; enTimer[i] = 2.6;
              spawnProj(5, 1, enX[i], enY[i], enDirX[i] * 440, enDirY[i] * 440, 7, def.dmg * dmgScale, 1, 1.8, false);
            }
          }
        } else if (type === 14) {
          if (dist < 240) { moveX = -ny * spd * 0.7; moveY = nx * spd * 0.7; }
          enTimer[i] -= dt;
          if (enTimer[i] <= 0) {
            enTimer[i] = 4.0;
            addLight(enX[i], enY[i], 130, 0.3, 0.7, 0.3, 1);
            spawnEnemy(9, enX[i] + 24, enY[i], false);
            spawnEnemy(9, enX[i] - 24, enY[i], false);
          }
        } else if (type === 15) {
          enTimer[i] -= dt;
          if (enTimer[i] <= 0 && dist < 360) {
            enTimer[i] = 3.4;
            addZone(7, enX[i], enY[i], 16, 130, 0.38, 0, 0);
            if (dist < 130) hurtPlayer(def.dmg * dmgScale * 0.7, i);
          }
        } else if (def.isBoss) {
          enTimer[i] -= dt;
          if (enTimer[i] <= 0) {
            const pTier = d.patternTier;
            const cdFact = pTier >= 2 ? 0.76 : (pTier >= 1 ? 0.86 : 1.0);
            if (type === 10) {
              enTimer[i] = 3.0 * cdFact;
              addZone(4, enX[i], enY[i], 20, 160, 0.82, def.dmg * dmgScale * 0.85, 0);
              if (pTier >= 1) addZone(4, px, py, 16, 115, 0.92, def.dmg * dmgScale * 0.75, 0);
              enVx[i] += nx * 250; enVy[i] += ny * 250;
            } else if (type === 11) {
              enTimer[i] = 2.5 * cdFact;
              const base = state.time * 1.7;
              const nShots = 10 + pTier * 4;
              for (let k = 0; k < nShots; k++) {
                const a = base + (k / nShots) * Math.PI * 2;
                spawnProj(5, 1, enX[i], enY[i], Math.cos(a) * 235, Math.sin(a) * 235, 8, def.dmg * dmgScale * 0.65, 1, 2.8, false);
              }
              for (let k = 0; k < 3; k++) spawnEnemy(9, enX[i] + (Math.random() - 0.5) * 60, enY[i] + (Math.random() - 0.5) * 60, false);
            } else if (type === 16) {
              enTimer[i] = 2.9 * cdFact;
              addZone(7, enX[i], enY[i], 24, 175, 0.4, 0, 0);
              const nShots = 12 + pTier * 4;
              for (let k = 0; k < nShots; k++) {
                const a = state.time + (k / nShots) * Math.PI * 2;
                spawnProj(5, 1, enX[i], enY[i], Math.cos(a) * 220, Math.sin(a) * 220, 8, def.dmg * dmgScale * 0.62, 1, 2.6, false);
              }
              spawnEnemy(15, enX[i] + (Math.random() - 0.5) * 70, enY[i] + (Math.random() - 0.5) * 70, false);
            } else if (type === 17) {
              enTimer[i] = 2.4 * cdFact;
              addZone(4, px + (Math.random() - 0.5) * 70, py + (Math.random() - 0.5) * 70, 16, 125, 0.85, def.dmg * dmgScale * 0.8, 0);
              const nShots = 8 + pTier * 4;
              for (let k = 0; k < nShots; k++) {
                const a = state.time * 1.5 + (k / nShots) * Math.PI * 2;
                spawnProj(5, 1, enX[i], enY[i], Math.cos(a) * 255, Math.sin(a) * 255, 8, def.dmg * dmgScale * 0.65, 1, 2.6, false);
              }
            } else {
              enTimer[i] = 2.3 * cdFact;
              addZone(4, px, py, 16, 135, 0.88, def.dmg * dmgScale * 0.85, 0);
              if (pTier >= 2) addZone(4, px + state.aimX * 90, py + state.aimY * 90, 16, 115, 0.95, def.dmg * dmgScale * 0.75, 0);
              const nShots = 10 + pTier * 4;
              for (let k = 0; k < nShots; k++) {
                const a = state.time + (k / nShots) * Math.PI * 2;
                spawnProj(5, 1, enX[i], enY[i], Math.cos(a) * 265, Math.sin(a) * 265, 9, def.dmg * dmgScale * 0.7, 1, 2.6, false);
              }
            }
          }
        }

        // Spatial-grid separation
        let sepX = 0, sepY = 0;
        const c = cellIdx(enX[i], enY[i]);
        let other = gridHead[c];
        let checks = 0;
        while (other !== -1 && checks < 6) {
          if (other !== i && enAlive[other]) {
            const sdx = enX[i] - enX[other], sdy = enY[i] - enY[other];
            const minD = enR[i] + enR[other];
            const sd2 = sdx * sdx + sdy * sdy;
            if (sd2 > 0.01 && sd2 < minD * minD) {
              const sd = Math.sqrt(sd2);
              const push = (minD - sd) * 4.5;
              sepX += (sdx / sd) * push;
              sepY += (sdy / sd) * push;
            }
            checks++;
          }
          other = gridNext[other];
        }

        enVx[i] *= 0.84;
        enVy[i] *= 0.84;
        let nxPos = enX[i] + (moveX + sepX + enVx[i]) * dt;
        let nyPos = enY[i] + (moveY + sepY + enVy[i]) * dt;

        if (type === 8) {
          const lim = ARENA_HALF - enR[i] - 8;
          if (nxPos < -lim) nxPos = -lim; else if (nxPos > lim) nxPos = lim;
          if (nyPos < -lim) nyPos = -lim; else if (nyPos > lim) nyPos = lim;
        } else {
          resolveObstacles(nxPos, nyPos, enR[i]);
          nxPos = obsOutX; nyPos = obsOutY;
        }
        enX[i] = nxPos;
        enY[i] = nyPos;
        enAngle[i] = Math.atan2(ny, nx);

        const hitR = enR[i] + 13;
        if ((enX[i] - px) * (enX[i] - px) + (enY[i] - py) * (enY[i] - py) < hitR * hitR) {
          hurtPlayer(def.dmg * dmgScale, i);
        }
      }

      // 5. Update Projectiles
      for (let i = 0; i < MAX_PR; i++) {
        if (!prAlive[i]) continue;
        prLife[i] -= dt;
        const kind = prKind[i];

        if (kind === 1) {
          const prog = 1 - (prLife[i] / prMaxLife[i]);
          if (prog > 0.42) {
            const dx = px - prX[i], dy = py - prY[i];
            const dist = Math.hypot(dx, dy) || 1;
            prVx[i] += (dx / dist) * 1400 * dt;
            prVy[i] += (dy / dist) * 1400 * dt;
          }
          prRot[i] += dt * 14;
        } else if (kind === 6) {
          prVx[i] *= 0.94;
          prVy[i] *= 0.94;
        } else if (kind === 7) {
          prRot[i] += dt * 18;
        }

        const prStepMul = (prOwner[i] === 1 && state.timeDilateTimer > 0) ? 0.5 : 1.0;
        prX[i] += prVx[i] * dt * prStepMul;
        prY[i] += prVy[i] * dt * prStepMul;

        if (prLife[i] <= 0) {
          prAlive[i] = 0;
          if (kind === 2) {
            const rad = prR[i];
            addZone(2, prX[i], prY[i], 14, rad, 0.28, 0, 0);
            addDecal(1, prX[i], prY[i], rad * 1.15, 0.65);
            addLight(prX[i], prY[i], rad * 1.9, 0.32, 1, 0.55, 0.12);
            addParticles(prX[i], prY[i], prEvo[i] ? 16 : 10, 220, 1, 0.55, 0.12, 1);
            applyAreaDamage(prX[i], prY[i], rad, prDmg[i], 220, false);
            if (prEvo[i]) {
              addZone(0, prX[i], prY[i], rad * 0.72, rad * 0.72, 2.5, prDmg[i] * 0.22, 0);
              pushShake(5);
            }
            if (!silent) Data.Sfx.explode(prEvo[i] === 1);
          }
          continue;
        }

        if (prOwner[i] === 1) {
          const dx = prX[i] - px, dy = prY[i] - py;
          const rr = prR[i] + 13;
          if (dx * dx + dy * dy < rr * rr) {
            prAlive[i] = 0;
            hurtPlayer(prDmg[i]);
          }
        } else if (kind !== 2) {
          const c = cellIdx(prX[i], prY[i]);
          let e = gridHead[c];
          while (e !== -1) {
            const next = gridNext[e];
            if (enAlive[e] && e !== prLastHit[i]) {
              const dx = enX[e] - prX[i], dy = enY[e] - prY[i];
              const rr = enR[e] + prR[i];
              if (dx * dx + dy * dy < rr * rr) {
                if (kind === 4) enSlow[e] = Math.max(enSlow[e], prEvo[i] ? 3.0 : 1.6);
                const spd = Math.hypot(prVx[i], prVy[i]) || 1;
                const forceCrit = ((kind === 1 || kind === 8) && prEvo[i] === 1);
                damageEnemy(e, prDmg[i], (prVx[i] / spd) * (kind === 6 ? 60 : 160), (prVy[i] / spd) * (kind === 6 ? 60 : 160), kind === 6, forceCrit);
                if (kind === 9 && prEvo[i] === 1) {
                  addZone(2, prX[i], prY[i], 10, 48, 0.2, 0, 0);
                  applyAreaDamage(prX[i], prY[i], 48, prDmg[i] * 0.6, 120, false, true);
                }
                prLastHit[i] = e;
                prPierce[i]--;
                if (prPierce[i] <= 0) {
                  prAlive[i] = 0; break;
                } else if (kind === 7) {
                  const nxt = findNearestEnemy(prX[i], prY[i], 280, e);
                  if (nxt >= 0) {
                    const bdx = enX[nxt] - prX[i], bdy = enY[nxt] - prY[i];
                    const bd = Math.hypot(bdx, bdy) || 1;
                    prVx[i] = (bdx / bd) * spd;
                    prVy[i] = (bdy / bd) * spd;
                  }
                }
              }
            }
            e = next;
          }
        }
      }

      // 6. Update Zones
      for (let i = 0; i < MAX_ZN; i++) {
        if (!znAlive[i]) continue;
        znLife[i] -= dt;
        const k = znKind[i];
        if (k === 0) {
          znTick[i] -= dt;
          if (znTick[i] <= 0) {
            znTick[i] = 0.35;
            applyAreaDamage(znX[i], znY[i], znR[i], znDmg[i], 0, znAngle[i] > 0.5);
          }
        } else if (k === 4 || k === 9 || k === 10) {
          // Telegraphed slams / rooftop lightning / harbour crane drop
          const prog = 1 - Math.max(0, znLife[i] / znMaxLife[i]);
          znR[i] = znMaxR[i] * prog;
          if (znLife[i] <= 0) {
            addZone(2, znX[i], znY[i], 20, znMaxR[i], 0.28, 0, 0);
            addLight(znX[i], znY[i], znMaxR[i] * 1.8, 0.32, k === 9 ? 0.35 : 1, k === 9 ? 0.92 : 0.28, k === 9 ? 1 : 0.36);
            pushShake(k === 10 ? 10 : 8);
            if (!silent) Data.Sfx.explode(true);
            const dx = px - znX[i], dy = py - znY[i];
            if (dx * dx + dy * dy < znMaxR[i] * znMaxR[i]) hurtPlayer(znDmg[i]);
            if (k === 9 || k === 10) {
              // Environmental hazards also damage enemies!
              applyAreaDamage(znX[i], znY[i], znMaxR[i], k === 10 ? 240 : 180, 220, false, true);
            }
          }
        } else if (k === 5) {
          if (znMaxLife[i] - znLife[i] > 0.25) {
            const trig = findNearestEnemy(znX[i], znY[i], znR[i] + 14, -1);
            if (trig >= 0 || znLife[i] <= 0) {
              const rad = znMaxR[i];
              const evo = znAngle[i] > 0.5;
              addZone(2, znX[i], znY[i], 16, rad, 0.3, 0, 0);
              addLight(znX[i], znY[i], rad * 1.8, 0.32, 1, 0.78, 0.16);
              addParticles(znX[i], znY[i], evo ? 18 : 11, 230, 1, 0.78, 0.16, 1);
              applyAreaDamage(znX[i], znY[i], rad, znDmg[i], 250, false);
              if (evo) {
                for (let m = 0; m < 3; m++) {
                  const ma = (m / 3) * Math.PI * 2 + Math.random();
                  const sx0 = znX[i] + Math.cos(ma) * rad * 0.55;
                  const sy0 = znY[i] + Math.sin(ma) * rad * 0.55;
                  addZone(2, sx0, sy0, 10, rad * 0.55, 0.24, 0, 0);
                  applyAreaDamage(sx0, sy0, rad * 0.55, znDmg[i] * 0.55, 160, false, true);
                }
              }
              if (!silent) Data.Sfx.explode(evo);
              znAlive[i] = 0;
              continue;
            }
          }
        } else if (k === 6) {
          const evo = znAngle[i] > 0.5;
          const pullR = znR[i] * 1.55;
          const rc = Math.ceil(pullR / CELL) + 1;
          const cx0 = ((znX[i] + ARENA_HALF) / CELL) | 0;
          const cy0 = ((znY[i] + ARENA_HALF) / CELL) | 0;
          const minX = Math.max(0, cx0 - rc), maxX = Math.min(GRID_W - 1, cx0 + rc);
          const minY = Math.max(0, cy0 - rc), maxY = Math.min(GRID_W - 1, cy0 + rc);
          for (let cy = minY; cy <= maxY; cy++) {
            const row = cy * GRID_W;
            for (let cx = minX; cx <= maxX; cx++) {
              let e = gridHead[row + cx];
              while (e !== -1) {
                if (enAlive[e]) {
                  const dx = znX[i] - enX[e], dy = znY[i] - enY[e];
                  const d2 = dx * dx + dy * dy;
                  if (d2 > 36 && d2 < pullR * pullR) {
                    const dist = Math.sqrt(d2) || 1;
                    const pull = (evo ? 320 : 195) * (1 - Data.ENEMIES[enType[e]].kbRes * 0.7);
                    enVx[e] += (dx / dist) * pull * dt * 8;
                    enVy[e] += (dy / dist) * pull * dt * 8;
                  }
                }
                e = gridNext[e];
              }
            }
          }
          znTick[i] -= dt;
          if (znTick[i] <= 0) {
            znTick[i] = evo ? 0.20 : 0.28;
            applyAreaDamage(znX[i], znY[i], znR[i], znDmg[i], 0, false);
          }
        } else if (k === 8) {
          const evo = znAngle[i] > 0.5;
          znTick[i] -= dt;
          if (znTick[i] <= 0) {
            znTick[i] = (evo ? 0.14 : 0.28) * dynamicCdMul();
            const e = findNearestEnemy(znX[i], znY[i], 460, -1);
            if (e >= 0) {
              const tx = enX[e] - znX[i], ty = enY[e] - znY[i];
              const dist = Math.hypot(tx, ty) || 1;
              spawnProj(9, 0, znX[i], znY[i], (tx / dist) * 680, (ty / dist) * 680, evo ? 8 : 6, znDmg[i], 1, 0.85, evo);
              addLight(znX[i], znY[i], 65, 0.08, 0.18, 0.88, 0.76);
              if (!silent) Data.Sfx.weapon('turret', evo);
            }
          }
        } else {
          const prog = 1 - Math.max(0, znLife[i] / znMaxLife[i]);
          znR[i] = znMaxR[i] * (0.2 + 0.8 * prog);
        }
        if (znLife[i] <= 0) znAlive[i] = 0;
      }

      // 7. Update Pickups
      if (state.paused || state.over) return;
      const magR2 = stats.magnetR * stats.magnetR;
      for (let i = 0; i < MAX_PK; i++) {
        if (!pkAlive[i]) continue;
        const dx = px - pkX[i], dy = py - pkY[i];
        const d2 = dx * dx + dy * dy;
        const k = pkKind[i];
        if (k <= 3 && (pkMag[i] || d2 < magR2)) {
          pkMag[i] = 1;
          const dist = Math.sqrt(d2) || 1;
          pkX[i] += (dx / dist) * 520 * dt;
          pkY[i] += (dy / dist) * 520 * dt;
        }
        if (d2 < 26 * 26) {
          pkAlive[i] = 0;
          if (k <= 2) {
            if (!silent) Data.Sfx.xp(k);
            if (hasRelic('magnet_storm')) {
              state.xpShardCount++;
              if (state.xpShardCount >= 8) {
                state.xpShardCount = 0;
                const tgt = findNearestEnemy(px, py, 440, -1);
                if (tgt >= 0) {
                  addSegment(px, py, enX[tgt], enY[tgt], 6, 0.18, 1, 0.9, 0.25);
                  damageEnemy(tgt, 34 + state.level * 1.5, 0, 0, true, false, true);
                }
              }
            }
            gainXp(pkVal[i]);
          } else if (k === 3) {
            state.coins += Math.max(1, Math.round(pkVal[i] * stats.coinMul));
            if (!silent) Data.Sfx.coin();
          } else if (k === 4) {
            openChest();
          } else if (k === 5) {
            for (let j = 0; j < MAX_PK; j++) if (pkAlive[j] && pkKind[j] <= 3) pkMag[j] = 1;
            if (!silent) Data.Sfx.pickup();
            addLight(px, py, 240, 0.4, 0, 0.94, 1);
            if (cb.onPickupBanner) cb.onPickupBanner('pk_magnet');
          } else if (k === 6) {
            if (!silent) Data.Sfx.explode(true);
            pushShake(13);
            addZone(2, px, py, 24, 520, 0.35, 0, 0);
            addLight(px, py, 560, 0.42, 1, 0.65, 0.15);
            for (let e = 0; e < MAX_EN; e++) {
              if (!enAlive[e] || Data.ENEMIES[enType[e]].isBoss) continue;
              const ex = enX[e] - px, ey = enY[e] - py;
              if (ex * ex + ey * ey < 560 * 560) killEnemy(e, true);
            }
            if (cb.onPickupBanner) cb.onPickupBanner('pk_bomb');
          } else if (k === 7) {
            state.hp = Math.min(state.maxHp, state.hp + state.maxHp * 0.35);
            if (!silent) Data.Sfx.pickup();
            addLight(px, py, 160, 0.3, 0.18, 0.9, 0.6);
            if (cb.onPickupBanner) cb.onPickupBanner('pk_heal');
          }
        }
      }

      // 8. Visual pools decay
      for (let i = 0; i < MAX_SG; i++) {
        if (!sgAlive[i]) continue;
        sgLife[i] -= dt;
        if (sgLife[i] <= 0) sgAlive[i] = 0;
      }
      for (let i = 0; i < MAX_PT; i++) {
        if (!ptAlive[i]) continue;
        ptLife[i] -= dt;
        if (ptLife[i] <= 0) { ptAlive[i] = 0; continue; }
        ptX[i] += ptVx[i] * dt;
        ptY[i] += ptVy[i] * dt;
        ptVx[i] *= 0.93;
        ptVy[i] *= 0.93;
      }
      for (let i = 0; i < MAX_LT; i++) {
        if (!ltAlive[i]) continue;
        ltLife[i] -= dt;
        if (ltLife[i] <= 0) ltAlive[i] = 0;
      }
      for (let i = 0; i < MAX_DM; i++) {
        if (!dmAlive[i]) continue;
        dmLife[i] -= dt;
        if (dmLife[i] <= 0) { dmAlive[i] = 0; dmEnemy[i] = -1; continue; }
        dmY[i] += dmVy[i] * dt;
        dmVy[i] *= 0.92;
      }
      for (let i = 0; i < MAX_CP; i++) {
        if (!cpAlive[i]) continue;
        cpLife[i] -= dt;
        if (cpLife[i] <= 0) cpAlive[i] = 0;
      }
    }

    // ── Render ──
    const HERO_DRAW_SIZE = 105;

    function heroNearFade(x, y, innerR, outerR, minA) {
      const dx = x - state.px, dy = y - state.py;
      const d2 = dx * dx + dy * dy;
      if (d2 >= outerR * outerR) return 1;
      if (d2 <= innerR * innerR) return minA;
      const t = (Math.sqrt(d2) - innerR) / (outerR - innerR);
      return minA + (1 - minA) * t;
    }

    function heroSegFade(x1, y1, x2, y2, innerR, outerR, minA) {
      const vx = x2 - x1, vy = y2 - y1;
      const len2 = vx * vx + vy * vy;
      let t = 0;
      if (len2 > 1e-4) {
        t = ((state.px - x1) * vx + (state.py - y1) * vy) / len2;
        if (t < 0) t = 0; else if (t > 1) t = 1;
      }
      const dx = (x1 + vx * t) - state.px;
      const dy = (y1 + vy * t) - state.py;
      const d2 = dx * dx + dy * dy;
      if (d2 >= outerR * outerR) return 1;
      if (d2 <= innerR * innerR) return minA;
      const k = (Math.sqrt(d2) - innerR) / (outerR - innerR);
      return minA + (1 - minA) * k;
    }

    function tileMatHash(bx, by) {
      let h = (bx * 374761393 + by * 668265263) ^ 0x5bf03635;
      h = Math.imul(h ^ (h >>> 13), 1274126177);
      return (h ^ (h >>> 16)) >>> 0;
    }

    function render(glr, hudCtx, vw, vh, showDmgNums) {
      const sp = w.SwarmAtlas.sprites;
      const Atlas = w.SwarmAtlas;
      // Gate 3D characters on current arena's 3D floor being ready so slow networks never mix 3D sprites on old floor
      const hasEnv3D = !!(Atlas && Atlas.hasEnvArt && Atlas.hasEnvArt(state.arenaId));
      const has3D = !!(hasEnv3D && Atlas && Atlas.art && Atlas.art.loaded);
      const sx = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
      const sy = state.shake > 0 ? (Math.random() - 0.5) * state.shake * 2 : 0;
      const cx = state.camX + sx;
      const cy = state.camY + sy;

      // Zoom camera in ~25% on phones so hero & enemies are clearly readable
      const viewW = vw < 720 ? (HERO_DRAW_SIZE / 0.165) : vw;
      const camScale = vw / viewW;
      const viewH = vh / camScale;
      viewHalfW = viewW * 0.5;
      viewHalfH = viewH * 0.5;
      const halfW = viewHalfW + 240;
      const halfH = viewHalfH + 240;

      glr.begin(cx, cy, viewW, viewH);

      // Gather up to 24 dynamic lights upfront so 3D grounds, decals, props & characters all receive normal-mapped light
      if ((has3D || hasEnv3D) && glr.setLights) {
        let lCnt = 0;
        const maxL = glr.MAX_LIGHTS || 24;
        // Light 0: Hero tactical light pool (centered close to hero so hero & nearby ground stay bright & clear)
        dynLightPosRad[0] = state.px + state.aimX * 26;
        dynLightPosRad[1] = state.py + state.aimY * 26;
        dynLightPosRad[2] = 440;
        dynLightPosRad[3] = 125;
        dynLightCol[0] = 0.94;
        dynLightCol[1] = 0.97;
        dynLightCol[2] = 1.0;
        dynLightCol[3] = 1.35;
        lCnt = 1;

        // Combat lights (shots, explosions, skills)
        for (let i = 0; i < MAX_LT && lCnt < maxL; i++) {
          if (!ltAlive[i]) continue;
          if (Math.abs(ltX[i] - cx) > halfW + ltRad[i] || Math.abs(ltY[i] - cy) > halfH + ltRad[i]) continue;
          const a = Math.max(0, ltLife[i] / Math.max(0.01, ltMaxLife[i]));
          const o = lCnt * 4;
          dynLightPosRad[o] = ltX[i];
          dynLightPosRad[o + 1] = ltY[i];
          dynLightPosRad[o + 2] = Math.max(120, ltRad[i] * 1.4);
          dynLightPosRad[o + 3] = 85;
          dynLightCol[o] = ltR[i];
          dynLightCol[o + 1] = ltG[i];
          dynLightCol[o + 2] = ltB[i];
          dynLightCol[o + 3] = 1.38 * a;
          lCnt++;
        }

        // Static map lamps
        for (let i = 0; i < lightPools.length && lCnt < maxL; i++) {
          const lp = lightPools[i];
          if (Math.abs(lp.x - cx) > halfW + lp.rad || Math.abs(lp.y - cy) > halfH + lp.rad) continue;
          const o = lCnt * 4;
          dynLightPosRad[o] = lp.x;
          dynLightPosRad[o + 1] = lp.y;
          dynLightPosRad[o + 2] = lp.rad * 1.35;
          dynLightPosRad[o + 3] = 140;
          dynLightCol[o] = lp.r;
          dynLightCol[o + 1] = lp.g;
          dynLightCol[o + 2] = lp.b;
          dynLightCol[o + 3] = Math.max(0.68, lp.a * 2.2);
          lCnt++;
        }

        const ambR = state.arenaId === 'metro' ? 0.50 : (state.arenaId === 'harbour' ? 0.54 : 0.58);
        const ambG = state.arenaId === 'metro' ? 0.64 : (state.arenaId === 'harbour' ? 0.64 : 0.62);
        const ambB = state.arenaId === 'metro' ? 0.64 : (state.arenaId === 'harbour' ? 0.76 : 0.72);
        glr.setLights(dynLightPosRad, dynLightCol, lCnt, ambR, ambG, ambB);
      }

      // 1. Ground tiles (3D seamless 1024px multi-variant ground when loaded; procedural fallback before load)
      if (hasEnv3D) {
        const g0 = Atlas.getEnvSprite('tile_' + state.arenaId + '_0') || Atlas.getEnvSprite('tile_' + state.arenaId);
        const g1 = Atlas.getEnvSprite('tile_' + state.arenaId + '_1') || g0;
        const g2 = Atlas.getEnvSprite('tile_' + state.arenaId + '_2') || g0;
        const gTiles = [g0, g1, g2];
        // Collect unique ground sheet indices (variants may span env_ground_0..2)
        const gSheets = [];
        for (let k = 0; k < 3; k++) {
          if (gTiles[k] && gSheets.indexOf(gTiles[k].sheet) < 0) gSheets.push(gTiles[k].sheet);
        }
        const tileSize = 512;
        const tx0 = Math.floor((cx - halfW) / tileSize) * tileSize;
        const tx1 = Math.ceil((cx + halfW) / tileSize) * tileSize;
        const ty0 = Math.floor((cy - halfH) / tileSize) * tileSize;
        const ty1 = Math.ceil((cy + halfH) / tileSize) * tileSize;
        for (let si = 0; si < gSheets.length; si++) {
          const targetSh = gSheets[si];
          let pushed = 0;
          for (let ty = ty0; ty <= ty1; ty += tileSize) {
            if (ty < -ARENA_HALF - tileSize || ty > ARENA_HALF + tileSize) continue;
            const by = Math.floor(ty / tileSize);
            for (let tx = tx0; tx <= tx1; tx += tileSize) {
              if (tx < -ARENA_HALF - tileSize || tx > ARENA_HALF + tileSize) continue;
              const bx = Math.floor(tx / tileSize);
              const out = Math.abs(tx) > ARENA_HALF || Math.abs(ty) > ARENA_HALF;
              const tileSp = gTiles[tileMatHash(bx, by) % 3];
              if (!tileSp || tileSp.sheet !== targetSh) continue;
              const tint = out ? 0.34 : 0.96;
              glr.push(tileSp, tx, ty, tileSize + 1, tileSize + 1, 0, tint, tint, out ? 0.42 : 1.0, 1, 0);
              pushed++;
            }
          }
          if (pushed > 0 && glr.flushArt) glr.flushArt(targetSh, 1.32);
        }
      } else {
        const tileSize = 128;
        const tx0 = Math.floor((cx - halfW) / tileSize) * tileSize;
        const tx1 = Math.ceil((cx + halfW) / tileSize) * tileSize;
        const ty0 = Math.floor((cy - halfH) / tileSize) * tileSize;
        const ty1 = Math.ceil((cy + halfH) / tileSize) * tileSize;
        for (let ty = ty0; ty <= ty1; ty += tileSize) {
          if (ty < -ARENA_HALF - tileSize || ty > ARENA_HALF + tileSize) continue;
          const by = Math.floor(ty / (tileSize * 2));
          for (let tx = tx0; tx <= tx1; tx += tileSize) {
            if (tx < -ARENA_HALF - tileSize || tx > ARENA_HALF + tileSize) continue;
            const out = Math.abs(tx) > ARENA_HALF || Math.abs(ty) > ARENA_HALF;
            const bx = Math.floor(tx / (tileSize * 2));
            const mh = tileMatHash(bx, by) % 10;
            const tileSp = out ? sp.tile_concrete : (mh < 5 ? sp.tile_concrete : (mh < 8 ? sp.tile_metal : sp.tile_paint));
            glr.push(tileSp, tx, ty, tileSize, tileSize, 0, out ? 0.28 : 0.78, out ? 0.30 : 0.80, out ? 0.40 : 0.86, 1, 0);
          }
        }
      }

      // 1a. Persistent Blood-Dark & Scorch Decals (3D alpha-masked decals when loaded, else procedural)
      const dBlood1 = hasEnv3D ? Atlas.getEnvSprite('decal_blood_1') : null;
      const dBlood2 = hasEnv3D ? Atlas.getEnvSprite('decal_blood_2') : null;
      const dScorch1 = hasEnv3D ? Atlas.getEnvSprite('decal_scorch_1') : null;
      const dScorch2 = hasEnv3D ? Atlas.getEnvSprite('decal_scorch_2') : null;
      const dCrack1 = hasEnv3D ? Atlas.getEnvSprite('decal_crack_1') : null;
      const dCrack2 = hasEnv3D ? Atlas.getEnvSprite('decal_crack_2') : null;
      const dPud1 = hasEnv3D ? Atlas.getEnvSprite('decal_puddle_1') : null;
      const dPud2 = hasEnv3D ? Atlas.getEnvSprite('decal_puddle_2') : null;

      if (dBlood1 && dScorch1 && glr.flushArt) {
        const decSh = dBlood1.sheet;
        let dPush = 0;
        // Ambient floor cracks & wet oil/water puddles on the 3D floor
        if (dPud1) {
          for (let i = 0; i < puddles.length; i++) {
            const p = puddles[i];
            if (Math.abs(p.x - cx) > halfW || Math.abs(p.y - cy) > halfH) continue;
            const dsp = (i & 1) ? (dPud2 || dPud1) : dPud1;
            if (dsp.sheet === decSh) {
              const sz = Math.max(p.w, p.h) * 0.92;
              glr.push(dsp, p.x, p.y, sz, sz, p.rot, 1, 1, 1, 0.85, 0);
              dPush++;
            }
          }
        }
        if (dCrack1) {
          for (let i = 0; i < vents.length; i++) {
            const v = vents[i];
            if (Math.abs(v.x - cx) > halfW || Math.abs(v.y - cy) > halfH) continue;
            const dsp = (i & 1) ? (dCrack2 || dCrack1) : dCrack1;
            if (dsp.sheet === decSh) {
              glr.push(dsp, v.x, v.y, v.s * 1.45, v.s * 1.45, v.phase, 1, 1, 1, 0.78, 0);
              dPush++;
            }
          }
        }
        for (let i = 0; i < MAX_DC; i++) {
          if (!dcAlive[i]) continue;
          if (Math.abs(dcX[i] - cx) > halfW + dcSize[i] || Math.abs(dcY[i] - cy) > halfH + dcSize[i]) continue;
          const dsp = dcKind[i] === 0
            ? ((i & 1) ? (dBlood2 || dBlood1) : dBlood1)
            : ((i & 1) ? (dScorch2 || dScorch1) : dScorch1);
          if (dsp.sheet === decSh) {
            glr.push(dsp, dcX[i], dcY[i], dcSize[i] * 1.35, dcSize[i] * 1.35, dcRot[i], 1, 1, 1, dcAlpha[i], 0);
            dPush++;
          }
        }
        if (dPush > 0) glr.flushArt(decSh, 1.25);
      } else {
        for (let i = 0; i < MAX_DC; i++) {
          if (!dcAlive[i]) continue;
          if (Math.abs(dcX[i] - cx) > halfW + dcSize[i] || Math.abs(dcY[i] - cy) > halfH + dcSize[i]) continue;
          const dSp = dcKind[i] === 0 ? sp.decal_blood : sp.decal_scorch;
          glr.push(dSp, dcX[i], dcY[i], dcSize[i], dcSize[i], dcRot[i], 1, 1, 1, dcAlpha[i], 0);
        }
      }

      // Soft light pool on the ground around the hero (illuminates floor under hero without washing out hero sprite)
      if (hasEnv3D) {
        if (!dBlood1 || !dScorch1) glr.flushNormal();
        glr.push(sp.light_glow, state.px, state.py, 270, 270, 0, 0.80, 0.90, 1.0, 0.16, 0);
        glr.flushAdditive();
      }

      // 1b. Markings (skipped when 3D ground is loaded so yellow arrows/helipad are gone) & Harbour Ice Patches
      if (!hasEnv3D) {
        for (let i = 0; i < markings.length; i++) {
          const m = markings[i];
          if (Math.abs(m.x - cx) > halfW + m.w || Math.abs(m.y - cy) > halfH + m.h) continue;
          glr.push(sp[m.kind], m.x, m.y, m.w, m.h, m.rot, 1, 1, 1, 0.92, 0);
        }
      }
      if (state.arenaId === 'harbour') {
        for (let i = 0; i < icePatches.length; i++) {
          const ip = icePatches[i];
          if (Math.abs(ip.x - cx) > halfW + ip.r || Math.abs(ip.y - cy) > halfH + ip.r) continue;
          glr.push(sp.proj_orb, ip.x, ip.y, ip.r * 2, ip.r * 2, 0, 0.36, 0.68, 0.86, 0.16, 0);
          glr.push(sp.ring, ip.x, ip.y, ip.r * 2, ip.r * 2, 0, 0.48, 0.78, 0.94, 0.34, 0);
        }
      }

      // 1b. Parapet
      const pStep = 64;
      for (let p = -ARENA_HALF; p <= ARENA_HALF; p += pStep) {
        if (Math.abs(p - cx) < halfW + pStep) {
          if (Math.abs(-ARENA_HALF - cy) < halfH + pStep) glr.push(sp.parapet, p, -ARENA_HALF, pStep, 34, 0, 0.65, 0.68, 0.72, 1, 0);
          if (Math.abs(ARENA_HALF - cy) < halfH + pStep) glr.push(sp.parapet, p, ARENA_HALF, pStep, 34, Math.PI, 0.65, 0.68, 0.72, 1, 0);
        }
        if (Math.abs(p - cy) < halfH + pStep) {
          if (Math.abs(-ARENA_HALF - cx) < halfW + pStep) glr.push(sp.parapet, -ARENA_HALF, p, pStep, 34, -Math.PI * 0.5, 0.65, 0.68, 0.72, 1, 0);
          if (Math.abs(ARENA_HALF - cx) < halfW + pStep) glr.push(sp.parapet, ARENA_HALF, p, pStep, 34, Math.PI * 0.5, 0.65, 0.68, 0.72, 1, 0);
        }
      }
      glr.push(sp.solid_white, 0, -ARENA_HALF + 16, ARENA_HALF * 2, 3, 0, 0.78, 0.14, 0.24, 0.55, 0);
      glr.push(sp.solid_white, 0, ARENA_HALF - 16, ARENA_HALF * 2, 3, 0, 0.78, 0.14, 0.24, 0.55, 0);
      glr.push(sp.solid_white, -ARENA_HALF + 16, 0, 3, ARENA_HALF * 2, 0, 0.12, 0.68, 0.80, 0.55, 0);
      glr.push(sp.solid_white, ARENA_HALF - 16, 0, 3, ARENA_HALF * 2, 0, 0.12, 0.68, 0.80, 0.55, 0);

      // 2. Puddles, cables, vents, signs (procedural puddles/vents/signs hidden when 3D env is loaded)
      if (!hasEnv3D) {
        for (let i = 0; i < puddles.length; i++) {
          const p = puddles[i];
          if (Math.abs(p.x - cx) > halfW || Math.abs(p.y - cy) > halfH) continue;
          glr.push(sp.puddle_base, p.x, p.y, p.w, p.h, p.rot, 1, 1, 1, 0.92, 0);
          glr.push(sp.puddle_sheen, p.x, p.y, p.w * 0.84, p.h * 0.78, p.rot, p.r, p.g, p.b, 0.36, 0);
        }
      }
      for (let i = 0; i < cables.length; i++) {
        const c = cables[i];
        const mx = (c.x1 + c.x2) * 0.5, my = (c.y1 + c.y2) * 0.5;
        if (Math.abs(mx - cx) > halfW + 220 || Math.abs(my - cy) > halfH + 220) continue;
        const dx = c.x2 - c.x1, dy = c.y2 - c.y1;
        const len = Math.hypot(dx, dy);
        glr.push(sp.solid_white, mx, my, len, c.w, Math.atan2(dy, dx), 0.04, 0.045, 0.06, 0.78, 0);
      }
      if (!hasEnv3D) {
        for (let i = 0; i < vents.length; i++) {
          const v = vents[i];
          if (Math.abs(v.x - cx) > halfW || Math.abs(v.y - cy) > halfH) continue;
          glr.push(sp.vent, v.x, v.y, v.s, v.s, 0, 1, 1, 1, 0.95, 0);
        }
        for (let i = 0; i < signs.length; i++) {
          const s = signs[i];
          if (Math.abs(s.x - cx) > halfW || Math.abs(s.y - cy) > halfH) continue;
          glr.push(sp.neon_sign, s.x, s.y, 118, 56, s.rot, 1, 1, 1, 1, 0);
        }
      }

      // 2b. Metro Train track warning & train body
      if (state.train.state === 1) {
        const blink = 0.25 + 0.22 * Math.sin(state.time * 18);
        glr.push(sp.solid_white, 0, state.train.y, ARENA_HALF * 2, 108, 0, 1, 0.16, 0.22, blink, 0);
        glr.push(sp.solid_white, 0, state.train.y - 54, ARENA_HALF * 2, 4, 0, 1, 0.72, 0.12, 0.85, 0);
        glr.push(sp.solid_white, 0, state.train.y + 54, ARENA_HALF * 2, 4, 0, 1, 0.72, 0.12, 0.85, 0);
      } else if (state.train.state === 2) {
        glr.push(sp.solid_white, state.train.x, state.train.y, 640, 104, 0, 0.18, 0.24, 0.30, 0.98, 0);
        glr.push(sp.solid_white, state.train.x, state.train.y, 620, 16, 0, 1, 0.55, 0.15, 0.95, 0);
        glr.push(sp.solid_white, state.train.x + state.train.dir * 310, state.train.y, 24, 86, 0, 1, 0.92, 0.65, 1, 0);
      }

      // 2c. Stage Gate & Mid-Stage Event Zones
      if (state.gate.active) {
        const pulse = 1 + Math.sin(state.time * 6) * 0.08;
        glr.push(sp.proj_vortex, state.gate.x, state.gate.y, 136 * pulse, 136 * pulse, state.time * 2.5, 0.18, 0.95, 0.68, 0.95, 0);
        glr.push(sp.ring, state.gate.x, state.gate.y, 120 * pulse, 120 * pulse, 0, 0.18, 1, 0.72, 0.95, 0);
      }
      if (state.event && state.event.kind !== 'hunt') {
        const ev = state.event;
        const col = ev.kind === 'beacon' ? [0.0, 0.92, 1.0] : (ev.kind === 'altar' ? [0.95, 0.22, 0.42] : [1.0, 0.82, 0.22]);
        glr.push(sp.ring, ev.x, ev.y, ev.r * 2, ev.r * 2, 0, col[0], col[1], col[2], 0.9, 0);
        glr.push(sp.proj_orb, ev.x, ev.y, 38, 38, 0, col[0], col[1], col[2], 0.85, 0);
      }

      // 3. Ground Zones (dark industrial danger telegraphs, crisp & easy to read)
      for (let i = 0; i < MAX_ZN; i++) {
        if (!znAlive[i]) continue;
        const k = znKind[i];
        const a = Math.min(1, znLife[i] / Math.max(0.01, znMaxLife[i]));
        const hf = heroNearFade(znX[i], znY[i], 68, 120, 0.45);
        if (k === 0) {
          glr.push(sp.proj_acid, znX[i], znY[i], znR[i] * 2, znR[i] * 2, 0, 0.65, 0.88, 0.22, Math.min(0.75, a * 1.8) * hf, 0);
        } else if (k === 4 || k === 9 || k === 10) {
          const cr = k === 9 ? 0.18 : 0.90, cg = k === 9 ? 0.78 : (k === 10 ? 0.44 : 0.12), cb0 = k === 9 ? 0.94 : 0.16;
          glr.push(sp.ring, znX[i], znY[i], znMaxR[i] * 2, znMaxR[i] * 2, 0, cr, cg, cb0, 0.88, 0);
          glr.push(sp.proj_orb, znX[i], znY[i], znR[i] * 2, znR[i] * 2, 0, cr * 0.75, cg * 0.75, cb0 * 0.75, 0.22, 0);
        } else if (k === 5) {
          const pulse = 1 + Math.sin(state.time * 10 + i) * 0.14;
          glr.push(sp.proj_mine, znX[i], znY[i], 28 * pulse, 28 * pulse, 0, 1, 1, 1, 1, 0);
        } else if (k === 6) {
          glr.push(sp.proj_vortex, znX[i], znY[i], znR[i] * 2.1, znR[i] * 2.1, state.time * 4.5, 0.85, 0.78, 1, Math.min(0.85, a * 2.2) * hf, 0);
        } else if (k === 8) {
          glr.push(sp.turret_body, znX[i], znY[i], 38, 38, state.time * 1.4, 0.9, 0.92, 0.95, 1, 0);
        } else if (k === 1 || k === 2 || k === 3 || k === 7) {
          const r = k === 3 ? 0.16 : (k === 7 ? 0.35 : 0.92);
          const g = k === 3 ? 0.84 : (k === 2 ? 0.45 : (k === 7 ? 0.78 : 0.18));
          const b = k === 3 ? 0.54 : (k === 2 ? 0.12 : (k === 7 ? 0.94 : 0.36));
          glr.push(sp.ring, znX[i], znY[i], znR[i] * 2, znR[i] * 2, 0, r, g, b, a * 0.82 * hf, 0);
        }
      }

      // 4. Obstacles & Landmarks (3D multi-part props sized to match collision boxes when loaded)
      artQCount = 0;
      let maxSheetUsed = -1;
      function queueArt(frame, x, y, sz, r, g, b, a, flash, rimR, rimG, rimB, rimStr, emisScale) {
        if (artQCount >= MAX_ART_Q) return;
        const q = artQCount++;
        artQSp[q] = frame;
        artQSheet[q] = frame.sheet;
        artQX[q] = x;
        artQY[q] = y;
        artQSz[q] = sz;
        artQR[q] = r;
        artQG[q] = g;
        artQB[q] = b;
        artQA[q] = a;
        artQFlash[q] = flash;
        artQRimR[q] = rimR || 0;
        artQRimG[q] = rimG || 0;
        artQRimB[q] = rimB || 0;
        artQRimStr[q] = rimStr || 0;
        artQEmis[q] = emisScale != null ? emisScale : 1.0;
        if (frame.sheet > maxSheetUsed) maxSheetUsed = frame.sheet;
      }

      const obsPropList = STAGE_OBS_PROPS[state.arenaId] || STAGE_OBS_PROPS.rooftops;
      const lmPropMap = STAGE_LM_PROPS[state.arenaId] || STAGE_LM_PROPS.rooftops;
      let obsPropIdx = 0;
      for (let i = 0; i < obstacles.length; i++) {
        const o = obstacles[i];
        if (!o.kind) continue;
        const pIdx = obsPropIdx++;
        if (Math.abs(o.x - cx) > halfW + 120 || Math.abs(o.y - cy) > halfH + 120) continue;
        const pSp = hasEnv3D ? Atlas.getEnvSprite(obsPropList[pIdx % obsPropList.length]) : null;
        if (pSp) {
          const pSz = Math.max(o.hw, o.hh) * 2.55;
          glr.push(sp.soft_shadow, o.x, o.y + o.hh * 0.45, pSz * 0.92, pSz * 0.56, 0, 1, 1, 1, 0.78, 0);
          queueArt(pSp, o.x, o.y - o.hh * 0.12, pSz, 1, 1, 1, 1, 0);
        } else {
          glr.push(sp[o.kind], o.x, o.y, 108, 100, 0, 1, 1, 1, 1, 0);
        }
      }
      for (let i = 0; i < landmarks.length; i++) {
        const lm = landmarks[i];
        if (lm.overhead) continue;
        if (Math.abs(lm.x - cx) > halfW + lm.w || Math.abs(lm.y - cy) > halfH + lm.h) continue;
        const pId = lmPropMap[lm.kind];
        const pSp = (hasEnv3D && pId) ? Atlas.getEnvSprite(pId) : null;
        if (pSp) {
          const pSz = Math.max(136, Math.min(220, (lm.w + lm.h) * 0.48));
          glr.push(sp.soft_shadow, lm.x, lm.y + pSz * 0.22, pSz * 0.95, pSz * 0.56, 0, 1, 1, 1, 0.80, 0);
          queueArt(pSp, lm.x, lm.y - pSz * 0.08, pSz, 1, 1, 1, 1, 0);
        } else if (!hasEnv3D) {
          glr.push(sp[lm.kind], lm.x, lm.y, lm.w, lm.h, lm.rot, 1, 1, 1, 1, 0);
        }
      }

      // Flush procedural ground zones, parapet & prop shadows, then draw 3D props BEFORE pickups & enemies
      if (artQCount > 0 && maxSheetUsed >= 0) {
        glr.flushNormal();
        for (let shIdx = 0; shIdx <= maxSheetUsed; shIdx++) {
          let pushed = 0;
          for (let q = 0; q < artQCount; q++) {
            if (artQSheet[q] !== shIdx) continue;
            glr.push(artQSp[q], artQX[q], artQY[q], artQSz[q], artQSz[q], 0, artQR[q], artQG[q], artQB[q], artQA[q], artQFlash[q]);
            pushed++;
          }
          if (pushed > 0 && glr.flushArt) glr.flushArt(shIdx, 1.55);
        }
        artQCount = 0;
        maxSheetUsed = -1;
      }

      const redMot = w.Solo.reducedMotion();
      for (let i = 0; i < vents.length; i++) {
        const v = vents[i];
        if (Math.abs(v.x - cx) > halfW || Math.abs(v.y - cy) > halfH) continue;
        const p1 = redMot ? 0.35 : ((state.time * 0.32 + v.phase) % 1);
        const p2 = redMot ? 0.70 : ((p1 + 0.5) % 1);
        glr.push(sp.steam_puff, v.x + p1 * 26, v.y - p1 * 34, 42 + p1 * 48, 42 + p1 * 48, p1 * 1.4, 0.65, 0.74, 0.84, Math.sin(p1 * Math.PI) * 0.24, 0);
        glr.push(sp.steam_puff, v.x + p2 * 26, v.y - p2 * 34, 42 + p2 * 48, 42 + p2 * 48, p2 * 1.4, 0.65, 0.74, 0.84, Math.sin(p2 * Math.PI) * 0.24, 0);
      }

      // 5. Pickups (dark-world grounded tints, crisp & easy to read)
      const pkSprites = [sp.pk_shard, sp.pk_shard, sp.pk_shard, sp.pk_coin, sp.pk_chest, sp.pk_magnet, sp.pk_bomb, sp.pk_heal];
      for (let i = 0; i < MAX_PK; i++) {
        if (!pkAlive[i]) continue;
        if (Math.abs(pkX[i] - cx) > halfW || Math.abs(pkY[i] - cy) > halfH) continue;
        const k = pkKind[i];
        let r = 1, g = 1, b = 1, sz = 26;
        if (k === 0) { r = 0.14; g = 0.84; b = 0.94; sz = 20; }
        else if (k === 1) { r = 0.36; g = 0.90; b = 0.30; sz = 24; }
        else if (k === 2) { r = 0.95; g = 0.72; b = 0.18; sz = 28; }
        else if (k === 3) { sz = 22; }
        else if (k === 4) { sz = 40; }
        else { sz = 34; }
        glr.push(pkSprites[k], pkX[i], pkY[i], sz, sz, 0, r, g, b, 1, 0);
      }

      // 6. Enemies, 3D Corpses & Hero (queue 3D normal-mapped sprites; fallback to procedural)

      // 6a. Short-lived 3D death poses
      if (has3D) {
        for (let i = 0; i < MAX_CP; i++) {
          if (!cpAlive[i]) continue;
          if (Math.abs(cpX[i] - cx) > halfW || Math.abs(cpY[i] - cy) > halfH) continue;
          const def = Data.ENEMIES[cpType[i]];
          const fr = def ? Atlas.getArtFrame(def.id, cpDir[i], 'death_0') : null;
          if (!fr) continue;
          const fade = Math.max(0, cpLife[i] / Math.max(0.01, cpMaxLife[i]));
          queueArt(fr, cpX[i], cpY[i], cpSize[i], 0.85, 0.82, 0.84, fade * 0.9, 0, 0, 0, 0, 0, cpType[i] === 3 ? 0.30 : 1.0);
        }
      }

      // 6b. Living Enemies
      for (let i = 0; i < MAX_EN; i++) {
        if (!enAlive[i]) continue;
        if (Math.abs(enX[i] - cx) > halfW || Math.abs(enY[i] - cy) > halfH) continue;
        const def = Data.ENEMIES[enType[i]];
        const sz = enR[i] * (def.isBoss ? 5.1 : 4.35);
        const flash = enFlash[i] > 0 ? Math.min(1, enFlash[i] / 0.06) : 0;
        const chilled = enSlow[i] > 0;
        const tintR = chilled ? 0.58 : (enMarked[i] ? 1.0 : (enElite[i] ? 1.0 : 0.98));
        const tintG = chilled ? 0.88 : (enMarked[i] ? 0.55 : (enElite[i] ? 0.95 : 0.98));
        const tintB = chilled ? 1.0 : (enMarked[i] ? 0.35 : (enElite[i] ? 0.72 : 1.0));
        const eInner = 72 + enR[i] * 0.6;
        const nearFade = heroNearFade(enX[i], enY[i], eInner, eInner + 46, 0.45);
        const alpha = (enType[i] === 8 ? 0.86 : 1) * nearFade;
        if (enMarked[i]) {
          glr.push(sp.ring, enX[i], enY[i], sz * 0.9, sz * 0.9, 0, 1, 0.22, 0.32, 0.85 * nearFade, 0);
        }
        let fr3d = null;
        if (has3D) {
          const dir = angleToDir(enAngle[i]);
          const isAtk = (enState[i] === 2) || (def.isBoss && enTimer[i] < 0.35);
          const pose = isAtk ? 'attack_0' : WALK_POSES[((state.time * (def.isBoss ? 5.2 : 8.5) + i * 0.7) | 0) & 3];
          fr3d = Atlas.getArtFrame(def.id, dir, pose);
        }
        if (fr3d) {
          // Soft ground contact shadow in procedural pass before 3D sprite
          glr.push(sp.soft_shadow, enX[i], enY[i] + enR[i] * 0.75, sz * 0.68, sz * 0.42, 0, 1, 1, 1, 0.78 * alpha, 0);
          // Per-enemy-kind edge rim color (elites stronger & gold-boosted; splitter lower emission so body shows)
          const isElite = enElite[i] === 1;
          const rR = isElite ? (def.rC * 0.55 + 0.45) : def.rC;
          const rG = isElite ? (def.gC * 0.55 + 0.38) : def.gC;
          const rB = isElite ? (def.bC * 0.55 + 0.11) : def.bC;
          const rStr = (isElite || enMarked[i]) ? 0.95 : (def.isBoss ? 0.80 : 0.52);
          const emScale = enType[i] === 3 ? 0.30 : 1.0;
          queueArt(fr3d, enX[i], enY[i], sz * 1.12, tintR, tintG, tintB, alpha, flash, rR, rG, rB, rStr, emScale);
        } else {
          glr.push(sp[def.sprite], enX[i], enY[i], sz, sz, enAngle[i], tintR, tintG, tintB, alpha, flash);
        }
      }

      // 7. Prepare Hero frame + ground contact shadow (hero & ring draw last after all enemies & effects)
      const heroDef = Data.HEROES[state.heroIdx] || Data.HEROES[0];
      const heroRot = Math.atan2(state.aimY, state.aimX);
      const heroFlash = state.hitFlash > 0 ? Math.min(1, state.hitFlash / 0.06) : 0;
      let heroFr3d = null;
      if (has3D) {
        const hDir = angleToDir(heroRot);
        const hPose = state.attackFlash > 0
          ? 'attack_0'
          : (state.moveTimer > 0.04 ? WALK_POSES[((state.animTime * 9.0) | 0) & 3] : 'walk_1');
        heroFr3d = Atlas.getArtFrame(heroDef.id, hDir, hPose);
      }
      if (heroFr3d) {
        glr.push(sp.soft_shadow, state.px, state.py + 25, 86, 48, 0, 1, 1, 1, 0.84, 0);
      }

      // Flush procedural ground/shadows/fallback enemies, then render 3D normal-mapped enemies & corpses
      glr.flushNormal();

      if (artQCount > 0 && maxSheetUsed >= 0) {
        for (let shIdx = 0; shIdx <= maxSheetUsed; shIdx++) {
          let pushed = 0;
          for (let q = 0; q < artQCount; q++) {
            if (artQSheet[q] !== shIdx) continue;
            glr.push(
              artQSp[q], artQX[q], artQY[q], artQSz[q], artQSz[q], 0,
              artQR[q], artQG[q], artQB[q], artQA[q], artQFlash[q],
              artQRimR[q], artQRimG[q], artQRimB[q], artQRimStr[q], artQEmis[q]
            );
            pushed++;
          }
          if (pushed > 0 && glr.flushArt) glr.flushArt(shIdx, 2.15);
        }
      }

      if (state.weapons[1] > 0) {
        const lv = state.weapons[1], ev = state.evolved[1], evo = ev >= 1, asc = ev >= 2;
        const count = asc ? 7 : (evo ? 6 : Math.min(6, 1 + Math.ceil(lv * 0.65)));
        const orbitR = (evo ? 112 : (70 + lv * 5)) * stats.areaMul * (asc ? 1.12 : 1);
        const sawSz = (evo ? 48 : (28 + lv * 2.5)) * stats.areaMul * (asc ? 1.15 : 1);
        for (let s = 0; s < count; s++) {
          const a = state.sawAngle + (s / count) * Math.PI * 2;
          glr.push(sp.proj_saw, state.px + Math.cos(a) * orbitR, state.py + Math.sin(a) * orbitR, sawSz, sawSz, state.sawAngle * 3, 1, asc ? 0.85 : (evo ? 0.25 : 0.45), evo ? 0.35 : 0.22, 1, 0);
        }
      }
      if (state.weapons[7] > 0) {
        const drones = state.evolved[7] >= 1 ? 2 : 1;
        for (let dIdx = 0; dIdx < drones; dIdx++) {
          const a = state.droneAngle + dIdx * Math.PI;
          glr.push(sp.drone_body, state.px + Math.cos(a) * 62, state.py + Math.sin(a) * 62, 32, 32, a + Math.PI * 0.5, 1, 1, 1, 1, 0);
        }
      }

      // 8. Projectiles (fade near hero so effects don't obscure the player)
      for (let i = 0; i < MAX_PR; i++) {
        if (!prAlive[i]) continue;
        if (Math.abs(prX[i] - cx) > halfW || Math.abs(prY[i] - cy) > halfH) continue;
        const k = prKind[i], evo = prEvo[i] === 1;
        const pf = heroNearFade(prX[i], prY[i], 66, 112, 0.45);
        if (k === 0) glr.push(sp.proj_dart, prX[i], prY[i], evo ? 34 : 24, evo ? 20 : 14, prRot[i], 0, 0.95, 1, pf, 0);
        else if (k === 1) glr.push(sp.proj_scythe, prX[i], prY[i], prR[i] * 2.2, prR[i] * 2.2, prRot[i], evo ? 1 : 0.85, evo ? 0.25 : 0.3, 1, pf, 0);
        else if (k === 2) glr.push(sp.proj_orb, prX[i], prY[i], 26, 26, 0, 1, 0.55, 0.1, pf, 0);
        else if (k === 3) glr.push(sp.proj_dart, prX[i], prY[i], 22, 13, prRot[i], 0.2, 0.95, 0.65, pf, 0);
        else if (k === 4) glr.push(sp.proj_frost, prX[i], prY[i], 28, 17, prRot[i], 0.55, 0.9, 1, pf, 0);
        else if (k === 5) glr.push(sp.proj_orb, prX[i], prY[i], 24, 24, 0, 1, 0.18, 0.45, pf, 0);
        else if (k === 6) glr.push(sp.proj_flame, prX[i], prY[i], prR[i] * 2.2, prR[i] * 2.2, prRot[i], 1, evo ? 0.85 : 0.65, evo ? 0.25 : 0.15, Math.min(1, prLife[i] * 3) * pf, 0);
        else if (k === 7) glr.push(sp.proj_chakram, prX[i], prY[i], prR[i] * 2.2, prR[i] * 2.2, prRot[i], 1, evo ? 0.8 : 0.28, evo ? 0.2 : 0.48, pf, 0);
        else if (k === 8) glr.push(sp.proj_spear, prX[i], prY[i], evo ? 48 : 38, evo ? 18 : 14, prRot[i], evo ? 1 : 0.88, evo ? 0.86 : 0.94, evo ? 0.28 : 1, pf, 0);
        else if (k === 9) glr.push(sp.proj_dart, prX[i], prY[i], evo ? 26 : 20, evo ? 14 : 11, prRot[i], 0.18, 0.92, 0.78, pf, 0);
      }

      // 9. Particles & Overhead
      for (let i = 0; i < MAX_PT; i++) {
        if (!ptAlive[i]) continue;
        const a = Math.max(0, ptLife[i] / ptMaxLife[i]);
        const pf = heroNearFade(ptX[i], ptY[i], 72, 120, 0.45);
        const s = ptSize[i] * (0.4 + 0.6 * a);
        const spr = ptKind[i] === 1 ? sp.part_spark : sp.part_sq;
        glr.push(spr, ptX[i], ptY[i], s, s, Math.atan2(ptVy[i], ptVx[i]), ptR[i], ptG[i], ptB[i], a * pf, 0);
      }
      if (!hasEnv3D) {
        for (let i = 0; i < landmarks.length; i++) {
          const lm = landmarks[i];
          if (!lm.overhead) continue;
          if (Math.abs(lm.x - cx) > halfW + lm.w || Math.abs(lm.y - cy) > halfH + lm.h) continue;
          glr.push(sp[lm.kind], lm.x, lm.y, lm.w, lm.h, lm.rot, 1, 1, 1, 0.96, 0);
        }
      }

      // 9b. Subtle Atmospheric Fog Wisps & Slanted Rain (less haze so hero/enemies stay sharp)
      if (!redMot) {
        const fogR = state.arenaId === 'metro' ? 0.12 : (state.arenaId === 'harbour' ? 0.36 : 0.18);
        const fogG = state.arenaId === 'metro' ? 0.32 : (state.arenaId === 'harbour' ? 0.50 : 0.24);
        const fogB = state.arenaId === 'metro' ? 0.30 : (state.arenaId === 'harbour' ? 0.64 : 0.36);
        for (let f = 0; f < 5; f++) {
          const fx = cx + Math.sin(state.time * 0.18 + f * 1.9) * (viewW * 0.48);
          const fy = cy + Math.cos(state.time * 0.14 + f * 2.3) * (viewH * 0.44);
          const fsz = 320 + (f % 3) * 100;
          glr.push(sp.steam_puff, fx, fy, fsz, fsz * 0.68, f * 0.6, fogR, fogG, fogB, 0.06, 0);
        }
        const rainCount = state.arenaId === 'metro' ? 16 : 38;
        const rainSpeed = state.arenaId === 'harbour' ? 780 : 960;
        const rainAngle = state.arenaId === 'harbour' ? 1.24 : 1.34;
        const rCos = Math.cos(rainAngle), rSin = Math.sin(rainAngle);
        const spanW = viewW + 260, spanH = viewH + 260;
        for (let r = 0; r < rainCount; r++) {
          const seed = r * 73.13;
          const phase = (state.time * rainSpeed + seed * 19.7) % spanH;
          const rx = cx - spanW * 0.5 + (((seed * 41.3 + phase * (rCos / Math.max(0.2, rSin))) % spanW) + spanW) % spanW;
          const ry = cy - spanH * 0.5 + phase;
          glr.push(sp.rain_drop, rx, ry, 30 + (r % 3) * 10, 14, rainAngle, 0.68, 0.82, 0.96, state.arenaId === 'metro' ? 0.14 : 0.22, 0);
        }
      }

      glr.flushNormal();

      // ── Additive Dynamic Lighting & Beams (restrained haze so hero & silhouettes pop cleanly) ──
      if (!hasEnv3D) {
        glr.push(sp.light_glow, state.px, state.py, 220, 220, 0, 0.22, 0.44, 0.56, 0.09, 0);
      }
      for (let i = 0; i < lightPools.length; i++) {
        const lp = lightPools[i];
        if (Math.abs(lp.x - cx) > halfW + lp.rad || Math.abs(lp.y - cy) > halfH + lp.rad) continue;
        glr.push(sp.light_glow, lp.x, lp.y, lp.rad * 1.75, lp.rad * 1.75, 0, lp.r, lp.g, lp.b, lp.a * 0.40, 0);
      }
      for (let i = 0; i < MAX_LT; i++) {
        if (!ltAlive[i]) continue;
        const a = Math.max(0, ltLife[i] / ltMaxLife[i]);
        const lf = heroNearFade(ltX[i], ltY[i], 80, 140, 0.35);
        glr.push(sp.light_glow, ltX[i], ltY[i], ltRad[i] * 1.7, ltRad[i] * 1.7, 0, ltR[i], ltG[i], ltB[i], a * 0.42 * lf, 0);
      }
      for (let i = 0; i < MAX_SG; i++) {
        if (!sgAlive[i]) continue;
        const dx = sgX2[i] - sgX1[i], dy = sgY2[i] - sgY1[i];
        const len = Math.hypot(dx, dy);
        if (len < 1) continue;
        const mx = (sgX1[i] + sgX2[i]) * 0.5, my = (sgY1[i] + sgY2[i]) * 0.5;
        const a = Math.max(0, sgLife[i] / sgMaxLife[i]);
        const sf = heroSegFade(sgX1[i], sgY1[i], sgX2[i], sgY2[i], 68, 118, 0.45);
        glr.push(sp.proj_beam, mx, my, len, sgW[i] * 2.4, Math.atan2(dy, dx), sgR[i], sgG[i], sgB[i], a * sf, 0);
      }

      glr.flushAdditive();

      // ── Final Hero Pass: ground ring in hero's colour + hero (~15% larger, 2px light outline)
      // Drawn after all enemies, projectiles, particles & weapon flashes so the hero is never hidden
      const hRgb = HERO_RGB[state.heroIdx] || HERO_RGB[0];
      const hR = hRgb[0], hG = hRgb[1], hB = hRgb[2];
      const heroAlpha = state.dashTimer > 0 ? 0.78 : 1;
      glr.push(sp.light_glow, state.px, state.py + 22, 96, 60, 0, hR, hG, hB, 0.24, 0);
      glr.push(sp.ring, state.px, state.py + 22, 90, 56, 0, hR, hG, hB, 0.96, 0);
      if (state.shieldTimer > 0 || (hasRelic('kinetic_shield') && state.kineticShieldCd <= 0)) {
        glr.push(sp.ring, state.px, state.py, 104, 104, 0, 0.28, 0.82, 1, 0.72, 0);
      }
      if (!heroFr3d) {
        glr.push(sp[heroDef.sprite], state.px, state.py, HERO_DRAW_SIZE * 1.15, HERO_DRAW_SIZE * 1.15, heroRot, 1, 1, 1, heroAlpha, heroFlash);
      }
      glr.flushNormal();

      if (heroFr3d && glr.flushArt) {
        const oTint = OUTFIT_TINTS[state.outfitId] || OUTFIT_TINTS.classic;
        glr.push(heroFr3d, state.px, state.py, HERO_DRAW_SIZE * 1.31, HERO_DRAW_SIZE * 1.31, 0, oTint[0], oTint[1], oTint[2], heroAlpha, heroFlash);
        glr.flushArt(heroFr3d.sheet, 2.35, hR * 0.55 + 0.45, hG * 0.55 + 0.45, hB * 0.55 + 0.45, 0.65, true);
      }

      // ── 2D HUD Overlay ──
      if (hudCtx) {
        hudCtx.clearRect(0, 0, vw, vh);

        // Weak edge vignette (keeps atmosphere without darkening the playfield on phones in daylight)
        const vRad = Math.max(vw, vh) * 0.72;
        const vig = hudCtx.createRadialGradient(vw * 0.5, vh * 0.5, vRad * 0.52, vw * 0.5, vh * 0.5, vRad);
        vig.addColorStop(0, 'rgba(4, 6, 12, 0)');
        vig.addColorStop(1, 'rgba(3, 5, 10, 0.18)');
        hudCtx.fillStyle = vig;
        hudCtx.fillRect(0, 0, vw, vh);

        const hx = (state.px - cx) * camScale + vw * 0.5;
        const hy = (state.py - cy + 60) * camScale + vh * 0.5;
        const hpRatio = Math.max(0, state.hp / Math.max(1, state.maxHp));
        hudCtx.fillStyle = 'rgba(7,7,12,0.86)';
        hudCtx.fillRect(hx - 28, hy, 56, 7);
        hudCtx.fillStyle = hpRatio > 0.35 ? '#2ee59d' : '#ff385c';
        hudCtx.fillRect(hx - 27, hy + 1, 54 * hpRatio, 5);

        // Directional pointer for Stage Gate or Active Event
        let navX = null, navY = null, navCol = '#2ee59d';
        if (state.gate.active) {
          navX = state.gate.x; navY = state.gate.y; navCol = '#2ee59d';
        } else if (state.event && state.event.kind !== 'hunt') {
          navX = state.event.x; navY = state.event.y;
          navCol = state.event.kind === 'altar' ? '#ff2e63' : (state.event.kind === 'beacon' ? '#00f0ff' : '#ffd23f');
        }
        if (navX !== null) {
          const sx0 = (navX - cx) * camScale + vw * 0.5;
          const sy0 = (navY - cy) * camScale + vh * 0.5;
          if (sx0 < 24 || sx0 > vw - 24 || sy0 < 24 || sy0 > vh - 24) {
            const ang = Math.atan2(sy0 - vh * 0.5, sx0 - vw * 0.5);
            const ix0 = Math.max(32, Math.min(vw - 32, vw * 0.5 + Math.cos(ang) * (vw * 0.42)));
            const iy0 = Math.max(46, Math.min(vh - 46, vh * 0.5 + Math.sin(ang) * (vh * 0.40)));
            hudCtx.save();
            hudCtx.translate(ix0, iy0);
            hudCtx.rotate(ang);
            hudCtx.fillStyle = navCol;
            hudCtx.beginPath();
            hudCtx.moveTo(14, 0); hudCtx.lineTo(-8, -9); hudCtx.lineTo(-4, 0); hudCtx.lineTo(-8, 9);
            hudCtx.closePath();
            hudCtx.fill();
            hudCtx.restore();
          }
        }

        // Event progress bar at top center (below boss bar if any)
        if (state.event) {
          const ev = state.event;
          const bw = Math.min(240, vw - 80);
          const bx = (vw - bw) * 0.5;
          const by = state.activeBoss >= 0 ? 48 : 16;
          const ratio = ev.kind === 'hunt'
            ? (1 - ev.left / Math.max(1, ev.target))
            : (ev.kind === 'altar' ? (ev.timer / 36) : Math.min(1, ev.progress / Math.max(0.1, ev.target)));
          hudCtx.fillStyle = 'rgba(10,10,18,0.82)';
          hudCtx.fillRect(bx - 2, by - 2, bw + 4, 14);
          hudCtx.fillStyle = ev.kind === 'altar' ? '#ff2e63' : (ev.kind === 'beacon' ? '#00f0ff' : '#ffd23f');
          hudCtx.fillRect(bx, by, bw * Math.max(0, Math.min(1, ratio)), 10);
          hudCtx.font = '800 10px Unbounded, Inter, sans-serif';
          hudCtx.fillStyle = '#ffffff';
          hudCtx.textAlign = 'center';
          const evKey = ev.kind === 'hunt' ? 'ev_hunt' : (ev.kind === 'beacon' ? 'ev_beacon' : (ev.kind === 'altar' ? 'ev_altar' : 'ev_supply'));
          hudCtx.fillText(w.Solo.t(evKey) + ' (' + Math.ceil(ev.timer) + 's)', vw * 0.5, by + 22);
        }

        // Damage numbers (smaller, merged per enemy, max 25 on screen on phones)
        if (showDmgNums) {
          hudCtx.textAlign = 'center';
          hudCtx.textBaseline = 'middle';
          hudCtx.lineJoin = 'round';
          const isPhoneView = isMobile || vw < 720;
          const maxDraw = isPhoneView ? 25 : 64;
          const critFont = isPhoneView ? '900 13px Inter, system-ui, sans-serif' : '900 14px Inter, system-ui, sans-serif';
          const normFont = isPhoneView ? '800 10.5px Inter, system-ui, sans-serif' : '800 11.5px Inter, system-ui, sans-serif';
          let drawn = 0;
          for (let i = 0; i < MAX_DM && drawn < maxDraw; i++) {
            if (!dmAlive[i]) continue;
            const x = (dmX[i] - cx) * camScale + vw * 0.5;
            const y = (dmY[i] - cy) * camScale + vh * 0.5;
            if (x < -30 || x > vw + 30 || y < -30 || y > vh + 30) continue;
            const crit = dmCrit[i] === 1;
            const dmFade = heroNearFade(dmX[i], dmY[i], 62, 105, 0.45);
            hudCtx.globalAlpha = Math.min(1, dmLife[i] * 2.8) * dmFade;
            hudCtx.font = crit ? critFont : normFont;
            hudCtx.lineWidth = crit ? 2.6 : 2.1;
            hudCtx.strokeStyle = 'rgba(7, 8, 16, 0.90)';
            hudCtx.strokeText(dmVal[i], x, y);
            hudCtx.fillStyle = crit ? '#ffd23f' : '#f1f5f9';
            hudCtx.fillText(dmVal[i], x, y);
            drawn++;
          }
          hudCtx.globalAlpha = 1;
        }

        // Boss HP bar
        if (state.activeBoss >= 0 && enAlive[state.activeBoss]) {
          const b = state.activeBoss;
          const bDef = Data.ENEMIES[enType[b]];
          const bw = Math.min(340, vw - 40);
          const bx = (vw - bw) * 0.5, by = 14;
          const ratio = Math.max(0, enHp[b] / Math.max(1, enMaxHp[b]));
          hudCtx.fillStyle = 'rgba(10,10,18,0.86)';
          hudCtx.fillRect(bx - 3, by - 3, bw + 6, 18);
          hudCtx.fillStyle = '#ff2e63';
          hudCtx.fillRect(bx, by, bw * ratio, 12);
          hudCtx.font = '800 11px Unbounded, Inter, sans-serif';
          hudCtx.fillStyle = '#ffffff';
          hudCtx.textAlign = 'center';
          hudCtx.fillText(w.Solo.t(bDef.nameKey), vw * 0.5, by + 26);
        }
      }
    }

    // ── Snapshot Save / Restore (backward-compatible with pre-Stage-34 saves) ──
    function exportRun() {
      if (!state.running || state.over) return null;
      return {
        heroIdx: state.heroIdx,
        difficulty: state.difficulty,
        stage: state.stage,
        stageTime: state.stageTime,
        stageBossSpawned: state.stageBossSpawned,
        miniBossSpawned: state.miniBossSpawned,
        earlyBossBonus: state.earlyBossBonus,
        arenaId: state.arenaId,
        gate: { active: state.gate.active, x: state.gate.x, y: state.gate.y },
        time: state.time,
        kills: state.kills,
        coins: state.coins,
        score: state.score,
        level: state.level,
        xp: state.xp,
        xpNext: state.xpNext,
        px: state.px, py: state.py,
        hp: state.hp,
        endless: state.endless,
        won: state.won,
        revivesLeft: state.revivesLeft,
        rerollsLeft: state.rerollsLeft,
        bossSpawned: state.bossSpawned.slice(),
        weapons: Array.from(state.weapons),
        evolved: Array.from(state.evolved),
        passives: Array.from(state.passives),
        relics: state.relics.slice(),
        pacts: Object.assign({}, state.pacts),
        endlessBonuses: Object.assign({}, state.endlessBonuses)
      };
    }

    function importRun(snap, shopUpgrades) {
      if (!snap || typeof snap !== 'object') return false;
      const diff = (snap.difficulty && Data.byId(Data.DIFFICULTIES, snap.difficulty)) ? snap.difficulty : 'normal';
      startNew(snap.heroIdx || 0, shopUpgrades, diff);
      state.time = Number(snap.time) || 0;
      if (typeof snap.stage === 'number') {
        state.stage = Math.max(0, Math.min(2, snap.stage | 0));
        state.stageTime = Math.max(0, Number(snap.stageTime) || 0);
        state.stageBossSpawned = !!snap.stageBossSpawned;
        state.miniBossSpawned = !!snap.miniBossSpawned;
        state.earlyBossBonus = !!snap.earlyBossBonus;
      } else {
        // Legacy pre-Stage-34 save migration
        state.stage = state.time >= 480 ? 2 : (state.time >= 240 ? 1 : 0);
        state.stageTime = state.time - state.stage * 240;
        state.stageBossSpawned = Array.isArray(snap.bossSpawned) && !!snap.bossSpawned[state.stage];
      }
      const targetArena = snap.arenaId || Data.STAGES[state.stage].arenaId;
      setArena(targetArena);
      if (snap.gate && typeof snap.gate === 'object') {
        state.gate.active = !!snap.gate.active;
        state.gate.x = Number(snap.gate.x) || 0;
        state.gate.y = Number(snap.gate.y) || 0;
      }
      state.kills = Number(snap.kills) || 0;
      state.coins = Number(snap.coins) || 0;
      state.score = Number(snap.score) || 0;
      state.level = Math.max(1, Number(snap.level) || 1);
      state.xp = Number(snap.xp) || 0;
      state.xpNext = Math.max(16, Number(snap.xpNext) || 16);
      state.px = Number(snap.px) || 0;
      state.py = Number(snap.py) || 0;
      state.camX = state.px; state.camY = state.py;
      state.endless = !!snap.endless;
      state.won = !!snap.won;
      if (typeof snap.revivesLeft === 'number') state.revivesLeft = Math.max(0, snap.revivesLeft | 0);
      if (typeof snap.rerollsLeft === 'number') state.rerollsLeft = Math.max(0, snap.rerollsLeft | 0);
      if (Array.isArray(snap.bossSpawned)) {
        for (let i = 0; i < state.bossSpawned.length; i++) state.bossSpawned[i] = !!snap.bossSpawned[i];
      }
      if (Array.isArray(snap.weapons)) for (let i = 0; i < Math.min(16, snap.weapons.length); i++) state.weapons[i] = snap.weapons[i] | 0;
      if (Array.isArray(snap.evolved)) for (let i = 0; i < Math.min(16, snap.evolved.length); i++) state.evolved[i] = snap.evolved[i] | 0;
      if (Array.isArray(snap.passives)) for (let i = 0; i < Math.min(8, snap.passives.length); i++) state.passives[i] = snap.passives[i] | 0;
      if (Array.isArray(snap.relics)) {
        state.relics = [];
        state.relicSet = Object.create(null);
        for (let i = 0; i < snap.relics.length; i++) {
          const rid = snap.relics[i];
          if (Data.byId(Data.RELICS, rid)) { state.relics.push(rid); state.relicSet[rid] = 1; }
        }
      }
      if (snap.pacts && typeof snap.pacts === 'object') {
        state.pacts = Object.assign(Object.create(null), snap.pacts);
      }
      if (snap.endlessBonuses && typeof snap.endlessBonuses === 'object') {
        state.endlessBonuses = Object.assign({ might: 0, haste: 0, vital: 0, crit: 0, greed: 0 }, snap.endlessBonuses);
      }
      recomputeStats();
      state.hp = Math.min(state.maxHp, Math.max(10, Number(snap.hp) || state.maxHp));
      if (cb.onStageChange) cb.onStageChange(state.stage, state.arenaId, true);
      return true;
    }

    // ── Smart Kiting Bot (used by menu demo, __solo.bot & SwarmSim.balance) ──
    const BOT_W_PRIO = [1, 2, 11, 0, 13, 5, 8, 10, 3, 4, 14, 12, 15, 6, 7, 9];
    const BOT_P_PRIO = [1, 2, 3, 5, 0, 6, 4, 7];

    function computeBotInput() {
      const px = state.px, py = state.py;
      let rx = 0, ry = 0;
      let nearestEnemyD2 = 1e9;
      let closeEnemies = 0;
      for (let i = 0; i < MAX_EN; i++) {
        if (!enAlive[i]) continue;
        const dx = px - enX[i], dy = py - enY[i];
        const d2 = dx * dx + dy * dy;
        if (d2 < nearestEnemyD2) nearestEnemyD2 = d2;
        if (d2 < 240 * 240) closeEnemies++;
        if (d2 < 380 * 380) {
          const dist = Math.sqrt(d2) || 1;
          const wgt = (enType[i] >= 10 ? 3.2 : (enType[i] === 5 || enType[i] === 4 ? 1.8 : 1.0)) / (d2 + 700);
          rx += (dx / dist) * wgt;
          ry += (dy / dist) * wgt;
        }
      }

      // Dodge telegraphed danger zones & metro train
      let inDanger = false;
      if (state.train.state >= 1 && Math.abs(py - state.train.y) < 110) {
        ry += (py >= state.train.y ? 0.014 : -0.014);
        inDanger = true;
      }
      for (let i = 0; i < MAX_ZN; i++) {
        if (!znAlive[i]) continue;
        const k = znKind[i];
        if (k === 4 || k === 9 || k === 10) {
          const dx = px - znX[i], dy = py - znY[i];
          const r = znMaxR[i] + 24;
          const d2 = dx * dx + dy * dy;
          if (d2 < r * r) {
            const dist = Math.sqrt(d2) || 1;
            rx += (dx / dist) * 0.015;
            ry += (dy / dist) * 0.015;
            inDanger = true;
          }
        }
      }

      // Pull away from arena walls
      const edge = ARENA_HALF - 260;
      if (px > edge) rx -= (px - edge) * 0.00018;
      else if (px < -edge) rx += (-edge - px) * 0.00018;
      if (py > edge) ry -= (py - edge) * 0.00018;
      else if (py < -edge) ry += (-edge - py) * 0.00018;

      // Walk into Stage Gate when open
      if (state.gate.active && !inDanger) {
        const dx = state.gate.x - px, dy = state.gate.y - py;
        const dist = Math.hypot(dx, dy) || 1;
        rx += (dx / dist) * 0.006;
        ry += (dy / dist) * 0.006;
      } else if (nearestEnemyD2 > 92 * 92 && !inDanger) {
        let bestPk = -1, bestScore = 0;
        for (let i = 0; i < MAX_PK; i++) {
          if (!pkAlive[i]) continue;
          const dx = pkX[i] - px, dy = pkY[i] - py;
          const d2 = dx * dx + dy * dy;
          if (d2 > 360 * 360) continue;
          const k = pkKind[i];
          const valW = k === 4 || k === 7 || k === 5 ? 3.5 : (k <= 2 ? 1.2 : 0.8);
          const sc = valW / (Math.sqrt(d2) + 40);
          if (sc > bestScore) { bestScore = sc; bestPk = i; }
        }
        if (bestPk >= 0) {
          const dx = pkX[bestPk] - px, dy = pkY[bestPk] - py;
          const dist = Math.hypot(dx, dy) || 1;
          rx += (dx / dist) * 0.0018;
          ry += (dy / dist) * 0.0018;
        }
      }

      const len = Math.hypot(rx, ry);
      if (len > 1e-6) {
        state.inX = rx / len;
        state.inY = ry / len;
      } else {
        state.inX = Math.cos(state.time * 0.7);
        state.inY = Math.sin(state.time * 0.7);
      }

      // Use Active Skill & Dash intelligently
      if (state.dashCd <= 0 && (inDanger || nearestEnemyD2 < 46 * 46)) {
        triggerDash();
      }
      if (state.skillCd <= 0 && (closeEnemies >= 6 || state.activeBoss >= 0)) {
        triggerSkill();
      }
    }

    function pickBotUpgrade() {
      const choices = state.pendingChoices;
      if (!choices || !choices.length) return;
      let bestIdx = 0, bestScore = -1;
      for (let i = 0; i < choices.length; i++) {
        const c = choices[i];
        let sc = 0;
        if (c.kind === 'evo') sc = 1200;
        else if (c.kind === 'asc') sc = 1100;
        else if (c.kind === 'relic') sc = 900 + Math.random() * 50;
        else if (c.kind === 'pact') sc = (c.id === 'blood' || c.id === 'greed') ? 300 : 100;
        else if (c.kind === 'decline') sc = 180;
        else if (c.kind === 'endless') sc = c.id === 'might' ? 220 : (c.id === 'vital' ? 200 : 160);
        else if (c.kind === 'weapon') {
          const rank = BOT_W_PRIO.indexOf(c.idx);
          const owned = state.weapons[c.idx] > 0 ? 45 : 0;
          sc = 200 + owned + (rank >= 0 ? (15 - rank) * 5 : 0);
        } else {
          const rank = BOT_P_PRIO.indexOf(c.idx);
          const owned = state.passives[c.idx] > 0 ? 25 : 0;
          sc = 150 + owned + (rank >= 0 ? (12 - rank) * 5 : 0);
        }
        if (sc > bestScore) { bestScore = sc; bestIdx = i; }
      }
      applyChoice(bestIdx);
    }

    function setSilent(v) { silent = !!v; }

    return {
      FIXED_DT,
      state,
      stats,
      maxActiveEnemies,
      startNew,
      advanceStage,
      enterEndless,
      step,
      render,
      applyChoice,
      rerollChoices,
      triggerSkill,
      triggerDash,
      callBossEarly,
      canCallBossEarly,
      getUpgradeShare,
      setArena,
      setOutfit,
      spawnEnemy,
      computeBotInput,
      pickBotUpgrade,
      setSilent,
      exportRun,
      importRun
    };
  }

  // Headless kiting bot runner for __solo.bot(seconds, heroIdx, isMobile, difficulty)
  function runBot(seconds, heroIdx, isMobile, difficulty) {
    const sim = createSim({}, { headless: true, isMobile: !!isMobile });
    sim.startNew(heroIdx || 0, { hp: 0, spd: 0, magnet: 0, revive: 0, dmg: 0, reroll: 0 }, difficulty || 'normal');
    const totalSteps = Math.max(1, Math.round((seconds || 180) / FIXED_DT));
    for (let s = 0; s < totalSteps; s++) {
      if (sim.state.pendingChoices) sim.pickBotUpgrade();
      if ((s % 6) === 0) sim.computeBotInput();
      sim.step(FIXED_DT);
      if (sim.state.over || sim.state.won) break;
    }
    return {
      time: Math.round(sim.state.time * 100) / 100,
      stage: sim.state.stage + 1,
      level: sim.state.level,
      kills: sim.state.kills,
      upgradeShare: Math.round(sim.getUpgradeShare() * 1000) / 1000,
      won: sim.state.won,
      over: sim.state.over
    };
  }

  // Headless balance harness: window.SwarmSim.balance(optsOrDiff, hero, runs, shopLevel)
  function runBalance(optsOrDiff, heroArg, runsArg, shopLvArg) {
    const Data = w.SwarmData;
    let opts = {};
    if (optsOrDiff && typeof optsOrDiff === 'object') {
      opts = optsOrDiff;
    } else {
      opts = { difficulty: optsOrDiff, hero: heroArg, runs: runsArg, shopLevel: shopLvArg };
    }
    const difficulty = opts.difficulty || 'normal';
    let heroIdx = 0;
    if (typeof opts.hero === 'string') {
      const found = Data.byId(Data.HEROES, opts.hero);
      heroIdx = found ? Data.HEROES.indexOf(found) : 0;
    } else if (typeof opts.hero === 'number') {
      heroIdx = Math.max(0, Math.min(Data.HEROES.length - 1, opts.hero | 0));
    }
    const runs = Math.max(1, (opts.runs || 5) | 0);
    const maxSeconds = opts.maxSeconds || 900;
    const isMobile = !!opts.isMobile;

    let shop = { hp: 0, spd: 0, magnet: 0, revive: 0, dmg: 0, reroll: 0 };
    let shopLevel = 0;
    const rawShop = opts.shopLevel != null ? opts.shopLevel : opts.shop;
    if (rawShop && typeof rawShop === 'object') {
      shop = Object.assign(shop, rawShop);
      shopLevel = Math.round((shop.hp + shop.spd + shop.magnet + shop.revive + shop.dmg + shop.reroll) / 6);
    } else {
      shopLevel = Math.max(0, Math.min(5, (rawShop || 0) | 0));
      shop = { hp: shopLevel, spd: shopLevel, magnet: shopLevel, revive: Math.min(2, shopLevel), dmg: shopLevel, reroll: shopLevel };
    }

    const perRun = [];
    const totalSteps = Math.max(1, Math.round(maxSeconds / FIXED_DT));
    for (let r = 0; r < runs; r++) {
      const sim = createSim({}, { headless: true, isMobile });
      sim.startNew(heroIdx, shop, difficulty);
      for (let s = 0; s < totalSteps; s++) {
        if (sim.state.pendingChoices) sim.pickBotUpgrade();
        if ((s % 6) === 0) sim.computeBotInput();
        sim.step(FIXED_DT);
        if (sim.state.over || sim.state.won) break;
      }
      perRun.push({
        time: Math.round(sim.state.time * 10) / 10,
        stage: sim.state.stage + 1,
        level: sim.state.level,
        kills: sim.state.kills,
        upgradeShare: Math.round(sim.getUpgradeShare() * 1000) / 1000,
        relics: sim.state.relics.length,
        won: sim.state.won,
        over: sim.state.over
      });
    }

    const times = perRun.map((x) => x.time).sort((a, b) => a - b);
    const sum = (fn) => perRun.reduce((acc, x) => acc + fn(x), 0);
    const mid = times.length >> 1;
    const medianTime = times.length % 2 ? times[mid] : Math.round(((times[mid - 1] + times[mid]) * 0.5) * 10) / 10;

    return {
      difficulty,
      hero: (Data.HEROES[heroIdx] && Data.HEROES[heroIdx].id) || 'kira',
      runs,
      shopLevel,
      deathTime: Math.round((sum((x) => x.time) / runs) * 10) / 10,
      avgTime: Math.round((sum((x) => x.time) / runs) * 10) / 10,
      medianTime,
      minTime: times[0],
      maxTime: times[times.length - 1],
      stage: Math.round((sum((x) => x.stage) / runs) * 100) / 100,
      level: Math.round((sum((x) => x.level) / runs) * 10) / 10,
      kills: Math.round(sum((x) => x.kills) / runs),
      upgradeShare: Math.round((sum((x) => x.upgradeShare) / runs) * 1000) / 1000,
      winRate: Math.round((sum((x) => (x.won ? 1 : 0)) / runs) * 1000) / 1000,
      perRun
    };
  }

  w.SwarmSim = { create: createSim, bot: runBot, balance: runBalance };
})(window);
