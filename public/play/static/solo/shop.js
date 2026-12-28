/* Lobby.gg — shared coins and skins shop for the solo games.
 *
 *   Solo.Shop.register({
 *     dict: { uk: {...}, ru: {...}, en: {...}, de: {...} },      // names of tabs and items
 *     tabs: [{
 *       slot: 'gems.set', nameKey: 'shop_gems',                  // slot is unique over all games: '<game>.<what>'
 *       items: [{ id: 'classic', nameKey: 'sk_classic', price: 0, draw(ctx, w, h) {...} }, ...]
 *     }],                                                        // the first item of a tab is free and is the default
 *     onChange(slot, id) {...}                                   // redraw the game with the new look
 *   });
 *   Solo.Shop.equipped('gems.set')  -> 'classic'
 *   Solo.Shop.earn(15)              -> adds coins (results are paid automatically, see showResult below)
 */
(function (w) {
  'use strict';
  const Solo = w.Solo;
  const KEY = 'lobby_wallet_v1';
  const TXT = {
    uk: { shop: 'Магазин', buy: 'Купити', on: 'Обрано', use: 'Обрати', need: 'Не вистачає {n} монет', got: 'Твоє!', coins: 'монет', hint: 'Монети спільні для всіх ігор. Грай — і вони капають.' },
    ru: { shop: 'Магазин', buy: 'Купить', on: 'Выбрано', use: 'Выбрать', need: 'Не хватает {n} монет', got: 'Твоё!', coins: 'монет', hint: 'Монеты общие на все игры. Играй — и они капают.' },
    en: { shop: 'Shop', buy: 'Buy', on: 'In use', use: 'Use', need: '{n} more coins needed', got: 'It is yours!', coins: 'coins', hint: 'Coins work in every game. Play and they add up.' },
    de: { shop: 'Shop', buy: 'Kaufen', on: 'Aktiv', use: 'Nehmen', need: 'Es fehlen {n} Münzen', got: 'Gehört dir!', coins: 'Münzen', hint: 'Münzen gelten in allen Spielen. Spiel, dann werden es mehr.' }
  };
  let cfg = null;
  let wallet = { coins: 0, own: {}, eq: {} };
  if (Solo.DEBUG) wallet.coins = 5000;
  else {
    try {
      const p = JSON.parse(localStorage.getItem(KEY) || 'null');
      if (p && typeof p === 'object') wallet = { coins: Math.max(0, p.coins | 0), own: p.own || {}, eq: p.eq || {} };
    } catch (_) {}
  }
  const persist = () => { if (!Solo.DEBUG) { try { localStorage.setItem(KEY, JSON.stringify(wallet)); } catch (_) {} } };
  const lang = () => (TXT[Solo.lang()] ? Solo.lang() : 'en');
  const tx = (k, v) => Solo.fmt(TXT[lang()][k], v);
  const name = (k) => {
    const d = cfg && cfg.dict;
    return (d && ((d[lang()] && d[lang()][k]) || (d.en && d.en[k]))) || Solo.t(k);
  };
  const COIN = '<svg class="shop-coin" width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#f5a800"/><circle cx="10" cy="10" r="7" fill="#ffd23f"/><path d="M7.4 6v8h5.4" fill="none" stroke="#a86400" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function paint() {
    document.querySelectorAll('[data-shop-coins]').forEach((el) => { el.textContent = wallet.coins; });
    document.querySelectorAll('.shop-open').forEach((el) => { el.setAttribute('aria-label', tx('shop') + ', ' + wallet.coins + ' ' + tx('coins')); });
    document.querySelectorAll('[data-shop-label]').forEach((el) => { el.textContent = tx('shop'); });
  }
  function earn(n) {
    n = Math.max(0, Math.round(n || 0));
    if (!n) return 0;
    wallet.coins += n;
    persist(); paint();
    return n;
  }
  function spend(n) {
    n = Math.max(0, Math.round(n || 0));
    if (wallet.coins < n) { Solo.toast(tx('need', { n: n - wallet.coins })); return false; }
    wallet.coins -= n;
    persist(); paint();
    return true;
  }
  const tabOf = (slot) => cfg && cfg.tabs.find((x) => x.slot === slot);
  function owns(slot, id) {
    const tab = tabOf(slot);
    if (tab && tab.items[0] && tab.items[0].id === id) return true;
    return !!wallet.own[slot + ':' + id];
  }
  function equipped(slot) {
    const tab = tabOf(slot);
    const id = wallet.eq[slot];
    if (!tab) return id;
    return id && tab.items.some((i) => i.id === id) && owns(slot, id) ? id : tab.items[0].id;
  }
  function item(slot) {
    const tab = tabOf(slot);
    return tab && tab.items.find((i) => i.id === equipped(slot));
  }
  function choose(slot, id) {
    const it = tabOf(slot).items.find((i) => i.id === id);
    if (!owns(slot, id)) {
      if (!spend(it.price)) return false;
      wallet.own[slot + ':' + id] = 1;
      Solo.toast(tx('got'));
      if (Solo.sfx.win) Solo.sfx.win();
    } else Solo.sfx.tap();
    wallet.eq[slot] = id;
    persist();
    if (cfg.onChange) cfg.onChange(slot, id);
    return true;
  }

  function open(slot, onClose) {
    if (!cfg) return;
    let cur = slot || cfg.tabs[0].slot;
    const render = (keep) => {
      const old = document.querySelector('.shop-grid');
      const top = keep && old ? old.scrollTop : 0;
      const tab = tabOf(cur);
      const card = Solo.openModal(
        '<div class="shop-head"><h3>' + Solo.esc(tx('shop')) + '</h3><span class="shop-bal">' + COIN + '<b data-shop-coins>' + wallet.coins + '</b></span></div>' +
        (cfg.tabs.length > 1 ? '<div class="shop-tabs">' + cfg.tabs.map((x) =>
          '<button type="button" class="shop-tab' + (x.slot === cur ? ' on' : '') + '" data-tab="' + x.slot + '">' + Solo.esc(name(x.nameKey)) + '</button>').join('') + '</div>' : '') +
        '<div class="shop-grid">' + tab.items.map((it) => {
          const has = owns(cur, it.id), on = equipped(cur) === it.id;
          return '<button type="button" class="shop-item' + (on ? ' on' : '') + (has ? ' has' : '') + '" data-item="' + it.id + '">' +
            '<canvas width="240" height="150" aria-hidden="true"></canvas><b>' + Solo.esc(name(it.nameKey)) + '</b>' +
            '<span class="shop-price">' + (on ? Solo.esc(tx('on')) : has ? Solo.esc(tx('use')) : COIN + it.price) + '</span></button>';
        }).join('') + '</div>' +
        '<p class="shop-hint">' + Solo.esc(tx('hint')) + '</p>' +
        '<div class="solo-btns"><button class="solo-cta" id="shopClose" type="button">' + Solo.esc(Solo.t('close')) + '</button></div>',
        { dismissable: !onClose });
      card.classList.add('shop-card');
      const grid = card.querySelector('.shop-grid');
      grid.scrollTop = top;
      card.querySelectorAll('[data-tab]').forEach((b) => { b.onclick = () => { cur = b.dataset.tab; Solo.sfx.tap(); render(false); }; });
      card.querySelectorAll('[data-item]').forEach((b) => {
        const it = tab.items.find((i) => i.id === b.dataset.item);
        const c = b.querySelector('canvas').getContext('2d');
        c.scale(2, 2);
        try { it.draw(c, 120, 75); } catch (e) { console.error('shop preview', it.id, e); }
        b.onclick = () => { if (choose(cur, it.id)) render(true); };
      });
      document.getElementById('shopClose').onclick = () => {
        if (typeof onClose === 'function') onClose();
        else Solo.closeModal();
      };
    };
    render(false);
  }

  // Every finished round pays: opts.coins, or a default by result
  const showResult = Solo.showResult;
  Solo.showResult = function (opts) {
    const o = opts || {};
    const pay = o.coins != null ? o.coins : (o.win ? 20 + (o.stars || 0) * 10 : 6) + (o.isNewRecord ? 10 : 0);
    earn(pay);
    const mountResult = () => {
      const card = showResult(o);
      if (pay > 0) {
        const row = document.createElement('div');
        row.className = 'shop-pay';
        row.innerHTML = COIN + '<b>+' + pay + '</b>';
        card.insertBefore(row, card.querySelector('.solo-btns'));
      }
      if (cfg && cfg.button !== false) {
        const pair = card.querySelector('.solo-pair') || card.querySelector('.solo-btns');
        if (pair && !card.querySelector('#soloResShop')) {
          const sb = document.createElement('button');
          sb.type = 'button';
          sb.id = 'soloResShop';
          sb.className = 'solo-sub-btn';
          sb.innerHTML = COIN + ' ' + Solo.esc(tx('shop'));
          sb.onclick = () => open(null, mountResult);
          pair.appendChild(sb);
        }
      }
      return card;
    };
    return mountResult();
  };
  const openModal = Solo.openModal;
  Solo.openModal = function (html, o) {
    const old = document.getElementById('soloModalCard');
    if (old) old.classList.remove('shop-card');
    return openModal(html, o);
  };

  let langBound = false;
  function register(c) {
    cfg = c;
    const top = document.querySelector('.solo-menu-top');
    if (top && !top.querySelector('.shop-open') && c.button !== false) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'solo-icon-btn shop-open';
      b.innerHTML = COIN + '<b data-shop-coins></b><span data-shop-label></span>';
      b.onclick = () => open();
      top.insertBefore(b, top.lastElementChild);
    }
    paint();
    if (!langBound) {
      langBound = true;
      document.addEventListener('click', (e) => { if (e.target.closest && e.target.closest('[data-lang]')) setTimeout(paint, 0); });
    }
  }

  Solo.Shop = { register, open, earn, spend, owns, equipped, item, choose, coins: () => wallet.coins, paint, COIN, raw: () => wallet, persist };
})(window);
