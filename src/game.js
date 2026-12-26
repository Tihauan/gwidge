'use strict';
// Camera, keyboard and multi-touch movement
const start = { x: 0, z: 38 },
  keys = new Set(),
  stick = { x: 0, y: 0 };
let mode = 'title',
  yaw = 0,
  pitch = 0.2,
  t = 0,
  last = 0,
  motion = 0,
  structures = [],
  hp = 100;
function place(obj, x, z) {
  obj.position.set(x, ground(x, z), z);
}
place(player, start.x, start.z);
player.rotation.y = PI - 0.35;
const held = (k) => +keys.has(k);
function free(x, z, r = 0.32, ignore = null) {
  if (shore(x, z) < 3.05) return false;
  for (const o of blockers) if ((o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + r) ** 2) return false;
  for (const o of structures) if (o !== ignore && solid(o, x, z, r)) return false;
  return true;
}
function move(obj, dx, dz, r = 0.32) {
  const p = obj.position;
  let x = p.x,
    z = p.z;
  // Substeps prevent dodging through thin walls on slow frames.
  function canStep(X, Z) {
    if (obj !== player || air < 0.5) return free(X, Z, r);
    if (shore(X, Z) < 3.05) return false;
    return (
      !blockers.some((o) => flightY < o.y + o.h && (o.x - X) ** 2 + (o.z - Z) ** 2 < (o.r + r) ** 2) &&
      !structures.some((o) => flightY < o.y + o.height && solid(o, X, Z, r))
    );
  }
  let steps = Math.ceil(hypot(dx, dz) / 0.25);
  for (let i = 0; i < steps; i++) {
    if (canStep(x + dx / steps, z)) x += dx / steps;
    if (canStep(x, z + dz / steps)) z += dz / steps;
  }
  let moved = hypot(x - p.x, z - p.z) > 0;
  place(obj, x, z);
  return moved;
}
function stepHero(dt) {
  let x = held('KeyD') - held('KeyA') + stick.x,
    z = held('KeyW') - held('KeyS') - stick.y;
  yaw += (held('ArrowRight') - held('ArrowLeft')) * dt * 2.15;
  let n = hypot(x, z),
    d = dt * (glider.visible ? 8.5 : dodge > 0 ? 13 : held('ShiftLeft') ? 8 : 5.8);
  if (dodge > 0 && n < 0.1) {
    z = 1;
    n = 1;
  }
  if (n > 0.1) stopWalk();
  else if (walking) {
    let before = P.clone();
    followPath(dt);
    n = before.distanceTo(P) > 0.001 ? 1 : 0;
    motion = mix(motion, n, min(1, dt * 14));
    swing = max(0, swing - dt);
    return;
  }
  if (n > 0.1) {
    x /= max(n, 1);
    z /= max(n, 1);
    let a = x * cos(yaw) + z * sin(yaw),
      b = x * sin(yaw) - z * cos(yaw);
    move(player, d * a, d * b);
    let diff = atan2(a, b) - player.rotation.y;
    player.rotation.y += atan2(sin(diff), cos(diff)) * min(1, dt * 16);
  }
  motion = mix(motion, min(n, 1), min(1, dt * 14));
  swing = max(0, swing - dt);
  dodge = max(0, dodge - dt);
}
const hiddenTree = new T.Matrix4().makeTranslation(0, -100, 0);
function clearView(focus, ray, range) {
  for (let tree of blockers) {
    if (!tree.parts) continue;
    const dx = tree.x - focus.x,
      dz = tree.z - focus.z;
    const q = clamp((dx * ray.x + dz * ray.z) / (ray.x ** 2 + ray.z ** 2), 0, range);
    const height = focus.y + ray.y * q - tree.y,
      size = tree.palm || tree.r / 0.34;
    const trunk = height < (tree.pine ? 0.86 : 1.75) * size;
    const reach = trunk ? tree.r + 0.25 : (tree.pine ? 2.16 : 3.26) * size;
    let hide =
      height < 7.7 * size &&
      dx * ray.x + dz * ray.z > 0 &&
      (dx - q * ray.x) ** 2 + (dz - q * ray.z) ** 2 < reach ** 2;
    if (mode === 'visit' && hypot(dx, dz) < range + 2.7 && dx * ray.x + dz * ray.z > -1.5) hide = true;
    if (mode === 'place') {
      const ax = focus.x + ray.x * range - placing.x,
        az = focus.z + ray.z * range - placing.z;
      const bx = tree.x - placing.x,
        bz = tree.z - placing.z;
      const u = clamp((ax * bx + az * bz) / (ax * ax + az * az || 1), 0, 1);
      if (hypot(bx - u * ax, bz - u * az) < 3.15 * size + 1.35) hide = true;
    }
    if (tree.palm && structures.some((o) => o.type === 1 && dist(o, tree) < 3.15 * size + 1.6))
      hide = true;
    if (hide === !!tree.hidden) continue;
    lastView.identity();
    tree.hidden = hide;
    for (let { m, i, transform } of tree.parts) {
      m.setMatrixAt(i, hide ? hiddenTree : transform);
      m.instanceMatrix.needsUpdate = true;
    }
  }
}
let boom = 6.95,
  lastPoseTime = 0,
  shoulder = 0.36;
