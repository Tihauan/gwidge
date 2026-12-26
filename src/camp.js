'use strict';

// Intersect the actual sight line with a building's footprint, including eaves.
// Keep camera distance steady when the player backs up to a fence or cabin.
function blocksView(item, to) {
  let [w, d] = axis(item),
    edge = item.type === 1 ? 0.43 : 0.19;
  let a = 0,
    b = 1;
  for (let [center, r, from, delta] of [
    [item.x, w + edge, to.x, camera.position.x - to.x],
    [item.z, d + edge, to.z, camera.position.z - to.z],
  ]) {
    if (abs(delta) < 0.00001) {
      if (abs(center - from) > r) return false;
      continue;
    }
    let l = (center - r - from) / delta,
      h = (center + r - from) / delta;
    a = max(a, min(l, h));
    b = min(b, max(l, h));
    if (a > b) return false;
  }
  const y = mix(to.y, camera.position.y, camera.position.y > to.y ? a : b);
  return y < item.y + item.height + 0.2;
}
const cutawayMaterial = new T.MeshLambertMaterial({
  vertexColors: true,
  transparent: true,
  opacity: 0.115,
  depthWrite: false,
});
function showCamp() {
  const aim = mode === 'visit' ? dens[visit.i].g.position : player.position;
  const focus = new V(aim.x, aim.y + 0.86, aim.z);
  for (let item of structures) {
    let cut = item.type !== 0 && mode !== 'lookout' && mode !== 'fleet' && blocksView(item, focus);
    item.g.children[0].material = cut ? cutawayMaterial : fusedMat;
    item.g.children[0].castShadow = !cut;
  }
}

