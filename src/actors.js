'use strict';
const fusedMat = new T.MeshLambertMaterial({ vertexColors: true });
// Articulated explorer. Local +Z points forward.
function shadow(g, r) {
  let m = new T.MeshBasicMaterial({
      color: 0x263e46,
      transparent: true,
      opacity: 0.22,
      depthWrite: false,
    }),
    o = shape(g, new T.CircleGeometry(r, 20), m, 0, 0.052, 0, 1, 1, 1, -PI / 2);
  o.castShadow = false;
  return o;
}
const player = group(scene),
  body = group(player),
  legs = [],
  arms = [],
  skin = 0xb8723b;
shadow(player, 0.52);
const hero = group(body);
shape(hero, 'pot', 0xffb511, 0, 0.87, 0, 0.385, 0.67, 0.308);
shape(hero, 'pole', 0xe88a24, 0, 0.59, 0, 0.388, 0.065, 0.31);
ball(hero, 0xffc326, 0, 1.14, -0.125, 0.48, 0.235, 0.39);
ball(hero, 0xef5025, 0, 1.235, 0, 0.42, 0.13, 0.37);
const scarf = group(body, -0.28, 1.2, -0.25);
box(scarf, 0xeb4525, 0, -0.21, -0.19, 0.145, 0.58, 0.055, 0.72, 0.05, -0.25);
box(scarf, 0xff9f14, -0.05, -0.356, -0.32, 0.15, 0.063, 0.058, 0.72, 0.05, -0.25);
const head = group(body, 0, 1.56, 0);
// Adam is a little mountain pika, with rounded ears, cheek fluff and a trail scarf.
const fur = 0xc0783b,
  fluff = 0xffe6af,
  earJoints = [],
  pikaEyes = [];
const toasted = 0x9a4e29,
  teal = 0x116c78;
orb(head, fur, 0, 0.079, 0, 0.563, 0.493, 0.5);
for (let s of [-1, 1]) {
  let ear = group(head, s * 0.406, 0.446, -0.082);
  earJoints.push(ear);
  ear.rotation.z = -s * 0.27;
  orb(ear, 0x714026, 0, 0, 0, 0.195, 0.251, 0.109);
  orb(ear, 0xe29b50, 0, -0.015, 0.026, 0.172, 0.22, 0.11);
  orb(ear, 0xf5b48a, 0, 0.022, 0.069, 0.128, 0.147, 0.079);
  orb(head, 0xeaa55b, s * 0.243, 0.101, 0.148, 0.294, 0.31, 0.324);
  orb(head, fluff, s * 0.161, -0.083, 0.281, 0.346, 0.25, 0.259);
  ball(head, fluff, s * 0.375, -0.122, 0.204, 0.167, 0.135, 0.161);
  ball(head, 0xffac79, s * 0.303, -0.106, 0.474, 0.086, 0.041, 0.034);
  let pupil = group(head, s * 0.221, 0.065, 0.47);
  pikaEyes.push(pupil);
  orb(pupil, 0x321f23, 0, 0, 0, 0.076, 0.099, 0.048);
  orb(pupil, 0x79412b, 0, -0.013, 0.018, 0.062, 0.077, 0.037);
  orb(pupil, 0x191724, 0, 0.012, 0.029, 0.054, 0.072, 0.036);
  ball(pupil, 0xfffcf4, -0.014, 0.042, 0.062, 0.022);
  ball(pupil, 0xffcea5, 0.024, -0.027, 0.058, 0.012);
  ball(head, 0x96512e, s * 0.23, 0.211, 0.431, 0.068, 0.017, 0.024, 0, s * 0.17, -s * 0.034);
  for (let i = 0; i < 3; i++)
    ball(head, 0xffcd86, s * (0.32 + i * 0.043), 0.121 + i * 0.037, 0.448 - 0.039 * i, 0.018);
  for (let i = 0; i < 3; i++)
    shape(
      head,
      'gem',
      i === 1 ? fluff : 0xe79858,
      s * (0.426 + i * 0.032),
      -0.129 + i * 0.053,
      0.24,
      0.135,
      0.071,
      0.091,
      0,
      s * 0.24,
      s * (0.1 + 0.21 * i),
    );
  ball(head, 0x352132, s * 0.04, -0.126, 0.54, 0.049, 0.015, 0.013, 0.06, 0.02, s * 0.35);
  for (let j = 0; j < 3; j++)
    rod(
      head,
      0x72442b,
      [s * 0.29, -0.116 + j * 0.038, 0.46],
      [s * (0.53 + j * 0.046), -0.146 + j * 0.072, 0.415],
      0.005,
    );
}
for (let j = -1; j <= 1; j++)
  ball(head, 0xb36a30, 0.1 * j, 0.536, -0.035, 0.088, 0.108, 0.107, 0, 0.2, -0.4);