function updateCamera() {
  if (mode === 'fleet') {
    harbourCamera();
    return;
  }
  let relax = 1 - Math.exp(-11 * clamp(t - lastPoseTime, t === lastPoseTime ? 0.05 : 0.001, 0.1));
  lastPoseTime = t;
  let p = player.position,
    portrait = innerWidth < innerHeight;
  if (mode === 'lookout') {
    lookoutCamera();
    return;
  }
  if (mode === 'visit') {
    const d = dens[visit.i],
      a = d.g.rotation.y;
    let f = new V(d.x, d.g.position.y + 0.31, d.z),
      len = max(5.33, 4.62 / camera.aspect);
    camera.position.copy(f).add(new V(sin(a) * len, 2.04, cos(a) * len));
    let ray = camera.position.clone().sub(f);
    clearView(f, ray.clone().normalize(), ray.length());
    camera.lookAt(f);
    player.visible = false;
    if (companion) companion.visible = false;
    return;
  }
  if (companion) companion.visible = true;
  if (mode === 'title' || mode === 'helpTitle') {
    let d = portrait ? max(6.7, 4.35 / camera.aspect) : max(4.62, 6.97 / camera.aspect),
      dx = portrait ? 0.02 : min(2.9, max(1.63, 1.04 * camera.aspect));
    camera.position.set(dx, p.y + 2.04 + (preferences.reduced ? 0 : 0.05 * sin(t * 0.76)), p.z - d);
    camera.rotation.set(
      portrait ? 0.115 : -0.179,
      PI - (preferences.reduced ? 0 : 0.022 * sin(t * 0.36)),
      0,
      'YXZ',
    );
    return;
  }
  let build = mode === 'place',
    a = build ? 0.76 : pitch,
    range = build ? 10 : (6.95 * preferences.zoom) / 100;
  let focus = new V(p.x, p.y + 1.35, p.z);
  if (build && !cave(p.x, p.z)) {
    // Frame the far side of the plot too, without moving the player.
    let extra = clamp(dist(p, placing) - 3.4, 0, 8);
    range += extra * 0.77;
    focus.x += sin(yaw) * extra * 0.34;
    focus.z -= cos(yaw) * extra * 0.34;
    focus.y = max(focus.y, ground(placing.x, placing.z) + 0.68);
  }
  if (!build) {
    const shift = nearSite() ? 1.12 : target?.boss >= 0 ? 0.75 : 0.36;
    shoulder = mix(shoulder, shift, relax);
    focus.x += shoulder * cos(yaw);
    focus.z += shoulder * sin(yaw);
  }
  // Lift the camera over a rising slope when the player heads downhill.
  for (let d = 0.6; d < range; d += 0.42) {
    let x = p.x - d * sin(yaw),
      z = p.z + d * cos(yaw);
    a = max(a, min(1.15, atan2(ground(x, z) + 0.72 - focus.y, d)));
  }
  let ray = new V(-sin(yaw) * cos(a), sin(a), cos(yaw) * cos(a));
  for (let d = 0.42; d < range; d += 0.22) {
    let x = p.x + d * ray.x,
      z = p.z + d * ray.z,
      y = focus.y + d * ray.y,
      g = ground(x, z);
    if (
      y < g + 0.29 ||
      (cave(x, z) && y > g + 5.25) ||
      (!build &&
        blockers.some(
          (o) => !o.parts && (o.x - x) ** 2 + (o.z - z) ** 2 < (o.r + 0.19) ** 2 && y < o.y + o.h,
        ))
    ) {
      range = max(0.44, d - 0.26);
      break;
    }
  }
  if (!build) {
    boom = min(range, mix(boom, range, relax));
    range = boom;
  }
  clearView(focus, ray, range);
  camera.position.copy(focus).addScaledVector(ray, range);
  camera.lookAt(focus);
  player.visible = range > 1.45;
}
// Integrate held movement up to the input transition, even if an entire
// press happens between two animation frames during shader compilation.
let inputTime = 0;
function advanceMotion(now) {
  if (mode !== 'play' || now <= inputTime) return;
  const elapsed = min(0.24, (now - inputTime) / 1000);
  inputTime = now;
  const n = max(1, Math.ceil(elapsed / 0.025));
  for (let i = 0; i < n; i++) {
    stepHero(elapsed / n);
    stepFlight(elapsed / n);
  }
}
addEventListener('keyup', (e) => {
  advanceMotion(e.timeStamp);
  keys.delete(e.code);
});
function release() {
  inputTime = performance.now();
  keys.clear();
  resetPointers();
}
addEventListener('blur', release);
function loop(now) {
  let elapsed = now - last,
    dt = min(0.09, elapsed / 1000);
  last = now;
  t += dt;
  if (!requestPaint && !$('veil').hidden) {
    renderDisplay();
    if (t > flashEnd) $('note').hidden = true;
    requestAnimationFrame(loop);
    return;
  }
  requestPaint = false;
  sampleFrames(elapsed);
  advanceMotion(now);
  poseHero(t, dt, mode === 'play' ? motion : 0);
  poseFlight();
  updateCamera();
  showCamp();
  animateScene(t);
  update(dt);
  footprints();
  mirrorSea();
  prepareView();
  renderer.render(scene, camera);
  requestAnimationFrame(loop);
}

