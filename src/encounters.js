'use strict';

// One home for each friend. A guardian only appears when its bell is rung.
const dens = [],
  bells = [],
  denCoordinates = [
    [
      [1.27, 24.22, 1.2],
      [18.24, 2.44, -0.94],
      [-33.35, -8.23, 2.57],
    ],
    [
      [0.35, 26.34, 5.21],
      [37.25, 12.87, -0.54],
      [-14.13, -13.4, 1.3],
    ],
    [
      [2.82, 23.37, 0.15],
      [-37.1, 8.3, 3.57],
      [24.26, -10.66, -1.7],
    ],
  ];
const homes = [
  ['Buttercup Hollow', 'Kettle Camp', 'Echo Ridge'],
  ['Honey Orchard', 'Cinnamon Camp', 'Copper Chimes'],
  ['Snowdrop Glen', 'Ember Lodge', 'Echo Icefield'],
];
const chores = [
  'Bring the thirsty flowers back into bloom.',
  'Help Cinderkit make a pot of trail tea.',
  'Help Dewbit wake the wind chimes.',
];
const symbols = ['leaf', 'sun', 'bell'];
let kindness = saved?.kindness || 0,
  visit = null,
  steps = [],
  responseUntil = 0,
  excitedUntil = 0;
const helped = (i) => !!(kindness & (1 << (3 * region + i)));
const isWild = (o) => o.boss === -1;
function denFriend(i) {
  return mobs.find((o) => isWild(o) && o.id === i && !o.dead);
}
function denGoal(i) {
  const s = dens[i],
    pet = families[i].names[0];
  return {
    key: 's' + (i + 9),
    name: s.name,
    short: 'Visit ' + s.name,
    done: helped(i),
    point: s,
    hint: helped(i)
      ? 'You helped ' + pet + ' here.'
      : pet + ' lives here. ' + chores[i] + ' Tap the gold button nearby.',
  };
}
function makeDens() {
  for (let i = 0; i < 3; i++) {
    const g = group(scene),
      base = group(g),
      parts = [],
      slot = { i, g, parts };
    dens.push(slot);
    // A low terraced bed keeps the feet of the props together on uneven ground.
    let plinth = group(g);
    slot.mat = new T.MeshLambertMaterial({ color: 0x608848 });
    shape(plinth, 'pole', slot.mat, 0, -0.153, 0, 2.16, 0.272, 1.43);
    shape(base, 'pole', 0x8c6342, 0, -0.417, 0, 2.13, 0.507, 1.39);
    for (let n = 0; n < 26; n++) {
      let a = (n * TAU) / 26;
      rock(
        base,
        n % 2 ? 0xa78b64 : 0xc2aa82,
        2.067 * cos(a),
        -0.116,
        1.344 * sin(a),
        0.31,
        0.172,
        0.252,
        0.14,
        a,
      );
    }
    for (let s of [-1, 1]) {
      for (let j = 0; j < 7; j++) {
        let a = j * 2.39;
        shape(
          base,
          'gem',
          j % 2 ? 0xa6ce38 : 0x3b942f,
          s * 1.488 + 0.15 * cos(a),
          0.2,
          -0.553 + 0.23 * sin(a),
          0.09,
          0.34,
          0.123,
          0.57,
          a,
          j * 0.19,
        );
      }
    }
    if (i === 0) {
      // Three little raised beds with individually opening blooms.
      for (let j = 0; j < 3; j++) {
        const pot = group(g, (j - 1) * 0.92, 0, j === 1 ? -0.35 : 0),
          bloom = group(pot, 0, 0.39, 0);
        partPot(pot, [0x9f4f2e, 0x166c78, 0xb35a61][j]);
        for (let s of [-1, 1])
          ball(pot, 0x86d143, s * 0.085, 0.586, 0, 0.142, 0.065, 0.09, 0, 0, s * 0.44);
        shape(pot, 'gem', 0xffe68b, 0, 0.19, 0.365, 0.071, 0.104, 0.046);
        for (let k = 0; k < 3; k++) {
          let stalk = group(bloom, (k - 1) * 0.145, 0, (k % 2) * 0.116),
            h = k === 1 ? 0.92 : 0.61;
          rod(stalk, 0x297445, [0, 0, 0], [0, h, 0], 0.028);
          for (let s of [-1, 1])
            ball(stalk, 0x5ba634, 0.102 * s, h * 0.46, 0, 0.16, 0.054, 0.072, 0, 0, s * 0.55);
          for (let n = 0; n < 6; n++)
            rock(
              stalk,
              [0xff6291, 0xffd433, 0xb98afa][j],
              0.124 * cos((n * PI) / 3),
              h + 0.119 * sin((n * PI) / 3),
              0,
              0.098,
              0.098,
              0.088,
            );
          ball(stalk, 0xfff39a, 0, h, 0.067, 0.098);
        }
        fuse(bloom);
        parts.push(bloom);
      }
      for (let k of [-1, 1]) {
        box(base, 0x8c4c2b, k * 1.54, 0.56, -0.92, 0.1, 1.76, 0.11);
        for (let y of [0.5, 0.94]) box(base, 0xd78e50, 0, y, -0.92, 3.2, 0.116, 0.085);
      }
    } else if (i === 1) {
      for (let k of [-1, 1]) rod(base, 0x663821, [k * 1.03, -0.12, 0], [k * 0.82, 1.65, 0], 0.077);
      rod(base, 0x885030, [-1.2, 1.47, 0], [1.2, 1.47, 0], 0.084);
      shape(base, 'ring', 0x2d3947, 0, 1.1, 0, 0.371, 0.36, 0.25);
      ball(base, 0x386581, 0, 0.829, 0, 0.5, 0.326, 0.43);
      cone(base, 0x254557, 0, 1.104, 0, 0.392, 0.128, 0.34);
      ball(base, 0xc78244, 0, 1.196, 0, 0.082);
      rod(base, 0x386581, [0.29, 0.733, 0], [0.711, 1.09, 0], 0.125, 'pot');
      for (let k = 0; k < 9; k++)
        rock(base, 0x777181, 0.645 * sin(k * 0.698), 0.07, 0.59 * cos(k * 0.698), 0.218, 0.18, 0.192);
      for (let k = 0; k < 3; k++) {
        let piece = group(g);
        parts.push(piece);
        for (let j = -1; j <= 1; j++) {
          if (!k) rod(piece, 0x6a371c, [-0.42, 0.155, j * 0.15], [0.423, 0.156, -j * 0.15], 0.097);
          if (k === 1)
            shape(
              piece,
              'gem',
              j ? 0xff691f : 0xffe128,
              j * 0.166,
              0.34,
              0.15,
              0.197,
              0.32,
              0.235,
              0.12,
              0.02,
              -j * 0.166,
            );
          if (k === 2)
            orb(piece, 0xd9f4f4, 0.714 + 0.034 * j, 1.325 + 0.183 * j, 0, 0.069, 0.113, 0.063);
        }
        fuse(piece);
      }
    } else {
      for (let s of [-1, 1]) {
        shape(base, 'pole', 0x79402b, s * 1.32, 0.93, 0, 0.112, 2.29, 0.112);
        shape(base, 'gem', 0x88faff, s * 1.32, 2.19, 0, 0.117, 0.263, 0.117);
      }
      box(base, 0xc77938, 0, 1.95, 0, 3.13, 0.14, 0.26);
      for (let j = 0; j < 3; j++) {
        let piece = group(g, (j - 1) * 0.73, 1.89, 0);
        parts.push(piece);
        rod(piece, 0x434260, [0, 0, 0], [0, -0.66, 0], 0.026);
        shape(piece, 'pot', [0x46c9bd, 0xffba39, 0xa68afb][j], 0, -0.726, 0, 0.29, 0.514, 0.29);
        ball(piece, 0xffea87, 0, -1.035, 0, 0.09);
        fuse(piece);
      }
    }
    fuse(base);
  }
  for (let i = 0; i < 2; i++) {
    let g = group(scene),
      base = group(g);
    for (let s of [-1, 1]) {
      shape(base, 'pole', 0x35485d, 0.61 * s, 0.62, 0, 0.118, 1.85, 0.126);
      shape(base, 'pot', 0xd88b40, 0.61 * s, 1.39, 0, 0.17, 0.236, 0.17);
    }
    box(base, 0x764035, 0, 1.62, 0, 1.86, 0.154, 0.311);
    cone(base, 0x156078, 0, 1.986, 0, 1.13, 0.68, 0.641);
    rod(base, 0x5d3925, [0, 1.6, 0], [0, 1.13, 0], 0.052);
    shape(base, 'pot', 0xffb526, 0, 1.01, 0, 0.383, 0.493, 0.387);
    ball(base, 0xffdf6c, 0, 0.693, 0, 0.123);
    fuse(base);
    let star = shape(g, 'gem', glow(0xffed83), 0, 2.57, 0, 0.169, 0.328, 0.169);
    bells.push({ g, star });
  }
}
function partPot(p, c) {
  shape(p, 'pot', c, 0, 0.16, 0, 0.387, 0.562, 0.387, PI);
  shape(p, 'pole', 0xf59152, 0, 0.409, 0, 0.41, 0.13, 0.41);
  shape(p, 'pole', 0x493227, 0, 0.483, 0, 0.334, 0.036, 0.334);
}
function arrangeDens() {
  for (let [i, home] of dens.entries()) {
    let [x, z, angle] = denCoordinates[region][i];
    Object.assign(home, { x, z, name: homes[region][i] });
    place(home.g, x, z);
    home.g.rotation.y = angle;
    home.g.position.y += 0.21;
    home.mat.color.setHex([0x608848, 0xcc6c32, 0x5388ad][region]);
  }
  atlasSites.splice(9, 3, ...dens);
  for (let [i, b] of bells.entries()) {
    let site = guarded[i];
    place(b.g, site.x + 1.29, site.z - 0.24);
  }
}
function encounter() {
  if (!played || air || inCombat() || nearSite() || nearbyPost() || dist(harbour.position, P) < 3.15)
    return null;
  let den = nearest(dens, 4.35, (d) => !helped(d.i));
  if (den) return { key: 'den', i: den.i, name: 'Meet ' + families[den.i].names[0] };
  let bell = nearest(guarded, 5.25, (q) => !wins[guarded.indexOf(q)]);
  if (bell) return { key: 'bell', i: guarded.indexOf(bell), name: bell.name + '’s bell' };
  let foe = nearest(
    mobs.map((o) => o.p),
    4.4,
    (p) => mobs.some((o) => o.p === p && o.foe && !o.dead),
  );
  if (foe)
    return {
      key: 'foe',
      i: mobs.findIndex((o) => o.p === foe),
      name: 'Meet ' + mobs.find((o) => o.p === foe).name,
    };
}
function openEncounter(e) {
  stopWalk();
  visit = e;
  if (e.key === 'den') {
    let i = e.i,
      d = dens[i],
      o = denFriend(i);
    if (!o) return;
    face(player, d);
    face(o.g, P);
    steps = [];
    responseUntil = 0;
    switchMode('visit');
    $('veil').hidden = true;
    $('visit').hidden = false;
    $('visit').innerHTML =
      '<div class="row"><h3>' +
      families[i].names[0] +
      ' · ' +
      d.name +
      '</h3>' +
      btn('back', 'Leave', 'close', 'close') +
      '</div><p id="request" role="status"></p><div id="care"></div><button class="duel" data-do="duel">Prefer a friendly battle?</button>';
    refreshVisit();
    return;
  }
  const shrine = e.key === 'bell',
    n = shrine ? e.i + 1 : 0,
    ready = shrine && litCount() >= n;
  let description = shrine
    ? ready
      ? 'Your beacons shine all the way here. Ring the bell to send the light to ' +
        guarded[e.i].name +
        ' and quiet the guardian.'
      : 'Light ' +
        n +
        ' beacon' +
        (n === 1 ? '' : 's') +
        ' on this island to settle the guardian peacefully. You have ' +
        litCount() +
        '.'
    : 'This little traveller is guarding a shortcut. It steps aside if you wave.';
  let buttons = shrine
    ? ready
      ? option('peace', 'Ring the bell', 'bell', 'gold')
      : option('seek', 'Find a beacon', 'sun', 'gold')
    : option('wave', 'Wave hello', 'heart', 'gold');
  panel(
    'greeting',
    e.name,
    '<div class="letter">' +
      description +
      '</div><div class="stack">' +
      buttons +
      option('duel', 'Start a battle', 'attack') +
      option('back', 'Keep exploring', 'map') +
      '</div>' +
      (shrine ? '<p>' + bossTip(region, e.i) + '</p>' : ''),
  );
}
const notes = ['Short', 'Middle', 'Long'];
function melody() {
  return [
    [0, 2, 1],
    [1, 0, 2, 1],
    [2, 1, 0, 1, 2],
  ][region];
}
function refreshVisit(wrong = false) {
  let i = visit.i;
  let labels =
    i === 0
      ? ['Left pot', 'Middle pot', 'Right pot']
      : i === 1
        ? ['Light fire', 'Brew tea', 'Add sticks']
        : notes;
  let instruction =
    i === 0
      ? 'Water each pot. Watch the buds open!'
      : i === 1
        ? [
            'First, add dry sticks under the kettle.',
            'Now light the fire.',
            'The water is hot. Time to brew the tea!',
          ][steps.length]
        : 'Ring in order  ·  ' +
          melody()
            .map((x, j) => (j < steps.length ? '✓' : notes[x]))
            .join('   ');
  label('request', (wrong ? 'Try again. ' : '') + instruction);
  $('care').innerHTML = labels
    .map(
      (n, k) =>
        '<button data-do="care-' +
        k +
        '" class="gold" ' +
        (i !== 2 && steps.includes(k) ? 'disabled' : '') +
        '>' +
        icon(i === 0 ? 'drop' : i === 1 ? ['sun', 'leaf', 'wood'][k] : 'bell') +
        n +
        '</button>',
    )
    .join('');
}
function tend(j) {
  if (mode !== 'visit' || $('visit').querySelector('.duel').hidden) return;
  let i = visit.i,
    d = dens[i],
    o = denFriend(i);
  if (!o) return;
  if (i === 0 && steps.includes(j)) return;
  if ((i === 1 && [2, 0, 1][steps.length] !== j) || (i === 2 && melody()[steps.length] !== j)) {
    refreshVisit(true);
    tone(170);
    return;
  }
  steps.push(j);
  responseUntil = t + 0.56;
  tone(i === 2 ? [440, 554, 659][j] : 330 + steps.length * 110);
  if (steps.length < (i === 2 ? melody().length : 3)) {
    refreshVisit();
    return;
  }
  tone(720);
  burst(d.g.position, 0xffd827, 12);
  label(
    'request',
    [
      'Look at those flowers! Budkin wants to walk with you.',
      'The tea is ready! Cinderkit saved you a cup.',
      'The wind chimes are singing again! Dewbit dances along.',
    ][i],
  );
  $('care').innerHTML = option(
    'together',
    roster.some((r) => r.id === i) ? 'Share a snack' : 'Invite ' + o.name,
    'heart',
    'gold',
  );
  $('visit').querySelector('.duel').hidden = true;
}
function welcome() {
  if (mode !== 'visit') return;
  let i = visit.i,
    d = dens[i],
    o = denFriend(i);
  if (!o || steps.length !== (i === 2 ? melody().length : 3)) return;
  kindness |= 1 << (3 * region + i);
  let known = roster.some((r) => r.id === i);
  if (!known) {
    roster.push({ id: i, xp: 0 });
    equip(roster.length - 1);
  } else reward(26);
  removeWild(o);
  switchMode('play');
  save();
  burst(d.g.position, 0xffeb68, 19);
  excitedUntil = t + 1.6;
  if (known) flash(o.name + ' thanked you!  •  ' + d.name, 3);
  else celebrate(buddy(), false);
}
function removeWild(o) {
  o.dead = true;
  o.returnAt = Infinity;
  scene.remove(o.g);
  o.alert = false;
  if (target === o) target = null;
  if (sticky === o) sticky = null;
}
function chooseMeeting(key) {
  if (mode !== 'greeting' && mode !== 'visit') return;
  let { i, key: type } = visit;
  if (key === 'seek') {
    showMap();
    let s = nearest(beacons, Infinity, (s) => !found(s));
    if (s) selectSite(sites.indexOf(s));
    return;
  }
  if (key === 'wave') {
    let o = mobs[i];
    if (!o?.foe) return;
    removeWild(o);
    switchMode('play');
    excitedUntil = t + 1.6;
    tone(655);
    flash('You made a new trail friend!');
    return;
  }
  if (key === 'peace') {
    if (type !== 'bell' || wins[i] || litCount() < i + 1) return;
    wins[i] = true;
    switchMode('play');
    burst(bells[i].g.position, 0x95ffe6, 37);
    tone(987);
    reward(45);
    save();
    if (wins.every(Boolean)) victory();
    else flash(guarded[i].name + ' rests again.', 3);
    return;
  }
  let o = type === 'den' ? denFriend(i) : type === 'foe' ? mobs[i] : null;
  if (type === 'bell' && !wins[i]) {
    o = mobs.find((v) => v.boss === i && !v.dead) || spawn(i ? 2 : 0, guarded[i].x, guarded[i].z, i);
    if (dist(P, o.p) < 2) {
      for (let j = 0; j < 12; j++) {
        let x = P.x + 4 * cos(j * 0.524),
          z = P.z + 4 * sin(j * 0.524);
        if (free(x, z, 0.85)) {
          place(o.g, x, z);
          break;
        }
      }
    }
  }
  if (!o || o.dead) return;
  switchMode('play');
  target = sticky = o;
  o.alert = true;
  o.clock = 1.6;
  focusOn(o.p);
  face(player, o.p);
  face(o.g, P);
  flash('Dodge the ring or use Leave to stop.', 2);
}
function endEncounter(o) {
  o.alert = o.weak = false;
  o.wind = 0;
  o.hp = o.maxHP;
  o.capturing = false;
  o.hit = 0;
  if (o.boss >= 0) {
    o.warn.visible = false;
    o.g.visible = false;
  }
  place(o.g, o.x, o.z);
  target = sticky = null;
  for (let f of projectiles) {
    scene.remove(f.g);
    f.g.material.dispose();
  }
  projectiles.length = 0;
  cursor.visible = false;
}
function activeEncounter() {
  return mobs.find((o) => !o.dead && (o.alert || o.weak));
}
function fieldHUD() {
  let fighting = !!activeEncounter(),
    home = encounter();
  $('hud').classList.toggle('battle', fighting);
  if (fighting) {
    $('interact').hidden = true;
    $('context').hidden = true;
    $('tip').hidden = true;
  }
  if (home) {
    $('interact').hidden = false;
    label('interact', home.name + ' · X');
    $('tip').hidden = true;
  }
}
function animateDens() {
  for (let [i, d] of dens.entries()) {
    d.g.visible = played && dist(P, d) < 32;
    if (!d.g.visible) continue;
    const doing = mode === 'visit' && visit.i === i;
    for (let [j, m] of d.parts.entries()) {
      if (i === 0) {
        m.scale.setScalar(mix(m.scale.x, helped(i) || (doing && steps.includes(j)) ? 1 : 0.15, 0.14));
      } else if (i === 1) {
        m.visible = helped(i) || (doing && steps.length > j);
        if (j === 1) m.scale.y = 1 + 0.119 * sin(t * 9);
        if (j === 2) {
          m.position.y = (t * 0.51) % 1;
          m.scale.x = 1 + 0.32 * sin(t * 5);
        }
      } else {
        m.rotation.z =
          0.082 * sin(t * 1.85 + j) +
          (doing && steps.at(-1) === j && t < responseUntil ? 0.411 * sin(t * 17) : 0);
        m.scale.y = 0.74 + j * 0.186;
      }
    }
    if (doing) {
      let o = denFriend(i);
      if (o) {
        o.g.rotation.y = d.g.rotation.y - 0.41;
        petPose(o.g, t, 0, i);
        o.g.position.y =
          d.g.position.y + 0.032 + max(0, sin((responseUntil - t) * 6)) * +(t < responseUntil) * 0.2;
      }
    }
  }
  for (let [i, b] of bells.entries()) {
    b.g.visible = played && dist(P, guarded[i]) < 25 && !mobs.some((o) => o.boss === i && o.alert);
    b.star.material.color.setHex(wins[i] ? 0x58ffbc : 0xffdc5d);
    b.star.position.y = 2.57 + 0.082 * sin(3 * t);
  }
}