orb(head, 0x43252a, 0, -0.054, 0.535, 0.061, 0.041, 0.039);
// A sewn trail jacket and an enamel mountain clasp.
ball(hero, fluff, 0, 0.574, -0.421, 0.169);
for (let s of [-1, 1]) {
  rod(hero, 0xf5a820, [0.059 * s, 0.672, 0.31], [0.267 * s, 0.766, 0.244], 0.026);
  box(hero, 0xca6428, s * 0.192, 0.764, 0.26, 0.159, 0.119, 0.042, 0, s * 0.54, 0);
  box(hero, 0xffc432, s * 0.192, 0.794, 0.274, 0.174, 0.059, 0.046, 0, s * 0.54, 0);
  ball(hero, 0xffe086, 0.196 * s, 0.772, 0.303, 0.019);
}
rod(hero, 0x9c4a21, [0, 0.623, 0.314], [0, 1.161, 0.299], 0.017);
for (let k = 0; k < 3; k++) ball(hero, 0xffdf62, 0, 0.693 + 0.109 * k, 0.328, 0.031);
for (let k = 0; k < 3; k++)
  ball(
    hero,
    k === 1 ? 0xea5330 : 0xc63426,
    0,
    1.22 - k * 0.049,
    0,
    0.433 - k * 0.012,
    0.088,
    0.399 - k * 0.017,
  );
shape(hero, 'gem', 0xe74126, 0, 1.07, 0.343, 0.215, 0.229, 0.075);
shape(hero, 'gem', 0xffd75a, 0, 1.094, 0.413, 0.111, 0.111, 0.03);
shape(hero, 'gem', teal, 0, 1.094, 0.434, 0.071, 0.075, 0.026);

const pack = group(hero, 0, 0.955, -0.41);
box(pack, 0x743c26, 0, 0, 0, 0.577, 0.6, 0.274);
box(pack, 0xb85e2a, 0, 0, -0.065, 0.532, 0.54, 0.208);
box(pack, 0xe68c37, 0, 0.145, -0.169, 0.565, 0.215, 0.067);
box(pack, 0x7d3822, 0, 0.05, -0.214, 0.093, 0.22, 0.031);
box(pack, 0xffd054, 0, 0.003, -0.238, 0.119, 0.085, 0.033);
shape(pack, 'pole', 0x269d9f, 0, 0.364, 0.02, 0.107, 0.722, 0.111, 0, 0, PI / 2);
for (let s of [-1, 1]) {
  shape(pack, 'pole', 0x613833, s * 0.212, 0.364, 0.02, 0.113, 0.048, 0.118, 0, 0, PI / 2);
  box(pack, 0x8e482c, s * 0.278, 0.146, 0.296, 0.071, 0.32, 0.49, -0.38);
  let leg = group(player, 0.182 * s, 0.64, 0);
  legs.push(leg);
  box(leg, 0x293950, 0, -0.164, 0, 0.273, 0.355, 0.28);
  box(leg, skin, 0, -0.34, 0, 0.195, 0.18, 0.185);
  box(leg, 0x603322, 0, -0.516, 0.044, 0.252, 0.248, 0.356);
  box(leg, 0x422934, 0, -0.61, 0.045, 0.265, 0.071, 0.37);
  shape(leg, 'pole', 0xfad08a, 0, -0.411, 0, 0.164, 0.091, 0.171);
  let arm = group(body, s * 0.394, 1.117, 0);
  arms.push(arm);
  arm.rotation.z = s * 0.15;
  ball(arm, 0xffb514, 0, -0.18, 0, 0.154, 0.253, 0.168);
  shape(arm, 'pole', 0xad5026, 0, -0.37, 0, 0.127, 0.144, 0.127);
  orb(arm, skin, 0, -0.473, 0.02, 0.117, 0.128, 0.122);
}

