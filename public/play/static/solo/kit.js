/* Lobby.gg — Solo Puzzle Kit (window.Solo)
 * Shared shell, i18n, storage, daily seed & streak, settings, animated how-to-play,
 * on-demand rAF loop, particle pool, audio/haptics, and accessible patterns.
 */
(function (w) {
  'use strict';

  const DEBUG = /[?&]debug=1/.test(w.location.search || '');

  const BASE_DICT = {
    uk: {
      back_games: 'Ігри',
      settings: 'Налаштування',
      sound: 'Звук',
      vibration: 'Вібрація',
      language: 'Мова',
      on: 'Увімк',
      off: 'Вимк',
      how_to_play: 'Як грати',
      resume: 'Продовжити',
      restart: 'Спочатку',
      menu: 'Меню',
      next: 'Далі',
      prev: 'Назад',
      got_it: 'Зрозуміло',
      play_again: 'Ще раз',
      next_level: 'Наступний рівень',
      levels: 'Рівні',
      daily: 'Щоденна',
      streak: 'Серія',
      score: 'Рахунок',
      best: 'Рекорд',
      level: 'Рівень',
      time: 'Час',
      moves: 'Ходи',
      new_record: 'Новий рекорд!',
      win: 'Перемога!',
      game_over: 'Гру завершено',
      share: 'Поділитися',
      copied: 'Скопійовано!',
      close: 'Закрити',
      done_today: 'Готово!',
      new_daily: 'Нова!',
      controls: 'Керування'
    },
    ru: {
      back_games: 'Игры',
      settings: 'Настройки',
      sound: 'Звук',
      vibration: 'Вибрация',
      language: 'Язык',
      on: 'Вкл',
      off: 'Выкл',
      how_to_play: 'Как играть',
      resume: 'Продолжить',
      restart: 'Заново',
      menu: 'Меню',
      next: 'Далее',
      prev: 'Назад',
      got_it: 'Понятно',
      play_again: 'Ещё раз',
      next_level: 'Следующий уровень',
      levels: 'Уровни',
      daily: 'Ежедневная',
      streak: 'Серия',
      score: 'Счёт',
      best: 'Рекорд',
      level: 'Уровень',
      time: 'Время',
      moves: 'Ходы',
      new_record: 'Новый рекорд!',
      win: 'Победа!',
      game_over: 'Игра окончена',
      share: 'Поделиться',
      copied: 'Скопировано!',
      close: 'Закрыть',
      done_today: 'Готово!',
      new_daily: 'Новая!',
      controls: 'Управление'
    },
    en: {
      back_games: 'Games',
      settings: 'Settings',
      sound: 'Sound',
      vibration: 'Vibration',
      language: 'Language',
      on: 'On',
      off: 'Off',
      how_to_play: 'How to play',
      resume: 'Resume',
      restart: 'Restart',
      menu: 'Menu',
      next: 'Next',
      prev: 'Back',
      got_it: 'Got it',
      play_again: 'Play again',
      next_level: 'Next level',
      levels: 'Levels',
      daily: 'Daily',
      streak: 'Streak',
      score: 'Score',
      best: 'Best',
      level: 'Level',
      time: 'Time',
      moves: 'Moves',
      new_record: 'New record!',
      win: 'Victory!',
      game_over: 'Game over',
      share: 'Share',
      copied: 'Copied!',
      close: 'Close',
      done_today: 'Done!',
      new_daily: 'New!',
      controls: 'Controls'
    },
    de: {
      back_games: 'Spiele',
      settings: 'Einstellungen',
      sound: 'Ton',
      vibration: 'Vibration',
      language: 'Sprache',
      on: 'Ein',
      off: 'Aus',
      how_to_play: 'Anleitung',
      resume: 'Weiter',
      restart: 'Neustart',
      menu: 'Menü',
      next: 'Weiter',
      prev: 'Zurück',
      got_it: 'Verstanden',
      play_again: 'Nochmal',
      next_level: 'Nächstes Level',
      levels: 'Level',
      daily: 'Täglich',
      streak: 'Serie',
      score: 'Punkte',
      best: 'Rekord',
      level: 'Level',
      time: 'Zeit',
      moves: 'Züge',
      new_record: 'Neuer Rekord!',
      win: 'Geschafft!',
      game_over: 'Spiel vorbei',
      share: 'Teilen',
      copied: 'Kopiert!',
      close: 'Schließen',
      done_today: 'Fertig!',
      new_daily: 'Neu!',
      controls: 'Steuerung'
    }
  };

  let curLang = 'ru';
  let gameDict = null;
  let gameCfg = null;
  let modalOpen = false;
  let howRaf = 0;
  let toastTimer = 0;

  function readLang() {
    try {
      const v = localStorage.getItem('jg_lang');
      if (v && BASE_DICT[v]) return v;
    } catch (_) {}
    return 'ru';
  }
  curLang = readLang();

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[m]));
  }

  function fmt(s, vars) {
    if (!vars) return String(s);
    return String(s).replace(/\{(\w+)\}/g, (_, k) => (vars[k] !== undefined ? vars[k] : ''));
  }

  function t(key, vars) {
    let val;
    if (gameDict && gameDict[curLang] && gameDict[curLang][key] !== undefined) {
      val = gameDict[curLang][key];
    } else if (BASE_DICT[curLang] && BASE_DICT[curLang][key] !== undefined) {
      val = BASE_DICT[curLang][key];
    } else if (gameDict && gameDict.en && gameDict.en[key] !== undefined) {
      val = gameDict.en[key];
    } else if (BASE_DICT.en[key] !== undefined) {
      val = BASE_DICT.en[key];
    } else {
      val = key;
    }
    return fmt(val, vars);
  }

  function setLang(lang) {
    if (!BASE_DICT[lang]) return;
    curLang = lang;
    if (!DEBUG) {
      try { localStorage.setItem('jg_lang', lang); } catch (_) {}
    }
    document.documentElement.lang = lang;
    applyDomI18n();
    if (gameCfg && typeof gameCfg.onLangChange === 'function') {
      gameCfg.onLangChange(lang);
    }
  }

  function applyDomI18n() {
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach((el) => {
      el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    if (gameCfg && gameCfg.titleKey) {
      document.title = t(gameCfg.titleKey) + ' — Lobby.gg';
    }
  }

  // ── Reduced Motion & Haptics & Sound ──────────────────────
  function reducedMotion() {
    try {
      return !!(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
    } catch (_) {
      return false;
    }
  }

  function isSoundOn() {
    try {
      if (w.sfx && typeof w.sfx.isMuted === 'function') return !w.sfx.isMuted();
      const jg = localStorage.getItem('jg_sound');
      if (jg === '0' || jg === 'false') return false;
      if (jg === '1' || jg === 'true') return true;
      return localStorage.getItem('jarvis_sfx_muted') !== 'true';
    } catch (_) {
      return true;
    }
  }

  function setSoundOn(on) {
    if (w.sfx && typeof w.sfx.setMuted === 'function') {
      w.sfx.setMuted(!on);
    } else if (!DEBUG) {
      try {
        localStorage.setItem('jg_sound', on ? '1' : '0');
        localStorage.setItem('jarvis_sfx_muted', on ? 'false' : 'true');
      } catch (_) {}
    }
  }

  function isVibrateOn() {
    try {
      const v = localStorage.getItem('jg_vibrate');
      if (v === '0' || v === 'false') return false;
      if (v === '1' || v === 'true') return true;
      return localStorage.getItem('jarvis_haptics_off') !== 'true';
    } catch (_) {
      return true;
    }
  }

  function setVibrateOn(on) {
    if (!DEBUG) {
      try {
        localStorage.setItem('jg_vibrate', on ? '1' : '0');
        localStorage.setItem('jarvis_haptics_off', on ? 'false' : 'true');
      } catch (_) {}
    }
  }

  function vibrate(pattern) {
    if (reducedMotion() || !isVibrateOn()) return;
    try {
      if (navigator.userActivation && !navigator.userActivation.hasBeenActive) return;
      if (navigator && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern == null ? 10 : pattern);
      }
    } catch (_) {}
  }

  function tone(freq, type, dur, vol, freqEnd) {
    if (!isSoundOn()) return;
    try {
      if (w.sfx && typeof w.sfx.playTone === 'function') {
        w.sfx.playTone(freq, type || 'sine', dur || 0.07, vol == null ? 0.05 : vol, freqEnd || null);
      }
    } catch (_) {}
  }

  const sfx = {
    tap: () => tone(520, 'sine', 0.04, 0.04, 380),
    place: () => tone(240, 'triangle', 0.07, 0.07, 340),
    clear: (combo) => {
      const c = Math.min(8, Math.max(0, (combo || 1) - 1));
      const base = 360 * Math.pow(1.09, c);
      tone(base, 'triangle', 0.11, 0.08, base * 1.45);
      setTimeout(() => tone(base * 1.5, 'sine', 0.14, 0.06, base * 1.8), 45);
    },
    merge: (tier, chain) => {
      const step = Math.min(14, (tier || 1) + (chain || 0) * 1.5);
      const f = 220 * Math.pow(1.085, step);
      tone(f, 'triangle', 0.12, 0.09, f * 1.35);
      tone(f * 0.5, 'sine', 0.09, 0.06, f * 0.7);
    },
    pour: () => tone(310, 'sine', 0.16, 0.045, 520),
    cork: () => {
      tone(420, 'sine', 0.06, 0.07, 760);
      setTimeout(() => tone(680, 'triangle', 0.12, 0.07, 880), 55);
    },
    crown: () => {
      tone(587, 'triangle', 0.08, 0.06, 880);
    },
    error: () => tone(175, 'sawtooth', 0.11, 0.05, 115),
    win: () => {
      [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
        setTimeout(() => tone(f, 'triangle', 0.18, 0.08), i * 85);
      });
    },
    lose: () => {
      [310, 260, 210, 155].forEach((f, i) => {
        setTimeout(() => tone(f, 'sawtooth', 0.17, 0.055), i * 95);
      });
    }
  };

  // ── Storage (solo_<game>_v1 + jg_best_<game>) ─────────────
  function loadSave(gameId, defaults) {
    const base = Object.assign({ best: 0, daily: { lastDone: '', streak: 0, bestStreak: 0, todayKey: '', todayBest: 0 }, run: null }, defaults || {});
    if (!DEBUG) {
      try {
        const raw = localStorage.getItem('solo_' + gameId + '_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
            Object.assign(base, parsed);
          }
        }
      } catch (_) {}
      if (!base.daily || typeof base.daily !== 'object') {
        base.daily = { lastDone: '', streak: 0, bestStreak: 0, todayKey: '', todayBest: 0 };
      }
      try {
        const legacyBest = Number(localStorage.getItem('jg_best_' + gameId) || 0);
        if (Number.isFinite(legacyBest) && legacyBest > (base.best || 0)) {
          base.best = legacyBest;
        }
      } catch (_) {}
    }
    return base;
  }

  function writeSave(gameId, data, bestVal) {
    if (DEBUG) return;
    try {
      localStorage.setItem('solo_' + gameId + '_v1', JSON.stringify(data));
      if (bestVal !== undefined && Number.isFinite(bestVal)) {
        localStorage.setItem('jg_best_' + gameId, String(bestVal));
      } else if (typeof data.best === 'number' && Number.isFinite(data.best)) {
        localStorage.setItem('jg_best_' + gameId, String(data.best));
      }
    } catch (_) {}
  }

  // ── UTC Daily & Deterministic PRNG ────────────────────────
  function utcDateKey(offsetDays) {
    const d = new Date();
    if (offsetDays) d.setUTCDate(d.getUTCDate() + offsetDays);
    const y = d.getUTCFullYear();
    const m = String(d.getUTCMonth() + 1).padStart(2, '0');
    const day = String(d.getUTCDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
  }

  function utcDayIndex() {
    const now = new Date();
    return Math.floor(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()) / 86400000);
  }

  function hashStr(str) {
    let h = 2166136261 >>> 0;
    const s = String(str);
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  function mulberry32(seed) {
    let a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      let t0 = Math.imul(a ^ (a >>> 15), 1 | a);
      t0 = (t0 + Math.imul(t0 ^ (t0 >>> 7), 61 | t0)) ^ t0;
      return ((t0 ^ (t0 >>> 14)) >>> 0) / 4294967296;
    };
  }

  function completeDaily(save, scoreOrTime, lowerIsBetter) {
    const today = utcDateKey(0);
    const yesterday = utcDateKey(-1);
    const d = save.daily || (save.daily = { lastDone: '', streak: 0, bestStreak: 0, todayKey: '', todayBest: 0 });
    if (d.lastDone !== today) {
      d.streak = (d.lastDone === yesterday) ? (d.streak || 0) + 1 : 1;
      d.lastDone = today;
      if (d.streak > (d.bestStreak || 0)) d.bestStreak = d.streak;
    }
    let isNewBest = false;
    if (d.todayKey !== today) {
      d.todayKey = today;
      d.todayBest = scoreOrTime;
      isNewBest = true;
    } else if (lowerIsBetter ? (scoreOrTime < d.todayBest) : (scoreOrTime > d.todayBest)) {
      d.todayBest = scoreOrTime;
      isNewBest = true;
    }
    return { streak: d.streak, isNewBest };
  }

  // ── Canvas, On-Demand rAF Loop & Particle Pool ────────────
  function fitCanvas(canvas, container) {
    const dpr = Math.min(w.devicePixelRatio || 1, 2);
    const rect = (container || canvas.parentElement || document.body).getBoundingClientRect();
    const cw = Math.max(1, Math.round(rect.width));
    const ch = Math.max(1, Math.round(rect.height));
    const pw = Math.round(cw * dpr);
    const ph = Math.round(ch * dpr);
    if (canvas.width !== pw || canvas.height !== ph) {
      canvas.width = pw;
      canvas.height = ph;
    }
    canvas._logicalDpr = dpr;
    return { w: cw, h: ch, dpr };
  }

  function createLoop(tickFn) {
    let rafId = 0;
    let last = 0;
    function step(now) {
      rafId = 0;
      const dt = last ? Math.min(0.05, Math.max(0.001, (now - last) / 1000)) : 0.016;
      last = now;
      const keepGoing = !!tickFn(dt, now);
      if (keepGoing) {
        rafId = requestAnimationFrame(step);
      } else {
        last = 0;
      }
    }
    return {
      wake: function () {
        if (!rafId) {
          last = 0;
          rafId = requestAnimationFrame(step);
        }
      },
      stop: function () {
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
          last = 0;
        }
      },
      isRunning: function () { return !!rafId; }
    };
  }

  function ParticlePool(maxCount) {
    const cap = maxCount || 180;
    const items = new Array(cap);
    for (let i = 0; i < cap; i++) {
      items[i] = {
        active: false, kind: 'shard', x: 0, y: 0, vx: 0, vy: 0, g: 0,
        size: 4, life: 0, maxLife: 0.5, color: '#fff', rot: 0, vrot: 0,
        text: '', r0: 0, r1: 0, lw: 3
      };
    }
    let activeCount = 0;

    function alloc() {
      for (let i = 0; i < cap; i++) {
        if (!items[i].active) return items[i];
      }
      return null;
    }

    return {
      burst: function (x, y, opts) {
        if (reducedMotion()) return;
        const o = opts || {};
        const count = o.count || 14;
        const colors = o.colors || ['#ff2e63', '#ffd23f', '#ffffff'];
        const speed = o.speed || 220;
        const gravity = o.gravity == null ? 360 : o.gravity;
        const size = o.size || 5;
        const life = o.life || 0.55;
        const kind = o.kind || 'shard';
        for (let k = 0; k < count; k++) {
          const p = alloc();
          if (!p) break;
          const a = Math.random() * Math.PI * 2;
          const s = speed * (0.35 + Math.random() * 0.85);
          p.active = true;
          p.kind = kind;
          p.x = x;
          p.y = y;
          p.vx = Math.cos(a) * s;
          p.vy = Math.sin(a) * s - (o.up || 40);
          p.g = gravity;
          p.size = size * (0.65 + Math.random() * 0.7);
          p.maxLife = life * (0.7 + Math.random() * 0.5);
          p.life = p.maxLife;
          p.color = colors[k % colors.length];
          p.rot = Math.random() * Math.PI * 2;
          p.vrot = (Math.random() - 0.5) * 12;
          activeCount++;
        }
      },
      ring: function (x, y, opts) {
        if (reducedMotion()) return;
        const p = alloc();
        if (!p) return;
        const o = opts || {};
        p.active = true;
        p.kind = 'ring';
        p.x = x;
        p.y = y;
        p.r0 = o.r0 || 8;
        p.r1 = o.r1 || 68;
        p.lw = o.lw || 4;
        p.color = o.color || '#ffd23f';
        p.maxLife = o.life || 0.42;
        p.life = p.maxLife;
        activeCount++;
      },
      text: function (x, y, str, opts) {
        if (!str) return;
        const p = alloc();
        if (!p) return;
        const o = opts || {};
        p.active = true;
        p.kind = 'text';
        p.x = x;
        p.y = y;
        p.vx = 0;
        p.vy = o.vy == null ? -54 : o.vy;
        p.text = String(str);
        p.size = o.size || 22;
        p.color = o.color || '#ffd23f';
        p.maxLife = reducedMotion() ? 0.35 : (o.life || 0.85);
        p.life = p.maxLife;
        activeCount++;
      },
      update: function (dt) {
        let alive = 0;
        for (let i = 0; i < cap; i++) {
          const p = items[i];
          if (!p.active) continue;
          p.life -= dt;
          if (p.life <= 0) {
            p.active = false;
            continue;
          }
          alive++;
          if (p.kind === 'ring') continue;
          if (p.kind === 'text') {
            p.y += p.vy * dt;
            p.vy *= 0.96;
            continue;
          }
          p.vy += p.g * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.vx *= 0.96;
          p.rot += p.vrot * dt;
        }
        activeCount = alive;
        return alive > 0;
      },
      draw: function (ctx) {
        if (!activeCount) return;
        for (let i = 0; i < cap; i++) {
          const p = items[i];
          if (!p.active) continue;
          const k = Math.max(0, p.life / p.maxLife);
          ctx.save();
          if (p.kind === 'ring') {
            const prog = 1 - k;
            const r = p.r0 + (p.r1 - p.r0) * (1 - Math.pow(1 - prog, 3));
            ctx.globalAlpha = k * 0.85;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1, p.lw * k);
            ctx.beginPath();
            ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
            ctx.stroke();
          } else if (p.kind === 'text') {
            ctx.globalAlpha = Math.min(1, k * 1.6);
            ctx.font = '900 ' + p.size + 'px Unbounded, Inter, system-ui, sans-serif';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.lineWidth = Math.max(4, p.size * 0.22);
            ctx.lineJoin = 'round';
            ctx.strokeStyle = 'rgba(7,7,12,0.92)';
            ctx.strokeText(p.text, p.x, p.y);
            ctx.fillStyle = p.color;
            ctx.fillText(p.text, p.x, p.y);
          } else if (p.kind === 'spark') {
            ctx.globalAlpha = k;
            ctx.strokeStyle = p.color;
            ctx.lineWidth = Math.max(1.5, p.size * 0.55);
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p.x - p.vx * 0.035, p.y - p.vy * 0.035);
            ctx.stroke();
          } else if (p.kind === 'circle') {
            ctx.globalAlpha = k;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * (0.35 + 0.65 * k), 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.globalAlpha = k;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rot);
            ctx.fillStyle = p.color;
            const s = p.size * (0.4 + 0.6 * k);
            ctx.fillRect(-s, -s * 0.65, s * 2, s * 1.3);
          }
          ctx.restore();
        }
      },
      clear: function () {
        for (let i = 0; i < cap; i++) items[i].active = false;
        activeCount = 0;
      },
      hasActive: function () { return activeCount > 0; }
    };
  }

  // ── Colour-Blind-Safe Pattern / Glyph Helper ──────────────
  function drawGlyph(ctx, cx, cy, r, id, color) {
    ctx.save();
    ctx.strokeStyle = color || 'rgba(255,255,255,0.65)';
    ctx.fillStyle = color || 'rgba(255,255,255,0.65)';
    ctx.lineWidth = Math.max(1.5, r * 0.22);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const m = ((id % 12) + 12) % 12;
    ctx.beginPath();
    if (m === 0) { // circle
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
    } else if (m === 1) { // diamond
      ctx.moveTo(cx, cy - r * 0.8);
      ctx.lineTo(cx + r * 0.8, cy);
      ctx.lineTo(cx, cy + r * 0.8);
      ctx.lineTo(cx - r * 0.8, cy);
      ctx.closePath();
      ctx.stroke();
    } else if (m === 2) { // triangle
      ctx.moveTo(cx, cy - r * 0.78);
      ctx.lineTo(cx + r * 0.78, cy + r * 0.68);
      ctx.lineTo(cx - r * 0.78, cy + r * 0.68);
      ctx.closePath();
      ctx.stroke();
    } else if (m === 3) { // plus
      ctx.moveTo(cx - r * 0.72, cy); ctx.lineTo(cx + r * 0.72, cy);
      ctx.moveTo(cx, cy - r * 0.72); ctx.lineTo(cx, cy + r * 0.72);
      ctx.stroke();
    } else if (m === 4) { // cross X
      const d = r * 0.62;
      ctx.moveTo(cx - d, cy - d); ctx.lineTo(cx + d, cy + d);
      ctx.moveTo(cx + d, cy - d); ctx.lineTo(cx - d, cy + d);
      ctx.stroke();
    } else if (m === 5) { // square
      const d = r * 0.62;
      ctx.strokeRect(cx - d, cy - d, d * 2, d * 2);
    } else if (m === 6) { // double horizontal bar
      ctx.moveTo(cx - r * 0.68, cy - r * 0.3); ctx.lineTo(cx + r * 0.68, cy - r * 0.3);
      ctx.moveTo(cx - r * 0.68, cy + r * 0.3); ctx.lineTo(cx + r * 0.68, cy + r * 0.3);
      ctx.stroke();
    } else if (m === 7) { // chevron
      ctx.moveTo(cx - r * 0.7, cy + r * 0.25);
      ctx.lineTo(cx, cy - r * 0.55);
      ctx.lineTo(cx + r * 0.7, cy + r * 0.25);
      ctx.stroke();
    } else if (m === 8) { // 4-point star
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const rad = i % 2 === 0 ? r * 0.82 : r * 0.32;
        const px = cx + Math.cos(a) * rad, py = cy + Math.sin(a) * rad;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fill();
    } else if (m === 9) { // ring + dot
      ctx.arc(cx, cy, r * 0.72, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(cx, cy, r * 0.24, 0, Math.PI * 2);
      ctx.fill();
    } else if (m === 10) { // hexagon
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 - Math.PI / 6;
        const px = cx + Math.cos(a) * r * 0.76, py = cy + Math.sin(a) * r * 0.76;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.stroke();
    } else { // three dots
      const d = r * 0.52;
      [[-d, d * 0.45], [d, d * 0.45], [0, -d * 0.75]].forEach(([dx, dy]) => {
        ctx.beginPath();
        ctx.arc(cx + dx, cy + dy, r * 0.22, 0, Math.PI * 2);
        ctx.fill();
      });
    }
    ctx.restore();
  }

  function roundRect(ctx, x, y, w0, h0, r) {
    const rad = Math.min(r, w0 / 2, h0 / 2);
    ctx.beginPath();
    ctx.moveTo(x + rad, y);
    ctx.arcTo(x + w0, y, x + w0, y + h0, rad);
    ctx.arcTo(x + w0, y + h0, x, y + h0, rad);
    ctx.arcTo(x, y + h0, x, y, rad);
    ctx.arcTo(x, y, x + w0, y, rad);
    ctx.closePath();
  }

  // ── Toast ─────────────────────────────────────────────────
  function toast(msg, ms) {
    let el = document.getElementById('soloToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'soloToast';
      el.setAttribute('aria-live', 'polite');
      document.body.appendChild(el);
    }
    el.textContent = String(msg);
    el.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('on'), ms || 1700);
  }

  // ── Modal System ──────────────────────────────────────────
  function ensureModal() {
    let m = document.getElementById('soloModal');
    if (!m) {
      m = document.createElement('div');
      m.id = 'soloModal';
      m.setAttribute('role', 'dialog');
      m.setAttribute('aria-modal', 'true');
      m.innerHTML = '<div class="solo-card" id="soloModalCard"></div>';
      m.addEventListener('click', (e) => {
        if (e.target === m && m.dataset.dismissable === '1') closeModal();
      });
      document.body.appendChild(m);
    }
    return m;
  }

  function openModal(html, opts) {
    stopHowAnim();
    const o = opts || {};
    const m = ensureModal();
    m.dataset.dismissable = o.dismissable === false ? '0' : '1';
    const card = document.getElementById('soloModalCard');
    card.innerHTML = html;
    m.classList.add('on');
    modalOpen = true;
    if (gameCfg && typeof gameCfg.onPause === 'function') gameCfg.onPause(true);
    const firstBtn = card.querySelector('button');
    if (firstBtn) setTimeout(() => { try { firstBtn.focus({ preventScroll: true }); } catch (_) {} }, 40);
    return card;
  }

  function closeModal() {
    stopHowAnim();
    const m = document.getElementById('soloModal');
    if (m) m.classList.remove('on');
    modalOpen = false;
    if (gameCfg && typeof gameCfg.onPause === 'function') gameCfg.onPause(false);
  }

  function stopHowAnim() {
    if (howRaf) {
      cancelAnimationFrame(howRaf);
      howRaf = 0;
    }
  }

  function openHowToPlay(steps, onDone) {
    if (!steps || !steps.length) return;
    let idx = 0;
    const card = openModal('', { dismissable: true });

    function render() {
      stopHowAnim();
      const st = steps[idx];
      const isLast = idx === steps.length - 1;
      card.innerHTML =
        '<h3>' + esc(t('how_to_play')) + '</h3>' +
        '<div class="solo-how-step">' +
          '<canvas class="solo-how-canvas" id="soloHowCv"></canvas>' +
          '<div class="solo-how-title">' + esc(t(st.titleKey)) + '</div>' +
          '<p class="solo-how-text">' + esc(t(st.textKey)) + '</p>' +
          '<div class="solo-how-dots">' +
            steps.map((_, i) => '<span class="solo-how-dot' + (i === idx ? ' on' : '') + '"></span>').join('') +
          '</div>' +
        '</div>' +
        '<div class="solo-btns">' +
          '<div class="solo-pair">' +
            '<button class="solo-sub-btn" id="soloHowPrev" type="button"' + (idx === 0 ? ' disabled' : '') + '>' + esc(t('prev')) + '</button>' +
            '<button class="solo-cta" id="soloHowNext" type="button">' + esc(isLast ? t('got_it') : t('next')) + '</button>' +
          '</div>' +
        '</div>';

      const prevBtn = document.getElementById('soloHowPrev');
      const nextBtn = document.getElementById('soloHowNext');
      prevBtn.onclick = () => { if (idx > 0) { idx--; render(); } };
      nextBtn.onclick = () => {
        if (!isLast) { idx++; render(); }
        else { closeModal(); if (typeof onDone === 'function') onDone(); }
      };

      const cv = document.getElementById('soloHowCv');
      const dpr = Math.min(w.devicePixelRatio || 1, 2);
      const cw = cv.clientWidth || 320;
      const ch = cv.clientHeight || 136;
      cv.width = Math.round(cw * dpr);
      cv.height = Math.round(ch * dpr);
      const c = cv.getContext('2d');
      const t0 = performance.now();

      function anim(now) {
        c.setTransform(dpr, 0, 0, dpr, 0, 0);
        c.clearRect(0, 0, cw, ch);
        const sec = reducedMotion() ? 0.6 : ((now - t0) / 1000);
        try { st.draw(c, cw, ch, sec); } catch (_) {}
        if (!reducedMotion()) {
          howRaf = requestAnimationFrame(anim);
        }
      }
      howRaf = requestAnimationFrame(anim);
    }
    render();
  }

  function openSettings(opts) {
    const o = opts || {};
    const inGame = !!o.inGame;
    const render = () => {
      const snd = isSoundOn();
      const vib = isVibrateOn();
      const extraRows = typeof o.extraHtml === 'function' ? o.extraHtml() : '';
      const card = openModal(
        '<h3>' + esc(t('settings')) + '</h3>' +
        '<div class="solo-set-list">' +
          '<div class="solo-set-row"><span>' + esc(t('sound')) + '</span><button class="solo-toggle' + (snd ? ' on' : '') + '" id="soloSetSnd" type="button">' + esc(snd ? t('on') : t('off')) + '</button></div>' +
          '<div class="solo-set-row"><span>' + esc(t('vibration')) + '</span><button class="solo-toggle' + (vib ? ' on' : '') + '" id="soloSetVib" type="button">' + esc(vib ? t('on') : t('off')) + '</button></div>' +
          extraRows +
        '</div>' +
        '<div class="solo-lang-row">' +
          [['uk', 'УКР'], ['ru', 'РУС'], ['en', 'ENG'], ['de', 'DEU']].map(([code, lbl]) =>
            '<button class="solo-lang-btn' + (curLang === code ? ' on' : '') + '" data-lang="' + code + '" type="button">' + lbl + '</button>'
          ).join('') +
        '</div>' +
        '<div class="solo-btns">' +
          (inGame ? '<button class="solo-cta" id="soloSetResume" type="button">' + esc(t('resume')) + '</button>' : '') +
          (gameCfg && gameCfg.howToPlay ? '<button class="solo-sub-btn" id="soloSetHow" type="button">? ' + esc(t('how_to_play')) + '</button>' : '') +
          (inGame ? '<div class="solo-pair"><button class="solo-sub-btn" id="soloSetRestart" type="button"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg> ' + esc(t('restart')) + '</button><button class="solo-sub-btn" id="soloSetMenu" type="button">' + esc(t('menu')) + '</button></div>' : '<button class="solo-cta" id="soloSetClose" type="button">' + esc(t('close')) + '</button>') +
        '</div>',
        { dismissable: true }
      );

      document.getElementById('soloSetSnd').onclick = () => { setSoundOn(!isSoundOn()); render(); };
      document.getElementById('soloSetVib').onclick = () => { setVibrateOn(!isVibrateOn()); vibrate(12); render(); };
      card.querySelectorAll('.solo-lang-btn').forEach((b) => {
        b.onclick = () => { setLang(b.dataset.lang); render(); };
      });
      if (typeof o.bindExtra === 'function') o.bindExtra(card, render);
      const rBtn = document.getElementById('soloSetResume');
      if (rBtn) rBtn.onclick = () => closeModal();
      const cBtn = document.getElementById('soloSetClose');
      if (cBtn) cBtn.onclick = () => closeModal();
      const hBtn = document.getElementById('soloSetHow');
      if (hBtn) hBtn.onclick = () => openHowToPlay(gameCfg.howToPlay);
      const reBtn = document.getElementById('soloSetRestart');
      if (reBtn) reBtn.onclick = () => { closeModal(); if (o.onRestart) o.onRestart(); };
      const mBtn = document.getElementById('soloSetMenu');
      if (mBtn) mBtn.onclick = () => { closeModal(); if (o.onMenu) o.onMenu(); };
    };
    render();
  }

  function showResult(opts) {
    const o = opts || {};
    const starsHtml = typeof o.stars === 'number'
      ? '<div class="stars">' + [0, 1, 2].map((i) => '<span class="' + (i < o.stars ? 'on' : '') + '">★</span>').join('') + '</div>'
      : '';
    const chipsHtml = Array.isArray(o.chips) && o.chips.length
      ? '<div class="chips">' + o.chips.map((c) => '<span>' + esc(c.label) + ': <b>' + esc(c.value) + '</b></span>').join('') + '</div>'
      : '';
    const card = openModal(
      '<h3>' + esc(o.title || (o.win ? t('win') : t('game_over'))) + '</h3>' +
      (o.subtitle ? '<div class="subtitle">' + esc(o.subtitle) + '</div>' : '') +
      (o.isNewRecord ? '<div class="rec-badge">★ ' + esc(t('new_record')) + '</div>' : '') +
      starsHtml +
      (o.bigValue !== undefined ? '<div class="big-val">' + esc(o.bigValue) + '</div>' : '') +
      chipsHtml +
      '<div class="solo-btns">' +
        (o.onNext ? '<button class="solo-cta" id="soloResNext" type="button">' + esc(o.nextLabel || t('next_level')) + '</button>' : '') +
        (!o.onNext && o.onRetry ? '<button class="solo-cta" id="soloResRetry" type="button"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg> ' + esc(o.retryLabel || t('play_again')) + '</button>' : '') +
        '<div class="solo-pair">' +
          (o.onNext && o.onRetry ? '<button class="solo-sub-btn" id="soloResRetry" type="button"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 3v5h-5"/></svg> ' + esc(o.retryLabel || t('play_again')) + '</button>' : '') +
          (o.onLevels ? '<button class="solo-sub-btn" id="soloResLevels" type="button">' + esc(t('levels')) + '</button>' : '') +
          (o.onMenu ? '<button class="solo-sub-btn" id="soloResMenu" type="button">' + esc(t('menu')) + '</button>' : '') +
          (o.shareText ? '<button class="solo-sub-btn" id="soloResShare" type="button">↗ ' + esc(t('share')) + '</button>' : '') +
        '</div>' +
      '</div>',
      { dismissable: false }
    );

    const bind = (id, fn) => {
      const el = document.getElementById(id);
      if (el && fn) el.onclick = () => { closeModal(); fn(); };
    };
    bind('soloResNext', o.onNext);
    bind('soloResRetry', o.onRetry);
    bind('soloResLevels', o.onLevels);
    bind('soloResMenu', o.onMenu);
    const sh = document.getElementById('soloResShare');
    if (sh && o.shareText) {
      sh.onclick = () => {
        const payload = { title: document.title, text: o.shareText, url: w.location.origin + w.location.pathname };
        if (w.LobbyUI && typeof w.LobbyUI.shareResult === 'function') {
          w.LobbyUI.shareResult(payload);
        } else if (navigator.share) {
          navigator.share(payload).catch(() => {});
        } else if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(o.shareText).then(() => toast(t('copied'))).catch(() => {});
        }
      };
    }
    return card;
  }

  function init(cfg) {
    gameCfg = cfg || {};
    gameDict = gameCfg.dict || null;
    if (gameCfg.accent) document.documentElement.style.setProperty('--accent', gameCfg.accent);
    if (gameCfg.accent2) document.documentElement.style.setProperty('--accent2', gameCfg.accent2);
    curLang = readLang();
    document.documentElement.lang = curLang;
    applyDomI18n();

    w.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modalOpen) {
        const m = document.getElementById('soloModal');
        if (m && m.dataset.dismissable === '1') {
          e.preventDefault();
          closeModal();
        }
      }
    });
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec || 0));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return m + ':' + (r < 10 ? '0' : '') + r;
  }

  w.Solo = {
    DEBUG,
    init,
    t,
    esc,
    fmt,
    lang: () => curLang,
    setLang,
    applyDomI18n,
    reducedMotion,
    isSoundOn,
    setSoundOn,
    isVibrateOn,
    setVibrateOn,
    vibrate,
    tone,
    sfx,
    loadSave,
    writeSave,
    utcDateKey,
    utcDayIndex,
    hashStr,
    mulberry32,
    completeDaily,
    fitCanvas,
    createLoop,
    ParticlePool,
    drawGlyph,
    roundRect,
    toast,
    openModal,
    closeModal,
    isModalOpen: () => modalOpen,
    openSettings,
    openHowToPlay,
    showResult,
    formatTime
  };
})(window);
