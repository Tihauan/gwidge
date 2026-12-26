'use strict';

// Island expeditions. Keep existing v1 saves and derive milestones from play.
const sites = [
  { x: -27, z: 19.5, name: 'Glowcap Grove', color: 0x72ffd3 },
  { x: 28.5, z: 13.5, name: 'Breezy Mill', color: 0xffae33 },
  { x: -17.5, z: -22, name: 'Frostwatch', color: 0x8bc2ff },
  { x: -12, z: 30.5, name: 'Palm cache' },
  { x: -1.65, z: -10.5, name: 'Crystal cache' },
  { x: 37, z: -3, name: 'Coast cache' },
];
const beacons = sites.slice(0, 3),
  chests = sites.slice(3);
let discoveries = (saved?.discoveries | 0) & 63;
const found = (s) => !!(discoveries & (1 << sites.indexOf(s))),
  litCount = () => beacons.filter(found).length,
  maxHP = () => 100 + 10 * litCount();
const spawnPoint = { ...start, name: 'Sunrise Beach' };
const guarded = [
  { x: 0, z: 2, name: 'Cragroot' },
  { x: 6, z: -32, name: 'Stormtalon' },
];
const details = group(scene),
  spinParts = [],
  moths = [];
let windwheel;
function buildLandmarks() {
  // Detailed landmarks stay off the existing path and away from the title scene.
  for (const [i, s] of sites.entries()) {
    let base = group(scene, s.x, ground(s.x, s.z), s.z),
      fixed = group(base);
    s.base = base;
    if (i === 2) fixed.rotation.y = PI / 2;
    obstacle(s.x, s.z, i < 3 ? 0.69 : 0.52, 'landmark', i < 3 ? 1.64 : 1);
    if (i === 1) obstacle(s.x, s.z - 2.35, 1.22, 'landmark', 5.7);
    if (i < 3) {
      for (let j = 0; j < 3; j++)
        shape(
          fixed,
          'pot',
          j === 1 ? 0x4d6379 : 0xe1b76c,
          0,
          0.14 + j * 0.32,
          0,
          1.08 - j * 0.205,
          0.52,
          1.08 - j * 0.205,
        );
      for (let j = 0; j < 8; j++) {
        let a = (PI * j) / 4,
          x = cos(a) * 1.76,
          z = sin(a) * 1.76;
        shape(
          fixed,
          'gem',
          s.color,
          x,
          ground(s.x + x, s.z + z) - base.position.y + 0.1,
          z,
          0.16,
          0.28,
          0.16,
        );
      }
      const jewel = group(base, 0, 1.9, 0);
      s.gem = shape(jewel, 'gem', s.color, 0, 0, 0, 0.48, 0.84, 0.48);
      shape(jewel, 'ring', 0xffd24b, 0, 0, 0, 0.75, 0.75, 0.56, 0.27);
      s.beam = shape(
        base,
        'pole',
        new T.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.26, depthWrite: false }),
        0,
        5,
        0,
        0.17,
        9.5,
        0.17,
      );
      s.beam.castShadow = false;
      spinParts.push(jewel);
      if (i === 0) {
        for (let n = 0; n < 12; n++) {
          let a = 1.96 + n * 0.248,
            r = 2.87 + sin(n) * 0.66,
            x = cos(a) * r,
            z = sin(a) * r,
            h = ground(s.x + x, s.z + z) - base.position.y,
            k = sin(n * 3.5) * 0.66 + 0.98;
          shape(fixed, 'pot', 0xfff0cc, x, h + k * 0.45, z, 0.235 * k, 1.35 * k, 0.235 * k);
          ball(fixed, n % 2 ? 0xe56486 : 0x9d69df, x, h + k, z, 0.68 * k, 0.5 * k, 0.68 * k);
          for (let j = 0; j < 5; j++)
            ball(
              fixed,
              0xffebce,
              x + cos(j * 1.257) * 0.48 * k,
              h + 1.32 * k,
              z + sin(j * 1.257) * 0.48 * k,
              0.118 * k,
            );
        }
      } else if (i === 1) {
        shape(fixed, 'pot', 0xfff1cc, 0, 1.71, -2.35, 1.26, 5.6, 1.26);
        cone(fixed, 0xb74931, 0, 5.2, -2.35, 1.54, 1.92, 1.54);
        for (let j of [1.7, 3.8, 4.42])
          shape(fixed, 'pole', 0x653d35, 0, j, -2.35, j < 2 ? 1.18 : 1.04, 0.18, j < 2 ? 1.18 : 1.04);
        windwheel = group(base, 0, 4.12, -1.03);
        for (let j = 0; j < 4; j++) {
          let blade = group(windwheel);
          blade.rotation.z = (j * PI) / 2;
          box(blade, 0x743c26, 0, 1.55, 0, 0.125, 3.14, 0.13);
          box(blade, 0xffeaab, 0.31, 2.1, 0, 0.54, 1.96, 0.07);
          box(blade, 0xde6548, 0.31, 2.79, 0, 0.55, 0.24, 0.1);
        }
        ball(windwheel, 0xffc235, 0, 0, 0.08, 0.28);
        fuse(windwheel);
      } else {
        for (let j of [-1, 1]) {
          obstacle(s.x - 0.88, s.z - j * 1.64, 0.42, 'landmark', 4.4);
          shape(fixed, 'pot', 0x64779b, 1.64 * j, 1.15, -0.88, 0.5, 4.92, 0.5);
          shape(fixed, 'gem', 0x8cf5ff, 1.64 * j, 4.14, -0.88, 0.49, 1.01, 0.49);
          for (let k = 0; k < 4; k++)
            box(fixed, 0xe3f6ff, 1.64 * j, 0.8 + k * 0.89, -0.88, 1.03, 0.15, 1.02);
        }
        box(fixed, 0xa0e7fc, 0, 3.36, -0.87, 4.74, 0.34, 1.24);
        for (let k = -3; k <= 3; k++) cone(fixed, 0xc0fbff, k * 0.51, 3.03, -0.39, 0.14, 0.69, 0.14, PI);
      }
    } else {
      let lid = group(base, 0, 0.61, -0.35);
      s.lid = lid;
      box(fixed, 0x983f1e, 0, 0.293, 0, 1.22, 0.65, 0.76);
      box(lid, 0xd36527, 0, 0.119, 0.35, 1.26, 0.28, 0.8);
      box(fixed, 0xffd955, 0, 0.578, 0.4, 0.21, 0.23, 0.09);
      for (let j of [-1, 1]) {
        box(fixed, 0xffc743, j * 0.443, 0.312, 0, 0.12, 0.65, 0.8);
        box(lid, 0xffd84c, j * 0.443, 0.115, 0.35, 0.135, 0.305, 0.835);
      }
      for (let j = 0; j < 7; j++)
        ball(fixed, 0xffdc37, cos(j) * 0.34, 0.62, sin(j) * 0.21, 0.128, 0.071, 0.122);
      s.spark = shape(base, 'gem', glow(0xffed62), 0, 1.32, 0, 0.109, 0.309, 0.109);
      s.spark.castShadow = false;
      fuse(lid);
    }
    fuse(fixed);
  }
  // Painted trail signs and pennants lead from the beach to the cave entrance.
  for (let [x, z, side] of [
    [-2.85, 33, -1],
    [4.5, 26.5, 1],
    [-3, 5, -1],
    [3, 5, 1],
    [9, -27, 1],
    [-1, -23, -1],
  ]) {
    let g = group(details, x, ground(x, z), z);
    rod(g, 0x75452d, [0, -0.17, 0], [0, 2.57, 0], 0.086);
    ball(g, 0xffd366, 0, 2.59, 0, 0.13);
    if (z > 10) {
      box(g, 0x834326, 0, 1.42, 0, 1.43, 0.57, 0.147, 0, 0, 0.07);
      box(g, 0xffeda2, 0, 1.42, 0.09, 0.78, 0.09, 0.04);
      for (let j of [-1, 1])
        box(g, 0xffeda2, -side * 0.305, 1.42 + j * 0.105, 0.09, 0.37, 0.09, 0.04, 0, 0, side * j * 0.69);
      shape(g, 'gem', 0xffd53e, 0, 2.12, 0, 0.239, 0.296, 0.169);
    } else {
      box(g, 0x743731, 0.46 * side, 2.41, 0, 1.22, 0.092, 0.084);
      box(g, z < 0 ? 0x635bd1 : 0xb74334, 0.54 * side, 1.71, 0, 0.867, 1.37, 0.068);
      shape(g, 'gem', 0xffcf54, 0.54 * side, 1.78, 0, 0.291, 0.421, 0.081);
    }
  }
  // Wildflowers, glowing mushrooms and butterflies make the less travelled trails visible.
  for (let i = 0; i < 64; i++) {
    let a = i * 2.412,
      r = 2.6 + (i % 9) * 0.35,
      x = -27 + cos(a) * r,
      z = 19.5 + sin(a) * r;
    flower(x, z, 1.2, i % 3 ? 0xff7c9a : 0xffdb53, details);
  }
  for (let i = 0; i < 16; i++) {
    let x = 2.9 * (i % 2 ? 1 : -1),
      z = -3 - i * 0.84,
      y = ground(x, z);
    for (let j = 0; j < 3; j++) {
      let k = 0.14 + 0.08 * j;
      shape(details, 'pole', 0xc2cfff, x + j * 0.25, y + 0.11, z, 0.05, k * 2, 0.05);
      ball(details, 0x60ffe8, x + j * 0.25, y + k, z, 0.182, 0.118, 0.181);
    }
  }
  batch(details);
  for (let i = 0; i < 18; i++) {
    let m = group(scene);
    moths.push(m);
    for (let j of [-1, 1]) {
      let wing = group(m);
      ball(wing, i % 2 ? 0xffae1a : 0x60eaff, 0.1 * j, 0, 0, 0.11, 0.022, 0.14);
      ball(wing, 0x60327f, 0.08 * j, 0, 0.117, 0.077, 0.02, 0.08);
      fuse(wing);
    }
  }
  refreshSites();
}
function refreshSites() {
  for (let s of beacons) {
    s.gem.material = found(s) ? (s.litMaterial ??= glow(s.color)) : mat(s.color);
    s.beam.visible = found(s);
  }
  for (let s of chests) {
    s.lid.rotation.x = found(s) ? -1.92 : 0;
    s.spark.visible = !found(s);
  }
}
function animatePlaces() {
  if (region) return;
  windwheel.rotation.z = t * 0.63;
  for (let [i, s] of sites.entries()) {
    s.base.visible = dist(s, P) < 61;
    if (i < 3) {
      spinParts[i].rotation.y = t * 1.35;
      spinParts[i].position.y = 1.89 + 0.14 * sin(i + t * 2.7);
    } else s.spark.position.y = 1.44 + 0.17 * sin(t * 3 + i);
  }
  for (let [i, m] of moths.entries()) {
    let center = i < 5 ? start : sites[i % 6],
      a = t * (0.51 + i * 0.024) + i * 2.21;
    let x = center.x + 3.4 * cos(a),
      z = center.z - 2.74 + 1.7 * sin(a * 1.6);
    m.visible = played && hypot(P.x - x, P.z - z) < 18;
    if (!m.visible) continue;
    m.position.set(x, ground(x, z) + 1.4 + 0.41 * sin(3 * a), z);
    m.rotation.y = -a;
    m.children[1].rotation.z = -(m.children[0].rotation.z = 0.76 * sin(t * 21 + i));
  }
}
function nearSite() {
  return nearest(sites, 3.4, (s) => !found(s));
}
function discover() {
  let s = nearSite();
  if (!s || mode !== 'play') return;
  let wasOpen = ferryReady();
  if (region && chests.includes(s)) return askLock(1 + (region - 1) * 3 + chests.indexOf(s));
  discoveries |= 1 << sites.indexOf(s);
  refreshSites();
  if (s.gem) {
    hp = maxHP();
    flash(s.name + ' lit!  •  +10 max health and fast travel', 3.4);
  } else {
    wood += 6;
    stone += 3;
    flash(s.name + '  •  +6 wood and +3 stone', 3);
  }
  burst(s.base.position, s.color || 0xffc741, 24);
  tone(884);
  save();
  if (!wasOpen && ferryReady()) flash('Ferry open! Choose Islands & treasures to sail.', 4);
}