// The title uses the same animated characters and landscape as the adventure.
const intro = () => mode === 'title' || mode === 'helpTitle',
  P = player.position;
let mascots = [makePet(0), makePet(1), makePet(2)];
mascots.forEach((m) => {
  scene.add(m);
  m.scale.setScalar(0.87);
});
let saveKey = 'gwidge.adam.v1',
  saved = null,
  noSave = false;
let recovered = false,
  saveProtected = false;
loadProgress();
let roster = [],
  active = -1,
  companion,
  wood = 0,
  stone = 0,
  wins = [false, false],
  target = null,
  sticky = null,
  damageTime = 0,
  invul = 0,
  attackClock = 0,
  specialClock = 0,
  dodgeClock = 0,
  followClock = 0,
  dirty = false,
  saveClock = 0,
  gameTime = 0,
  played = false,
  training = 0;
const buddy = () => roster[active],
  level = (p) => min(10, 1 + floor(p.xp / 25)),
  stage = (p) => (level(p) >= 10 ? 2 : level(p) >= 5 ? 1 : 0),
  nameOf = (p) => families[p.id].names[stage(p)],
  power = (p) => families[p.id].moves[stage(p)];
function save() {
  if (!played) return;
  if (!region && !crowned && goals().every((g) => g.done)) awardCrown();
  records[region] = snapshot();
  let state = {
    v: 1,
    x: P.x,
    z: P.z,
    hp,
    yaw,
    wood,
    stone,
    active,
    roster,
    crowned,
    region,
    islands: records,
    tokens,
    opened,
    feathers,
    kindness,
    ...records[region],
  };
  noSave = !writeProgress(state);
  if (!noSave) {
    saved = state;
    dirty = false;
  }
  saveWarning();
  saveClock = gameTime + 3;
}
function startGame() {
  if (played) {
    switchMode('play');
    return;
  }
  played = true;
  mascots.forEach((m) => scene.remove(m));
  blade.visible = true;
  if (saved) {
    ({ wood, stone, wins, roster, active, hp, yaw } = saved);
    if (saved.region && regions[saved.region]) selectIsland(saved.region);
    refreshSites();
    for (const item of saved.buildings) construct(item);
    place(player, saved.x, saved.z);
    if (!free(P.x, P.z)) rescue();
    if (active >= 0) equip(active);
  }
  player.rotation.y = PI - yaw;
  spawnWorld();
  switchMode('play');
  save();
  if (recovered) flash('Resumed from the last working save.', 5);
}
function equip(i, keepPosition = false) {
  const prev = keepPosition && companion ? companion.position.clone() : null;
  training = 0;
  if (companion) scene.remove(companion);
  active = i;
  let p = buddy();
  companion = makePet(p.id, stage(p));
  scene.add(companion);
  const x = P.x + 1.55 * cos(yaw),
    z = P.z + 1.55 * sin(yaw);
  if (prev) companion.position.copy(prev);
  else if (free(x, z, 0.49)) place(companion, x, z);
  else place(companion, P.x, P.z);
  followClock = 0;
}
function reward(n) {
  if (!buddy()) return;
  let p = buddy(),
    was = stage(p),
    lv = level(p);
  p.xp = min(225, p.xp + n);
  if (stage(p) > was) {
    equip(active, true);
    celebrate(p, true);
  } else if (level(p) > lv) flash(nameOf(p) + ' reached level ' + level(p) + '!');
  else if (lv < 10) flash(nameOf(p) + '  +' + n + ' XP');
  save();
}
const mobs = [],
  fx = [],
  projectiles = [],
  rings = new T.RingGeometry(0.93, 1, 44);
