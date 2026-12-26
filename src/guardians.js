'use strict';

// Guardians telegraph their next strike with a ring and a wind-up pose.
function bossTip(i, j) {
  return [
    [
      'Back away from Cragroot’s stone shockwave.',
      'Move out of the lightning circle before it flashes.',
    ],
    [
      'Watch for a double claw slam. Leap over its shockwave.',
      'Solhart marks the ground under your feet. Run out of the ring.',
    ],
    [
      'Hushwing calls down falling stars. Keep moving.',
      'Dodge the ice burst, then attack while Frostmaw rests.',
    ],
  ][i][j];
}
// Each actor gets an independent pose, but its immutable mesh data is shared.
const creatureTemplates = new Map();
function creatureInstance(key, create) {
  if (!creatureTemplates.has(key)) {
    let template = create();
    template.removeFromParent();
    creatureTemplates.set(key, template);
  }
  return creatureTemplates.get(key).clone();
}
function beast(kind) {
  return creatureInstance('beast' + kind, () => makeBeast(kind));
}
function makeBeast(kind) {
  let g = group(scene),
    body = group(g),
    paws = [group(g, -1.05, 1.93, 0), group(g, 1.05, 1.93, 0)];
  const base = [0xc33424, 0x96401c, 0x454796, 0x176882][kind],
    trim = [0xff9d37, 0xffd72e, 0x67e3f9, 0x7affed][kind],
    cream = 0xffefcd;
  const crab = kind === 0,
    stag = kind === 1,
    owl = kind === 2;
  let height = crab ? 1.44 : 2.66;
  ball(body, base, 0, crab ? 1.05 : 1.55, 0, crab ? 1.77 : 1.24, crab ? 0.96 : 1.52, 1.11);
  ball(body, trim, 0, crab ? 0.84 : 1.32, 0.37, 1.04, 0.94, 0.87);
  ball(body, base, 0, height, 0.23, owl ? 1.51 : 1.16, owl ? 1.28 : 1.02, 1.11);
  for (let [i, s] of [-1, 1].entries()) {
    let limb = paws[i];
    if (crab) {
      for (let j = 0; j < 3; j++) {
        rod(body, 0x863331, [s * 1.14, 1.16, 0.71 - j * 0.56], [s * 2, 0.68, 1 - j * 0.84], 0.162);
        rod(body, trim, [s * 2, 0.68, 1 - j * 0.84], [s * 2.35, 0.04, 1.25 - j * 0.99], 0.211, 'cone');
      }
      limb.position.y = 1.27;
      ball(limb, base, s * 0.87, 0.46, 0.91, 0.741, 0.85, 0.85);
      for (let j of [-1, 1])
        shape(
          limb,
          'gem',
          trim,
          s * (0.92 + j * 0.365),
          1.25,
          1.18,
          0.368,
          0.853,
          0.436,
          -0.12,
          s * 0.22,
          -j * s * 0.31,
        );
      for (let j = 0; j < 3; j++)
        cone(body, trim, s * (0.48 + j * 0.31), 2.1 - 0.18 * j, 0, 0.261, 0.9, 0.248, 0, 0, -s * 0.44);
    } else if (stag) {
      for (let j of [-1, 1]) {
        shape(body, 'pot', base, s * 0.688, 0.75, j * 0.66, 0.273, 1.55, 0.272);
        rock(body, 0x402c28, s * 0.688, 0.186, 0.08 + j * 0.66, 0.328, 0.24, 0.347);
      }
      rod(limb, trim, [0, 1.06, 0], [s * 1.14, 3, -0.24], 0.172, 'pot');
      for (let j = 0; j < 3; j++)
        rod(
          limb,
          trim,
          [s * (0.24 + j * 0.299), 1.57 + j * 0.5, 0],
          [s * (0.06 + j * 0.29), 2.42 + j * 0.56, 0.05],
          0.123,
          'cone',
        );
      for (let j = 0; j < 4; j++)
        shape(
          body,
          'gem',
          0xe55c1b,
          s * (1.12 - 0.12 * j),
          2.14 - j * 0.23,
          0.47,
          0.262,
          0.63,
          0.319,
          0.19,
          0,
          -s * 0.64,
        );
      ball(body, cream, 0, 2.38, 1.08, 0.67, 0.387, 0.5);
      ball(body, 0x4c2632, 0, 2.52, 1.48, 0.3, 0.189, 0.132);
    } else {
      for (let j = 0; j < 6; j++) {
        let f = owl ? 'ball' : 'gem';
        shape(
          limb,
          f,
          j % 2 ? trim : base,
          s * (0.41 + j * 0.377),
          0.27 + j * 0.173,
          -0.38,
          0.49,
          1.21,
          0.238,
          0.48,
          0.06,
          -s * (0.52 + 0.08 * j),
        );
      }
      shape(body, 'gem', trim, s * 0.83, 3.55, 0.23, 0.31, 0.89, 0.34, 0, 0, -s * 0.55);
      if (owl) {
        ball(body, cream, s * 0.573, height, 0.896, 0.702, 0.759, 0.459);
        shape(body, 'gem', 0xff9d18, 0, 2.451, 1.377, 0.271, 0.371, 0.4);
      } else {
        ball(body, base, 0, 2.35, 0.993, 0.857, 0.49, 0.79);
        ball(body, 0x113546, s * 0.338, 2.48, 1.686, 0.089, 0.092, 0.146);
        cone(body, cream, s * 0.56, 2.12, 1.433, 0.129, 0.56, 0.14, PI);
        for (let k = 0; k < 4; k++)
          shape(
            body,
            'gem',
            trim,
            s * 0.863,
            2.48 - k * 0.22,
            -k * 0.4,
            0.233,
            0.614,
            0.221,
            -0.48,
            0.2,
            -s * 0.85,
          );
      }
      for (let j = -1; j < 2; j++)
        rock(body, 0xf2bc59, s * 0.518 + 0.21 * j, 0.204, 0.531, 0.129, 0.183, 0.35);
    }
    let y = height + 0.12,
      z = owl ? 1.315 : 1.195;
    orb(body, 0x142440, s * 0.479, y, z, 0.281, 0.312, 0.157);
    ball(body, trim, s * 0.465, y, z + 0.124, 0.139, 0.208, 0.069);
    ball(body, 0xffffff, s * 0.41, y + 0.096, z + 0.188, 0.044);
    rock(body, base, s * 0.525, y + 0.256, z + 0.051, 0.538, 0.115, 0.151, 0, 0, s * 0.394);
    fuse(limb);
  }
  shape(body, 'gem', cream, 0, height + 0.474, 1.22, 0.128, 0.267, 0.119);
  fuse(body);
  shadow(g, 1.55);
  g.userData.kind = kind;
  return g;
}
function animateBeast(o, a, k) {
  let [torso, l, r] = o.g.children,
    kind = o.g.userData.kind;
  torso.position.y = (kind >= 2 ? 0.46 : 0.081) + 0.117 * sin(a * 3.1);
  l.rotation.z = -(r.rotation.z = kind >= 2 ? 0.41 * sin(a * 4.6) : 0.078 * sin(a * 3));
  l.rotation.x = r.rotation.x = o.wind > 0 ? -0.64 : 0.076 * cos(a * 3);
  o.g.scale.setScalar(0.68 + 0.32 * k);
}
function spawnPatrols() {
  let posts = [
    [
      [24, 27],
      [-34, 10.5],
    ],
    [
      [24.2, 28.4],
      [-30.4, -13.2],
    ],
    [
      [24, 27],
      [-30.4, -14.5],
    ],
  ][region];
  for (let [n, [x, z]] of posts.entries()) {
    for (let j = 0; j < 12 && !free(x, z, 0.68); j++) x += 0.59;
    if (!free(x, z, 0.68)) continue;
    const kind = (n % 2 ? 2 : 0) + (region === 2 ? 1 : 0);
    let o = spawn(n % 2 ? 2 : 1, x, z, -2, beast(kind));
    o.foe = true;
    o.name = ['Snapclaw', 'Briarhorn', 'Gust owl', 'Ice fang'][kind];
    o.g.scale.setScalar(0.395);
    o.hp = o.maxHP = region ? 85 : 55;
  }
}
function bossZone(o) {
  if (o.wind > 0) return;
  o.aimed = o.boss === 1 || region === 2;
  let center = o.aimed ? P : o.p;
  o.zone = { x: center.x, z: center.z };
  o.radius = o.aimed ? 2.45 : o.hp < o.maxHP / 2 ? 5.4 : 4.7;
  o.warn.scale.setScalar(o.radius);
  o.warn.position.set(center.x, ground(center.x, center.z) + 0.193, center.z);
  o.warn.material.color.setHex(o.aimed ? 0xff3887 : 0xff5d24);
  o.wind = o.hp < o.maxHP / 2 ? 0.83 : 1.12;
}
function resolveStrike(o) {
  let center = o.zone;
  if (dist(P, center) < o.radius + 0.23) hitPlayer(o);
  for (let j = 0; j < 10; j++) {
    const a = (TAU * j) / 10,
      x = center.x + cos(a) * o.radius,
      z = center.z + sin(a) * o.radius;
    burst(new V(x, ground(x, z) - 0.48, z), o.aimed ? 0x9feaff : 0xff9c42, 3);
  }
  o.clock = o.aimed ? 1.77 : 1.43;
  if (region === 1 && o.boss === 0 && o.hp < o.maxHP / 2 && !o.repeat) {
    o.clock = 0.19;
    o.repeat = true;
  } else o.repeat = false;
}
