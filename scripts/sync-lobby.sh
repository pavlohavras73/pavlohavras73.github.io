#!/usr/bin/env bash
# Copies the playable Swarm build and the covers from the Lobby.gg working tree into public/.
set -euo pipefail
L=${1:?path to the Lobby.gg static folder}; cd "$(dirname "$0")/.."; P=public/play
rm -rf public/play public/img/lobby/covers; mkdir -p $P/static/solo $P/static/swarm public/img/lobby/covers
for f in favicon.svg theme.css arcade_fx.js sfx.js ui.js solo/kit.css solo/kit.js solo/shop.js; do cp "$L/$f" "$P/static/$f"; done
cp "$L"/swarm/*.js $P/static/swarm/; cp -r "$L/swarm/art" $P/static/swarm/art
for f in "$L"/covers/*.webp; do b=$(basename "$f" .webp); case $b in uno|tetris|wordle|c4|c4_3d|guesswho|quoridor|crashcar) ;; *) cp "$f" public/img/lobby/covers/;; esac; done
cp "$L/swarm.html" $P/swarm.html
grep -rlE '/games/static/' $P --include=*.js --include=*.css --include=*.html | xargs sed -i 's#/games/static/#/play/static/#g'
sed -i "s#'/games/'#'https://lobbygg.de/games/'#; s#href = \"/games/\"#href = \"https://lobbygg.de/games/\"#" $P/static/ui.js $P/static/arcade_fx.js
python3 - <<'PY'
import re
p='public/play/static/swarm/game.js';s=open(p,encoding='utf8').read()
k='  // ── Debug API (?debug=1) ──';assert k in s
s=s.replace(k,"""  // Portfolio bridge: the page plays itself until the visitor takes over.
  if (new URLSearchParams(location.search).has('attract')) {
    const root = document.documentElement; root.classList.add('attract');
    w.addEventListener('message', (e) => {
      if (e.origin !== location.origin || !e.data) return;
      if (e.data.type === 'takeover') { root.classList.remove('attract'); startGame(0, false, 'normal'); }
      if (e.data.type === 'attract') { root.classList.add('attract'); showMenu(); }
    });
    w.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !root.classList.contains('attract')) { e.preventDefault(); e.stopImmediatePropagation(); w.parent.postMessage({ type: 'leave' }, location.origin); } }, true);
  }

"""+k)
open(p,'w',encoding='utf8').write(s)
p='public/play/swarm.html';s=open(p,encoding='utf8').read()
s=s.replace('</head>','<meta name="robots" content="noindex"><style>.solo-side{display:none!important}.solo-app{display:block!important}.solo-stage{position:fixed!important;inset:0!important}html.attract .solo-top,html.attract .solo-side,html.attract .solo-overlay,html.attract .solo-bar,html.attract .sw-xp-bar,html.attract .sw-stage-hud,html.attract .sw-action-dock{display:none!important}html.attract .solo-app{display:block!important}html.attract .solo-stage{position:fixed!important;inset:0!important}</style></head>',1)
s=s.replace('<head>','<head><script>try{localStorage.setItem("jg_lang","en")}catch(e){}</script>',1)
s=s.replace('href="/games"','href="/lobby/" target="_top"')
open(p,'w',encoding='utf8').write(s)
PY
du -sh $P public/img/lobby/covers