// A cabin is a permanent landing point. Always prefer a clear doorway and
// check the sides too, since the player can put fences around it.
function goHome(index) {
  const house = structures[index];
  if (!house || house.type !== 1 || air || inCombat())
    return flash('Land and finish your encounter first.');
  for (let k = 0; k < 48; k++) {
    let a = (house.a * PI) / 2 + ((k % 16) * PI) / 8,
      r = 2.5 + 0.72 * floor(k / 16);
    let x = house.x + sin(a) * r,
      z = house.z + cos(a) * r;
    if (!free(x, z, 0.56)) continue;
    shoppingFor = -1;
    rescue();
    place(player, x, z);
    yaw = atan2(house.x - x, z - house.z);
    pitch = 0.74;
    player.rotation.y = PI - yaw;
    if (companion) place(companion, x, z);
    hp = maxHP();
    switchMode('play');
    burst(P, 0xffd950);
    save();
    flash('Home again! Health restored.');
    return;
  }
  flash('Move a wall to clear a way home.');
}
function cabinButtons() {
  const homes = structures.map((o, i) => [o, i]).filter(([o]) => o.type === 1);
  return homes.length
    ? '<h3>Rest at home</h3><div class="stack">' +
        homes
          .map(([o, i], j) =>
            option('cabin-' + i, 'House ' + (j + 1) + ' · ' + Math.ceil(dist(o, P)) + ' m', 'home'),
          )
          .join('') +
        '</div>'
    : '';
}
const functionsOf = [
  'Train and evolve a companion',
  'Rest here or travel home from the Build menu',
  'Mark a boundary around camp',
  'Light up the trail',
];
function recipeTile(p, i) {
  let missing = [];
  if (p.w > wood) missing.push(p.w - wood + ' wood');
  if (p.s > stone) missing.push(p.s - stone + ' stone');
  let ready = !missing.length;
  return tile(
    'new-' + i,
    p.icon,
    p.name + ' · ' + p.w + ' wood, ' + p.s + ' stone',
    ready ? functionsOf[i] : 'Find ' + missing.join(' and '),
    ready,
  );
}
let shoppingFor = -1;
function supplies() {
  const p = plans[shoppingFor];
  if (!p) return null;
  let kind = wood < p.w ? 'wood' : stone < p.s ? 'stone' : null;
  const point = kind ? nearest(resources, Infinity, (o) => o.kind === kind) : null;
  return {
    short: kind
      ? 'Gather ' + kind + ' · ' + (kind === 'wood' ? wood + '/' + p.w : stone + '/' + p.s)
      : 'Ready to build · ' + p.name,
    key: 'materials',
    name: p.name,
    point,
    hint: functionsOf[shoppingFor],
  };
}
function chooseRecipe(i) {
  const p = plans[i];
  if (wood >= p.w && stone >= p.s) {
    shoppingFor = -1;
    beginBuild(i);
    return;
  }
  shoppingFor = i;
  switchMode('play');
  let q = supplies();
  if (q.point && dist(q.point, P) > 4.35) beginWalk();
  else flash('Use Gather for ' + q.point.kind);
}
function nudge(code) {
  const [x, z] =
    { ArrowUp: [0, -1], ArrowDown: [0, 1], ArrowLeft: [-1, 0], ArrowRight: [1, 0] }[code] || [];
  if (x === undefined) return;
  placing.x += (x * cos(yaw) - z * sin(yaw)) * 0.25;
  placing.z += (x * sin(yaw) + z * cos(yaw)) * 0.25;
  preview();
}
function craftDetails(g, type) {
  const brass = 0xffc448,
    beam = 0x613a28,
    roof = 0x196068,
    trim = 0xffdfa1;
  if (type === 0) {
    for (let i = 0; i < 8; i++) {
      let a = (i * PI) / 4;
      shape(g, 'pole', brass, 1.65 * cos(a), 0.73, 1.65 * sin(a), 0.146, 0.089, 0.146);
      if (i === 1 || i === 2) continue;
      for (let j = 0; j < 4; j++) {
        let point = (v) => [
          1.65 * mix(cos(a), cos(a + PI / 4), v),
          0.58 - 0.094 * sin(v * PI),
          1.65 * mix(sin(a), sin(a + PI / 4), v),
        ];
        rod(g, trim, point(j / 4), point((j + 1) / 4), 0.026);
      }
    }
    for (let j = 0; j < 7; j++)
      box(g, 0xbd8749, 0, 0.151, j * 0.4 - 1.2, 2 * sqrt(2.6 - (j * 0.4 - 1.2) ** 2), 0.006, 0.013);
    shape(g, 'ring', brass, 0, 0.17, 0, 0.35, 0.35, 0.13, PI / 2);
  } else if (type === 1) {
    for (let j = 0; j < 6; j++)
      box(g, j % 2 ? 0xc4773e : 0xe69752, 0, 2.29 + j * 0.21, 0, 3.01 - j * 0.49, 0.22, 2.73);
    for (let s of [-1, 1]) {
      let side = group(g, s * 0.914, 2.847, 0);
      side.rotation.z = -s * 0.667;
      box(side, beam, 0, 0, 0, 2.47, 0.16, 3.43);
      for (let row = 0; row < 6; row++)
        for (let col = 0; col < 6; col++) {
          box(
            side,
            [roof, 0x297979, 0x236b71][(row * 5 + col * 2) % 3],
            s * (row * 0.387 - 0.953),
            0.114,
            (col - 2.5) * 0.546,
            0.46,
            0.12,
            0.534,
            0,
            0,
            -s * 0.104,
          );
        }
      for (let j of [-1, 1]) box(side, trim, 0, 0.055, j * 1.72, 2.44, 0.19, 0.078);
      box(g, trim, s * 0.997, 1.25, 1.53, 0.61, 0.056, 0.054);
      box(g, beam, s * 0.997, 0.821, 1.512, 0.94, 0.18, 0.27);
      for (let j = -1; j <= 1; j++) {
        ball(g, 0x408244, s * 0.997 + j * 0.265, 0.936, 1.54, 0.166, 0.12, 0.147);
        ball(g, j ? 0xff7357 : brass, s * 0.997 + j * 0.265, 1.037, 1.608, 0.077);
      }
      box(g, beam, s * 0.451, 1, 1.473, 0.094, 1.673, 0.129);
      box(g, trim, s * 1.585, 1.248, 0, 0.066, 0.86, 1.16);
      box(g, 0x468085, s * 1.621, 1.248, 0, 0.05, 0.704, 0.979);
      box(g, beam, s * 1.66, 1.248, 0, 0.054, 0.76, 0.075);
      box(g, beam, s * 1.66, 1.248, 0, 0.05, 0.068, 1);
    }
    box(g, 0x143948, 0, 3.661, 0, 0.28, 0.229, 3.62);
    box(g, 0x693b32, 0.873, 3.354, -0.57, 0.412, 1.44, 0.426);
    box(g, 0x433044, 0.873, 4.041, -0.57, 0.544, 0.166, 0.55);
    box(g, 0x30717a, 0, 0.921, 1.475, 0.762, 1.477, 0.084);
    ball(g, brass, 0.247, 0.828, 1.544, 0.073);
    box(g, trim, 0, 1.74, 1.492, 1.1, 0.135, 0.234);
    shape(g, 'ring', trim, 0, 2.592, 1.415, 0.307, 0.307, 0.53);
    shape(g, 'pole', 0xffdc69, 0, 2.592, 1.392, 0.285, 0.074, 0.285, PI / 2);
    for (let i = 0; i < 2; i++) box(g, beam, 0, 2.59, 1.448, 0.579, 0.05, 0.04, 0, 0, (i * PI) / 2);
  } else if (type === 2) {
    for (let j = -4; j <= 4; j++)
      for (let h of [0.36, 1.05]) ball(g, 0x554435, j * 0.316, h, 0.18, 0.036);
  } else {
    for (let s of [-1, 1])
      for (let f of [-1, 1]) box(g, beam, s * 0.201, 1.774, f * 0.201, 0.045, 0.597, 0.045);
    box(g, beam, 0, 1.483, 0, 0.545, 0.096, 0.545);
    ball(g, brass, 0, 2.42, 0, 0.074);
  }
}

let cheered = false;
const outlineMat = new T.MeshBasicMaterial({
  color: 0x52ffbf,
  depthTest: false,
  depthWrite: false,
  transparent: true,
});
const outlines = [];
function showFootprint() {
  const { type } = placing;
  if (!outlines[type]) {
    const { x, z } = plans[type],
      shapeGroup = group(scene);
    for (let s of [-1, 1]) {
      box(shapeGroup, outlineMat, x * s, 0.16, 0, 0.052, 0.04, z * 2);
      box(shapeGroup, outlineMat, 0, 0.16, z * s, x * 2, 0.04, 0.052);
      box(shapeGroup, outlineMat, x * s, 0.31, z, 0.069, 0.36, 0.069);
      box(shapeGroup, outlineMat, x * s, 0.31, -z, 0.069, 0.36, 0.069);
      if (type === 1)
        box(shapeGroup, outlineMat, s * 0.192, 0.184, z + 0.354, 0.57, 0.047, 0.093, 0, s * 0.64);
    }
    shapeGroup.children.forEach((b) => {
      b.castShadow = false;
      b.renderOrder = 10;
    });
    scene.remove(shapeGroup);
    outlines[type] = shapeGroup;
  }
  ghost.add(outlines[type]);
}
