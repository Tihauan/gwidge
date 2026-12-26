'use strict';

// Captain Moss travels with the ferry. Side trails lead to quiet overlooks.
const harbour = group(scene),
  moss = group(harbour),
  captainHead = group(moss, 0, 1.28, 0),
  coat = group(moss);
const survey = group(scene),
  outposts = [],
  keepsakeLamps = [],
  collectionBit = (j) => 1 << (region * 3 + j);
const featherCount = () => outposts.filter((_, i) => feathers & collectionBit(i)).length;
const panoramaNames = [
  ['Shell Bluff', 'Mushroom Camp', 'Cloudpeak Lookout'],
  ['Maple Camp', 'Kingfisher Point', 'Bell Tower Lookout'],
  ['Bluepine Camp', 'Starlight Ridge', 'Moonspire Lookout'],
];
const stops = [
  [
    [-24, 26],
    [28, -11],
    [11, -30],
  ],
  [
    [-28, 8],
    [30, -5],
    [15, -29],
  ],
  [
    [14, 23],
    [-22, 10],
    [-14, -29],
  ],
];
function makeCaptain() {
  const cream = 0xffe6bc;
  ball(coat, 0x195376, 0, 0.722, 0, 0.43, 0.582, 0.34);
  ball(coat, cream, 0, 0.66, 0.149, 0.297, 0.422, 0.252);
  ball(captainHead, 0x904920, 0, 0, 0, 0.515, 0.438, 0.469);
  for (let s of [-1, 1]) {
    ball(captainHead, 0x743c26, 0.441 * s, 0.195, -0.04, 0.138, 0.136, 0.092);
    ball(captainHead, cream, s * 0.134, -0.103, 0.364, 0.212, 0.133, 0.137);
    orb(captainHead, 0x201c2c, s * 0.204, 0.054, 0.416, 0.046, 0.066, 0.034);
    for (let j = 0; j < 2; j++)
      rod(
        captainHead,
        cream,
        [s * 0.218, -0.136 + j * 0.057, 0.458],
        [s * 0.567, -0.19 + j * 0.117, 0.406],
        0.012,
      );
    ball(captainHead, 0xffffff, s * 0.192, 0.073, 0.445, 0.018);
    ball(captainHead, 0xf79067, s * 0.259, -0.047, 0.397, 0.068, 0.035, 0.038);
    box(coat, 0xffbc48, s * 0.282, 0.707, 0.278, 0.047, 0.33, 0.023, 0, s * 0.28);
    ball(coat, 0x572c26, s * 0.194, 0.136, 0.078, 0.196, 0.134, 0.257);
    ball(coat, 0x925332, s * 0.372, 0.764, 0.204, 0.134, 0.331, 0.122, -0.55, 0, s * 0.31);
  }
  ball(captainHead, 0x2d2330, 0, -0.018, 0.478, 0.094, 0.058, 0.06);
  shape(captainHead, 'pole', 0xfff3cd, 0, 0.373, 0, 0.39, 0.212, 0.39);
  shape(captainHead, 'pole', 0x16324a, 0, 0.309, 0, 0.411, 0.069, 0.411);
  ball(captainHead, 0x102e54, 0, 0.282, 0.348, 0.348, 0.045, 0.211);
  shape(captainHead, 'gem', 0xffce39, 0, 0.398, 0.403, 0.073, 0.102, 0.049);
  ball(coat, 0xf05231, 0, 1.025, 0, 0.42, 0.103, 0.38);
  for (let j = -1; j < 2; j++)
    rod(captainHead, 0xffbf4b, [j * 0.08, 0.37, 0.398], [0, 0.464, 0.408], 0.014);
  for (let j = 0; j < 3; j++) ball(coat, 0xffc13b, 0, 0.431 + j * 0.13, 0.392, 0.034);
  box(coat, 0xb35e2b, 0, 0.757, 0.441, 0.453, 0.235, 0.093, -0.31);
  shape(coat, 'gem', 0xffd452, 0, 0.76, 0.495, 0.094, 0.094, 0.04);
  fuse(coat);
  fuse(captainHead);
  for (let i = 0; i < 3; i++) {
    const g = group(survey),
      base = group(g),
      plume = group(g);
    outposts.push({ g, plume });
    // A low bench, a trail marker and a brass spotting scope at the peak.
    for (let side of [-1, 1]) {
      box(base, 0x623d27, 0.62 * side, 0.143, -0.94, 0.163, 0.85, 0.155);
      box(base, 0x905330, 0, 0.49, -0.94 + side * 0.126, 1.74, 0.163, 0.234);
    }
    if (i === 2) {
      for (let j = 0; j < 3; j++)
        rod(
          base,
          0x4f4235,
          [1.34, 0.947, 0],
          [1.34 + cos(j * 2.094) * 0.48, -0.104, sin(j * 2.094) * 0.48],
          0.056,
        );
      rod(base, 0xb77434, [1.34, 0.85, 0.38], [1.34, 1.25, -0.49], 0.16);
      rod(base, 0x368faf, [1.34, 1.25, -0.49], [1.34, 1.29, -0.57], 0.183);
    } else {
      cone(base, i === 1 ? 0x108e8d : 0xf58032, -1.47, 0.74, -1.66, 1.44, 2.1, 1.24);
      cone(base, 0x3e3348, -1.47, 0.392, -0.923, 0.522, 1.5, 0.414, 0.32);
      for (let j = 0; j < 7; j++)
        rock(
          base,
          0x74828a,
          1.28 + 0.491 * cos(j * 0.897),
          0.103,
          0.478 * sin(j * 0.897),
          0.243,
          0.159,
          0.178,
        );
      for (let j = 0; j < 3; j++)
        shape(
          base,
          'gem',
          j % 2 ? 0xffdc27 : 0xff6122,
          1.28 + 0.175 * (j - 1),
          0.341,
          0,
          0.148,
          0.409,
          0.166,
          0,
          0,
          (j - 1) * 0.233,
        );
    }
    rod(plume, 0xfffcab, [-0.28, -0.48, 0], [0.27, 0.53, 0], 0.035);
    for (let j = 0; j < 6; j++)
      for (let s of [-1, 1]) {
        let a = (j - 2.5) * 0.136;
        shape(
          plume,
          'gem',
          s > 0 ? 0xffeb68 : 0xffaf13,
          a * 0.54 + s * 0.099,
          a + 0.132,
          0,
          0.111,
          0.184,
          0.073,
          0,
          0,
          -0.5 - s * 0.78,
        );
      }
    fuse(base);
    fuse(plume);
  }
  for (let i = 0; i < 7; i++) {
    let a = (i * TAU) / 7;
    keepsakeLamps.push(
      shape(
        scene,
        'gem',
        glow([0xffdb4d, 0xff7048, 0x38ffed, 0xffcf22, 0xc0eaff, 0x9f99ff, 0xffff94][i]),
        -0.38 + cos(a) * 1.44,
        8.35,
        66.5 + sin(a) * 1.44,
        0.32,
        0.53,
        0.32,
      ),
    );
  }
}
function trailSpot(x, z) {
  for (let j = 0; j < 340; j++) {
    const r = sqrt(j) * 0.41,
      X = x + r * cos(j * 2.4),
      Z = z + r * sin(j * 2.4);
    if (shore(X, Z) > 5 && clear(X, Z, 1.55) && atlasSites.every((o) => hypot(X - o.x, Z - o.z) > 4.4))
      return { x: X, z: Z };
  }
  return { x, z };
}
function setTrailSpots() {
  const port = trailSpot(4.5, 35);
  place(harbour, port.x, port.z);
  for (let [i, o] of outposts.entries()) {
    let pos = trailSpot(...stops[region][i]);
    o.x = pos.x;
    o.z = pos.z;
    place(o.g, o.x, o.z);
  }
}
function nearbyPost() {
  return nearest(outposts, 2.8);
}
function meeting() {
  if (nearSite()) return false;
  if (air || inCombat()) return true;
  if (dist(harbour.position, P) < 3.15) {
    voyage();
    return true;
  }
  const o = nearbyPost();
  if (!o) return;
  const i = outposts.indexOf(o),
    first = !(feathers & collectionBit(i));
  feathers |= collectionBit(i);
  hp = maxHP();
  save();
  burst(P, 0xffe27a, 19);
  tone(791);
  let legend = [
    [
      'From here the sails look like folded paper. Follow the fireflies inland and the purple mushroom caps will lead you to the western beacon.',
      'The lighthouse used to shine in seven colours. Moss kept the first light safe inside a little compass. Ask at the ferry.',
      'From this height the trails form a ribbon all the way to the sea. Turn toward the beach and glide back over the forest.',
    ],
    [
      'The trees turned gold the night the bell fell silent. Look for falling water on the eastern trail.',
      'Moss scratched a clue on the bench. “The river pearl belongs to the three otters.” Look for a gold safe on the other side of the valley.',
      'The bell rings over the entire valley from here. Try gliding south from this ridge to the falls.',
    ],
    [
      'Ice gathers on the blue pines around this camp. The snowy path beyond the trees leads to a lantern above the treeline.',
      'The stripes of light overhead once guided the fishing boats. Snow crystals point the way to Moonspire.',
      'Moss left one last note. “Even the highest summit is just a place to start your journey home.”',
    ],
  ][region][i];
  panel(
    'rest',
    panoramaNames[region][i],
    '<div class="letter"><b>' +
      (first ? 'You found a golden plume!' : 'Welcome back!') +
      '</b><p>' +
      legend +
      '</p></div><p>You rested and recovered your health. Each of the nine plumes gives your glider a stronger takeoff.</p><div class="stack">' +
      option('look', 'Look around', 'look', 'gold') +
      option('fly', 'Glide downhill', 'glide') +
      option('back', 'Keep exploring', 'play') +
      '</div>',
  );
  return true;
}
function hikingHUD() {
  const post = nearbyPost();
  if (nearSite() || inCombat() || air) return;
  let button = $('interact');
  if (dist(harbour.position, P) < 3.15) {
    button.hidden = false;
    label('interact', 'Talk to Moss · X');
  } else if (post) {
    button.hidden = false;
    label(
      'interact',
      (feathers & collectionBit(outposts.indexOf(post)) ? 'Rest' : 'Take plume') + ' · X',
    );
  }
}
function animateHike() {
  harbour.visible = survey.visible = played;
  for (let [i, v] of keepsakeLamps.entries()) {
    v.visible = (mode === 'fleet' || !region) && !!(tokens & (1 << i));
    v.position.y = 8.36 + 0.19 * sin(i + t * 2);
  }
  if (!played) return;
  if (dist(P, harbour.position) < 10) face(moss, P);
  captainHead.rotation.z = 0.123 * sin(t * 1.95);
  captainHead.position.y = 1.28 + 0.042 * sin(t * 3);
  for (let [i, o] of outposts.entries()) {
    o.plume.visible = !(feathers & collectionBit(i));
    o.plume.position.y = 1.46 + 0.184 * sin(2 * t + i);
    o.plume.rotation.y = t * 1.76;
  }
}