const cursor = shape(scene, rings, glow(0xffdf47), 0, 0, 0, 0.8, 0.8, 1, -PI / 2);
cursor.visible = false;
cursor.castShadow = false;
function burst(p, c, n = 10) {
  if (preferences.reduced) return;
  let color = glow(c);
  for (let i = 0; i < n; i++) {
    let g = shape(scene, 'gem', color, p.x, p.y + 0.74, p.z, 0.06, 0.142, 0.06);
    g.castShadow = false;
    fx.push({ g, x: range(-3, 3), y: range(1, 5), z: range(-3, 3), life: 0.59 });
  }
}
function shoot(a, b, c, cb) {
  let g = ball(scene, glow(c), a.x, a.y + 1, a.z, 0.167);
  g.castShadow = false;
  projectiles.push({ g, b, cb, life: 0.34, from: g.position.clone() });
}
function effects(dt) {
  for (let f of fx) {
    let p = f.g.position;
    p.x += dt * f.x;
    p.y += dt * f.y;
    p.z += dt * f.z;
    f.y -= dt * 11;
    f.g.rotation.z += dt * 6;
    f.g.scale.multiplyScalar(1 - dt * 2);
    if ((f.life -= dt) <= 0) {
      scene.remove(f.g);
      f.g.material.dispose();
    }
  }
  for (let f of projectiles) {
    f.life -= dt;
    let u = min(1, 1 - f.life / 0.34);
    f.g.position.lerpVectors(f.from, f.b, u);
    f.g.position.y += u + sin(u * PI) * 0.37;
    if (u >= 1) {
      scene.remove(f.g);
      f.g.material.dispose();
      f.cb();
    }
  }
  for (let list of [fx, projectiles])
    for (let i = list.length - 1; i >= 0; i--) if (list[i].life <= 0) list.splice(i, 1);
}
function spawn(id, x, z, boss = -1, model = null) {
  let g =
    model ??
    (boss < 0
      ? makePet(id)
      : region
        ? beast((region - 1) * 2 + boss)
        : creatureInstance('guardian' + boss, () => makeBoss(boss)));
  scene.add(g);
  place(g, x, z);
  const maxHP = boss === 0 ? 255 + region * 48 : boss === 1 ? 478 + region * 50 : 62 + id * 9;
  let o = {
    id,
    g,
    p: g.position,
    x,
    z,
    hp: maxHP,
    maxHP,
    boss,
    name: boss < 0 ? families[id].names[0] : guarded[boss].name,
    phase: rand() * 8,
    alert: false,
    clock: 1.55,
    hit: 0,
    weak: false,
    dead: false,
    wind: 0,
  };
  g.rotation.y = PI * 0.14;
  g.userData.mobIndex = mobs.length;
  mobs.push(o);
  if (boss >= 0) {
    o.warn = shape(scene, rings, glow(0xff5322), x, g.position.y + 0.1, z, 4.7, 4.7, 1, -PI / 2);
    o.warn.castShadow = false;
    o.warn.visible = false;
  }
  return o;
}
function spawnWorld() {
  arrangeDens();
  for (let d of dens)
    if (!helped(d.i)) {
      let pet = spawn(
        d.i,
        d.x + 1.42 * cos(d.g.rotation.y) + 0.65 * sin(d.g.rotation.y),
        d.z - 1.42 * sin(d.g.rotation.y) + 0.65 * cos(d.g.rotation.y),
      );
      pet.home = d;
    }
  spawnPatrols();
}
function face(g, p) {
  g.rotation.y = atan2(p.x - g.position.x, p.z - g.position.z);
}
function nearTarget() {
  const o = activeEncounter();
  return o && dist(P, o.p) <= 12 ? o : null;
}
function hurt(o, n, auto = false) {
  if (o.dead || o.weak) return;
  o.alert = true;
  o.hit = 0.23;
  o.hp -= n;
  burst(o.p, auto ? 0x83ffdd : 0xffe662, 6);
  if (o.foe) {
    if (o.hp <= 0) {
      killMob(o);
      wood += 1;
      stone += 1;
      reward(20);
      save();
      flash(o.name + ' scattered!  +1 wood and stone');
    }
    return;
  }
  if (o.boss < 0 && o.hp <= o.maxHP * 0.29) {
    o.weak = true;
    o.hp = max(1, o.hp);
    o.alert = false;
    o.wind = 0;
    sticky = o;
    if (buddy()) reward(14);
    flash('Weakened! Use Catch');
    tone(692);
  } else if (o.hp <= 0) {
    wins[o.boss] = true;
    killMob(o);
    reward(o.boss === 0 ? 65 : 90);
    save();
    flash(o.name + ' defeated!', 3);
    if (wins.every(Boolean)) victory();
    else tone(1050);
  }
}
function killMob(o) {
  o.dead = true;
  scene.remove(o.g);
  if (o.warn) {
    scene.remove(o.warn);
    o.warn.material.dispose();
    o.warn = null;
  }
  o.returnAt = Infinity;
  if (target === o) target = null;
  if (sticky === o) sticky = null;
  burst(o.p, 0xffd132, 25);
}
function attack(special = false) {
  if (mode !== 'play' || !inCombat()) return;
  stopWalk();
  if (special && !buddy()) return flash('Meet a companion first');
  if (special ? specialClock > 0 : attackClock > 0) return;
  let o = target || nearTarget();
  if (!o) return flash('Meet a friend or visit a guardian bell first.');
  if (o.weak) return flash('Ready to catch!');
  if (special) {
    specialClock = 4;
    flash(power(buddy()) + '!');
    face(companion, o.p);
  } else {
    swing = 0.36;
    attackClock = 0.48;
    face(player, o.p);
  }
  sticky = o;
  let n = special ? 24 + level(buddy()) * 4 : 18;
  shoot(special ? companion.position : P, o.p, special ? families[buddy().id].light : 0xffcf4b, () =>
    hurt(o, n, special),
  );
  tone(special ? 550 : 280);
}
function capture() {
  if (mode !== 'play' || !inCombat()) return;
  let o = target || nearTarget();
  stopWalk();
  if (!o || !o.weak) return flash('Weaken a wild creature first');
  if (dist(P, o.p) > 12) return flash('Move closer to catch');
  if (o.capturing) return;
  o.capturing = true;
  sticky = o;
  tone(745);
  shoot(P, o.p, 0x71fff2, () => {
    kindness |= 1 << (region * 3 + o.id);
    removeWild(o);
    burst(o.p, 0xffdb53);
    let index = roster.findIndex((v) => v.id === o.id);
    if (index < 0) {
      roster.push({ id: o.id, xp: 0 });
      if (!companion) equip(0);
      celebrate(roster.at(-1), false);
      if (active !== roster.length - 1) reward(25);
    } else reward(32);
    if (index >= 0) tone(940);
    save();
  });
}
function dodgeRoll() {
  if (air) return;
  if (dodgeClock <= 0) {
    dodge = 0.32;
    invul = 0.52;
    dodgeClock = 1.15;
    tone(160);
  }
}
function hitPlayer(o) {
  stopWalk();
  if (invul > 0 || air > 1.3) return;
  hp = max(0, hp - (o.boss === 1 ? 24 : o.boss === 0 ? 17 : 8));
  damageTime = gameTime;
  invul = 0.6;
  dirty = true;
  if (!preferences.reduced) $('hurt').animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420 });
  tone(105);
  if (hp <= 0) {
    hp = maxHP();
    rescue();
    flash('Back to safety! Your progress is safe.', 3);
    save();
  }
}
function rescue() {
  training = 0;
  stopWalk();
  landFlight();
  for (let f of projectiles) {
    scene.remove(f.g);
    f.g.material.dispose();
  }
  projectiles.length = 0;
  for (let o of mobs) o.capturing = false;
  for (let i = 0; i < 200; i++) {
    let x = i ? cos(i) * sqrt(i) : 0,
      z = 38 + (i ? sin(i) * sqrt(i) : 0);
    if (free(x, z)) {
      place(player, x, z);
      break;
    }
  }
  yaw = 0;
  pitch = 0.2;
  target = sticky = null;
  for (let o of mobs) if (!o.dead) endEncounter(o);
  if (companion) place(companion, P.x, P.z);
}
function stepMobs(dt) {
  target = nearTarget();
  cursor.visible = !!target;
  for (let o of mobs) {
    let { g, p, id, boss } = o,
      isBoss = boss >= 0;
    if (o.dead) continue;
    let d = dist(p, P),
      a = gameTime + o.phase;
    if ((o.alert || o.weak) && d > 12 && !o.capturing) {
      endEncounter(o);
      flash('Back on the trail.');
    }
    if (isBoss && !o.alert) {
      g.visible = false;
      continue;
    }
    g.visible = d < 25;
    if (!g.visible) continue;
    o.clock -= dt;
    o.hit = max(0, o.hit - dt);
    let walking = 0;
    if (o.alert && !o.weak) {
      face(g, P);
      let reach = isBoss ? (boss === 1 || region === 2 ? 8.2 : 4.7) : 2.55;
      if (o.wind > 0) {
        if ((o.wind -= dt) <= 0) {
          if (isBoss) resolveStrike(o);
          else {
            if (d <= reach + 0.5) hitPlayer(o);
            o.clock = 1.65;
            burst(p, 0xff8953, 10);
          }
        }
      } else if (d > reach - 0.7) {
        let speed = ((isBoss ? 2.45 : 2.16) * dt) / d;
        walking = 1;
        move(g, (P.x - p.x) * speed, (P.z - p.z) * speed, isBoss ? 0.72 : 0.37);
      } else if (o.clock <= 0) {
        if (isBoss) bossZone(o);
        else o.wind = 0.54;
      }
    } else if (!isBoss && !o.weak) {
      if (o.home) {
        const deck = o.home.g.position;
        p.y = max(ground(p.x, p.z), deck.y);
        if (d < 9) face(g, P);
        else g.rotation.y = o.home.g.rotation.y + sin(a * 0.74) * 0.37;
      } else if (d < 9) face(g, P);
      else if (sin(a * 0.86) > 0.08) {
        g.rotation.y = atan2(o.x - p.x + sin(a * 0.55) * 1.6, o.z - p.z + cos(a * 0.55) * 1.6);
        move(g, sin(g.rotation.y) * dt * 0.62, cos(g.rotation.y) * dt * 0.62);
        walking = 1;
      }
    }
    let k = o.hit > 0 ? 0.83 : o.wind > 0 ? 1.13 : o.weak ? 0.66 : 1;
    if (isBoss) {
      if (region) animateBeast(o, a, k);
      else bossPose(o, a, k);
      o.warn.visible = o.wind > 0;
    } else if (o.foe) {
      animateBeast(o, a, k);
      o.g.scale.multiplyScalar(0.395);
    } else {
      petPose(g, a, walking, id);
      g.scale.y = 0.78 * k;
      g.rotation.z = o.weak ? 0.16 * sin(a * 8) : o.wind > 0 ? 0.1 * sin(a * 39) : 0;
    }
  }
  if (sticky?.alert && !sticky.dead && dist(P, sticky.p) < 11) target = sticky;
  if (target) {
    let v = target.p;
    cursor.position.set(v.x, v.y + 0.105, v.z);
    cursor.material.color.setHex(target.weak ? 0x58ffdc : 0xffe867);
    cursor.scale.setScalar(target.boss >= 0 ? 1.9 : 0.76);
  }
  if (!companion) return;
  if (training > 0) {
    drill(dt);
    return;
  }
  let p = companion.position,
    b = buddy(),
    gap = 1.38 + stage(b) * 0.35,
    x = P.x + cos(yaw) * gap - sin(yaw) * 0.45,
    z = P.z + sin(yaw) * gap + cos(yaw) * 0.45;
  let d = hypot(x - p.x, z - p.z);
  if (d > 0.34) {
    let s = min(dt * 8, (dt * 9) / d);
    move(companion, (x - p.x) * s, (z - p.z) * s, 0.42);
  }
  if (dist(p, P) > 4) {
    followClock += dt;
    if (followClock > 1.1) {
      place(companion, P.x, P.z);
      followClock = 0;
    }
  } else followClock = 0;
  let prey =
    target?.alert && dist(target.p, P) < 10
      ? target
      : mobs.find((o) => o.alert && !o.weak && !o.dead && dist(o.p, P) < 10);
  face(companion, prey ? prey.p : P);
  petPose(companion, t, min(1, d * 0.67), b.id);
  rewardPose(b);
  if (prey && gameTime > (companion.userData.next || 0)) {
    companion.userData.next = gameTime + 1.6;
    let n = 6 + level(b);
    shoot(p, prey.p, families[b.id].light, () => hurt(prey, n, true));
  }
}

