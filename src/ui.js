'use strict';
// UI artwork, controls and saved-game menus
const icons = {
  look: '<path d="M2 12Q12 -3 22 12Q12 27 2 12Z"/><circle cx="12" cy="12" r="4"/>',
  leave: '<path d="M12 4H4V20H12M9 12H22M17 7L22 12L17 17"/>',
  ship: '<path d="M2 14L6 20H18L22 14ZM12 3V14M10 4L4 11H10ZM15 6L20 11H15Z" fill="currentColor"/>',
  glide: '<path d="M2 8L12 3L22 8L12 13Z" fill="currentColor"/><path d="M2 8L12 20L22 8M12 12V21"/>',
  lock: '<rect x="4" y="10" width="16" height="12" rx="3"/><path d="M8 10V6A4 4 0 0 1 16 6V10M12 15V18"/>',
  leaf: '<path d="M20 3C10 2 0 7 6 18C17 24 22 13 20 3ZM3 21L15 9"/>',
  bell: '<path d="M3 18H21C14 14 22 4 12 4S10 14 3 18ZM10 21H14M12 2V4"/>',
  drop: '<path d="M12 2C10 6 4 12 4 15A8 8 0 0 0 20 15C20 12 14 6 12 2Z" fill="currentColor"/>',
  snow: '<path d="M12 2V22M3 7L21 17M3 17L21 7M9 4L12 7L15 4M9 20L12 17L15 20"/>',
  moon: '<path d="M11 2A10 10 0 1 0 22 14Q10 15 11 2Z" fill="currentColor"/>',
  star: '<path d="M12 2L15 9L22 9L17 14L18 21L12 17L6 21L7 14L2 9L9 9Z" fill="currentColor"/>',
  play: '<path fill="currentColor" d="M6 4Q6 1 9 3L21 11Q23 12 21 13L9 21Q6 23 6 20Z"/>',
  book: '<path d="M12 6Q7 2 2 5V20Q7 17 12 21Q17 17 22 20V5Q17 2 12 6V21"/>',
  music:
    '<path d="M9 17V5L21 2V15M9 9L21 6"/><g fill="currentColor"><ellipse cx="5.9" cy="17.5" rx="3.3" ry="3"/><ellipse cx="18" cy="15.5" rx="3.2" ry="3"/></g>',
  quiet:
    '<path d="M9 17V10M10 5L21 2V15M13 8L21 6M2 2L22 22"/><ellipse fill="currentColor" cx="5.8" cy="17.5" rx="3.1" ry="3"/>',
  sound:
    '<path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/><path d="M16 8Q20 12 16 16M19 4Q26 12 19 20"/>',
  mute: '<path d="M3 9H7L12 4V20L7 15H3Z" fill="currentColor"/><path d="M16 9L22 15M16 15L22 9"/>',
  fullscreen: '<path d="M3 9V3H9M15 3H21V9M21 15V21H15M9 21H3V15"/>',
  pause: '<path stroke-width="5" d="M8 5V19M16 5V19"/>',
  close: '<path d="M5 5L19 19M19 5L5 19"/>',
  heart: '<path fill="currentColor" d="M12 21C-10 8 8-2 12 7C16-2 34 8 12 21Z"/>',
  pet: '<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.8" ry="3.6"/><ellipse cx="20" cy="10" rx="2.8" ry="3.6"/><ellipse cx="9" cy="5.6" rx="2.7" ry="3.9"/><ellipse cx="15" cy="5.6" rx="2.7" ry="3.9"/><path d="M5 16Q12 5 19 16C23 24 16 22 12 21C8 22 1 24 5 16"/></g>',
  wood: '<path fill="#cb783c" stroke="#fdc072" d="M2 14L14 3Q22 2 22 10L10 21Z"/><circle fill="#9d5027" stroke="#ffd394" cx="6.5" cy="17" r="4.3"/><path stroke="#ffd483" d="M10 12L17 6"/>',
  stone:
    '<path fill="#879ebb" stroke="#e1edff" d="M2 15L6 6L14 3L21 10L22 17L14 21L5 20Z"/><path stroke="#cedbea" d="M6 6L11 12L21 10M11 12L8 20"/>',
  attack:
    '<path d="M7 14L16 3L22 2L21 8L10 17Z" fill="#edfcff"/><path d="M6 11L13 18M8 16L3 21" stroke-width="3"/><path d="M11 13L20 4" stroke="#70bedd" stroke-width="1.5"/>',
  catch:
    '<path fill="#49d6db" d="M12 2L21 8L17 19L12 22L5 17L3 8Z"/><path d="M3 8L21 8M12 22L8 8L12 2L16 8L12 22" stroke="#faf9df" stroke-width="1.4"/>',
  special: '<path fill="currentColor" d="M15 2L4 14H11L9 22L21 9H14Z"/>',
  dodge: '<path d="M2 10H9M4 15H8M10 4L19 12L10 20" stroke-width="3"/>',
  build:
    '<path fill="#f3a45d" d="M4 19L14 8L17 11L7 22Z"/><path fill="#eefaff" d="M6 5L11 2L22 12L18 16L13 10L11 11L9 9L10 7Z"/>',
  gather: '<path d="M4 21L17 4" stroke-width="3"/><path fill="#9fd9e7" d="M5 4Q20 0 21 18Q16 7 5 4Z"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  home: '<path d="M2 12L12 3L22 12M5 10V21H19V10M10 21V15H14V21"/>',
  wall: '<path d="M2 5H22V20H2ZM2 10H22M2 15H22M8 5V10M16 5V10M12 10V15M8 15V20M16 15V20"/>',
  sun: '<circle cx="12" cy="12" r="5" fill="currentColor"/><path d="M2 12H4M20 12H22M12 2V4M12 20V22M5 5L6 6M18 18L19 19M5 19L6 18M18 6L19 5"/>',
  map: '<path d="M2 6L9 3L15 6L22 3V18L15 21L9 18L2 21ZM9 3V18M15 6V21"/>',
  diamond: '<path d="M12 2L20 12L12 22L4 12Z" fill="currentColor"/>',
};
const icon = (k) =>
  '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2">' +
  icons[k] +
  '</svg>';