// Brass hardware, a rolled map, a flask and a patch on the rucksack.
for (let s of [-1, 1]) {
  box(pack, 0x81402e, s * 0.182, -0.034, -0.201, 0.055, 0.432, 0.042);
  box(pack, 0xffc65a, s * 0.182, -0.032, -0.228, 0.072, 0.071, 0.019);
  shape(pack, 'pole', 0xffc261, s * 0.213, 0.361, 0.019, 0.118, 0.023, 0.12, 0, 0, PI / 2);
  ball(arms[s < 0 ? 0 : 1], 0xffce52, 0, -0.286, 0.027, 0.154, 0.038, 0.157);
}
for (let j = 0; j < 7; j++) box(pack, 0xffce69, -0.242 + 0.08 * j, 0.213, -0.206, 0.037, 0.012, 0.009);
shape(pack, 'pole', 0xffedd2, -0.323, 0.023, -0.053, 0.066, 0.466, 0.063, 0, 0, -0.086);
shape(pack, 'pole', 0xa64d21, -0.323, 0.036, -0.053, 0.071, 0.079, 0.077, 0, 0, -0.086);
ball(pack, teal, 0.354, -0.065, -0.061, 0.094, 0.148, 0.109);
shape(pack, 'pole', 0xe29d3f, 0.354, 0.074, -0.061, 0.059, 0.102, 0.056);
shape(pack, 'gem', 0xfed574, 0, -0.164, -0.209, 0.103, 0.08, 0.019);
shape(pack, 'gem', teal, 0, -0.164, -0.22, 0.066, 0.051, 0.014);
for (let s of [-1, 1]) {
  let foot = legs[s < 0 ? 0 : 1];
  ball(foot, 0x70381d, 0, -0.529, 0.166, 0.146, 0.114, 0.176);
  ball(foot, 0x412836, 0, -0.608, 0.166, 0.147, 0.059, 0.197);
  for (let j = 0; j < 2; j++)
    box(foot, 0xffbc57, 0, -0.467 + j * 0.059, 0.236 - j * 0.043, 0.18, 0.023, 0.025);
  fuse(foot);
}
for (let piece of [...earJoints, ...pikaEyes]) {
  head.remove(piece);
  fuse(piece);
}
fuse(hero);
fuse(head);
head.add(...earJoints, ...pikaEyes);
let blade = group(arms[0], 0, -0.47, 0.05);
blade.rotation.x = -0.42;
box(blade, 0x6a3620, 0, 0, 0, 0.066, 0.073, 0.42);
box(blade, 0xe1921f, 0, 0, 0.208, 0.148, 0.294, 0.083);
box(blade, 0xc0e5f6, 0, 0, 0.56, 0.05, 0.149, 0.68);
box(blade, 0xf9ffff, 0, 0.065, 0.56, 0.055, 0.034, 0.68);
shape(blade, 'gem', 0xd3f7ff, 0, 0, 0.9, 0.03, 0.075, 0.16);
let walk = 0,
  swing = 0,
  dodge = 0;
function poseHero(t, dt, moving) {
  walk += dt * moving * (held('ShiftLeft') ? 16 : 12);
  body.position.y = 0.019 * sin(3 * t) + abs(sin(walk)) * 0.093 * moving;
  head.rotation.y = 0.1 * sin(t * 1.72);
  head.rotation.z = 0.034 * sin(1.7 * t);
  scarf.rotation.z = -0.42 + sin(t * 5) * 0.24;
  scarf.rotation.x = 0.066 * sin(t * 3) - moving * 0.49;
  let blink = 0.07 + 0.93 * smooth(0.018, 0.122, abs(((t + 0.28) % 4.6) - 2.37));
  for (let j = 0; j < 2; j++) {
    pikaEyes[j].scale.y = blink;
    let twitch = max(0, cos(t * 2.7 + j * 0.55)) ** 16;
    earJoints[j].rotation.z = (j ? -1 : 1) * (0.264 + 0.13 * twitch + 0.035 * sin(walk) * moving);
    earJoints[j].rotation.x = -0.142 * twitch - 0.12 * moving;
  }
  if (mode === 'play' && t < excitedUntil) body.position.y += abs(sin((excitedUntil - t) * 6)) * 0.231;
  for (let i = 0; i < 2; i++) {
    let v = sin(walk) * (i ? 1 : -1) * moving;
    legs[i].rotation.x = v * 0.84;
    arms[i].rotation.x = -v * 0.64 - 0.09;
  }
  if (swing > 0) arms[0].rotation.x = -1.24 * sin((swing * PI) / 0.36);
  if (mode === 'play' && excitedUntil > t) arms[0].rotation.z = -2.43 + 0.377 * sin(16 * t);
  else arms[0].rotation.z = -0.15;
  body.rotation.x = dodge > 0 ? 0.48 : moving * 0.09;
  body.rotation.y = 0.076 * sin(walk) * moving;
  body.rotation.z = 0.046 * cos(walk) * moving;
}

