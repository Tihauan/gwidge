'use strict';

// The map, journal and compass share progress and selected objectives.
let tracking = saved?.tracking || 'auto',
  selection = null,
  walking = false,
  walkGrid = null,
  path = [],
  destination = null;
const goalNames = [
  'Meet a friend',
  'Training camp',
  'First evolution',
  'Cave bell',
  'Final evolution',
  'Summit bell',
  'Light the beacons',
  'Find the caches',
  'Complete the team',
];
const atlasSites = [...sites, ...guarded, spawnPoint];
function goals() {
  if (region) return frontierGoals();
  let team = played ? roster : saved?.roster || [],
    built = played ? structures : saved?.buildings || [],
    bosses = played ? wins : saved?.wins || wins;
  let ring = nearest(built, Infinity, (o) => o.type === 0),
    best = max(0, ...team.map(level)),
    light = litCount(),
    taken = chests.filter(found).length;
  let haveWood = played ? wood : saved?.wood || 0,
    haveStone = played ? stone : saved?.stone || 0;
  let need = haveWood < 6 ? 'wood' : haveStone < 3 ? 'stone' : null;
  const wild = (unseen) =>
    nearest(dens, Infinity, (d) => !helped(d.i) && (!unseen || !team.some((v) => v.id === d.i)));
  const next = wild(true) || wild(false);
  let activeLevel = played && buddy() ? level(buddy()) : best;
  let list = [
    [
      team.length > 0,
      'Visit a paw mark and offer to help. You can also choose a friendly battle.',
      next,
      next ? 'Visit ' + next.name : 'Meet a friend',
    ],
    [
      !!ring,
      need
        ? 'Gather 6 wood and 3 stone, then build a training ring.'
        : 'Choose Build and place a training ring on level ground.',
      need ? nearest(resources, Infinity, (v) => v.kind === need) : null,
      need
        ? 'Gather ' + need + ' · ' + (need === 'wood' ? haveWood + '/6' : haveStone + '/3')
        : 'Build a training ring',
    ],
    [
      best >= 5,
      'Train at a ring or fight until a companion reaches level 5.',
      ring || wild(false),
      'Train to level 5 · ' + activeLevel + '/5',
    ],
    [
      bosses[0],
      'Light one beacon, then ring the cave bell. Or choose to battle Cragroot.',
      guarded[0],
      'Visit the cave bell',
    ],
    [
      best >= 10,
      'Reach level 10 to unlock a companion’s final form.',
      ring || wild(false),
      'Train to level 10 · ' + activeLevel + '/10',
    ],
    [
      bosses[1],
      'Light two beacons, then ring the bell at Cloudpeak. You can challenge Stormtalon too.',
      guarded[1],
      'Visit the summit bell',
    ],
    [
      light === 3,
      'Light each beacon to unlock fast travel and gain 10 max health.',
      nearest(beacons, Infinity, (s) => !found(s)),
      'Light the beacons · ' + light + '/3',
    ],
    [
      taken === 3,
      'Open each gold chest to collect 6 wood and 3 stone.',
      nearest(chests, Infinity, (s) => !found(s)),
      'Find the caches · ' + taken + '/3',
    ],
    [
      team.length === 3,
      'Help Budkin, Cinderkit and Dewbit at the three paw marks.',
      next,
      'Meet all three · ' + team.length + '/3',
    ],
  ];
  return list.map(([done, hint, point, short], i) => ({
    key: 'g' + i,
    name: goalNames[i],
    hint,
    done,
    point,
    short,
  }));
}
function siteGoal(i) {
  if (i >= 9) return denGoal(i - 9);
  let s = atlasSites[i],
    beacon = i < 3,
    cache = i >= 3 && i < 6,
    boss = i === 6 || i === 7,
    lit = beacon && found(s);
  let hint = beacon
    ? lit
      ? 'Beacon lit. Travel here from anywhere outside battle.'
      : 'Light the beacon to unlock fast travel and gain 10 max health.'
    : cache
      ? found(s)
        ? 'You opened this chest.'
        : region
          ? 'Solve the number lock and copy the gem pattern for a rare keepsake.'
          : 'Open the chest for 6 wood and 3 stone.'
      : boss
        ? region
          ? 'Light ' +
            (i - 5) +
            ' beacon' +
            (i === 6 ? '' : 's') +
            ' and ring the bell, or choose a battle.'
          : goals()[i === 6 ? 3 : 5].hint
        : 'Travel back to your starting beach.';
  return {
    key: 's' + i,
    name: s.name,
    short: s.name,
    point: s,
    hint,
    travel: lit || i === 8,
    done: boss ? (played ? wins : saved?.wins || wins)[i - 6] : cache && found(s),
  };
}
function tracked(list) {
  if (shoppingFor >= 0 && played && mode === 'play') return supplies();
  let current =
    tracking[0] === 's' && atlasSites[+tracking.slice(1)]
      ? siteGoal(+tracking.slice(1))
      : list.find((g) => g.key === tracking);
  if (current?.key[0] === 's' && current.travel && dist(P, current.point) < 3.4) current = null;
  if (current && !current.done) return current;
  tracking = 'auto';
  return (
    (region ? list : [0, 6, 7, 8, 3, 5, 1, 2, 4].map((i) => list[i])).find((g) => !g.done) || {
      key: 'all',
      name: 'Island champion',
      short: 'All goals complete!',
      done: true,
    }
  );
}
// Use a grid of safe standing positions. Rebuild only after construction changes.
const N = 145,
  cell = 0.75,
  worldPos = (k) => ({ x: ((k % N) - 72) * cell, z: (floor(k / N) - 72) * cell });