// A travelling companion can be greeted with a tap, even after its home is restored.
let cuddleUntil = 0;
const hearts = group(scene);
for (let i = 0; i < 3; i++) {
  let h = group(hearts);
  for (let s of [-1, 1]) ball(h, 0xff5572, 0.051 * s, 0.022, 0, 0.082, 0.097, 0.059, 0, 0, -s * 0.54);
  shape(h, 'gem', 0xff5572, 0, -0.021, 0, 0.133, 0.124, 0.061);
  fuse(h);
}
hearts.visible = false;
function greetBuddy() {
  if (!companion || inCombat() || air) return;
  switchMode('play');
  stopWalk();
  face(player, companion.position);
  face(companion, P);
  excitedUntil = t + 1.23;
  cuddleUntil = t + 2.06;
  training = 0;
  tone(496);
  flash(
    [
      nameOf(buddy()) + ' brushes your paw with a leaf.',
      nameOf(buddy()) + ' curls a warm tail around you.',
      nameOf(buddy()) + ' flutters up for a high five.',
    ][buddy().id],
    1.9,
  );
}
function animateGreeting() {
  hearts.visible = mode === 'play' && !!companion && t < cuddleUntil;
  if (!hearts.visible) return;
  let u = 2.24 - (cuddleUntil - t);
  let pos = companion.position;
  hearts.position.set(pos.x, pos.y + companion.scale.y * 1.88, pos.z);
  hearts.quaternion.copy(camera.quaternion);
  for (let [i, h] of hearts.children.entries()) {
    let phase = clamp((u - 0.24 * i) / 1.52, 0, 1);
    h.scale.setScalar(1.43 * sin(phase * PI));
    h.position.set((i - 1) * 0.34 + 0.094 * sin(phase * 6), phase * 1.23, 0);
  }
}