// Resource gathering and free placement
const plans = [
  { name: 'Training ring', w: 6, s: 3, x: 1.75, z: 1.75, h: 1.2, icon: 'target' },
  { name: 'House', w: 8, s: 4, x: 1.7, z: 1.47, h: 4.15, icon: 'home' },
  { name: 'Wall', w: 3, s: 1, x: 1.46, z: 0.18, h: 1.52, icon: 'wall' },
  { name: 'Lantern', w: 1, s: 1, x: 0.29, z: 0.29, h: 2.1, icon: 'sun' },
];
let ghost = null,
  placing = null,
  moving = null,
  valid = '',
  gatherClock = 0;
const blueprints = [];
function model(type) {
  if (blueprints[type]) return blueprints[type].clone();
  let g = group(scene),
    timber = 0x8e492c,
    plank = 0xdb8746,
    light = 0xffc475;
  if (type === 0) {
    shape(g, 'pole', timber, 0, -0.116, 0, 1.8, 0.46, 1.8);
    shape(g, 'pole', light, 0, 0.117, 0, 1.65, 0.065, 1.65);
    shape(g, 'ring', 0xf36637, 0, 0.17, 0, 0.97, 0.97, 0.45, PI / 2);
    for (let i = 0; i < 8; i++) {
      let a = (TAU * i) / 8;
      shape(g, 'pole', timber, 1.65 * cos(a), 0.25, 1.65 * sin(a), 0.129, 1, 0.129);
    }
    rod(g, timber, [0, 0, -1.23], [0, 1.4, -1.23], 0.101);
    for (let i = 0; i < 3; i++)
      shape(
        g,
        'pole',
        i === 1 ? 0xffefb8 : 0xe2411d,
        0,
        1,
        -1.21 + i * 0.075,
        0.493 - i * 0.157,
        0.12,
        0.493 - i * 0.157,
        PI / 2,
      );
  } else if (type === 1) {
    box(g, 0x899096, 0, -0.22, 0, 3.37, 0.79, 2.96);
    for (let j = 0; j < 7; j++) box(g, j % 2 ? plank : light, 0, 0.29 + j * 0.285, 0, 3.14, 0.29, 2.77);
    for (let i of [-1, 1]) {
      for (let j of [-1, 1]) box(g, timber, 1.49 * i, 1, 1.35 * j, 0.22, 2.39, 0.23);
      box(g, timber, i * 0.997, 1.25, 1.383, 0.704, 0.774, 0.142);
      box(g, 0x91e5ff, i * 0.997, 1.25, 1.46, 0.57, 0.6, 0.05);
      box(g, timber, i * 0.997, 1.25, 1.5, 0.05, 0.6, 0.045);
    }
    box(g, timber, 0, 0.886, 1.365, 0.853, 1.47, 0.19);
    ball(g, 0xffcb50, 0.27, 0.87, 1.484, 0.075);
  } else if (type === 2) {
    for (let i = -4; i <= 4; i++) {
      let x = i * 0.316;
      box(g, i % 2 ? light : plank, x, 0.55, 0, 0.307, 1.65, 0.18);
      cone(g, plank, x, 1.45, 0, 0.187, 0.3, 0.139);
    }
    for (let y of [0.36, 1.05]) box(g, timber, 0, y, 0.12, 2.91, 0.132, 0.11);
  } else {
    shape(g, 'pole', timber, 0, 0.744, 0, 0.101, 2.11, 0.101);
    box(g, 0xffec6c, 0, 1.773, 0, 0.423, 0.534, 0.417);
    cone(g, 0xd94722, 0, 2.2, 0, 0.48, 0.41, 0.474);
    rock(g, 0x627287, 0, 0, 0, 0.375, 0.264, 0.378);
  }
  craftDetails(g, type);
  scene.remove(g);
  fuse(g);
  blueprints[type] = g;
  return g.clone();
}
function axis(o) {
  let p = plans[o.type];
  return o.a % 2 ? [p.z, p.x] : [p.x, p.z];
}
function solid(o, x, z, r) {
  if (o.type === 0) return false;
  let [w, d] = axis(o);
  return abs(o.x - x) < w + r && abs(o.z - z) < d + r;
}
function construct(item) {
  let g = model(item.type);
  scene.add(g);
  place(g, item.x, item.z);
  g.rotation.y = (item.a * PI) / 2;
  let o = { ...item, g, height: plans[item.type].h, y: g.position.y };
  structures.push(o);
  walkGrid = null;
  return o;
}
function allowed(o) {
  let [w, d] = axis(o),
    { x, z } = o,
    y = ground(x, z);
  if (dist(o, P) > 13) return 'Place it closer to you';
  if (abs(x - P.x) < w + 0.38 && abs(z - P.z) < d + 0.38) return 'Move it away from your feet';
  for (let i of [-1, 0, 1])
    for (let j of [-1, 0, 1]) {
      let a = x + i * w,
        b = z + j * d;
      if (shore(a, b) < 3.15) return 'Choose dry land';
      if (abs(ground(a, b) - y) > 0.58) return 'Find flatter ground';
    }
  for (let q of [
    ...blockers,
    ...dens.map((d) => ({ ...d, r: 2.1 })),
    ...guarded.map((d) => ({ ...d, r: 2.6 })),
  ])
    if (hypot(max(0, abs(q.x - x) - w), max(0, abs(q.z - z) - d)) < q.r)
      return !q.type || q.type === 'landmark'
        ? 'Keep the landmark clear'
        : 'Choose a spot away from trees and rocks';
  for (let q of structures) {
    if (q === moving) continue;
    let [u, v] = axis(q);
    if (abs(q.x - x) < w + u && abs(q.z - z) < d + v) return 'Buildings overlap';
  }
  for (let mob of mobs)
    if (!mob.dead && abs(mob.p.x - x) < w + 0.41 && abs(mob.p.z - z) < d + 0.41)
      return 'A creature is in the way';
  return '';
}
function nearest(list, limit, filter = () => true) {
  let pick = null;
  for (let item of list) {
    let d = dist(item, P);
    if (d < limit && filter(item)) {
      limit = d;
      pick = item;
    }
  }
  return pick;
}
function resourceInReach() {
  // Prefer the material named in the current goal when a tree and stone overlap.
  let requested = tracked(goals()).point;
  if (requested?.kind && dist(requested, P) <= 4.35) return requested;
  return nearest(resources, 4.35);
}
function gather() {
  if (gameTime < gatherClock) return;
  let v = resourceInReach();
  if (!v) {
    let q = nearest(resources, 100);
    if (q) focusOn(q);
    return flash('Approach a tree or boulder');
  }
  v.kind === 'wood' ? (wood += 3) : (stone += 2);
  burst(new V(v.x, ground(v.x, v.z), v.z), v.kind === 'wood' ? 0xcf8240 : 0xc2d6e5);
  face(player, v);
  swing = 0.36;
  gatherClock = gameTime + 0.61;
  flash(v.kind === 'wood' ? '+3 wood' : '+2 stone');
  tone(188);
  save();
}
function focusOn(v) {
  yaw = atan2(v.x - P.x, P.z - v.z);
  pitch = 0.24;
}
function beginBuild(type, item = null) {
  let p = plans[type];
  if (!item && (wood < p.w || stone < p.s)) return flash('Gather more wood and stone');
  moving = item;
  if (item) item.g.visible = false;
  placing = {
    type,
    a: item?.a || 0,
    x: item ? item.x : P.x + sin(yaw) * 3.3,
    z: item ? item.z : P.z - cos(yaw) * 3.3,
  };
  // Suggest open ground first, while keeping the preview freely movable.
  if (!item && type === 1) placing.a = (Math.round(yaw / (PI / 2)) + 4) % 4;
  if (!item && allowed(placing)) {
    let best = Infinity,
      spot = placing;
    for (let i = 0; i < 620; i++) {
      let a = yaw + i * 2.39996323,
        r = 2.35 + sqrt(i / 620) * 10.4;
      let test = { type, a: placing.a, x: P.x + sin(a) * r, z: P.z - cos(a) * r };
      let cost = dist(test, placing);
      if (cost < best && !allowed(test)) {
        best = cost;
        spot = test;
      }
    }
    placing = spot;
  }
  if (!allowed(placing)) {
    yaw = atan2(placing.x - P.x, P.z - placing.z);
  }
  ghost = model(type);
  ghost.children[0].renderOrder = 5;
  ghost.children[0].material = new T.MeshLambertMaterial({
    vertexColors: true,
    transparent: true,
    opacity: 0.84,
  });
  scene.add(ghost);
  showFootprint();
  switchMode('place');
  label('blueprint', p.name + (item ? ' · Moving' : ' · ' + p.w + ' wood, ' + p.s + ' stone'));
  preview();
}
function preview() {
  valid = allowed(placing);
  place(ghost, placing.x, placing.z);
  ghost.rotation.y = (placing.a * PI) / 2;
  ghost.children[0].material.emissive.setHex(valid ? 0xc22216 : 0x043f30);
  outlineMat.color.setHex(valid ? 0xff403f : 0x52ffbf);
  $('reason').textContent = valid || 'Ready to place';
  $('reason').classList.toggle('blocked', !!valid);
  $('put').disabled = !!valid;
}
const raycaster = new T.Raycaster();
function aimGround(e) {
  raycaster.setFromCamera({ x: (e.x / innerWidth) * 2 - 1, y: 1 - (e.y / innerHeight) * 2 }, camera);
  let hit = raycaster.intersectObject(land, false)[0];
  if (hit) {
    placing.x = hit.point.x;
    placing.z = hit.point.z;
    preview();
  }
}
function endBuild(confirm) {
  if (confirm && allowed(placing)) return;
  let p = plans[placing.type];
  if (confirm) {
    if (!moving) {
      wood -= p.w;
      stone -= p.s;
      shoppingFor = -1;
    } else removeStructure(moving);
    construct(placing);
    burst(ghost.position, 0xffc73c);
    tone(525);
    save();
  } else if (moving) moving.g.visible = true;
  ghost.children[0].material.dispose();
  scene.remove(ghost);
  moving = placing = ghost = null;
  switchMode('play');
}
function removeStructure(o) {
  walkGrid = null;
  structures.splice(structures.indexOf(o), 1);
  scene.remove(o.g);
}
function recycle(o) {
  let p = plans[o.type];
  wood += p.w;
  stone += p.s;
  removeStructure(o);
  save();
  switchMode('play');
  flash('Materials returned');
}