function findTrail(goal) {
  if (!goal) return [];
  if (!walkGrid) {
    walkGrid = new Uint8Array(N * N);
    for (let k = 0; k < walkGrid.length; k++) {
      let q = worldPos(k);
      walkGrid[k] = free(q.x, q.z, 0.49) ? 1 : 0;
    }
  }
  let from = -1,
    best = 2.3;
  for (let k = 0; k < walkGrid.length; k++)
    if (walkGrid[k]) {
      let v = worldPos(k),
        d = dist(P, v);
      if (d < best) {
        best = d;
        from = k;
      }
    }
  if (from < 0) return [];
  let prev = new Int32Array(N * N).fill(-1),
    queue = [from],
    end = from,
    close = Infinity;
  prev[from] = from;
  for (let n = 0; n < queue.length; n++) {
    let k = queue[n],
      d = dist(worldPos(k), goal);
    if (d < close) {
      end = k;
      close = d;
      if (d < 0.58) break;
    }
    for (let step of [1, -1, N, -N, N + 1, N - 1, -N + 1, -N - 1]) {
      let key = k + step;
      if (prev[key] !== -1 || !walkGrid[key]) continue;
      if (abs(step) > 1 && abs(step) !== N) {
        let z = Math.sign(step) * N;
        if (!walkGrid[k + z] || !walkGrid[k + step - z]) continue;
      }
      prev[key] = k;
      queue.push(key);
    }
  }
  if (close > 3.1) return [];
  let route = [];
  for (let j = end; j !== from; j = prev[j]) route.push(worldPos(j));
  route.push(worldPos(from));
  return route.reverse();
}
function stopWalk() {
  walking = false;
  path = [];
  destination = null;
}
function arrive() {
  let q = destination?.point;
  stopWalk();
  if (q) {
    focusOn(q);
    if (sites.includes(q)) {
      pitch = 0.46;
      yaw -= 0.33;
    }
  }
  if (q?.kind) flash('Use Gather to collect ' + q.kind);
}
function inCombat() {
  return !!activeEncounter();
}
function beginWalk() {
  if (air) return flash('Land before starting a trail.');
  let g = tracked(goals());
  if (!g.point) return flash(g.done ? 'All goals complete!' : g.hint);
  if (inCombat()) return flash('Finish the battle or move away first');
  path = findTrail(g.point);
  if (!path.length) return flash('Path blocked. Move to open ground or move a wall.');
  let boss = guarded.includes(g.point),
    wild = mobs.some((o) => o.p === g.point);
  destination = { point: g.point, reach: boss ? 4 : dens.includes(g.point) ? 3.4 : wild ? 4.7 : 2.55 };
  walking = true;
  training = 0;
  pitch = 0.33;
  sticky = null;
}
function followPath(dt) {
  if (!destination || inCombat()) {
    let danger = mobs.find((o) => o.alert && !o.dead && dist(o.p, P) < 10);
    if (danger) {
      sticky = danger;
      focusOn(danger.p);
      flash(danger.name + ' is guarding the trail!', 2);
    }
    stopWalk();
    return;
  }
  if (dist(P, destination.point) <= destination.reach) {
    arrive();
    return;
  }
  while (path.length && dist(P, path[0]) < 0.13) path.shift();
  if (!path.length) {
    arrive();
    return;
  }
  let p = path[0],
    x = p.x - P.x,
    z = p.z - P.z,
    k = min(1, (dt * 6.8) / hypot(x, z));
  let look = path[min(path.length - 1, 4)],
    change = atan2(look.x - P.x, P.z - look.z) - yaw;
  yaw += atan2(sin(change), cos(change)) * min(1, dt * 9);
  player.rotation.y = PI - yaw;
  if (!move(player, x * k, z * k)) {
    stopWalk();
    flash('Move around the obstacle, then try again');
  }
}
function fastTravel() {
  shoppingFor = -1;
  if (!selection?.travel) return;
  let v = selection.point;
  if (!played) startGame();
  if (inCombat()) return flash('Move away from enemies before travelling.');
  let spot = null;
  for (let j = 0; j < 90; j++) {
    let r = (v === spawnPoint ? 0 : 1.75) + j * 0.048;
    let x = v.x + sin(j * 2.4) * r,
      z = v.z + cos(j * 2.4) * r;
    if (free(x, z, 0.55)) {
      spot = { x, z };
      break;
    }
  }
  if (!spot) return flash('The landing is blocked by buildings.');
  rescue();
  place(player, spot.x, spot.z);
  if (companion) place(companion, spot.x, spot.z);
  if (v !== spawnPoint) {
    focusOn(v);
    pitch = 0.54;
  }
  tracking = 'auto';
  switchMode('play');
  burst(P, 0x68fff4, 24);
  flash(v.name);
  save();
}
function setTrail(walk) {
  shoppingFor = -1;
  if (!selection) return;
  if (!played) startGame();
  else switchMode('play');
  tracking = selection.key;
  save();
  if (walk) beginWalk();
}
// The crown stays unlocked even if the player later recycles the ring.
let crowned = !!saved?.crowned;
const crown = group(head, 0, 0.51, 0);
shape(crown, 'pole', 0xffbe13, 0, 0, 0, 0.418, 0.164, 0.418);
for (let i = 0; i < 8; i++) {
  const a = (i * PI) / 4,
    x = 0.361 * cos(a),
    z = 0.361 * sin(a);
  cone(crown, 0xffd322, x, 0.146, z, 0.149, 0.33, 0.15);
  ball(crown, i % 2 ? 0xff9632 : 0x00dfbc, x, 0.311, z, 0.058);
}
fuse(crown);
crown.visible = crowned;
function awardCrown() {
  crowned = true;
  crown.visible = true;
  burst(P, 0xffda28, 54);
  tone(1030);
  flash('All 9 goals complete! You earned the Island Crown.', 5);
}
function navigationHUD() {
  let list = goals(),
    g = tracked(list),
    q = g.point,
    site = nearSite(),
    area = nearest(beacons, 6);
  label('goalHead', 'Map & goals  ·  ' + list.filter((v) => v.done).length + '/' + list.length);
  label('objective', g.short);
  if (area) label('area', area.name);
  $('interact').hidden = !site;
  if (site)
    label('interact', (site.gem ? 'Light beacon' : region ? 'Solve lock' : 'Open chest') + '  ·  X');
  $('navigate').hidden =
    inCombat() ||
    (!walking &&
      (!q ||
        dist(P, q) <
          (sites.includes(q) ? 3.4 : guarded.includes(q) ? 5.25 : dens.includes(q) ? 4.35 : 2.4)));
  if (q || walking) {
    let target = walking ? destination.point : q;
    let delta = atan2(target.x - P.x, P.z - target.z) - yaw;
    $('bearing').style.transform = 'rotate(' + (delta - PI / 2) + 'rad)';
    label('distance', (walking ? 'Stop' : 'Walk') + '  ·  ' + Math.ceil(dist(P, target)) + ' m');
  }
}