const btn = (id, label, art, cls = 'round') =>
  '<button class="' +
  cls +
  '" data-do="' +
  id +
  '" aria-label="' +
  label +
  '" title="' +
  label +
  '">' +
  icon(art || id) +
  '</button>';
const actions = [
  ['glide', 'Glide', 'J'],
  ['gather', 'Gather', 'E'],
  ['build', 'Build', 'B'],
  ['pet', 'Team', 'T'],
  ['special', 'Power', 'Q'],
  ['dodge', 'Dodge', 'Space'],
  ['catch', 'Catch', 'C'],
  ['attack', 'Attack', 'F'],
  ['leave', 'Leave', 'L'],
];
$('overlay').innerHTML = `
<div id="intro"><div id="brand">
<svg id="logo" role="img" aria-label="Gwidge by Adam" viewBox="0 0 560 262">
<defs><linearGradient id="gold" x2="0" y2="100%"><stop stop-color="#fff994"/><stop offset=".54" stop-color="#ffdc3f"/><stop offset="1" stop-color="#ff9c18"/></linearGradient>
<text id="word" x="280" y="175" font-size="168" text-anchor="middle" textLength="500" lengthAdjust="spacingAndGlyphs" letter-spacing="-5">Gwidge</text>
<path id="star" d="M0 -21 Q3 -3 16 0 Q3 3 0 21 Q-3 3 -16 0 Q-3 -3 0 -21Z" stroke-linejoin="round" stroke="#183444" stroke-width="6" fill="#ffe451"/>
</defs>
<g stroke="#183145" stroke-linecap="round">
<path d="M146 188L191 177L196 236L143 238L155 214Z M411 187L370 177L365 235L419 237L405 215Z" fill="#139581" stroke-width="8" stroke-linejoin="round"/>
<path d="M182 185Q282 164 380 186L379 237Q278 222 182 239Z" stroke-width="9" fill="#14796d"/>
</g>
<use href="#word" y="10" stroke="#142d43" fill="#142d43" stroke-width="28"/>
<use href="#word" y="4" stroke="#142d43" fill="#142d43" stroke-width="28"/>
<use href="#word" y="7" stroke="#dc6516" stroke-width="8" fill="#dc6516"/>
<use href="#word" stroke="#fff9c1" stroke-width="7" fill="url(#gold)"/>
<g transform="translate(246 58) rotate(-8)" stroke="#17334a" stroke-linejoin="round" stroke-width="8">
<path d="M-1 0Q-48 5 -51 -41Q-5 -43 -1 0" fill="#67cb40"/>
<path d="M-1 0Q4 -55 65 -46Q53 2 -1 0" fill="#96ed41"/>
<path d="M2 -4L34 -27" stroke="#459b37" stroke-width="6" stroke-linecap="round"/>
</g>
<use href="#star" transform="translate(92 37)"/><use href="#star" transform="translate(495 79) scale(.8)"/>
<text x="281" y="220" font-size="30" text-anchor="middle" fill="#fffada" letter-spacing="3">BY ADAM</text>
</svg>
<button class="big" data-do="start">${icon('play')}${saved ? 'Continue' : 'Start adventure'}</button>
<div id="links"><button class="guide" data-do="map">${icon('map')}Map &amp; goals</button><button class="guide" data-do="help">${icon('book')}How to play</button></div>
</div></div>
<div id="tools">${btn('music', 'Toggle music')}${btn('sound', 'Toggle effects')}${btn('full', 'Full screen', 'fullscreen')}${btn('pause', 'Pause', 'pause')}</div>
<div id="hud" hidden>
<div id="status">
<div id="health" class="glass">${icon('heart')}<div class="statusLine"><div class="row"><b>Adam</b><small id="hp"></small></div><div class="track"><i id="life"></i></div></div></div>
<button id="buddy" data-do="pet">${icon('pet')}<span class="statusLine"><span class="row"><b id="pal"></b><small id="lvl"></small></span><div class="track"><i id="xp"></i></div></span></button>
<div id="inventory"><span class="pill">${icon('wood')}<b id="wood"></b></span><span class="pill">${icon('stone')}<b id="stone"></b></span></div><button id="sail" data-do="voyage" class="pill">${icon('ship')}Islands & loot</button></div>
<div id="mission"><button id="task" data-do="map"><span id="goalHead">Map &amp; goals</span><span id="objective"></span></button><button id="navigate" data-do="walk" class="pill"><span id="bearing">➤</span><span id="distance"></span></button></div>
<button id="interact" data-do="discover" class="gold" hidden></button>
<div id="location"><button id="map" data-do="atlas" title="Island map" aria-label="Island map"><canvas id="radar" width="300" height="300"></canvas></button><span id="area"></span></div>
<button id="milestone" data-do="pet" hidden aria-live="polite"></button><div id="target" hidden><span id="enemy"></span><div class="track"><i id="enemyHP"></i></div></div>
<div id="stick"><div id="knob"></div></div><div id="tip" class="glass">WASD to move　•　Drag to look　•　X to interact</div>
<button id="context" class="gold" data-do="train" hidden>Train companion</button>
<div id="toolbar">${actions.map(([key, label, k]) => '<button id="action-' + key + '" class="action" data-do="' + key + '"><kbd>' + k + '</kbd>' + icon(key) + '<span>' + label + '</span></button>').join('')}</div>
</div>
<div id="placing" hidden><div class="glass"><b id="blueprint"></b><br><small>Tap the ground or use arrow keys · Drag to turn</small><br><span id="reason"></span></div><div class="row"><button data-do="cancel">Cancel</button><button data-do="rotate">Rotate</button><button id="put" class="gold" data-do="put">Place</button></div></div>
<section id="fleet" hidden><div><h2 id="filmTitle"></h2><p id="filmCaption"></p></div>${option('back', 'Keep exploring', 'play', 'gold')}</section><div id="vista" hidden><div class="row"><button data-do="turnLeft" aria-label="Look left">‹</button><span id="vistaTitle"></span><button data-do="turnRight" aria-label="Look right">›</button></div><div id="sightings"></div><div class="bottom"><span>Drag to look around · Choose a landmark to see its trail</span>${option('back', 'Back to camp', 'home', 'gold')}</div></div><div id="visit" hidden></div><div id="hurt"></div><div id="veil" hidden><section id="panel" role="dialog" aria-modal="true"></section></div><div id="note" role="status" hidden></div><div id="noSave" hidden>Autosave unavailable. New progress may be lost.</div>`;
const buttonFor = (id) => document.querySelector('[data-do="' + id + '"]');
const audioSupported = window.AudioContext || window.webkitAudioContext;
let sound = true,
  ctx,
  flashEnd = 0;