let ringAt = null;
function train() {
  if (inCombat() || air) return;
  if (!buddy()) return flash('Meet a friend to train');
  if (level(buddy()) === 10) return flash('Your companion is fully evolved!');
  let ring = nearest(structures, 4, (o) => !o.type);
  if (!ring) return flash('Stand near a training ring');
  if (training > 0) {
    if (!cheered && dist(P, ringAt) <= 5) {
      cheered = true;
      excitedUntil = t + 0.72;
      burst(companion.position, 0xffd469, 11);
      tone(623);
      flash('Great cheer! +15 bonus XP', 1.25);
    }
    return;
  }
  cheered = false;
  training = 2.3;
  ringAt = ring;
  flash('Training ' + nameOf(buddy()) + ' · Cheer for bonus XP', 1.7);
  tone(440);
}
function drill(dt) {
  if (training <= 0) return;
  if (!structures.includes(ringAt) || dist(P, ringAt) > 5) {
    training = 0;
    flash('Training stopped');
    return;
  }
  let u = 2.3 - training,
    x = ringAt.x + cos(u * 5.5) * 0.8,
    z = ringAt.z + sin(u * 5.5) * 0.8;
  companion.position.set(x, ringAt.y + 0.18 + abs(sin(u * 8)) * 0.5, z);
  face(companion, ringAt);
  petPose(companion, t, 1, buddy().id);
  if ((training -= dt) <= 0) {
    burst(companion.position, 0xffcf2b, 16);
    let prior = stage(buddy());
    reward(cheered ? 50 : 35);
    if (stage(buddy()) === prior) tone(725);
  }
}
