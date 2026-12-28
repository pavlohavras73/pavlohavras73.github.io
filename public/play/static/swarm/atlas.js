/* Lobby.gg — Swarm: Procedural Sprite Atlas (1024x1024 drawn in code at load) */
(function (w) {
  'use strict';

  const ATLAS_SIZE = 1024;
  const SPRITES = Object.create(null);

  // 3 outfits per hero (classic = default look, stealth = tactical shadow ops, gilded = prestige gold/white)
  const HERO_PALETTES = {
    classic: [
      { coat: '#0e6688', coatHi: '#1888b0', trim: '#00f0ff', hair: '#0f172a', skin: '#f5cba7', visor: '#ff2e63', wep: '#00f0ff' }, // 0 Kira
      { coat: '#9a2c18', coatHi: '#c43e24', trim: '#ff7b47', hair: '#3b2416', skin: '#f0b892', visor: '#ffd23f', wep: '#ff9500' }, // 1 Bram
      { coat: '#8a6610', coatHi: '#b5881a', trim: '#ffd23f', hair: '#1e293b', skin: '#f4c7a1', visor: '#38bdf8', wep: '#fef08a' }, // 2 Vex
      { coat: '#6325b8', coatHi: '#8138e0', trim: '#e879f9', hair: '#1e1b4b', skin: '#f6d1b8', visor: '#2ee59d', wep: '#f0abfc' }, // 3 Nyx
      { coat: '#9a4a0a', coatHi: '#cc6714', trim: '#ff9f1c', hair: '#27170e', skin: '#e8b08a', visor: '#38bdf8', wep: '#ff6b00' }, // 4 Kael
      { coat: '#1b5e8a', coatHi: '#2c82b8', trim: '#bae6fd', hair: '#e2e8f0', skin: '#fbe1cc', visor: '#00f0ff', wep: '#7dd3fc' }, // 5 Freya
      { coat: '#0f6b50', coatHi: '#169670', trim: '#34d399', hair: '#0f172a', skin: '#d89b72', visor: '#facc15', wep: '#6ee7b7' }, // 6 Sable
      { coat: '#8f1636', coatHi: '#c4214b', trim: '#fb7185', hair: '#18181b', skin: '#f2c19c', visor: '#ffd23f', wep: '#fda4af' }  // 7 Orin
    ],
    stealth: [
      { coat: '#182230', coatHi: '#243447', trim: '#22d3ee', hair: '#020617', skin: '#f5cba7', visor: '#22d3ee', wep: '#67e8f9' }, // Kira
      { coat: '#231f24', coatHi: '#38303a', trim: '#f97316', hair: '#18181b', skin: '#f0b892', visor: '#fb923c', wep: '#fdba74' }, // Bram
      { coat: '#1e222b', coatHi: '#303645', trim: '#a3e635', hair: '#09090b', skin: '#f4c7a1', visor: '#bef264', wep: '#d9f99d' }, // Vex
      { coat: '#191429', coatHi: '#2d224a', trim: '#f43f5e', hair: '#09090b', skin: '#f6d1b8', visor: '#fb7185', wep: '#fda4af' }, // Nyx
      { coat: '#24201c', coatHi: '#3d352e', trim: '#fbbf24', hair: '#111827', skin: '#e8b08a', visor: '#f59e0b', wep: '#fcd34d' }, // Kael
      { coat: '#142433', coatHi: '#1f3b54', trim: '#60a5fa', hair: '#94a3b8', skin: '#fbe1cc', visor: '#93c5fd', wep: '#bfdbfe' }, // Freya
      { coat: '#11221e', coatHi: '#1b3831', trim: '#2dd4bf', hair: '#020617', skin: '#d89b72', visor: '#5eead4', wep: '#99f6e4' }, // Sable
      { coat: '#26141d', coatHi: '#3d1f2e', trim: '#e879f9', hair: '#09090b', skin: '#f2c19c', visor: '#f0abfc', wep: '#f5d0fe' }  // Orin
    ],
    gilded: [
      { coat: '#d4d8e8', coatHi: '#f8fafc', trim: '#ffd23f', hair: '#1e293b', skin: '#f5cba7', visor: '#00f0ff', wep: '#fde047' }, // Kira
      { coat: '#b45309', coatHi: '#f59e0b', trim: '#fef08a', hair: '#451a03', skin: '#f0b892', visor: '#ffffff', wep: '#fef08a' }, // Bram
      { coat: '#e2e8f0', coatHi: '#ffffff', trim: '#f59e0b', hair: '#334155', skin: '#f4c7a1', visor: '#f59e0b', wep: '#fde047' }, // Vex
      { coat: '#4c1d95', coatHi: '#7c3aed', trim: '#ffd23f', hair: '#fef08a', skin: '#f6d1b8', visor: '#ffd23f', wep: '#fef08a' }, // Nyx
      { coat: '#7c2d12', coatHi: '#c2410c', trim: '#fde047', hair: '#fef3c7', skin: '#e8b08a', visor: '#fef08a', wep: '#fde047' }, // Kael
      { coat: '#e0f2fe', coatHi: '#ffffff', trim: '#fbbf24', hair: '#ffffff', skin: '#fbe1cc', visor: '#fbbf24', wep: '#fef08a' }, // Freya
      { coat: '#064e3b', coatHi: '#047857', trim: '#ffd23f', hair: '#fef3c7', skin: '#d89b72', visor: '#fde047', wep: '#fef08a' }, // Sable
      { coat: '#9f1239', coatHi: '#e11d48', trim: '#ffd23f', hair: '#fef08a', skin: '#f2c19c', visor: '#ffffff', wep: '#fde047' }  // Orin
    ]
  };

  function drawHeroSprite(c, i, outfitId) {
    const set = HERO_PALETTES[outfitId] || HERO_PALETTES.classic;
    const p = set[i % set.length];

    // Ground contact shadow
    c.fillStyle = 'rgba(0,0,0,0.52)';
    c.beginPath(); c.ellipse(-3, 8, 30, 24, 0, 0, Math.PI * 2); c.fill();

    // Distinct body/back silhouette per hero
    c.save();
    c.strokeStyle = p.trim;
    c.lineWidth = 6;
    c.lineJoin = 'round';

    if (i < 4) {
      // Original 4 heroes: trench-coat tail silhouette
      c.beginPath();
      c.moveTo(4, -24);
      c.lineTo(-30, -29);
      c.lineTo(-39, -10);
      c.lineTo(-30, 0);
      c.lineTo(-39, 12);
      c.lineTo(-30, 29);
      c.lineTo(4, 24);
      c.closePath();
      c.stroke();
      c.fillStyle = p.coat;
      c.fill();
      c.strokeStyle = '#070912';
      c.lineWidth = 2.5;
      c.stroke();

      c.fillStyle = p.coatHi;
      c.beginPath();
      c.moveTo(-4, -18); c.lineTo(-28, -21); c.lineTo(-22, -6); c.lineTo(-4, -8);
      c.closePath(); c.fill();
    } else if (i === 4) {
      // Kael: heavy demolitionist twin-canister backpack
      c.beginPath(); c.roundRect(-36, -24, 30, 48, 8); c.stroke();
      c.fillStyle = '#334155'; c.fill();
      c.strokeStyle = '#070912'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = p.wep;
      c.fillRect(-31, -18, 12, 14);
      c.fillRect(-31, 4, 12, 14);
    } else if (i === 5) {
      // Freya: flowing arctic fur-trimmed triangular cape
      c.beginPath();
      c.moveTo(6, -24); c.lineTo(-40, -16); c.lineTo(-36, 0); c.lineTo(-40, 16); c.lineTo(6, 24);
      c.closePath();
      c.stroke();
      c.fillStyle = p.coat; c.fill();
      c.strokeStyle = '#070912'; c.lineWidth = 2.5; c.stroke();
      // White fur collar arc
      c.strokeStyle = '#f8fafc'; c.lineWidth = 7; c.lineCap = 'round';
      c.beginPath(); c.arc(-2, 0, 22, Math.PI * 0.55, Math.PI * 1.45); c.stroke();
    } else if (i === 6) {
      // Sable: sleek swept-back stealth drone wing-pack
      c.beginPath();
      c.moveTo(0, -18); c.lineTo(-34, -36); c.lineTo(-24, -8); c.lineTo(-18, 0); c.lineTo(-24, 8); c.lineTo(-34, 36); c.lineTo(0, 18);
      c.closePath();
      c.stroke();
      c.fillStyle = p.coat; c.fill();
      c.strokeStyle = '#070912'; c.lineWidth = 2.5; c.stroke();
    } else {
      // Orin: wide spiked gladiator pauldrons + short battle mantle
      c.beginPath();
      c.moveTo(6, -30); c.lineTo(-24, -34); c.lineTo(-32, 0); c.lineTo(-24, 34); c.lineTo(6, 30);
      c.closePath();
      c.stroke();
      c.fillStyle = p.coat; c.fill();
      c.strokeStyle = '#070912'; c.lineWidth = 2.5; c.stroke();
    }
    c.restore();

    // Shoulders
    c.fillStyle = p.coatHi;
    if (i === 7) {
      // Orin: extra broad armored pauldrons
      c.beginPath(); c.roundRect(-16, -30, 28, 60, 14); c.fill();
    } else if (i === 4) {
      // Kael: blocky blast vest
      c.beginPath(); c.roundRect(-14, -27, 28, 54, 9); c.fill();
    } else {
      c.beginPath(); c.roundRect(-14, -26, 26, 52, 13); c.fill();
    }
    c.strokeStyle = p.trim; c.lineWidth = 3; c.stroke();
    c.strokeStyle = '#070912'; c.lineWidth = 2; c.stroke();

    // Left & right arms reaching forward (+X)
    c.fillStyle = p.coat;
    c.beginPath(); c.roundRect(2, -23, 20, 11, 5); c.fill();
    c.strokeStyle = '#070912'; c.lineWidth = 2; c.stroke();
    c.beginPath(); c.roundRect(2, 11, 22, 11, 5); c.fill();
    c.stroke();

    // Hands
    c.fillStyle = p.skin;
    c.beginPath(); c.arc(21, -15, 4.5, 0, Math.PI * 2); c.fill();
    c.beginPath(); c.arc(22, 16, 4.5, 0, Math.PI * 2); c.fill();

    // Distinct Held Weapon (+X forward)
    c.save();
    if (i === 0) {
      // Kira: long cyan pulse rifle
      c.fillStyle = '#0f172a'; c.fillRect(10, 9, 32, 10);
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.5; c.strokeRect(10, 9, 32, 10);
      c.fillStyle = p.wep; c.fillRect(16, 12, 24, 4);
      c.fillStyle = '#ffffff'; c.fillRect(38, 11, 6, 6);
    } else if (i === 1) {
      // Bram: heavy spinning saw launcher
      c.fillStyle = '#1e293b'; c.fillRect(8, 9, 26, 12);
      c.strokeStyle = '#070912'; c.lineWidth = 2; c.strokeRect(8, 9, 26, 12);
      c.fillStyle = p.wep;
      c.beginPath(); c.arc(36, 15, 9, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2.2; c.stroke();
    } else if (i === 2) {
      // Vex: glowing twin-prong Tesla staff
      c.fillStyle = '#334155'; c.fillRect(6, 12, 28, 6);
      c.strokeStyle = p.wep; c.lineWidth = 3.5;
      c.beginPath(); c.moveTo(32, 11); c.lineTo(43, 6); c.moveTo(32, 19); c.lineTo(43, 24); c.stroke();
      c.fillStyle = '#00f0ff'; c.beginPath(); c.arc(40, 15, 5, 0, Math.PI * 2); c.fill();
    } else if (i === 3) {
      // Nyx: large curved rift scythe
      c.fillStyle = '#334155'; c.fillRect(-4, 14, 38, 4.5);
      c.fillStyle = p.wep;
      c.beginPath(); c.arc(30, 10, 16, -1.45, 0.85); c.arc(25, 10, 10, 0.85, -1.45, true); c.closePath(); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.6; c.stroke();
    } else if (i === 4) {
      // Kael: heavy shoulder mortar cannon
      c.fillStyle = '#1e293b'; c.fillRect(6, 7, 34, 15);
      c.strokeStyle = p.trim; c.lineWidth = 2; c.strokeRect(6, 7, 34, 15);
      c.fillStyle = p.wep; c.beginPath(); c.arc(38, 14.5, 6, 0, Math.PI * 2); c.fill();
    } else if (i === 5) {
      // Freya: crystalline cryo lance
      c.fillStyle = p.wep;
      c.beginPath(); c.moveTo(44, 15); c.lineTo(24, 8); c.lineTo(8, 15); c.lineTo(24, 22); c.closePath(); c.fill();
      c.strokeStyle = '#ffffff'; c.lineWidth = 1.8; c.stroke();
    } else if (i === 6) {
      // Sable: compact twin SMGs + mini drone perched on left shoulder
      c.fillStyle = '#0f172a'; c.fillRect(16, 11, 22, 7); c.fillRect(16, -18, 22, 7);
      c.fillStyle = p.wep; c.fillRect(32, 13, 8, 3); c.fillRect(32, -16, 8, 3);
    } else {
      // Orin: glowing spinning energy chakram held forward
      c.strokeStyle = p.wep; c.lineWidth = 5;
      c.beginPath(); c.arc(32, 15, 11, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 2;
      c.beginPath(); c.arc(32, 15, 7, 0, Math.PI * 2); c.stroke();
    }
    c.restore();

    // Head from above
    c.fillStyle = p.skin;
    c.beginPath(); c.arc(4, 0, 15, 0, Math.PI * 2); c.fill();
    c.fillStyle = p.hair;
    c.beginPath(); c.arc(1, 0, 15, Math.PI * 0.42, Math.PI * 1.58); c.closePath(); c.fill();
    // Visor
    c.fillStyle = '#070912';
    c.fillRect(8, -10, 10, 20);
    c.fillStyle = p.visor;
    c.fillRect(10, -8, 7, 16);
    c.fillStyle = '#ffffff';
    c.fillRect(12, -6, 2.5, 6);
    // Crisp outline
    c.strokeStyle = outfitId === 'gilded' ? '#ffd23f' : '#ffffff';
    c.lineWidth = 2.2;
    c.beginPath(); c.arc(4, 0, 15.5, 0, Math.PI * 2); c.stroke();
    c.strokeStyle = '#070912';
    c.lineWidth = 1.5;
    c.beginPath(); c.arc(4, 0, 17, 0, Math.PI * 2); c.stroke();
  }

  function drawArenaPreview(c, arenaId, w0, h0) {
    c.save();
    if (arenaId === 'metro') {
      c.fillStyle = '#0b1e24'; c.fillRect(0, 0, w0, h0);
      // Subway platform tiles
      c.strokeStyle = 'rgba(110, 231, 183, 0.16)'; c.lineWidth = 1;
      for (let x = 0; x < w0; x += 15) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h0); c.stroke(); }
      for (let y = 0; y < h0; y += 15) { c.beginPath(); c.moveTo(0, y); c.lineTo(w0, y); c.stroke(); }
      // Flooded rail trench across middle
      c.fillStyle = '#051015'; c.fillRect(0, 26, w0, 24);
      c.fillStyle = 'rgba(16, 185, 129, 0.25)'; c.fillRect(0, 28, w0, 20);
      c.fillStyle = '#94a3b8'; c.fillRect(0, 32, w0, 2); c.fillRect(0, 42, w0, 2);
      // Yellow tactile warning strips
      c.fillStyle = '#facc15'; c.fillRect(0, 22, w0, 4); c.fillRect(0, 50, w0, 4);
      // Glowing teal reflection
      const g = c.createRadialGradient(60, 38, 2, 60, 38, 42);
      g.addColorStop(0, 'rgba(45, 212, 191, 0.45)'); g.addColorStop(1, 'rgba(45, 212, 191, 0)');
      c.fillStyle = g; c.fillRect(0, 0, w0, h0);
    } else if (arenaId === 'harbour') {
      c.fillStyle = '#1c2b3f'; c.fillRect(0, 0, w0, h0);
      // Timber pier planks on left, snow-dusted quay on right
      c.fillStyle = '#33465e'; c.fillRect(0, 0, 54, h0);
      c.strokeStyle = 'rgba(15, 23, 42, 0.55)'; c.lineWidth = 1.5;
      for (let y = 0; y < h0; y += 9) { c.beginPath(); c.moveTo(0, y); c.lineTo(54, y); c.stroke(); }
      // Snow drifts
      c.fillStyle = 'rgba(224, 242, 254, 0.72)';
      c.beginPath(); c.ellipse(22, 14, 24, 10, -0.2, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.ellipse(92, 58, 28, 12, 0.15, 0, Math.PI * 2); c.fill();
      // Shipping container
      c.fillStyle = '#c2410c'; c.fillRect(66, 14, 38, 20);
      c.strokeStyle = '#fdba74'; c.lineWidth = 1.5; c.strokeRect(66, 14, 38, 20);
      // Warm harbour beacon glow
      const g = c.createRadialGradient(34, 48, 2, 34, 48, 36);
      g.addColorStop(0, 'rgba(255, 160, 64, 0.45)'); g.addColorStop(1, 'rgba(255, 160, 64, 0)');
      c.fillStyle = g; c.fillRect(0, 0, w0, h0);
    } else {
      // Rooftops (default)
      c.fillStyle = '#232b42'; c.fillRect(0, 0, w0, h0);
      c.strokeStyle = 'rgba(10, 14, 26, 0.55)'; c.lineWidth = 1.5;
      for (let x = 0; x < w0; x += 24) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h0); c.stroke(); }
      for (let y = 0; y < h0; y += 24) { c.beginPath(); c.moveTo(0, y); c.lineTo(w0, y); c.stroke(); }
      // Mini helipad circle + H
      c.strokeStyle = 'rgba(255, 196, 54, 0.8)'; c.lineWidth = 3;
      c.beginPath(); c.arc(60, 38, 22, 0, Math.PI * 2); c.stroke();
      c.fillStyle = 'rgba(255, 210, 63, 0.85)';
      c.fillRect(50, 26, 5, 24); c.fillRect(65, 26, 5, 24); c.fillRect(53, 36, 14, 4);
      // Pink & cyan neon rim lights
      const g1 = c.createRadialGradient(18, 18, 2, 18, 18, 36);
      g1.addColorStop(0, 'rgba(255, 46, 136, 0.42)'); g1.addColorStop(1, 'rgba(255, 46, 136, 0)');
      c.fillStyle = g1; c.fillRect(0, 0, w0, h0);
      const g2 = c.createRadialGradient(102, 58, 2, 102, 58, 36);
      g2.addColorStop(0, 'rgba(0, 240, 255, 0.38)'); g2.addColorStop(1, 'rgba(0, 240, 255, 0)');
      c.fillStyle = g2; c.fillRect(0, 0, w0, h0);
    }
    c.restore();
  }

  function buildAtlas(arenaId, outfitId) {
    arenaId = arenaId || 'rooftops';
    outfitId = outfitId || 'classic';
    const cv = document.createElement('canvas');
    cv.width = ATLAS_SIZE;
    cv.height = ATLAS_SIZE;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, ATLAS_SIZE, ATLAS_SIZE);

    function reg(name, x, y, w0, h0, drawFn) {
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w0, h0);
      ctx.clip();
      ctx.translate(x + w0 * 0.5, y + h0 * 0.5);
      drawFn(ctx, w0, h0);
      ctx.restore();
      const pad = 0.5;
      SPRITES[name] = {
        u0: (x + pad) / ATLAS_SIZE,
        v0: (y + pad) / ATLAS_SIZE,
        u1: (x + w0 - pad) / ATLAS_SIZE,
        v1: (y + h0 - pad) / ATLAS_SIZE,
        w: w0,
        h: h0
      };
    }

    // ── Row 0 (y=0..128): 3 Arena Tile Materials, Soft Puddles, Light Glow, Ring, AC/Prop ──
    // 1) Primary floor tile
    reg('tile_concrete', 0, 0, 128, 128, (c) => {
      if (arenaId === 'metro') {
        // Subway ceramic/terrazzo floor tiles
        c.fillStyle = '#132a30';
        c.fillRect(-64, -64, 128, 128);
        c.fillStyle = '#18343c';
        for (let y = -64; y < 64; y += 32) {
          for (let x = -64; x < 64; x += 32) {
            if (((x + y) / 32) & 1) c.fillRect(x, y, 32, 32);
          }
        }
        c.strokeStyle = 'rgba(4, 14, 18, 0.6)'; c.lineWidth = 2;
        for (let i = -64; i <= 64; i += 32) {
          c.beginPath(); c.moveTo(i, -64); c.lineTo(i, 64); c.moveTo(-64, i); c.lineTo(64, i); c.stroke();
        }
        c.fillStyle = 'rgba(45, 212, 191, 0.08)';
        c.fillRect(-64, -64, 128, 128);
      } else if (arenaId === 'harbour') {
        // Snow-dusted harbour concrete quay
        c.fillStyle = '#26384f';
        c.fillRect(-64, -64, 128, 128);
        c.fillStyle = '#2f4561';
        c.fillRect(-64, -64, 64, 64); c.fillRect(0, 0, 64, 64);
        // Frost/snow patches
        c.fillStyle = 'rgba(224, 242, 254, 0.16)';
        c.beginPath(); c.ellipse(-22, -18, 34, 22, 0.3, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(26, 24, 30, 18, -0.2, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(12, 22, 36, 0.55)'; c.lineWidth = 2.5;
        c.strokeRect(-63, -63, 126, 126);
      } else {
        c.fillStyle = '#232b42';
        c.fillRect(-64, -64, 128, 128);
        c.fillStyle = '#29324d';
        c.fillRect(-64, -64, 64, 64);
        c.fillRect(0, 0, 64, 64);
        const wg = c.createLinearGradient(-64, -64, 64, 64);
        wg.addColorStop(0, 'rgba(148, 197, 255, 0.08)');
        wg.addColorStop(0.5, 'rgba(255, 255, 255, 0.02)');
        wg.addColorStop(1, 'rgba(15, 23, 42, 0.14)');
        c.fillStyle = wg;
        c.fillRect(-64, -64, 128, 128);
        c.strokeStyle = 'rgba(10, 14, 26, 0.55)';
        c.lineWidth = 2.5;
        c.strokeRect(-63, -63, 126, 126);
        c.beginPath();
        c.moveTo(-64, 0); c.lineTo(64, 0);
        c.moveTo(0, -64); c.lineTo(0, 64);
        c.stroke();
        c.strokeStyle = 'rgba(186, 210, 245, 0.12)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-64, 2); c.lineTo(64, 2);
        c.moveTo(2, -64); c.lineTo(2, 64);
        c.stroke();
        c.fillStyle = 'rgba(226, 232, 240, 0.07)';
        for (let i = 0; i < 42; i++) {
          const gx = ((i * 37) % 120) - 60;
          const gy = ((i * 73) % 120) - 60;
          c.fillRect(gx, gy, 2, 2);
        }
        c.fillStyle = 'rgba(12, 16, 30, 0.25)';
        for (let i = 0; i < 16; i++) {
          const gx = ((i * 53) % 114) - 57;
          const gy = ((i * 29) % 114) - 57;
          c.fillRect(gx, gy, 5, 2);
        }
      }
    });
    SPRITES.tile_roof = SPRITES.tile_concrete;

    // 2) Secondary floor tile (metal deck / flooded rail bed / frosted timber pier)
    reg('tile_metal', 128, 0, 128, 128, (c) => {
      if (arenaId === 'metro') {
        c.fillStyle = '#0c1f26';
        c.fillRect(-64, -64, 128, 128);
        // Wooden sleepers & steel rails under shallow water
        c.fillStyle = '#1d2d34';
        for (let x = -56; x <= 56; x += 22) c.fillRect(x, -44, 10, 88);
        c.fillStyle = '#64748b';
        c.fillRect(-64, -28, 128, 6); c.fillRect(-64, 22, 128, 6);
        c.fillStyle = 'rgba(20, 184, 166, 0.22)';
        c.fillRect(-64, -64, 128, 128);
      } else if (arenaId === 'harbour') {
        // Frosted timber pier planks
        c.fillStyle = '#364556';
        c.fillRect(-64, -64, 128, 128);
        for (let y = -64; y < 64; y += 16) {
          c.fillStyle = ((y / 16) & 1) ? '#3d4f63' : '#324152';
          c.fillRect(-64, y, 128, 15);
          c.fillStyle = 'rgba(15, 23, 42, 0.55)';
          c.fillRect(-64, y + 15, 128, 1.5);
        }
        c.fillStyle = 'rgba(224, 242, 254, 0.22)';
        c.fillRect(-64, -64, 128, 14);
      } else {
        c.fillStyle = '#27344d';
        c.fillRect(-64, -64, 128, 128);
        const mg = c.createLinearGradient(-64, -64, 64, 64);
        mg.addColorStop(0, '#30405e');
        mg.addColorStop(0.5, '#25324a');
        mg.addColorStop(1, '#1e283c');
        c.fillStyle = mg;
        c.fillRect(-64, -64, 128, 128);
        c.strokeStyle = 'rgba(9, 13, 24, 0.65)';
        c.lineWidth = 3;
        c.strokeRect(-62, -62, 124, 124);
        c.beginPath();
        c.moveTo(-64, 0); c.lineTo(64, 0);
        c.stroke();
        c.strokeStyle = 'rgba(186, 230, 253, 0.14)';
        c.lineWidth = 1.6;
        for (let y = -50; y <= 52; y += 16) {
          for (let x = -50; x <= 52; x += 16) {
            const flip = ((x + y) / 16) & 1;
            c.beginPath();
            if (flip) { c.moveTo(x - 3, y - 3); c.lineTo(x + 3, y + 3); }
            else { c.moveTo(x + 3, y - 3); c.lineTo(x - 3, y + 3); }
            c.stroke();
          }
        }
        c.fillStyle = '#7c8db0';
        const rv = [-54, -8, 8, 54];
        for (let i = 0; i < rv.length; i++) {
          c.beginPath(); c.arc(rv[i], -54, 2.2, 0, Math.PI * 2); c.fill();
          c.beginPath(); c.arc(rv[i], 54, 2.2, 0, Math.PI * 2); c.fill();
        }
        c.fillStyle = 'rgba(255, 196, 61, 0.22)';
        c.fillRect(-60, -61, 120, 4);
      }
    });

    // 3) Accent floor tile (painted deck / tactile subway platform / snow-drift dock)
    reg('tile_paint', 256, 0, 128, 128, (c) => {
      if (arenaId === 'metro') {
        c.fillStyle = '#173038';
        c.fillRect(-64, -64, 128, 128);
        c.fillStyle = 'rgba(250, 204, 21, 0.55)';
        c.fillRect(-64, -56, 128, 12);
        c.fillStyle = 'rgba(15, 23, 42, 0.35)';
        for (let x = -58; x <= 58; x += 12) {
          c.beginPath(); c.arc(x, -50, 2.5, 0, Math.PI * 2); c.fill();
        }
        c.strokeStyle = 'rgba(45, 212, 191, 0.28)'; c.lineWidth = 3;
        c.strokeRect(-56, -34, 112, 86);
      } else if (arenaId === 'harbour') {
        c.fillStyle = '#2b3e57';
        c.fillRect(-64, -64, 128, 128);
        c.fillStyle = 'rgba(224, 242, 254, 0.34)';
        c.beginPath(); c.ellipse(0, 0, 52, 42, 0.2, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(251, 146, 60, 0.45)'; c.lineWidth = 4;
        c.setLineDash([12, 8]); c.strokeRect(-54, -54, 108, 108); c.setLineDash([]);
      } else {
        c.fillStyle = '#252e46';
        c.fillRect(-64, -64, 128, 128);
        c.fillStyle = '#2d3752';
        c.fillRect(-56, -56, 112, 112);
        c.strokeStyle = 'rgba(255, 196, 54, 0.55)';
        c.lineWidth = 4;
        c.setLineDash([14, 10]);
        c.strokeRect(-54, -54, 108, 108);
        c.setLineDash([]);
        c.strokeStyle = 'rgba(56, 189, 248, 0.24)';
        c.lineWidth = 6;
        c.beginPath();
        c.moveTo(-26, 10); c.lineTo(0, -16); c.lineTo(26, 10);
        c.moveTo(-26, 28); c.lineTo(0, 2); c.lineTo(26, 28);
        c.stroke();
        c.strokeStyle = 'rgba(10, 14, 26, 0.5)';
        c.lineWidth = 2;
        c.strokeRect(-63, -63, 126, 126);
      }
    });

    // Irregular soft wet puddle base (NO hatching, NO oval outline — soft feathered dark floor)
    reg('puddle_base', 384, 0, 128, 128, (c) => {
      const lobes = [
        { x: -16, y: -6, rx: 40, ry: 26, rot: -0.25 },
        { x: 18,  y: -10, rx: 36, ry: 22, rot: 0.3 },
        { x: 8,   y: 14, rx: 38, ry: 24, rot: -0.15 },
        { x: -24, y: 12, rx: 28, ry: 18, rot: 0.45 },
        { x: 34,  y: 4,  rx: 22, ry: 15, rot: -0.4 }
      ];
      for (let i = 0; i < lobes.length; i++) {
        const l = lobes[i];
        c.save();
        c.translate(l.x, l.y);
        c.rotate(l.rot);
        c.scale(1, l.ry / l.rx);
        const g = c.createRadialGradient(0, 0, l.rx * 0.15, 0, 0, l.rx);
        g.addColorStop(0, 'rgba(6, 10, 20, 0.62)');
        g.addColorStop(0.65, 'rgba(8, 13, 25, 0.42)');
        g.addColorStop(1, 'rgba(8, 13, 25, 0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(0, 0, l.rx, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    });

    // Soft blurred neon reflection streak inside puddle (tinted in sim.js with nearest neon color)
    reg('puddle_sheen', 512, 0, 128, 128, (c) => {
      const streaks = [
        { x: -6, y: -4, rx: 42, ry: 12, rot: -0.22, a: 0.85 },
        { x: 14, y: 8,  rx: 28, ry: 8,  rot: -0.18, a: 0.55 },
        { x: -18, y: 10, rx: 20, ry: 7, rot: -0.25, a: 0.42 }
      ];
      for (let i = 0; i < streaks.length; i++) {
        const s = streaks[i];
        c.save();
        c.translate(s.x, s.y);
        c.rotate(s.rot);
        c.scale(1, s.ry / s.rx);
        const g = c.createRadialGradient(0, 0, 2, 0, 0, s.rx);
        g.addColorStop(0, 'rgba(255, 255, 255, ' + s.a + ')');
        g.addColorStop(0.5, 'rgba(255, 255, 255, ' + (s.a * 0.4) + ')');
        g.addColorStop(1, 'rgba(255, 255, 255, 0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(0, 0, s.rx, 0, Math.PI * 2); c.fill();
        c.restore();
      }
    });
    SPRITES.puddle = SPRITES.puddle_base;

    reg('light_glow', 640, 0, 128, 128, (c) => {
      const g = c.createRadialGradient(0, 0, 0, 0, 0, 62);
      g.addColorStop(0, 'rgba(255,255,255,1)');
      g.addColorStop(0.28, 'rgba(255,255,255,0.58)');
      g.addColorStop(0.65, 'rgba(255,255,255,0.16)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.fill();
    });

    reg('ring', 768, 0, 128, 128, (c) => {
      c.strokeStyle = 'rgba(0,0,0,0.55)'; c.lineWidth = 10;
      c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 5;
      c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(255,255,255,0.22)'; c.lineWidth = 12;
      c.beginPath(); c.arc(0, 0, 54, 0, Math.PI * 2); c.stroke();
    });

    reg('obs_ac', 896, 0, 128, 128, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.fillRect(-48, -42, 112, 104);
      c.fillStyle = '#313a54';
      c.fillRect(-56, -54, 112, 104);
      c.strokeStyle = '#64749c';
      c.lineWidth = 4;
      c.strokeRect(-54, -52, 108, 100);
      c.fillStyle = '#121726';
      c.beginPath(); c.arc(-16, -2, 28, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 2.5;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        c.beginPath(); c.moveTo(-16, -2); c.lineTo(-16 + Math.cos(a) * 26, -2 + Math.sin(a) * 26); c.stroke();
      }
      c.beginPath(); c.arc(-16, -2, 14, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#ff2e63'; c.fillRect(30, -40, 10, 6);
      c.fillStyle = '#2ee59d'; c.fillRect(16, -40, 8, 6);
      c.fillStyle = '#1a2033';
      for (let y = -20; y <= 30; y += 10) c.fillRect(22, y, 24, 5);
    });

    // ── Row 1 (y=128..224): First 4 Outlined Heroes (96x96) + Skylight, Vent, Sign, Steam, Parapet, Particles ──
    for (let i = 0; i < 4; i++) {
      reg('hero_' + i, i * 96, 128, 96, 96, (c) => drawHeroSprite(c, i, outfitId));
    }

    reg('obs_sky', 384, 128, 128, 96, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.fillRect(-52, -36, 114, 84);
      c.fillStyle = '#252d46';
      c.fillRect(-58, -42, 116, 84);
      const g = c.createLinearGradient(-48, -34, 48, 34);
      g.addColorStop(0, '#165a8a');
      g.addColorStop(0.5, '#2998cf');
      g.addColorStop(1, '#123d66');
      c.fillStyle = g;
      c.fillRect(-48, -34, 96, 68);
      c.strokeStyle = '#7dd3fc'; c.lineWidth = 3;
      c.strokeRect(-48, -34, 96, 68);
      c.strokeStyle = '#252d46'; c.lineWidth = 5;
      c.beginPath();
      c.moveTo(0, -34); c.lineTo(0, 34);
      c.moveTo(-48, 0); c.lineTo(48, 0);
      c.stroke();
    });

    reg('vent', 512, 128, 96, 96, (c) => {
      c.fillStyle = '#2c344f';
      c.fillRect(-40, -40, 80, 80);
      c.strokeStyle = '#57658f';
      c.lineWidth = 4;
      c.strokeRect(-38, -38, 76, 76);
      c.fillStyle = '#111524';
      for (let y = -28; y <= 24; y += 11) {
        c.fillRect(-30, y, 60, 6);
      }
      c.fillStyle = 'rgba(186, 230, 253, 0.24)';
      c.fillRect(-30, -28, 60, 2.5);
      c.fillStyle = '#94a3b8';
      [[-33, -33], [33, -33], [-33, 33], [33, 33]].forEach(([rx, ry]) => {
        c.beginPath(); c.arc(rx, ry, 2.5, 0, Math.PI * 2); c.fill();
      });
    });

    reg('neon_sign', 608, 128, 128, 64, (c) => {
      c.fillStyle = '#14192b';
      c.fillRect(-60, -24, 120, 48);
      c.strokeStyle = '#ff2e88';
      c.lineWidth = 4.5;
      c.strokeRect(-55, -19, 110, 38);
      c.strokeStyle = '#00f0ff';
      c.lineWidth = 3.5;
      c.beginPath();
      c.moveTo(-42, -7); c.lineTo(-14, -7);
      c.moveTo(-28, -7); c.lineTo(-28, 9);
      c.moveTo(-4, -9); c.lineTo(18, -9); c.lineTo(18, 9); c.lineTo(-4, 9); c.closePath();
      c.moveTo(28, -9); c.lineTo(44, 9);
      c.moveTo(44, -9); c.lineTo(28, 9);
      c.stroke();
    });

    reg('steam_puff', 736, 128, 64, 64, (c) => {
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 30);
      g.addColorStop(0, 'rgba(226, 232, 240, 0.44)');
      g.addColorStop(0.55, 'rgba(148, 163, 184, 0.22)');
      g.addColorStop(1, 'rgba(148, 163, 184, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fill();
    });

    reg('parapet', 800, 128, 64, 64, (c) => {
      c.fillStyle = '#2d354f';
      c.fillRect(-32, -32, 64, 64);
      c.fillStyle = '#475275';
      c.fillRect(-32, -26, 64, 24);
      c.fillStyle = '#151929';
      c.fillRect(-32, 10, 64, 22);
      c.fillStyle = '#ffd23f';
      c.fillRect(-26, -6, 12, 5);
      c.fillRect(6, -6, 12, 5);
      c.strokeStyle = 'rgba(255,255,255,0.22)';
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(-32, -26); c.lineTo(32, -26); c.stroke();
    });

    reg('part_sq', 864, 128, 32, 32, (c) => {
      c.fillStyle = '#ffffff';
      c.fillRect(-10, -10, 20, 20);
    });

    reg('part_spark', 896, 128, 32, 32, (c) => {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(14, 0); c.lineTo(-12, -4); c.lineTo(-12, 4);
      c.closePath(); c.fill();
    });

    reg('solid_white', 928, 128, 32, 32, (c) => {
      c.fillStyle = '#ffffff';
      c.fillRect(-16, -16, 32, 32);
    });

    // ── Row 2 (y=224..288): 10 Enemies with Bright Rim Outlines + 6 Projectiles (64x64 each) ──
    // Helper for crisp shadow + bright rim on enemies so they pop cleanly off the lit rooftop
    function enemyShadow(c, r) {
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.beginPath(); c.ellipse(-2, 5, r, r * 0.78, 0, 0, Math.PI * 2); c.fill();
    }

    // 0: runner — Crimson Spider-Hound
    reg('en_0', 0, 224, 64, 64, (c) => {
      enemyShadow(c, 22);
      c.strokeStyle = '#ff9bb3'; c.lineWidth = 5; c.lineCap = 'round';
      [[-10, -24, 8, -12], [-10, 24, 8, 12], [-22, -16, -4, -8], [-22, 16, -4, 8]].forEach(([x1, y1, x2, y2]) => {
        c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
      });
      c.fillStyle = '#d9164a';
      c.beginPath(); c.ellipse(2, 0, 19, 12, 0, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ffe4e9'; c.lineWidth = 3.5; c.stroke();
      c.fillStyle = '#fef08a'; c.fillRect(10, -5, 8, 10);
    });

    // 1: tank — Heavy Amber Armored Juggernaut
    reg('en_1', 64, 224, 64, 64, (c) => {
      enemyShadow(c, 26);
      c.fillStyle = '#29150b';
      c.fillRect(-25, -27, 48, 12);
      c.fillRect(-25, 15, 48, 12);
      c.fillStyle = '#c2590a';
      c.beginPath(); c.roundRect(-21, -21, 44, 42, 7); c.fill();
      c.strokeStyle = '#fde68a'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#451a03'; c.fillRect(-8, -12, 18, 24);
      c.fillStyle = '#fef08a'; c.fillRect(8, -7, 11, 14);
    });

    // 2: shooter — Violet Y-Wing Sniper Drone
    reg('en_2', 128, 224, 64, 64, (c) => {
      enemyShadow(c, 22);
      c.fillStyle = '#7e22ce';
      c.beginPath();
      c.moveTo(15, 0); c.lineTo(-19, -25); c.lineTo(-8, 0); c.lineTo(-19, 25);
      c.closePath(); c.fill();
      c.strokeStyle = '#f5d0fe'; c.lineWidth = 3.8; c.stroke();
      c.fillStyle = '#e879f9'; c.fillRect(6, -4.5, 22, 9);
      c.fillStyle = '#ffffff'; c.fillRect(22, -2.5, 6, 5);
      c.fillStyle = '#fae8ff'; c.beginPath(); c.arc(-2, 0, 7, 0, Math.PI * 2); c.fill();
    });

    // 3: splitter — Acid-Lime Bilobed Bio-Cell
    reg('en_3', 192, 224, 64, 64, (c) => {
      enemyShadow(c, 23);
      c.fillStyle = '#4d7c0f';
      c.beginPath(); c.arc(-8, -7, 16, 0, Math.PI * 2); c.arc(9, 8, 15, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#ecfccb'; c.lineWidth = 3.8;
      c.beginPath(); c.arc(-8, -7, 16, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(9, 8, 15, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#f7fee7';
      c.beginPath(); c.arc(-8, -7, 6, 0, Math.PI * 2); c.arc(9, 8, 6, 0, Math.PI * 2); c.fill();
    });

    // 4: charger — Fiery Orange Bull-Ram
    reg('en_4', 256, 224, 64, 64, (c) => {
      enemyShadow(c, 23);
      c.fillStyle = '#38bdf8';
      c.beginPath(); c.moveTo(-18, -7); c.lineTo(-30, 0); c.lineTo(-18, 7); c.closePath(); c.fill();
      c.fillStyle = '#d9480f';
      c.beginPath(); c.roundRect(-18, -16, 32, 32, 8); c.fill();
      c.strokeStyle = '#ffedd5'; c.lineWidth = 3.8; c.stroke();
      c.fillStyle = '#fde047';
      c.beginPath(); c.moveTo(8, -14); c.lineTo(29, -24); c.lineTo(18, -5); c.closePath(); c.fill();
      c.beginPath(); c.moveTo(8, 14); c.lineTo(29, 24); c.lineTo(18, 5); c.closePath(); c.fill();
      c.fillStyle = '#fff'; c.fillRect(6, -6, 7, 12);
    });

    // 5: bomber — Spiky Yellow/Red Hazard Mine
    reg('en_5', 320, 224, 64, 64, (c) => {
      enemyShadow(c, 22);
      c.fillStyle = '#fef08a';
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        c.beginPath();
        c.moveTo(Math.cos(a - 0.2) * 14, Math.sin(a - 0.2) * 14);
        c.lineTo(Math.cos(a) * 29, Math.sin(a) * 29);
        c.lineTo(Math.cos(a + 0.2) * 14, Math.sin(a + 0.2) * 14);
        c.closePath(); c.fill();
      }
      c.fillStyle = '#b91c1c';
      c.beginPath(); c.arc(0, 0, 17, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fef08a'; c.lineWidth = 3.8; c.stroke();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill();
    });

    // 6: shield — Cobalt Riot-Bot with wide glowing cyan shield
    reg('en_6', 384, 224, 64, 64, (c) => {
      enemyShadow(c, 24);
      c.fillStyle = '#1d4ed8';
      c.beginPath(); c.roundRect(-22, -16, 28, 32, 7); c.fill();
      c.strokeStyle = '#bae6fd'; c.lineWidth = 3.5; c.stroke();
      c.fillStyle = '#e0f2fe'; c.fillRect(-6, -6, 7, 12);
      c.strokeStyle = '#00f0ff'; c.lineWidth = 9; c.lineCap = 'round';
      c.beginPath(); c.arc(-2, 0, 24, -1.05, 1.05); c.stroke();
      c.strokeStyle = '#ffffff'; c.lineWidth = 3;
      c.beginPath(); c.arc(-2, 0, 24, -0.92, 0.92); c.stroke();
    });

    // 7: healer — Emerald Hexagonal Medic-Bot
    reg('en_7', 448, 224, 64, 64, (c) => {
      enemyShadow(c, 24);
      c.fillStyle = '#047857';
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const px = Math.cos(a) * 24, py = Math.sin(a) * 24;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#a7f3d0'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#ffffff';
      c.fillRect(-13, -4.5, 26, 9);
      c.fillRect(-4.5, -13, 9, 26);
    });

    // 8: ghost — Ice-Cyan Tattered Spectral Wraith
    reg('en_8', 512, 224, 64, 64, (c) => {
      const g = c.createRadialGradient(4, 0, 3, 0, 0, 27);
      g.addColorStop(0, 'rgba(240, 249, 255, 0.98)');
      g.addColorStop(0.55, 'rgba(56, 189, 248, 0.72)');
      g.addColorStop(1, 'rgba(56, 189, 248, 0)');
      c.fillStyle = g;
      c.beginPath();
      c.arc(6, 0, 19, -Math.PI * 0.5, Math.PI * 0.5);
      c.lineTo(-26, 18); c.lineTo(-16, 7); c.lineTo(-28, 0); c.lineTo(-16, -7); c.lineTo(-26, -18);
      c.closePath(); c.fill();
      c.strokeStyle = '#e0f2fe'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#0c4a6e';
      c.beginPath(); c.arc(10, -6, 3.8, 0, Math.PI * 2); c.arc(10, 6, 3.8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(11, -6, 1.8, 0, Math.PI * 2); c.arc(11, 6, 1.8, 0, Math.PI * 2); c.fill();
    });

    // 9: swarmling — Compact Bright Magenta Beetle-Mite
    reg('en_9', 576, 224, 64, 64, (c) => {
      enemyShadow(c, 18);
      c.strokeStyle = '#fbcfe8'; c.lineWidth = 3;
      c.beginPath();
      c.moveTo(12, -5); c.lineTo(25, -14);
      c.moveTo(12, 5); c.lineTo(25, 14);
      c.stroke();
      c.fillStyle = '#c026d3';
      c.beginPath(); c.arc(-2, 0, 17, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#fdf4ff'; c.lineWidth = 3.5; c.stroke();
      c.strokeStyle = '#4a044e'; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-16, 0); c.lineTo(12, 0); c.stroke();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(-5, -6, 3.2, 0, Math.PI * 2); c.arc(-5, 6, 3.2, 0, Math.PI * 2); c.fill();
    });

    // Projectiles (Row 2 right side — dark iron casing + crisp glowing core, no cartoon white blobs)
    reg('proj_dart', 640, 224, 64, 64, (c) => {
      c.fillStyle = '#0c1118';
      c.beginPath();
      c.moveTo(28, 0); c.lineTo(-20, -10); c.lineTo(-12, 0); c.lineTo(-20, 10);
      c.closePath(); c.fill();
      c.fillStyle = '#d8e6f2';
      c.beginPath();
      c.moveTo(24, 0); c.lineTo(-14, -5.5); c.lineTo(-8, 0); c.lineTo(-14, 5.5);
      c.closePath(); c.fill();
    });

    reg('proj_saw', 704, 224, 64, 64, (c) => {
      c.fillStyle = '#1b2029';
      c.beginPath();
      for (let i = 0; i < 16; i++) {
        const a = (i * Math.PI) / 8;
        const r = i % 2 === 0 ? 28 : 18;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#d4dde8'; c.lineWidth = 2.6; c.stroke();
      c.fillStyle = '#090b10';
      c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 2; c.stroke();
    });

    reg('proj_scythe', 768, 224, 64, 64, (c) => {
      c.fillStyle = '#191d26';
      c.beginPath();
      c.arc(0, 0, 27, -1.25, 1.45);
      c.arc(-6, 0, 17, 1.45, -1.25, true);
      c.closePath(); c.fill();
      c.strokeStyle = '#e2e8f0'; c.lineWidth = 2.8;
      c.beginPath(); c.arc(0, 0, 26, -1.2, 1.4); c.stroke();
    });

    reg('proj_orb', 832, 224, 64, 64, (c) => {
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 24);
      g.addColorStop(0, 'rgba(255,255,255,0.95)');
      g.addColorStop(0.35, 'rgba(220,230,240,0.75)');
      g.addColorStop(0.70, 'rgba(140,160,180,0.28)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.fill();
    });

    reg('proj_frost', 896, 224, 64, 64, (c) => {
      c.fillStyle = '#162838';
      c.beginPath();
      c.moveTo(27, 0); c.lineTo(0, -11); c.lineTo(-23, 0); c.lineTo(0, 11);
      c.closePath(); c.fill();
      c.fillStyle = '#d8f0ff';
      c.beginPath();
      c.moveTo(23, 0); c.lineTo(0, -6); c.lineTo(-16, 0); c.lineTo(0, 6);
      c.closePath(); c.fill();
    });

    reg('proj_beam', 960, 224, 64, 64, (c) => {
      const g = c.createLinearGradient(0, -24, 0, 24);
      g.addColorStop(0, 'rgba(255,255,255,0)');
      g.addColorStop(0.3, 'rgba(255,255,255,0.75)');
      g.addColorStop(0.5, 'rgba(255,255,255,1)');
      g.addColorStop(0.7, 'rgba(255,255,255,0.75)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(-32, -24, 64, 48);
    });

    // ── Row 3 (y=288..416): 3 Bosses (128x128) + Acid, Drone, Pickups (64x64) ──
    reg('boss_0', 0, 288, 128, 128, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.55)';
      c.beginPath(); c.ellipse(0, 34, 48, 20, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#6b0724';
      c.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        const r = i % 2 === 0 ? 52 : 42;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#ff9bb3'; c.lineWidth = 6; c.stroke();
      c.fillStyle = '#ff5d38'; c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffd23f'; c.fillRect(10, -12, 18, 24);
    });

    reg('boss_1', 128, 288, 128, 128, (c) => {
      c.fillStyle = '#5c2d08';
      c.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r = i % 2 === 0 ? 54 : 34;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#fef08a'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#00f0ff'; c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
    });

    reg('boss_2', 256, 288, 128, 128, (c) => {
      c.fillStyle = '#3b1582';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = 54;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#f5d0fe'; c.lineWidth = 6; c.stroke();
      c.strokeStyle = '#00f0ff'; c.lineWidth = 3;
      c.beginPath(); c.arc(0, 0, 34, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#ff2e63'; c.beginPath(); c.arc(0, 0, 18, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 7, 0, Math.PI * 2); c.fill();
    });

    reg('proj_acid', 384, 288, 64, 64, (c) => {
      const g = c.createRadialGradient(0, 0, 6, 0, 0, 28);
      g.addColorStop(0, 'rgba(190, 242, 100, 0.78)');
      g.addColorStop(0.7, 'rgba(132, 204, 22, 0.55)');
      g.addColorStop(1, 'rgba(132, 204, 22, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(236, 252, 203, 0.75)';
      c.lineWidth = 2;
      c.beginPath(); c.arc(-7, -5, 5, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.arc(9, 6, 4, 0, Math.PI * 2); c.stroke();
    });

    reg('drone_body', 448, 288, 64, 64, (c) => {
      c.fillStyle = '#065f46';
      c.beginPath();
      c.moveTo(20, 0); c.lineTo(-14, -18); c.lineTo(-8, 0); c.lineTo(-14, 18);
      c.closePath(); c.fill();
      c.strokeStyle = '#6ee7b7'; c.lineWidth = 3.5; c.stroke();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(2, 0, 5, 0, Math.PI * 2); c.fill();
    });

    reg('pk_shard', 512, 288, 64, 64, (c) => {
      c.fillStyle = '#0c1016';
      c.beginPath();
      c.moveTo(0, -24); c.lineTo(17, 0); c.lineTo(0, 24); c.lineTo(-17, 0);
      c.closePath(); c.fill();
      c.fillStyle = '#d4e2ec';
      c.beginPath();
      c.moveTo(0, -19); c.lineTo(12, 0); c.lineTo(0, 19); c.lineTo(-12, 0);
      c.closePath(); c.fill();
      c.fillStyle = 'rgba(15, 23, 36, 0.35)';
      c.beginPath(); c.moveTo(0, -19); c.lineTo(12, 0); c.lineTo(0, 19); c.closePath(); c.fill();
    });

    reg('pk_coin', 576, 288, 64, 64, (c) => {
      c.fillStyle = '#1c1509';
      c.beginPath(); c.arc(0, 0, 19, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#c89220';
      c.beginPath(); c.arc(0, 0, 16, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#f3d078'; c.lineWidth = 2.2; c.stroke();
      c.fillStyle = '#5c3b08'; c.fillRect(-3, -8, 6, 16);
    });

    reg('pk_chest', 640, 288, 64, 64, (c) => {
      c.fillStyle = '#181a20';
      c.fillRect(-23, -17, 46, 36);
      c.fillStyle = '#4a2b12';
      c.fillRect(-20, -14, 40, 30);
      c.strokeStyle = '#c89220'; c.lineWidth = 3;
      c.strokeRect(-21, -15, 42, 32);
      c.fillStyle = '#d9a432';
      c.fillRect(-20, -3, 40, 5);
      c.fillRect(-4, -7, 8, 12);
    });

    reg('pk_magnet', 704, 288, 64, 64, (c) => {
      c.strokeStyle = '#162636'; c.lineWidth = 12; c.lineCap = 'butt';
      c.beginPath(); c.arc(0, -2, 16, Math.PI, 0, false); c.stroke();
      c.strokeStyle = '#2898c8'; c.lineWidth = 7;
      c.beginPath(); c.arc(0, -2, 16, Math.PI, 0, false); c.stroke();
      c.fillStyle = '#a81c36';
      c.fillRect(-20, -2, 9, 16);
      c.fillRect(11, -2, 9, 16);
      c.fillStyle = '#cbd5e1';
      c.fillRect(-20, 10, 9, 4);
      c.fillRect(11, 10, 9, 4);
    });

    reg('pk_bomb', 768, 288, 64, 64, (c) => {
      c.fillStyle = '#14151a';
      c.beginPath(); c.arc(0, 4, 18, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#c83e18'; c.lineWidth = 3; c.stroke();
      c.fillStyle = '#f59e0b';
      c.beginPath(); c.arc(10, -13, 6, 0, Math.PI * 2); c.fill();
    });

    reg('pk_heal', 832, 288, 64, 64, (c) => {
      c.fillStyle = '#0e1e1a';
      c.beginPath(); c.roundRect(-20, -20, 40, 40, 6); c.fill();
      c.strokeStyle = '#1ca872'; c.lineWidth = 2.8; c.stroke();
      c.fillStyle = '#4ee2a4';
      c.fillRect(-11, -3.5, 22, 7);
      c.fillRect(-3.5, -11, 7, 22);
    });

    // ── Row 4 (y=416..608): Large Rooftop Landmarks (Helipad, Water Tower, Billboard, Antenna) ──
    reg('lm_helipad', 0, 416, 256, 192, (c) => {
      // Dark concrete pad base
      c.fillStyle = 'rgba(18, 24, 38, 0.55)';
      c.beginPath(); c.arc(0, 0, 86, 0, Math.PI * 2); c.fill();
      // Painted amber helipad circle
      c.strokeStyle = 'rgba(255, 196, 54, 0.72)';
      c.lineWidth = 8;
      c.beginPath(); c.arc(0, 0, 74, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = 'rgba(255, 196, 54, 0.35)';
      c.lineWidth = 3;
      c.setLineDash([12, 8]);
      c.beginPath(); c.arc(0, 0, 84, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      // Bold H
      c.fillStyle = 'rgba(255, 210, 63, 0.78)';
      c.fillRect(-34, -40, 14, 80);
      c.fillRect(20, -40, 14, 80);
      c.fillRect(-24, -7, 48, 14);
      // Corner perimeter marker lights
      const pts = [[-96, -68], [96, -68], [-96, 68], [96, 68]];
      for (let i = 0; i < pts.length; i++) {
        c.fillStyle = i % 2 === 0 ? '#00f0ff' : '#ff2e88';
        c.beginPath(); c.arc(pts[i][0], pts[i][1], 5, 0, Math.PI * 2); c.fill();
      }
      // Sector stencil number
      c.fillStyle = 'rgba(226, 232, 240, 0.55)';
      c.font = '900 18px Inter, system-ui, sans-serif';
      c.textAlign = 'center';
      c.fillText('PAD 01', 0, -56);
    });

    reg('lm_water_tower', 256, 416, 192, 192, (c) => {
      // Cast shadow
      c.fillStyle = 'rgba(0, 0, 0, 0.45)';
      c.beginPath(); c.ellipse(16, 18, 66, 60, 0, 0, Math.PI * 2); c.fill();
      // Steel support legs radiating out
      c.strokeStyle = '#64748b'; c.lineWidth = 7;
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3 + 0.2;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 76, Math.sin(a) * 76); c.stroke();
      }
      // Catwalk ring
      c.strokeStyle = '#475569'; c.lineWidth = 8;
      c.beginPath(); c.arc(0, 0, 62, 0, Math.PI * 2); c.stroke();
      c.strokeStyle = '#94a3b8'; c.lineWidth = 2;
      c.beginPath(); c.arc(0, 0, 66, 0, Math.PI * 2); c.stroke();
      // Wooden cylindrical tank roof (conical planks from above)
      const g = c.createRadialGradient(-14, -14, 6, 0, 0, 54);
      g.addColorStop(0, '#a16236');
      g.addColorStop(0.65, '#6b3e20');
      g.addColorStop(1, '#3d2211');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 52, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#1e293b'; c.lineWidth = 4; c.stroke();
      // Radial roof seams + iron hoop
      c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1.5;
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(a) * 51, Math.sin(a) * 51); c.stroke();
      }
      c.fillStyle = '#cbd5e1';
      c.beginPath(); c.arc(0, 0, 9, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ff2e63';
      c.beginPath(); c.arc(0, 0, 4, 0, Math.PI * 2); c.fill();
    });

    reg('lm_billboard', 448, 416, 256, 160, (c) => {
      // Cast shadow onto rooftop
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.fillRect(-108, -16, 224, 52);
      // Steel catwalk & truss struts
      c.fillStyle = '#263047';
      c.fillRect(-114, -36, 228, 22);
      c.strokeStyle = '#64748b'; c.lineWidth = 3;
      for (let x = -104; x <= 104; x += 26) {
        c.beginPath(); c.moveTo(x, -36); c.lineTo(x + 14, -14); c.moveTo(x + 14, -36); c.lineTo(x, -14); c.stroke();
      }
      // Billboard housing
      c.fillStyle = '#12182b';
      c.fillRect(-116, -62, 232, 34);
      c.strokeStyle = '#94a3b8'; c.lineWidth = 3;
      c.strokeRect(-116, -62, 232, 34);
      // Glowing neon front strip & floodlights
      c.fillStyle = '#ff2e88';
      c.fillRect(-108, -33, 216, 6);
      c.fillStyle = '#00f0ff';
      c.fillRect(-92, -52, 54, 8);
      c.fillStyle = '#ffd23f';
      c.fillRect(-24, -52, 68, 8);
      c.fillStyle = '#ff2e88';
      c.fillRect(58, -52, 42, 8);
      // Front spill lamps
      for (let x = -80; x <= 80; x += 80) {
        c.strokeStyle = '#94a3b8'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x, -28); c.lineTo(x, 6); c.stroke();
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(x, 8, 5, 0, Math.PI * 2); c.fill();
      }
    });

    reg('lm_antenna', 704, 416, 192, 192, (c) => {
      // Concrete octagonal pad
      c.fillStyle = '#2f3954';
      c.fillRect(-38, -38, 76, 76);
      c.strokeStyle = '#64748b'; c.lineWidth = 3;
      c.strokeRect(-38, -38, 76, 76);
      // Guy wires
      c.strokeStyle = 'rgba(148, 163, 184, 0.55)'; c.lineWidth = 2;
      [[-84, -84], [84, -84], [-84, 84], [84, 84]].forEach(([gx, gy]) => {
        c.beginPath(); c.moveTo(0, 0); c.lineTo(gx, gy); c.stroke();
        c.fillStyle = '#ffd23f';
        c.beginPath(); c.arc(gx, gy, 4, 0, Math.PI * 2); c.fill();
      });
      // Steel lattice tower base
      c.strokeStyle = '#cbd5e1'; c.lineWidth = 3.5;
      c.strokeRect(-22, -22, 44, 44);
      c.beginPath();
      c.moveTo(-22, -22); c.lineTo(22, 22);
      c.moveTo(22, -22); c.lineTo(-22, 22);
      c.stroke();
      // Satellite dish
      c.fillStyle = '#e2e8f0';
      c.beginPath(); c.arc(28, -14, 16, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#475569'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#00f0ff';
      c.beginPath(); c.arc(28, -14, 4, 0, Math.PI * 2); c.fill();
      // Central glowing red/cyan mast beacon
      c.fillStyle = '#ff2e63';
      c.beginPath(); c.arc(0, 0, 10, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(0, 0, 4.5, 0, Math.PI * 2); c.fill();
    });

    // ── Row 5 (y=608..800): Glass Atrium, Pipe Manifold, Laundry Lines, Painted Arrow & Sector Number ──
    reg('lm_atrium', 0, 608, 256, 192, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.48)';
      c.fillRect(-108, -72, 226, 156);
      // Outer concrete curb
      c.fillStyle = '#333e5c';
      c.fillRect(-114, -80, 228, 160);
      c.strokeStyle = '#7c8db0'; c.lineWidth = 4;
      c.strokeRect(-112, -78, 224, 156);
      // Warm lit glass interior
      const g = c.createLinearGradient(-98, -64, 98, 64);
      g.addColorStop(0, '#0ea5e9');
      g.addColorStop(0.5, '#38bdf8');
      g.addColorStop(1, '#fbbf24');
      c.fillStyle = g;
      c.globalAlpha = 0.72;
      c.fillRect(-98, -64, 196, 128);
      c.globalAlpha = 1;
      // Glass specular sheen
      c.fillStyle = 'rgba(255,255,255,0.22)';
      c.beginPath();
      c.moveTo(-98, -64); c.lineTo(-20, -64); c.lineTo(-76, 64); c.lineTo(-98, 64);
      c.closePath(); c.fill();
      // Steel skylight mullions
      c.strokeStyle = '#1e293b'; c.lineWidth = 5;
      for (let x = -49; x <= 49; x += 49) {
        c.beginPath(); c.moveTo(x, -64); c.lineTo(x, 64); c.stroke();
      }
      c.beginPath(); c.moveTo(-98, 0); c.lineTo(98, 0); c.stroke();
      c.strokeStyle = '#bae6fd'; c.lineWidth = 2.5;
      c.strokeRect(-98, -64, 196, 128);
    });

    reg('lm_pipes', 256, 608, 256, 128, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.38)';
      c.fillRect(-118, -38, 236, 86);
      const ys = [-28, 0, 28];
      const cols = ['#64748b', '#d97706', '#0284c7'];
      const his = ['#cbd5e1', '#fcd34d', '#7dd3fc'];
      for (let i = 0; i < 3; i++) {
        const y = ys[i];
        c.fillStyle = cols[i];
        c.fillRect(-118, y - 9, 236, 18);
        c.fillStyle = his[i];
        c.fillRect(-118, y - 6, 236, 4);
        c.strokeStyle = '#0f172a'; c.lineWidth = 2;
        c.strokeRect(-118, y - 9, 236, 18);
        // Pipe flanges
        for (let fx = -84; fx <= 84; fx += 84) {
          c.fillStyle = '#334155';
          c.fillRect(fx - 4, y - 12, 8, 24);
        }
      }
      // Red valve wheel
      c.strokeStyle = '#ff2e63'; c.lineWidth = 4;
      c.beginPath(); c.arc(0, 0, 14, 0, Math.PI * 2); c.stroke();
      c.beginPath(); c.moveTo(-12, 0); c.lineTo(12, 0); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke();
    });

    reg('lm_laundry', 512, 608, 256, 160, (c) => {
      // Twin poles on left & right
      c.fillStyle = '#475569';
      c.fillRect(-114, -56, 10, 112);
      c.fillRect(104, -56, 10, 112);
      c.fillStyle = '#94a3b8';
      c.beginPath(); c.arc(-109, -52, 6, 0, Math.PI * 2); c.arc(-109, 52, 6, 0, Math.PI * 2); c.fill();
      c.beginPath(); c.arc(109, -52, 6, 0, Math.PI * 2); c.arc(109, 52, 6, 0, Math.PI * 2); c.fill();
      // 3 clotheslines with colourful fluttering garments
      const lines = [-36, 0, 36];
      const clothCols = ['#ff2e88', '#38bdf8', '#fde047', '#f8fafc', '#a78bfa', '#fb923c', '#34d399'];
      for (let l = 0; l < 3; l++) {
        const y = lines[l];
        c.strokeStyle = 'rgba(226, 232, 240, 0.55)';
        c.lineWidth = 1.8;
        c.beginPath(); c.moveTo(-109, y); c.lineTo(109, y); c.stroke();
        for (let k = 0; k < 5; k++) {
          const cx = -76 + k * 38 + (l % 2) * 8;
          const cw = 20 + ((k + l) % 2) * 6;
          const ch = 16 + ((k * 3 + l) % 3) * 4;
          c.fillStyle = 'rgba(0,0,0,0.28)';
          c.fillRect(cx - cw * 0.5 + 4, y + 4, cw, ch);
          c.fillStyle = clothCols[(l * 5 + k) % clothCols.length];
          c.fillRect(cx - cw * 0.5, y - 2, cw, ch);
          c.fillStyle = 'rgba(255,255,255,0.25)';
          c.fillRect(cx - cw * 0.5, y - 2, cw, 3);
        }
      }
    });

    reg('mark_arrow', 768, 608, 128, 128, (c) => {
      c.fillStyle = 'rgba(255, 210, 63, 0.52)';
      c.beginPath();
      c.moveTo(42, 0);
      c.lineTo(2, -36);
      c.lineTo(2, -14);
      c.lineTo(-42, -14);
      c.lineTo(-42, 14);
      c.lineTo(2, 14);
      c.lineTo(2, 36);
      c.closePath();
      c.fill();
      c.fillStyle = 'rgba(255, 210, 63, 0.35)';
      c.fillRect(-52, -48, 104, 6);
      c.fillRect(-52, 42, 104, 6);
    });

    reg('mark_num', 896, 608, 128, 128, (c) => {
      c.strokeStyle = 'rgba(226, 232, 240, 0.42)';
      c.lineWidth = 4;
      c.strokeRect(-48, -36, 96, 72);
      c.fillStyle = 'rgba(226, 232, 240, 0.54)';
      c.font = '900 44px Inter, system-ui, sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText('07', 0, 4);
    });

    // ── Row 6 (y=800..896): 4 New Heroes (96x96) + 6 New Weapon Sprites (64x64) + 3 New Enemies (64x64) ──
    for (let i = 4; i < 8; i++) {
      reg('hero_' + i, (i - 4) * 96, 800, 96, 96, (c) => drawHeroSprite(c, i, outfitId));
    }

    reg('proj_flame', 384, 800, 64, 64, (c) => {
      const g = c.createRadialGradient(4, 0, 4, 0, 0, 28);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.35, 'rgba(255, 220, 90, 0.95)');
      g.addColorStop(0.7, 'rgba(255, 110, 20, 0.72)');
      g.addColorStop(1, 'rgba(255, 60, 10, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 28, 0, Math.PI * 2); c.fill();
    });

    reg('proj_chakram', 448, 800, 64, 64, (c) => {
      c.strokeStyle = '#ffffff'; c.lineWidth = 7;
      c.beginPath(); c.arc(0, 0, 22, 0, Math.PI * 2); c.stroke();
      c.fillStyle = '#ffffff';
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        c.beginPath();
        c.moveTo(Math.cos(a) * 16, Math.sin(a) * 16);
        c.lineTo(Math.cos(a + 0.28) * 30, Math.sin(a + 0.28) * 30);
        c.lineTo(Math.cos(a + 0.5) * 18, Math.sin(a + 0.5) * 18);
        c.closePath(); c.fill();
      }
    });

    reg('proj_mine', 512, 800, 64, 64, (c) => {
      c.fillStyle = '#1e293b';
      c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#facc15'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#ff2e63';
      c.beginPath(); c.arc(0, 0, 8, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff';
      c.beginPath(); c.arc(0, 0, 3.5, 0, Math.PI * 2); c.fill();
    });

    reg('proj_spear', 576, 800, 64, 64, (c) => {
      c.fillStyle = '#ffffff';
      c.beginPath();
      c.moveTo(30, 0); c.lineTo(6, -10); c.lineTo(12, -3); c.lineTo(-28, -2.5);
      c.lineTo(-28, 2.5); c.lineTo(12, 3); c.lineTo(6, 10);
      c.closePath(); c.fill();
    });

    reg('proj_vortex', 640, 800, 64, 64, (c) => {
      const g = c.createRadialGradient(0, 0, 4, 0, 0, 29);
      g.addColorStop(0, '#090616');
      g.addColorStop(0.42, 'rgba(139, 92, 246, 0.85)');
      g.addColorStop(0.75, 'rgba(196, 181, 253, 0.55)');
      g.addColorStop(1, 'rgba(139, 92, 246, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 29, 0, Math.PI * 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,0.75)'; c.lineWidth = 2.5;
      for (let i = 0; i < 3; i++) {
        const a = (i * Math.PI * 2) / 3;
        c.beginPath(); c.arc(0, 0, 17, a, a + 1.15); c.stroke();
      }
    });

    reg('turret_body', 704, 800, 64, 64, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.45)';
      c.beginPath(); c.arc(0, 4, 24, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#1e293b';
      c.beginPath(); c.arc(0, 0, 20, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#2dd4bf'; c.lineWidth = 3.5; c.stroke();
      c.fillStyle = '#0f172a'; c.fillRect(4, -7, 24, 14);
      c.fillStyle = '#5eead4'; c.fillRect(10, -3.5, 18, 7);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 6, 0, Math.PI * 2); c.fill();
    });

    // 13: Rail Sniper — sleek crimson-white long-barrel assassin bot
    reg('en_13', 768, 800, 64, 64, (c) => {
      enemyShadow(c, 22);
      c.fillStyle = '#9f1239';
      c.beginPath();
      c.moveTo(22, 0); c.lineTo(-14, -20); c.lineTo(-22, 0); c.lineTo(-14, 20);
      c.closePath(); c.fill();
      c.strokeStyle = '#fecdd3'; c.lineWidth = 3.5; c.stroke();
      c.fillStyle = '#0f172a'; c.fillRect(6, -3.5, 24, 7);
      c.fillStyle = '#ff2e63'; c.fillRect(12, -2, 18, 4);
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(2, 0, 5, 0, Math.PI * 2); c.fill();
    });

    // 14: Swarm Weaver — purple hooded summoner with orbiting sigil
    reg('en_14', 832, 800, 64, 64, (c) => {
      enemyShadow(c, 24);
      c.strokeStyle = '#d8b4fe'; c.lineWidth = 3;
      c.setLineDash([7, 5]);
      c.beginPath(); c.arc(0, 0, 25, 0, Math.PI * 2); c.stroke();
      c.setLineDash([]);
      c.fillStyle = '#581c87';
      c.beginPath();
      c.moveTo(20, 0); c.lineTo(-18, -19); c.lineTo(-10, 0); c.lineTo(-18, 19);
      c.closePath(); c.fill();
      c.strokeStyle = '#f3e8ff'; c.lineWidth = 3.5; c.stroke();
      c.fillStyle = '#a855f7'; c.beginPath(); c.arc(4, 0, 7, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(6, 0, 3, 0, Math.PI * 2); c.fill();
    });

    // 15: Frost Golem — jagged glacier-blue armored colossus
    reg('en_15', 896, 800, 64, 64, (c) => {
      enemyShadow(c, 27);
      c.fillStyle = '#0369a1';
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? 27 : 20;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#e0f2fe'; c.lineWidth = 4; c.stroke();
      c.fillStyle = '#7dd3fc'; c.beginPath(); c.arc(2, 0, 11, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.fillRect(6, -6, 8, 12);
    });

    // ── Row 7 (y=896..1024): 2 Mini-Bosses (128x128 each) ──
    // boss_3: Cryo Warden (6:00 mini-boss)
    reg('boss_3', 0, 896, 128, 128, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.52)';
      c.beginPath(); c.ellipse(0, 30, 48, 22, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#0c4a6e';
      c.beginPath();
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6;
        const r = i % 2 === 0 ? 54 : 36;
        const px = Math.cos(a) * r, py = Math.sin(a) * r;
        if (i === 0) c.moveTo(px, py); else c.lineTo(px, py);
      }
      c.closePath(); c.fill();
      c.strokeStyle = '#bae6fd'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#38bdf8'; c.beginPath(); c.arc(0, 0, 24, 0, Math.PI * 2); c.fill();
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(6, 0, 10, 0, Math.PI * 2); c.fill();
    });

    // boss_4: Neon Hydra (10:00 mini-boss)
    reg('boss_4', 128, 896, 128, 128, (c) => {
      c.fillStyle = 'rgba(0,0,0,0.52)';
      c.beginPath(); c.ellipse(0, 30, 50, 22, 0, 0, Math.PI * 2); c.fill();
      // 3 serpentine necks/heads radiating forward
      c.strokeStyle = '#10b981'; c.lineWidth = 14; c.lineCap = 'round';
      [[-28, -26], [34, 0], [-28, 26]].forEach(([hx, hy]) => {
        c.beginPath(); c.moveTo(0, 0); c.lineTo(hx * 1.4, hy * 1.3); c.stroke();
      });
      c.fillStyle = '#065f46';
      c.beginPath(); c.arc(0, 0, 36, 0, Math.PI * 2); c.fill();
      c.strokeStyle = '#a7f3d0'; c.lineWidth = 5; c.stroke();
      c.fillStyle = '#fde047';
      [[42, 0], [-28, -32], [-28, 32]].forEach(([ex, ey]) => {
        c.beginPath(); c.arc(ex, ey, 8, 0, Math.PI * 2); c.fill();
      });
      c.fillStyle = '#ffffff'; c.beginPath(); c.arc(0, 0, 12, 0, Math.PI * 2); c.fill();
    });

    // Soft elliptical ground contact shadow (for 3D sprites)
    reg('soft_shadow', 256, 896, 64, 64, (c) => {
      c.save();
      c.scale(1, 0.72);
      const g = c.createRadialGradient(0, 0, 2, 0, 0, 30);
      g.addColorStop(0, 'rgba(0, 0, 0, 0.68)');
      g.addColorStop(0.55, 'rgba(0, 0, 0, 0.36)');
      g.addColorStop(1, 'rgba(0, 0, 0, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fill();
      c.restore();
    });

    // Persistent blood-dark biomechanical splatter decal
    reg('decal_blood', 320, 896, 64, 64, (c) => {
      const blobs = [
        [0, 0, 15, 11, 0.3], [-12, -6, 10, 7, -0.4], [13, 5, 9, 6, 0.2],
        [-6, 12, 8, 5, 0.6], [8, -11, 7, 5, -0.2], [20, -4, 4, 3, 0], [-19, 7, 4, 3, 0.5]
      ];
      for (let i = 0; i < blobs.length; i++) {
        const b = blobs[i];
        c.save();
        c.translate(b[0], b[1]);
        c.rotate(b[4]);
        c.scale(1, b[3] / b[2]);
        const g = c.createRadialGradient(0, 0, 1, 0, 0, b[2]);
        g.addColorStop(0, 'rgba(42, 4, 10, 0.86)');
        g.addColorStop(0.68, 'rgba(26, 3, 8, 0.62)');
        g.addColorStop(1, 'rgba(18, 2, 6, 0)');
        c.fillStyle = g;
        c.beginPath(); c.arc(0, 0, b[2], 0, Math.PI * 2); c.fill();
        c.restore();
      }
    });

    // Persistent blast scorch mark decal
    reg('decal_scorch', 384, 896, 64, 64, (c) => {
      const g = c.createRadialGradient(0, 0, 3, 0, 0, 30);
      g.addColorStop(0, 'rgba(5, 6, 10, 0.85)');
      g.addColorStop(0.55, 'rgba(10, 11, 16, 0.45)');
      g.addColorStop(1, 'rgba(10, 11, 16, 0)');
      c.fillStyle = g;
      c.beginPath(); c.arc(0, 0, 30, 0, Math.PI * 2); c.fill();
    });

    // Thin slanted rain streak
    reg('rain_drop', 448, 896, 32, 32, (c) => {
      const g = c.createLinearGradient(-12, 0, 14, 0);
      g.addColorStop(0, 'rgba(180, 215, 245, 0)');
      g.addColorStop(0.6, 'rgba(180, 215, 245, 0.65)');
      g.addColorStop(1, 'rgba(225, 242, 255, 0.92)');
      c.fillStyle = g;
      c.fillRect(-14, -1.5, 28, 3);
    });

    return { canvas: cv, sprites: SPRITES, size: ATLAS_SIZE };
  }

  // ── Async 3D Rendered WebP Atlas Loader (Albedo + Normal + Emission) ──
  const ART_BASE = '/play/static/swarm/art/';
  const art = {
    loaded: false,
    loading: false,
    sheets: [],    // [{ id, width, height, albedo, normal, emission, ready }]
    entities: Object.create(null), // id -> { sheet, frameW, frameH, dirs, frames: { pose: [spObj x 8] } }
    env: Object.create(null)       // id -> { sheet, kind, map, w, h, u0, v0, u1, v1 }
  };

  function loadImg(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error('load failed: ' + src));
      img.src = src;
    });
  }

  function loadArt(onSheetReady) {
    if (art.loading || art.loaded) return;
    art.loading = true;
    fetch(ART_BASE + 'atlas.json')
      .then((res) => (res.ok ? res.json() : null))
      .then((manifest) => {
        if (!manifest || !Array.isArray(manifest.sheets) || !manifest.entities) {
          art.loading = false;
          return;
        }
        // Pre-allocate sprite UV objects so sim.js does zero allocations per frame
        const ents = manifest.entities;
        Object.keys(ents).forEach((id) => {
          const e = ents[id];
          const frameMap = Object.create(null);
          if (e.frames) {
            Object.keys(e.frames).forEach((pose) => {
              frameMap[pose] = e.frames[pose].map((uv) => ({
                sheet: e.sheet || 0,
                u0: uv[0],
                v0: uv[1],
                u1: uv[2],
                v1: uv[3],
                w: e.frameW || 128,
                h: e.frameH || 128
              }));
            });
          }
          art.entities[id] = {
            sheet: e.sheet || 0,
            frameW: e.frameW || 128,
            frameH: e.frameH || 128,
            dirs: e.dirs || 8,
            frames: frameMap
          };
        });

        if (manifest.env && typeof manifest.env === 'object') {
          Object.keys(manifest.env).forEach((id) => {
            const ev = manifest.env[id];
            if (!ev || !Array.isArray(ev.uv) || ev.uv.length < 4) return;
            art.env[id] = {
              sheet: ev.sheet || 0,
              kind: ev.kind || 'prop',
              map: ev.map || 'shared',
              w: ev.w || 128,
              h: ev.h || 128,
              u0: ev.uv[0],
              v0: ev.uv[1],
              u1: ev.uv[2],
              v1: ev.uv[3]
            };
          });
        }

        // Pre-register all sheet slots, then prioritize loading env ground/prop sheets first
        // so slow networks get the 3D floor before or alongside 3D character sprites
        const loadOrder = [];
        manifest.sheets.forEach((sh, idx) => {
          art.sheets[idx] = {
            id: sh.id,
            width: sh.width,
            height: sh.height,
            albedo: null,
            normal: null,
            emission: null,
            ready: false
          };
          loadOrder.push(idx);
        });
        loadOrder.sort((a, b) => {
          const idA = manifest.sheets[a].id || '';
          const idB = manifest.sheets[b].id || '';
          const prioA = idA.indexOf('env_ground') === 0 ? 0 : (idA.indexOf('env_') === 0 ? 1 : 2);
          const prioB = idB.indexOf('env_ground') === 0 ? 0 : (idB.indexOf('env_') === 0 ? 1 : 2);
          return prioA - prioB || a - b;
        });
        loadOrder.forEach((idx) => {
          const sh = manifest.sheets[idx];
          const entry = art.sheets[idx];
          Promise.all([
            loadImg(ART_BASE + sh.albedo),
            loadImg(ART_BASE + sh.normal),
            loadImg(ART_BASE + sh.emission)
          ]).then(([alb, nrm, emi]) => {
            entry.albedo = alb;
            entry.normal = nrm;
            entry.emission = emi;
            entry.ready = true;
            art.loaded = true;
            if (typeof onSheetReady === 'function') onSheetReady(idx, entry);
          }).catch(() => {});
        });
      })
      .catch(() => {
        art.loading = false;
      });
  }

  function getArtFrame(entityId, dirIdx, pose) {
    const e = art.entities[entityId];
    if (!e) return null;
    const sh = art.sheets[e.sheet];
    if (!sh || !sh.ready) return null;
    const list = e.frames[pose] || e.frames.walk_0;
    if (!list || !list.length) return null;
    return list[((dirIdx % list.length) + list.length) % list.length];
  }

  function getEnvSprite(envId) {
    const ev = art.env[envId];
    if (!ev) return null;
    const sh = art.sheets[ev.sheet];
    if (!sh || !sh.ready) return null;
    return ev;
  }

  function hasEnvArt(arenaId) {
    const a = arenaId || 'rooftops';
    // Require all present ground tile variants for this arena to be ready before switching to 3D
    const t0 = art.env['tile_' + a + '_0'];
    if (t0) {
      if (!getEnvSprite('tile_' + a + '_0')) return false;
      if (art.env['tile_' + a + '_1'] && !getEnvSprite('tile_' + a + '_1')) return false;
      if (art.env['tile_' + a + '_2'] && !getEnvSprite('tile_' + a + '_2')) return false;
      return true;
    }
    return !!getEnvSprite('tile_' + a);
  }

  w.SwarmAtlas = {
    build: buildAtlas,
    sprites: SPRITES,
    art: art,
    loadArt: loadArt,
    getArtFrame: getArtFrame,
    getEnvSprite: getEnvSprite,
    hasEnvArt: hasEnvArt,
    drawHero: drawHeroSprite,
    drawArenaPreview: drawArenaPreview
  };
})(window);