function tone(freq) {
  if (!sound || !ctx || !preferences.effects) return;
  let v = ctx.createOscillator(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  v.frequency.setValueAtTime(freq, now);
  v.frequency.exponentialRampToValueAtTime(freq * 0.57, now + 0.132);
  gain.gain.setValueAtTime(max(0.0002, (0.052 * preferences.effects) / 75), now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.159);
  v.connect(gain);
  gain.connect(ctx.destination);
  v.start();
  v.stop(now + 0.16);
}
function flash(msg, duration = 1.65) {
  $('note').textContent = msg;
  $('note').hidden = false;
  flashEnd = t + duration;
}
function switchMode(v) {
  if (mode === 'fleet') endFilm();
  mode = v;
  requestPaint = true;
  $('vista').hidden = true;
  $('visit').hidden = true;
  updateAudio();
  stopWalk();
  release();
  $('knob').style.transform = '';
  $('hud').hidden = v !== 'play';
  $('intro').hidden = v !== 'title';
  $('tools').hidden = !['play', 'title'].includes(v);
  $('placing').hidden = v !== 'place';
  $('veil').hidden = ['play', 'title', 'place'].includes(v);
  buttonFor('pause').hidden = v !== 'play';
  buttonFor('full').hidden = !document.fullscreenEnabled;
  saveWarning();
  $('note').hidden = true;
  flashEnd = 0;
}
function panel(m, title, html) {
  switchMode(m);
  $('panel').innerHTML =
    '<div class="row"><h2>' + title + '</h2>' + btn('back', 'Close', 'close', 'close') + '</div>' + html;
  $('panel').scrollTop = 0;
  $('panel').setAttribute('aria-label', title);
  $('panel').tabIndex = -1;
  $('panel').focus({ preventScroll: true });
}
function option(id, text, art, cls = '') {
  return (
    '<button class="' + cls + '" data-do="' + id + '">' + (art ? icon(art) : '') + text + '</button>'
  );
}
function tile(id, art, title, hint, hot = false) {
  return (
    '<button class="row ' +
    (hot ? 'gold' : '') +
    '" data-do="' +
    id +
    '"><span class="tileIcon">' +
    icon(art) +
    '</span><span class="tile"><b>' +
    title +
    '</b><small>' +
    hint +
    '</small></span></button>'
  );
}
function help() {
  let items = [
    [
      'diamond',
      'Open Map & goals (M), pick a goal and follow the arrow. Walk the trail (G) guides you around obstacles. Move to take over.',
    ],
    [
      'sun',
      'Walk up to beacons or treasure and tap the gold button (X). Lit beacons let you travel from the map.',
    ],
    [
      'glide',
      'Glide (J) from a hill. Steer with the movement controls. White wind rings give you a lift. Tap Glide again to land. Gold marks on the map lead to hidden camps with plumes that boost takeoff.',
    ],
    [
      'ship',
      'Islands & loot (I) opens the ferry and your collection. Try the captain’s number lock. Light the three beacons or settle both guardians to unlock the ferry.',
    ],
    [
      'map',
      'Move with WASD or the left thumbstick. Drag the world to look around. Look for paw prints and bells on the map. At rest stops, choose Look around to pick a trail from above.',
    ],
    [
      'attack',
      'Battles are optional. Start one at a paw mark or a bell, then use F to attack and Space to dodge. Choose Leave to return to the trail.',
    ],
    [
      'catch',
      'Make a friend by helping at their home. If you choose a friendly battle instead, use Catch (C) when the crystal lights up.',
    ],
    [
      'pet',
      'In Team (T), choose a companion or pet it. You can also tap your friend on the trail. Power (Q) calls its special attack in battle.',
    ],
    [
      'gather',
      'Stand near a tree or boulder. Gather (E) collects the closest material. Use Build (B) to place or move structures.',
    ],
    [
      'target',
      'Build a training ring with 6 wood and 3 stone. Stand beside it and train. Tap Cheer during a drill for extra XP. Build a house to fast travel home and recover health. Companions evolve at levels 5 and 10.',
    ],
  ];
  panel(
    played ? 'help' : 'helpTitle',
    'How to play',
    items.map(([i, v]) => '<div class="line">' + icon(i) + '<span>' + v + '</span></div>').join('') +
      '<h3>Island Crown</h3><p>Finish all nine goals in Map &amp; goals to earn a golden crown.</p><p>Progress saves in this browser on this device. Clearing browser data can erase it.</p><div class="stack">' +
      option('back', 'Got it', null, 'gold') +
      '</div>',
  );
}
function pause() {
  save();
  panel(
    'pause',
    'Adventure paused',
    '<div class="stack">' +
      option('back', 'Resume', 'play', 'gold') +
      option('help', 'How to play', 'book') +
      option('settings', 'Game settings', 'sun') +
      option('map', 'Island map', 'map') +
      option('voyage', 'Islands & treasures', 'ship') +
      option('rescue', 'Return to the beach', 'sun') +
      '</div><p>' +
      (noSave ? 'Autosave unavailable.' : 'Progress saved in this browser.') +
      '</p>',
  );
}
function team() {
  if (buddy()) return fieldGuide();
  panel(
    'team',
    'Your creatures',
    '<p>Choose a companion. Look for paw marks on the map to meet the others.</p><div class="stack">' +
      families
        .map((f, id) => {
          let i = roster.findIndex((v) => v.id === id),
            p = roster[i];
          if (!p)
            return '<div class="line">' + icon('pet') + f.names[0] + ' · ' + dens[id].name + '</div>';
          let l = level(p);
          return tile(
            'equip-' + i,
            'pet',
            nameOf(p) + ' · Lv. ' + l + (active === i ? '  ✓' : ''),
            power(p) + (l < 10 ? ' · ' + (p.xp % 25) + '/25 XP' : ' · Fully evolved'),
            active === i,
          );
        })
        .join('') +
      (buddy() && !inCombat() && !air ? option('pat', 'Pet ' + nameOf(buddy()), 'heart', 'gold') : '') +
      '</div><h3>Guardians</h3><p>' +
      guarded
        .map((o) => o.name)
        .map((v, i) => (wins[i] ? '✓ ' : '◇ ') + v)
        .join('<br>') +
      '</p>',
  );
}
function buildingMenu() {
  if (inCombat() || air) return flash('Return to the trail before building.');
  let near = structures
    .map((o, i) => [dist(P, o), i])
    .sort((a, b) => a[0] - b[0])
    .filter((v) => v[0] < 10);
  panel(
    'build',
    'Build your base',
    '<div class="row"><span>' +
      wood +
      ' wood　 ' +
      stone +
      ' stone</span><small>Pick a plan to find supplies</small></div><div class="stack">' +
      plans.map(recipeTile).join('') +
      '</div>' +
      (near.length
        ? '<h3>Nearby structures</h3>' +
          near
            .map(
              ([d, i]) =>
                '<div class="row"><b>' +
                plans[structures[i].type].name +
                ' · ' +
                Math.ceil(d) +
                ' m</b>' +
                option('move-' + i, 'Move') +
                option('recycle-' + i, 'Recycle') +
                '</div>',
            )
            .join('') +
          '<p>Recycle returns all the materials.</p>'
        : '') +
      cabinButtons(),
  );
}
function victory() {
  const text =
    region === 0
      ? 'Captain Moss has opened the ferry! Sail to Amber Falls or Aurora Isle.'
      : finishedVoyage()
        ? 'All seven lights are back. Captain Moss is bringing the fleet home!'
        : 'The guardians of ' +
          regions[region].name +
          ' are at peace. Check your collection for missing treasures.';
  panel(
    'victory',
    regions[region].name + ' cleared!',
    '<p>' +
      text +
      '</p><div class="stack">' +
      (finishedVoyage()
        ? option('fleet', 'Watch the homecoming', 'ship', 'gold')
        : option('voyage', 'Islands & treasures', 'ship', 'gold')) +
      option('map', 'Map & goals', 'map') +
      option('back', 'Keep exploring', 'play') +
      '</div>',
  );
}
function closePanel() {
  if (mode === 'place') endBuild(false);
  else switchMode(played ? 'play' : 'title');
}
function action(id) {
  let [key, idx] = id.split('-'),
    n = +idx;
  if (!ctx && audioSupported)
    try {
      ctx = new audioSupported();
    } catch {}
  if (ctx && ctx.state !== 'running') ctx.resume().catch(() => {});
  if (key !== 'music' && key !== 'sound') playTheme();
  switch (key) {
    case 'fleet':
      watchFleet();
      break;
    case 'voyage':
      voyage();
      break;
    case 'sail':
      sail(n);
      break;
    case 'item':
      inspectRelic(n);
      break;
    case 'answer':
      solveNumber(n);
      break;
    case 'gem':
      matchGem(n);
      break;
    case 'hint':
      label('clue', relics[lockIndex].hint);
      break;
    case 'glide':
      launch();
      break;
    case 'start':
      startGame();
      tone(610);
      break;
    case 'help':
      help();
      break;
    case 'back':
    case 'cancel':
      closePanel();
      break;
    case 'music':
    case 'sound':
      toggleAudio(key);
      break;
    case 'full':
      (document.fullscreenElement
        ? document.exitFullscreen()
        : document.documentElement.requestFullscreen()
      ).catch(() => flash('Fullscreen unavailable'));
      break;
    case 'pause':
      pause();
      break;
    case 'settings':
      settings();
      break;
    case 'pet':
      team();
      break;
    case 'left':
    case 'right':
      displayAngle += key === 'left' ? -0.65 : 0.65;
      lastDisplay = -1;
      renderDisplay();
      break;
    case 'form':
      if (n <= stage(roster[viewPet])) fieldGuide(viewPet, n);
      break;
    case 'viewpet':
      milestoneEnd = -1;
      fieldGuide(n);
      break;
    case 'findpet':
      showMap();
      selectSite(n + 9);
      break;
    case 'atlas':
    case 'map':
      showMap();
      break;
    case 'goal':
      selectGoal(n);
      break;
    case 'pin':
      selectSite(n);
      break;
    case 'track':
      setTrail(false);
      break;
    case 'walk':
      if (walking) stopWalk();
      else if (mode === 'play') beginWalk();
      else setTrail(true);
      break;
    case 'travel':
      fastTravel();
      break;
    case 'look':
      lookAround();
      break;
    case 'sight':
      sight(n);
      break;
    case 'turnLeft':
      viewBearing -= 0.68;
      break;
    case 'turnRight':
      viewBearing += 0.68;
      break;
    case 'fly':
      switchMode('play');
      yaw = PI;
      pitch = 0.47;
      {
        let best = Infinity;
        for (let n = -5; n <= 5; n++) {
          let a = PI + n * 0.26,
            y = ground(P.x + sin(a) * 6, P.z - cos(a) * 6);
          if (y < best) {
            best = y;
            yaw = a;
          }
        }
      }
      launch();
      break;
    case 'discover': {
      if (mode !== 'play' || air || inCombat()) break;
      const e = encounter();
      if (e) openEncounter(e);
      else if (!meeting()) discover();
      break;
    }
    case 'care':
      tend(n);
      break;
    case 'together':
      welcome();
      break;
    case 'peace':
    case 'seek':
    case 'wave':
    case 'duel':
      chooseMeeting(key);
      break;
    case 'leave': {
      let o = activeEncounter();
      if (o) {
        endEncounter(o);
        flash('Back on the trail.');
      }
      break;
    }
    case 'pat':
      greetBuddy();
      break;
    case 'equip':
      equip(n);
      switchMode('play');
      save();
      break;
    case 'rescue':
      rescue();
      switchMode('play');
      save();
      break;
    case 'attack':
      attack();
      break;
    case 'special':
      attack(true);
      break;
    case 'dodge':
      dodgeRoll();
      break;
    case 'catch':
      capture();
      break;
    case 'gather':
      gather();
      break;
    case 'train':
      train();
      break;
    case 'build':
      if (!inCombat() && !air && shoppingFor >= 0 && !supplies()?.point) chooseRecipe(shoppingFor);
      else buildingMenu();
      break;
    case 'new':
      chooseRecipe(n);
      break;
    case 'cabin':
      goHome(n);
      break;
    case 'move':
      beginBuild(structures[n].type, structures[n]);
      break;
    case 'recycle':
      recycle(structures[n]);
      break;
    case 'rotate':
      placing.a = (placing.a + 1) % 4;
      preview();
      break;
    case 'put':
      endBuild(true);
      break;
  }
}
$('overlay').onclick = (e) => {
  let b = e.target.closest('button');
  if (b) {
    b.blur();
    action(b.dataset.do);
  } else if (e.target === $('veil')) closePanel();
};
function press(code) {
  if (code === 'Escape') {
    if (mode === 'play') pause();
    else if (mode !== 'title') closePanel();
    return;
  }
  if (code === 'KeyM' && ['title', 'play', 'map', 'helpTitle'].includes(mode)) {
    if (!$('veil').hidden && $('atlas')) closePanel();
    else showMap();
    return;
  }
  if (mode === 'title' && code === 'Enter') return action('start');
  if (mode === 'play' && code === 'KeyO') return action('settings');
  if (mode === 'place') {
    nudge(code);
    if (code === 'KeyR') action('rotate');
    if (code === 'Enter') action('put');
    return;
  }
  if (mode === 'visit' && /^Digit[123]$/.test(code)) {
    tend(+code.at(-1) - 1);
    return;
  }
  if (mode !== 'play') return;
  let k = {
    KeyJ: 'glide',
    KeyI: 'voyage',
    KeyL: 'leave',
    KeyX: 'discover',
    KeyG: 'walk',
    KeyE: 'gather',
    KeyQ: 'special',
    KeyB: 'build',
    KeyC: 'catch',
    KeyF: 'attack',
    KeyT: 'pet',
    KeyM: 'map',
    KeyR: 'train',
    Space: 'dodge',
    KeyP: 'pause',
  }[code];
  if (k) action(k);
}
function tapWorld(e) {
  if (mode === 'place') return aimGround(e);
  if (mode !== 'play') return;
  if (inCombat()) {
    if (target?.weak) capture();
    else attack();
  } else {
    if (companion && !air) {
      let spot = companion.position.clone();
      spot.y += companion.scale.y;
      spot.project(camera);
      if (
        spot.z < 1 &&
        hypot(((spot.x + 1) * innerWidth) / 2 - e.x, ((1 - spot.y) * innerHeight) / 2 - e.y) <
          min(80, innerHeight * 0.099)
      )
        return greetBuddy();
    }
    if (!$('interact').hidden) action('discover');
    else if (!$('context').hidden) train();
  }
}

function label(id, value) {
  let b = $(id);
  if (b.textContent !== String(value)) b.textContent = value;
}
function hud() {
  let key = $('action-glide').querySelector('span');
  let glideLabel = air ? 'Land' : 'Glide';
  if (key.textContent !== glideLabel) key.textContent = glideLabel;
  let b = buddy(),
    l = b ? level(b) : 0;
  $('milestone').hidden = gameTime > milestoneEnd || inCombat() || !b;
  $('note').classList.toggle('alongside', !$('milestone').hidden);
  $('buddy').hidden = !b;
  if (b) {
    label('pal', nameOf(b));
    label('lvl', 'Lv. ' + l);
    $('xp').style.width = (l === 10 ? 100 : (b.xp % 25) * 4) + '%';
  }
  label('wood', wood);
  label('stone', stone);
  label('hp', Math.ceil(hp) + ' / ' + maxHP());
  $('life').style.width = (hp / maxHP()) * 100 + '%';
  label(
    'area',
    region
      ? P.z < -16
        ? regions[region].peak
        : P.z > 32
          ? regions[region].port
          : regions[region].middle
      : cave(P.x, P.z)
        ? 'Crystal Caves'
        : P.z < -16
          ? 'Cloudpeak'
          : shore(P.x, P.z) < 12 || P.z >= 35
            ? 'Sunrise Beach'
            : 'Fernwood',
  );
  let ring = nearest(structures, 4, (o) => !o.type);
  navigationHUD();
  hikingHUD();
  fieldHUD();
  $('tip').hidden =
    gameTime > 9 ||
    !!b ||
    !!nearSite() ||
    walking ||
    innerHeight < 680 ||
    inCombat() ||
    !$('interact').hidden;
  const drillButton = $('context');
  drillButton.hidden = air > 0 || inCombat() || !(ring && b && l < 10);
  drillButton.disabled = training > 0 && cheered;
  drillButton.style.setProperty('--progress', training > 0 ? 100 * (1 - training / 2.3) + '%' : '0%');
  label(
    'context',
    training > 0
      ? cheered
        ? 'Training · +50 XP'
        : 'Cheer! · +15 XP'
      : 'Train · +35 XP' + (matchMedia('(pointer:coarse)').matches ? '' : ' · R'),
  );
  $('action-attack').classList.toggle('hot', !target?.weak);
  $('action-catch').classList.toggle('hot', !!target?.weak);
  $('action-special').disabled = !b || specialClock > 0;
  $('action-dodge').disabled = dodgeClock > 0;
  $('action-build').classList.toggle('ready', shoppingFor >= 0 && !supplies()?.point);
  let closest = resourceInReach();
  let gatherLabel = $('action-gather').querySelector('span'),
    txt = !closest ? 'Gather' : closest.kind === 'wood' ? '+3 wood' : '+2 stone';
  if (gatherLabel.textContent !== txt) gatherLabel.textContent = txt;
  $('action-gather').classList.toggle('ready', !!closest);
  $('action-gather').disabled = gatherClock > gameTime;
  $('action-attack').disabled = attackClock > 0;
  $('action-special').title = b ? power(b) : 'Meet a friend to unlock';

  let box = $('target');
  box.hidden = true;
  if (target && !target.dead) {
    let v = target.p.clone();
    v.y += target.boss < 0 ? 1.77 : target.boss ? 5.4 : 4.7;
    v.project(camera);
    if ((v.z < 1 && abs(v.x) < 1) || (target.alert && target.boss >= 0)) {
      if (target.boss >= 0 && target.alert) {
        v.x = 0;
        v.y = 1;
      }
      box.hidden = false;
      box.style.left = clamp((innerWidth * (v.x + 1)) / 2, 80, innerWidth - 80) + 'px';
      box.style.top = clamp((innerHeight * (1 - v.y)) / 2, 112, innerHeight * 0.69) + 'px';
      box.classList.toggle('weak', target.weak);
      if (
        box.getBoundingClientRect().top < $('mission').getBoundingClientRect().bottom + 3 &&
        abs(v.x) < 0.38
      )
        box.style.top = gamePoint(0, $('mission').getBoundingClientRect().bottom).y + 55 + 'px';
      label(
        'enemy',
        target.name +
          (target.weak ? ' · Catch!' : target.wind > 0 ? (target.aimed ? ' · Move!' : ' · Dodge!') : ''),
      );
      box.classList.toggle('danger', target.wind > 0);
      $('enemyHP').style.width = (100 * target.hp) / target.maxHP + '%';
    }
  }
  drawMap($('radar').getContext('2d'));
}
function update(dt) {
  halo.visible = false;
  animatePlaces();
  animateHike();
  animateDens();
  animateGreeting();
  if (t > flashEnd) $('note').hidden = true;
  if (intro()) {
    mascots.forEach((g, i) => {
      let x = [1.29, -1.12, -1.32][i],
        z = [37.53, 37.93, 39.12][i];
      place(g, x, z);
      if (i === 2) g.position.y += 1.64;
      g.rotation.y = PI + [0.36, -0.45, -0.48][i];
      petPose(g, t + i, 0, i);
    });
    return;
  }
  if (mode !== 'play') return;
  gameTime += dt;
  attackClock -= dt;
  specialClock -= dt;
  invul -= dt;
  dodgeClock -= dt;
  if (hp < maxHP() && gameTime - damageTime > 6) {
    hp = min(maxHP(), hp + dt * 5);
    dirty = true;
  }
  if (motion > 0.04) dirty = true;
  stepMobs(dt);
  effects(dt);
  hud();
  if (dirty && gameTime > saveClock) save();
}
document.addEventListener('visibilitychange', () => {
  if (document.hidden && played) {
    if (mode === 'play') pause();
    else save();
  }
});
window.addEventListener('pagehide', save);