// Each family shares a skeleton across three increasingly elaborate forms.
const families = [
  {
    names: ['Budkin', 'Brambuck', 'Groveguard'],
    moves: ['Vine flick', 'Briar rush', 'Forest storm'],
    coat: 0x36cb96,
    light: 0xb8f764,
    trim: 0xffae26,
  },
  {
    names: ['Cinderkit', 'Emberlynx', 'Blazetail'],
    moves: ['Spark', 'Flare dash', 'Inferno'],
    coat: 0xff6623,
    light: 0xffce42,
    trim: 0x643052,
  },
  {
    names: ['Dewbit', 'Ripplewing', 'Tidecrest'],
    moves: ['Dew drop', 'Frost ray', 'Tidal wave'],
    coat: 0x409df5,
    light: 0x72efff,
    trim: 0x7555d1,
  },
];
function fuse(g) {
  let pos = [],
    colors = [],
    norms = [];
  g.updateWorldMatrix(true, true);
  let inv = g.matrixWorld.clone().invert();
  g.traverse((o) => {
    if (!o.isMesh) return;
    let geo = o.geometry,
      m = inv.clone().multiply(o.matrixWorld),
      n = new T.Matrix3().getNormalMatrix(m),
      a = geo.attributes,
      v = new V(),
      c = o.material.color;
    for (let i = 0; i < (geo.index ? geo.index.count : a.position.count); i++) {
      let j = geo.index ? geo.index.getX(i) : i;
      v.fromBufferAttribute(a.position, j).applyMatrix4(m);
      pos.push(v.x, v.y, v.z);
      v.fromBufferAttribute(a.normal, j).applyMatrix3(n).normalize();
      norms.push(v.x, v.y, v.z);
      colors.push(c.r, c.g, c.b);
    }
  });
  g.clear();
  let geo = new T.BufferGeometry();
  for (let [k, d] of [
    ['position', pos],
    ['color', colors],
    ['normal', norms],
  ])
    geo.setAttribute(k, new T.Float32BufferAttribute(d, 3));
  let obj = new T.Mesh(geo, fusedMat);
  obj.castShadow = obj.receiveShadow = true;
  g.add(obj);
  return g;
}
const models = new Map();
function makePet(id, stage = 0) {
  let key = id + '-' + stage;
  if (models.has(key)) return models.get(key).clone();
  let root = group(scene),
    bob = group(root),
    core = group(bob),
    { coat, light, trim } = families[id],
    cream = 0xfff2cd;
  let tuft = group(bob, 0, 0.91, 0.08),
    eyes = group(tuft, 0, -0.037, 0);
  const shade = [0x087055, 0x793247, 0x28549f][id],
    iris = [0x008372, 0xc1551c, 0x5743a6][id];
  // A layered bib, paw tips and a different crest for each family.
  for (let i = -2; i <= 2; i++) {
    const y = 0.399 + 0.041 * abs(i);
    ball(
      core,
      id === 0 ? 0xc1eb60 : cream,
      i * 0.1,
      y,
      0.483 - 0.016 * i * i,
      0.102,
      0.164,
      0.066,
      0.24,
      0,
      i * 0.27,
    );
  }
  if (id === 0) {
    for (let i = 0; i < 5; i++) {
      let a = (i * TAU) / 5;
      ball(tuft, 0xfff8cc, 0.185 + 0.078 * cos(a), 0.455 + 0.076 * sin(a), 0.134, 0.063, 0.056, 0.05);
    }
    ball(tuft, 0xffb019, 0.185, 0.455, 0.175, 0.054);
  } else if (id === 1) {
    for (let j = 0; j < 3; j++)
      ball(
        tuft,
        j === 1 ? light : coat,
        (j - 1) * 0.077,
        0.468,
        0.034,
        0.081,
        0.172 - 0.024 * abs(1 - j),
        0.154,
        -0.6,
        0,
        -0.38,
      );
  } else {
    for (let k = 0; k < 3; k++)
      shape(
        tuft,
        'gem',
        k === 0 ? 0xb7faff : light,
        0,
        0.485 - k * 0.05,
        -0.2 * k,
        0.107,
        0.196,
        0.208,
        -0.78,
      );
  }
  ball(core, coat, 0, 0.58, 0, 0.48, 0.52, 0.486);
  ball(core, cream, 0, 0.528, 0.163, 0.397, 0.38, 0.38);
  orb(tuft, coat, 0, 0, 0, 0.56, 0.487, 0.505);
  orb(tuft, cream, 0, -0.091, 0.122, 0.507, 0.322, 0.429);
  for (let s of [-1, 1]) {
    let foot = group(root, s * 0.24, 0.222, 0);
    ball(foot, id === 1 ? trim : coat, 0, -0.062, 0.07, 0.155, 0.16, 0.198);
    for (let j = -1; j <= 1; j++)
      ball(
        foot,
        id === 1 ? 0xffd587 : cream,
        j * 0.072,
        -0.112,
        0.232 - 0.012 * j * j,
        0.042,
        0.044,
        0.042,
      );
    fuse(foot);
    const eye = group(eyes, s * 0.204, 0, 0.503);
    eye.rotation.y = s * 0.32;
    ball(eye, 0x2d1d37, 0, 0, 0, 0.084, 0.111, 0.044);
    ball(eye, iris, 0, -0.013, 0.018, 0.075, 0.088, 0.042);
    ball(eye, 0x151b34, 0, 0.008, 0.035, 0.057, 0.079, 0.036);
    ball(eye, 0xffffff, -0.022, 0.042, 0.068, 0.025);
    ball(eye, 0xffface, 0.028, -0.035, 0.061, 0.012);
    ball(tuft, 0xff9175, s * 0.315, -0.133, 0.437, 0.079, 0.034, 0.032, 0, s * 0.49);
    for (let j = 0; j < 3; j++)
      ball(
        tuft,
        cream,
        s * (0.302 + 0.051 * j),
        0.094 + 0.04 * (j % 2),
        0.422 - j * 0.048,
        0.018 + j * 0.003,
      );
    ball(
      tuft,
      id === 0 ? light : cream,
      s * 0.183,
      0.137,
      0.45,
      0.071,
      0.032,
      0.025,
      0,
      s * 0.31,
      s * 0.14,
    );
    for (let j = 0; j < 3; j++) {
      const a = 0.48 + 0.31 * j;
      shape(
        core,
        'gem',
        j % 2 ? light : shade,
        s * 0.45 * sin(a),
        0.62 - 0.075 * j,
        -0.45 * cos(a),
        0.073,
        0.148,
        0.098,
        0.32,
        s * a,
        -s * 0.59,
      );
    }
    let fin = group(bob, s * 0.406, 0.64, 0);
    if (id === 0) {
      ball(fin, coat, s * 0.056, 0, 0, 0.154, 0.212, 0.179, 0, 0, s * 0.49);
      ball(tuft, 0x218768, s * 0.519, 0.095, 0, 0.277, 0.132, 0.125, 0, 0, s * 0.28);
      ball(tuft, light, s * 0.539, 0.143, 0.044, 0.249, 0.096, 0.116, 0, 0, s * 0.28);
      rod(tuft, trim, [s * 0.312, 0.274, 0], [s * 0.426, 0.551, 0], 0.106, 'pot');
      rod(tuft, 0xffdd56, [s * 0.426, 0.523, 0], [s * 0.361, 0.784, 0], 0.083, 'cone');
      for (let i = 0; i <= stage; i++)
        rod(
          tuft,
          trim,
          [s * 0.412, 0.433 + i * 0.127, 0],
          [s * (0.55 + i * 0.129), 0.59 + i * 0.204, -0.061],
          0.055,
          'cone',
        );
      ball(tuft, light, s * 0.107, 0.478, 0, 0.124, 0.23, 0.106, 0, 0.3, s * -0.54);
      ball(tuft, 0x42ae44, s * 0.567, 0.119, 0.133, 0.182, 0.047, 0.034, 0, 0, s * 0.27);
      for (let j = 0; j < 3; j++)
        ball(
          tuft,
          j === 1 ? 0x84d747 : 0x15a76a,
          s * (0.368 + 0.055 * j),
          -0.267 + j * 0.089,
          0.157,
          0.093,
          0.132,
          0.093,
          0.28,
          0,
          s * 0.48,
        );
      for (let j = 0; j < 2 + stage; j++)
        ball(
          tuft,
          0xd58424,
          s * (0.358 + 0.031 * j),
          0.356 + 0.061 * j,
          0,
          0.111 - j * 0.008,
          0.018,
          0.099 - j * 0.006,
          0,
          0,
          -s * 0.44,
        );
      if (stage > 0)
        for (let k = 0; k < stage + 1; k++)
          ball(
            tuft,
            light,
            s * (0.548 + 0.13 * k),
            0.61 + 0.185 * k,
            0,
            0.065,
            0.123,
            0.053,
            0.54,
            0,
            -s * 0.81,
          );
    } else if (id === 1) {
      ball(fin, coat, s * 0.038, 0, 0, 0.14, 0.218, 0.154, 0, 0, s * 0.2);
      cone(tuft, coat, s * 0.41, 0.32, 0, 0.243, 0.837, 0.197, 0, 0, -s * 0.29);
      cone(tuft, trim, s * 0.444, 0.393, 0.07, 0.13, 0.484, 0.133, 0, 0, -s * 0.29);
      ball(tuft, light, s * 0.483, -0.134, 0.063, 0.17, 0.1, 0.129, 0, 0, s * 0.47);
      cone(tuft, 0xffae80, s * 0.445, 0.365, 0.128, 0.116, 0.323, 0.064, 0, 0, -s * 0.29);
      for (let j = 0; j < 3; j++)
        shape(
          tuft,
          'gem',
          j === 2 ? light : cream,
          s * (0.42 + 0.035 * j),
          -0.2 + j * 0.065,
          0.254,
          0.198,
          0.064,
          0.08,
          0.14,
          0,
          s * (0.22 + j * 0.194),
        );
      for (let j = 0; j < 2; j++)
        ball(
          tuft,
          shade,
          s * (0.462 - j * 0.022),
          0.032 + j * 0.081,
          0.264,
          0.098,
          0.026,
          0.057,
          -0.22,
          s * 0.53,
          s * 0.22,
        );
      for (let j = 0; j < 2 + stage; j++)
        shape(
          core,
          'gem',
          j % 2 ? 0xf24113 : light,
          s * 0.348,
          0.49 + j * 0.118,
          -0.27,
          0.14,
          0.275,
          0.11,
          -0.74,
          0,
          -s * 0.62,
        );
    } else {
      for (let k = 0; k < 3; k++)
        ball(
          fin,
          k === 1 ? light : coat,
          s * (0.184 + 0.041 * k),
          k * 0.092,
          0,
          0.377,
          0.09,
          0.112,
          0,
          0,
          s * (0.07 + k * 0.24),
        );
      for (let j = 0; j < 5; j++)
        shape(
          fin,
          'gem',
          j % 2 ? trim : light,
          s * (0.37 + j * 0.054),
          0.193 - j * 0.061,
          0.035,
          0.192,
          0.053,
          0.156,
          0.06,
          0,
          s * (0.69 - j * 0.23),
        );
      for (let k = 0; k < 3; k++)
        shape(
          tuft,
          'gem',
          k === 1 ? trim : light,
          s * (0.346 + 0.116 * k),
          0.215 - k * 0.115,
          0.01,
          0.138,
          0.482,
          0.129,
          0,
          0,
          -s * (0.4 + k * 0.34),
        );
    }
    if (stage > 0) {
      for (let j = 0; j < 2 + stage; j++)
        shape(
          core,
          'gem',
          j % 2 ? trim : light,
          s * (0.49 + j * 0.056),
          0.711 - j * 0.074,
          -0.218,
          0.183,
          0.394,
          0.174,
          -0.32,
          0,
          s * 0.947,
        );
      if (stage === 2) {
        for (let j = 0; j < 4; j++)
          shape(
            core,
            'gem',
            j % 2 ? light : coat,
            s * (0.63 + j * 0.104),
            0.91 - j * 0.103,
            -0.42,
            0.235,
            0.806,
            0.207,
            -0.66,
            0,
            -s * 0.9,
          );
        rod(tuft, trim, [s * 0.26, 0.35, -0.18], [s * 0.37, 0.996, -0.39], 0.118, 'cone');
      }
    }
    fuse(fin);
  }
  for (let s of [-1, 1]) rod(tuft, 0x502832, [0, -0.164, 0.544], [s * 0.057, -0.132, 0.54], 0.011);
  if (id !== 2) orb(tuft, id === 0 ? shade : trim, 0, -0.088, 0.553, 0.039, 0.025, 0.023);
  else shape(tuft, 'gem', 0xffb226, 0, -0.097, 0.572, 0.068, 0.044, 0.076);
  if (id === 2) shape(tuft, 'gem', light, 0, 0.396, 0.281, 0.125, 0.246, 0.121);
  if (stage) shape(tuft, 'gem', trim, 0, 0.258, 0.427, 0.113, 0.168, 0.088);

  // Pivot the tail fan at its base. Each evolution adds a pair of plumes.
  let tail = group(bob, 0, 0.47, -0.28);
  for (let j = -stage; j <= stage; j++) {
    let fan = group(tail);
    fan.rotation.y = -j * 0.52;
    ball(fan, coat, 0, 0.106, -0.342, 0.235, 0.216, 0.484, 0.43);
    if (id === 0) {
      for (let k = 0; k < 7; k++) {
        let a = k * 0.717;
        ball(
          fan,
          k % 2 ? light : 0x55af33,
          0,
          0.32 + 0.231 * sin(a),
          -0.66 - 0.226 * cos(a),
          0.145,
          0.128,
          0.144,
          a,
        );
      }
      for (let s of [-1, 1])
        shape(fan, 'gem', light, s * 0.134, 0.469, -0.52, 0.118, 0.223, 0.071, 0.41, 0, -s * 0.68);
    } else if (id === 1) {
      ball(fan, light, 0, 0.366, -0.666, 0.202, 0.193, 0.294, 0.746);
      shape(fan, 'gem', cream, 0, 0.585, -0.784, 0.14, 0.256, 0.124, -0.308);
      for (let s of [-1, 1])
        shape(fan, 'gem', 0xff8726, s * 0.125, 0.266, -0.56, 0.122, 0.221, 0.095, -0.71, 0, -s * 0.31);
    } else {
      for (let s of [-1, 1])
        ball(fan, light, s * 0.179, 0.343, -0.742, 0.142, 0.077, 0.338, 0.378, -s * 0.67);
      shape(fan, 'gem', trim, 0, 0.345, -0.756, 0.098, 0.093, 0.284, 0.45);
    }
  }
  // Little neck ornaments and toe pads identify each species from the trail.
  for (let s of [-1, 1]) {
    for (let k = 0; k < 3; k++)
      ball(
        tuft,
        id === 0 ? 0xffef9a : cream,
        s * (0.278 + 0.036 * k),
        -0.154 + (k % 2) * 0.028,
        0.476 - 0.023 * k,
        0.014,
      );
    shape(
      core,
      'gem',
      id === 0 ? 0x179653 : id === 1 ? 0xf69932 : 0x7ad4fa,
      s * 0.203,
      0.483,
      0.489,
      0.119,
      0.166,
      0.043,
      -0.232,
      0,
      s * 0.68,
    );
  }
  ball(core, 0xb06521, 0, 0.477, 0.574, 0.084, 0.093, 0.043);
  shape(core, 'gem', 0xffde6d, 0, 0.485, 0.613, 0.075, 0.086, 0.038);
  shape(core, 'gem', id === 1 ? 0xe62e25 : trim, 0, 0.485, 0.64, 0.039, 0.043, 0.027);
  fuse(tail);
  fuse(eyes);
  tuft.remove(eyes);
  fuse(core);
  fuse(tuft);
  tuft.add(eyes);
  shadow(root, 0.48);
  root.scale.setScalar([0.78, 1.08, 1.43][stage]);
  models.set(key, root);
  scene.remove(root);
  return root.clone();
}
function petPose(root, time, speed, id) {
  let [bob, left, right] = root.children,
    [, face, l, r, tail] = bob.children;
  let blink = (time + id * 0.83 + 2.55) % 4.21;
  face.children[1].scale.y = 0.078 + 0.922 * smooth(0, 0.098, abs(blink - 2.23));
  tail.rotation.y = sin(time * (3 + speed * 3.1)) * (0.29 + speed * 0.22);
  tail.rotation.x = 0.114 * sin(time * 4.4);
  let beat = sin(time * 10);
  bob.position.y =
    0.043 * sin(time * 3.2) + abs(beat) * speed * 0.119 + (id === 2 ? 0.315 + 0.12 * sin(time * 3) : 0);
  bob.rotation.z = 0.036 * sin(time * 3);
  face.rotation.y = 0.18 * sin(time * 1.52);
  face.rotation.x = 0.06 * sin(time * 3.21);
  l.rotation.z = -(r.rotation.z = 0.14 + (id === 2 ? 0.52 : 0.16) * sin(time * 6));
  left.position.y = right.position.y = 0.222 + (id === 2 ? bob.position.y : 0);
  left.rotation.x = beat * speed;
  right.rotation.x = -beat * speed;
}

function makeBoss(id) {
  let g = group(scene),
    torso = group(g),
    c = id ? 0x353269 : 0x516178,
    l = id ? 0x77edff : 0x97da39,
    d = id ? 0x7055c4 : 0x386544;
  rock(torso, c, 0, 1.77, 0, 1.31, 1.35, 0.96);
  rock(torso, d, 0, 2.52, 0, 1.22, 0.55, 1);
  rock(torso, c, 0, 2.92, 0.17, 0.96, 0.78, 0.85);
  rock(torso, 0x263344, 0, 2.86, 0.66, 0.821, 0.366, 0.375);
  shape(torso, 'gem', l, 0, 1.81, 0.92, 0.35, 0.53, 0.215);
  for (let s of [-1, 1]) {
    let arm = group(g, s * 1.35, 2.24, 0);
    rock(arm, d, s * 0.08, 0, 0, 0.733, 0.725, 0.813);
    rock(arm, c, s * 0.19, -0.75, 0.232, 0.594, 0.831, 0.656);
    rock(arm, 0x44405b, s * 0.21, -1.34, 0.433, 0.761, 0.693, 0.83);
    for (let j = -1; j <= 1; j++) rock(arm, c, j * 0.285 + s * 0.18, -1.45, 1.046, 0.205, 0.28, 0.215);
    for (let j = 0; j < 3; j++) {
      shape(
        arm,
        'gem',
        j === 1 ? l : d,
        s * (0.24 + j * 0.167),
        0.348,
        0.332,
        0.155,
        0.395,
        0.168,
        -0.19,
        0,
        -s * (0.22 + j * 0.327),
      );
      box(arm, l, s * (0.245 + j * 0.112), -0.737, 0.835, 0.082, 0.324, 0.082, 0, 0, -s * 0.32);
    }
    fuse(arm);
    rock(torso, c, s * 0.667, 0.57, 0, 0.547, 0.822, 0.663);
    rock(torso, 0x323542, s * 0.67, 0.343, 0.315, 0.682, 0.43, 0.815);
    ball(torso, id ? l : 0xffac20, s * 0.347, 2.87, 1.02, 0.148, 0.106, 0.075, 0, 0, s * 0.27);
    for (let k = 0; k < 3; k++) {
      shape(
        torso,
        'gem',
        id ? l : 0xd9e976,
        s * (0.55 + 0.163 * k),
        1.85 - 0.15 * k,
        0.929 - 0.093 * k,
        0.093,
        0.241,
        0.077,
        0.04,
        0,
        -s * 0.63,
      );
      rock(
        torso,
        id ? 0x9fe5fa : 0xb1ba98,
        s * 0.67 + (k - 1) * 0.266,
        0.214,
        1.005,
        0.152,
        0.151,
        0.22,
      );
    }
    if (id) {
      shape(torso, 'gem', 0xaae7ff, s * 0.467, 3.28, 0.867, 0.47, 0.105, 0.101, 0.1, 0, s * 0.27);
      for (let j = 0; j < 3; j++)
        shape(
          torso,
          'gem',
          d,
          s * (0.211 + 0.138 * j),
          3.48,
          0.342,
          0.166,
          0.25 + (3 - j) * 0.133,
          0.195,
          0,
          0,
          -s * 0.37,
        );
    } else {
      for (let j = 0; j < 5; j++) {
        let x = s * (0.175 + j * 0.147);
        ball(torso, 0x7abc4c, x, 3.495 + 0.117 * sin(j * 2.7), 0.514, 0.169);
        if (j % 2) {
          rod(torso, d, [x, 3.49, 0.514], [x, 3.781, 0.514], 0.026);
          ball(torso, 0xff9f40, x, 3.798, 0.514, 0.149, 0.065, 0.151);
        }
      }
    }
    shape(torso, 'gem', l, s * 0.73, 3.55, 0.14, 0.212, 0.719, 0.241, 0, 0, -s * 0.55);
    if (id) {
      for (let j = 0; j < 5; j++)
        shape(
          torso,
          'gem',
          j % 2 ? d : l,
          s * (1.55 + j * 0.24),
          3.49 - j * 0.28,
          -0.48,
          0.33,
          1.6 - j * 0.13,
          0.26,
          0,
          0,
          -s * 0.79,
        );
    } else {
      rock(torso, l, s * 0.39, 3.41, 0, 0.623, 0.276, 0.59);
      for (let j = 0; j < 4; j++)
        ball(torso, d, s * (0.63 + j * 0.113), 2.33, 0.462, 0.33, 0.346, 0.417);
    }
  }
  fuse(torso);
  shadow(g, 1.49);
  return g;
}
function bossPose(o, a, k) {
  let [torso, l, r] = o.g.children;
  torso.position.y = 0.075 * sin(a * 2);
  l.rotation.x = r.rotation.x = o.wind > 0 ? -2.4 : -0.32 + 0.25 * sin(a * 3);
  o.g.scale.setScalar((o.boss ? 1.18 : 1) * (0.73 + 0.27 * k));
}
