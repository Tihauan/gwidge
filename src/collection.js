'use strict';

// A single small turntable for friends and keepsakes. Only draw while the
// viewer is open. The live world remains paused behind the field guide.
let displayRenderer,
  displayModel,
  displayAngle = 0,
  displayTouch = null,
  lastDisplay = -1,
  viewPet = 0,
  viewForm = 0;
const displayScene = new T.Scene(),
  lens = new T.PerspectiveCamera(33, 1.42, 0.05, 30);
const keyLamp = new T.DirectionalLight(0xffefd7, 2.4),
  edgeLamp = new T.DirectionalLight(0x99ecff, 2);
keyLamp.position.set(-4, 6, 5);
edgeLamp.position.set(1, 3, -4);
displayScene.add(keyLamp, edgeLamp, new T.HemisphereLight(0xfffaf3, 0xffdbcd, 1.68));
const modelsOnStand = new Map();
function makeKeepsake(i) {
  if (modelsOnStand.has(i)) return modelsOnStand.get(i);
  const g = group(displayScene),
    gold = 0xffb534,
    bright = 0xffee94,
    dark = 0x66371d,
    ink = 0x12435d;
  const jewel = [0xf86932, 0xfb7128, 0x6ae8ed, 0xe27527, 0xa0f6ff, 0xa894fa, 0xffdb49][i];
  shape(g, 'ring', gold, 0, 0.94, 0, 0.117, 0.117, 0.22);
  shape(g, 'pole', gold, 0, 0, 0, 0.88, 0.18, 0.88, PI / 2);
  shape(g, 'pole', ink, 0, 0, 0.022, 0.78, 0.218, 0.78, PI / 2);
  shape(g, 'ring', bright, 0, 0, 0.116, 0.775, 0.775, 0.415);
  for (let j = 0; j < 20; j++) {
    const a = (TAU * j) / 20;
    ball(g, bright, 0.694 * sin(a), 0.694 * cos(a), 0.153, 0.024);
  }
  for (let s of [-1, 1]) {
    rod(g, dark, [0, 0, -0.106], [s * 0.54, 0.4, -0.115], 0.039);
    shape(g, 'gem', gold, s * 0.36, 0.16, -0.149, 0.109, 0.295, 0.073, 0, 0, -s * 0.55);
  }
  shape(g, 'gem', jewel, 0, -0.13, -0.166, 0.218, 0.374, 0.108);
  if (i === 0) {
    for (let n = 0; n < 8; n++) {
      let a = (n * PI) / 4;
      shape(
        g,
        'gem',
        n % 2 ? gold : bright,
        0.322 * sin(a),
        0.322 * cos(a),
        0.179,
        0.093,
        n % 2 ? 0.164 : 0.257,
        0.062,
        0,
        0,
        -a,
      );
    }
    for (let s of [-1, 1])
      shape(
        g,
        'gem',
        s > 0 ? 0xff4728 : 0xebffff,
        s * 0.124,
        s * 0.214,
        0.25,
        0.102,
        0.369,
        0.068,
        0,
        0,
        -0.52,
      );
    ball(g, gold, 0, 0, 0.31, 0.095);
  } else if (i === 1) {
    for (let k = -2; k <= 2; k++)
      shape(
        g,
        'gem',
        k % 2 ? 0xfd5120 : 0xff9a27,
        sin(k * 0.68) * 0.255,
        cos(k * 0.68) * 0.252 - 0.055,
        0.253,
        0.168,
        0.364,
        0.088,
        0,
        0,
        -k * 0.68,
      );
    rod(g, gold, [0, -0.52, 0.21], [0, 0.32, 0.346], 0.041);
  } else if (i === 2) {
    for (let j = -2; j <= 2; j++)
      ball(g, 0x3487b1, j * 0.155, -0.237, 0.23, 0.145, 0.29, 0.145, 0, 0, j * 0.41);
    orb(g, 0xa4fcff, 0, 0.04, 0.325, 0.355);
    orb(g, 0xffffff, -0.11, 0.164, 0.646, 0.077);
  } else if (i === 3) {
    shape(g, 'pot', gold, 0, 0.043, 0.31, 0.36, 0.549, 0.257);
    ball(g, bright, 0, 0.299, 0.3, 0.239, 0.138, 0.217);
    ball(g, 0xe67b28, 0, -0.346, 0.291, 0.122);
    ball(g, bright, 0, -0.199, 0.285, 0.431, 0.099, 0.302);
  } else if (i === 4) {
    for (let j = 0; j < 6; j++) {
      let arm = group(g, 0, 0, 0.237);
      arm.rotation.z = (j * PI) / 3;
      shape(arm, 'gem', jewel, 0, 0.292, 0, 0.091, 0.335, 0.063);
      for (let s of [-1, 1]) rod(arm, 0x6ab9ff, [0, 0.246, 0], [0.119 * s, 0.401, 0], 0.029);
    }
    shape(g, 'gem', bright, 0, 0, 0.34, 0.155, 0.16, 0.085);
  } else if (i === 5) {
    for (let j = 0; j < 21; j++) {
      let a = (j - 10) * 0.207;
      ball(g, jewel, 0.139 - 0.5 * cos(a), 0.43 * sin(a), 0.249, 0.137 - 0.009 * abs(j));
    }
    shape(g, 'gem', bright, 0.175, 0.094, 0.291, 0.134, 0.241, 0.151);
  } else {
    for (let j = 0; j < 5; j++) {
      let a = (j * TAU) / 5;
      shape(g, 'gem', jewel, 0.298 * sin(a), 0.298 * cos(a), 0.228, 0.172, 0.34, 0.14, 0, 0, -a);
    }
    ball(g, bright, 0, 0, 0.328, 0.169);
  }
  fuse(g);
  modelsOnStand.set(i, g);
  displayScene.remove(g);
  return g;
}
function showModel(kind, id, form = 0) {
  let host = $('modelWindow');
  if (!host) return;
  if (!displayRenderer) {
    try {
      displayRenderer = new T.WebGLRenderer({ alpha: true, antialias: !softwareGL });
      displayRenderer.setSize(512, 360, false);
    } catch {
      host.innerHTML = icon(kind === 'pet' ? 'pet' : relics[id].art);
      return;
    }
  }
  let c = displayRenderer.domElement;
  host.replaceChildren(c);
  if (displayModel) displayScene.remove(displayModel);
  let pet = kind === 'pet';
  displayModel = pet ? makePet(id, form) : makeKeepsake(id);
  displayScene.add(displayModel);
  displayAngle = pet ? -0.28 : 0.14;
  displayModel.userData.family = pet ? id : -1;
  if (pet) displayModel.scale.setScalar(form === 2 ? 0.78 : 0.91);
  let y = pet ? (id === 2 ? 1.12 : 0.9) : 0;
  lens.position.set(0, y + 0.41, pet ? 4.25 : 4.36);
  lens.lookAt(0, y, 0);
  c.setAttribute('aria-label', pet ? families[id].names[form] : relics[id].name);
  c.onpointerdown = (e) => {
    if (displayTouch !== null) return;
    c.setPointerCapture(e.pointerId);
    displayTouch = { id: e.pointerId, x: gamePoint(e.clientX, e.clientY).x };
  };
  c.onpointermove = (e) => {
    if (displayTouch?.id !== e.pointerId) return;
    const x = gamePoint(e.clientX, e.clientY).x;
    displayAngle += (x - displayTouch.x) * 0.019;
    displayTouch.x = x;
    lastDisplay = -1;
  };
  c.onlostpointercapture = c.onpointercancel = c.onpointerup = (e) => {
    if (displayTouch?.id === e.pointerId) displayTouch = null;
  };
  displayTouch = null;
  lastDisplay = -1;
  renderDisplay();
}
function renderDisplay() {
  if (
    !displayModel ||
    !displayRenderer.domElement.isConnected ||
    document.hidden ||
    !['prize', 'team'].includes(mode)
  )
    return;
  if (lastDisplay >= 0 && (preferences.reduced || t - lastDisplay < (economy ? 0.1 : 0.033))) return;
  lastDisplay = t;
  let id = displayModel.userData.family;
  let a = preferences.reduced ? 0 : t;
  if (id >= 0) petPose(displayModel, a, 0, id);
  displayModel.rotation.y = displayAngle + (displayTouch === null ? 0.19 * sin(a * 1.35) : 0);
  displayModel.position.y = id < 0 ? sin(a * 2.15) * 0.058 : 0;
  displayRenderer.render(displayScene, lens);
}
const habitatNotes = [
  [
    'Its little sprout leans toward the sun.',
    'It can coax new buds from a bare branch.',
    'A forest of tiny leaves grows between its antlers.',
  ],
  [
    'It keeps tea warm with a flick of its tail.',
    'Its paws leave sparks on the trail.',
    'Each tail burns a different shade of gold.',
  ],
  [
    'It hums back to the chimes on windy days.',
    'Its feathers scatter drops of icy mist.',
    'Its wings can turn a breeze into a tidal wave.',
  ],
];
function cabinet() {
  return (
    '<div class="stand"><div id="modelWindow"></div>' +
    btn('left', 'Turn left', 'dodge', 'turn left') +
    btn('right', 'Turn right', 'dodge', 'turn right') +
    '</div>'
  );
}
function fieldGuide(i = active, form = null) {
  let p = roster[i];
  if (!p) return;
  viewPet = i;
  viewForm = form ?? stage(p);
  let info = families[p.id],
    current = stage(p),
    l = level(p);
  let forms = info.names
    .map(
      (name, n) =>
        '<button data-do="form-' +
        n +
        '" ' +
        (n > current ? 'disabled' : '') +
        ' class="' +
        (viewForm === n ? 'gold' : '') +
        '">' +
        (n > current ? icon('lock') + 'Lv. ' + n * 5 : name) +
        '</button>',
    )
    .join('');
  let rosterButtons = families
    .map((f, id) => {
      let idx = roster.findIndex((v) => v.id === id);
      return idx < 0
        ? tile('findpet-' + id, 'map', f.names[0], dens[id].name)
        : tile(
            'viewpet-' + idx,
            'pet',
            nameOf(roster[idx]),
            'Lv. ' + level(roster[idx]) + (idx === active ? ' · Travelling with you' : ''),
            i === idx,
          );
    })
    .join('');
  let html =
    '<div class="field"><section><div class="standTheme theme' +
    p.id +
    '">' +
    cabinet() +
    '</div><div class="stages">' +
    forms +
    '</div><h3>' +
    info.names[viewForm] +
    ' · ' +
    info.moves[viewForm] +
    '</h3><p>' +
    habitatNotes[p.id][viewForm] +
    '</p></section><section><div class="stack">' +
    rosterButtons +
    '</div><p>' +
    (l === 10
      ? 'Fully evolved'
      : 25 - (p.xp % 25) + ' XP to level ' + (l + 1) + ' · Evolves at ' + (l < 5 ? '5' : '10')) +
    '</p><div class="stack">' +
    (i !== active
      ? option('equip-' + i, 'Travel with ' + nameOf(p), 'pet', 'gold')
      : !inCombat() && !air
        ? option('pat', 'Pet ' + nameOf(p), 'heart', 'gold')
        : '') +
    '</div><h3>Guardians</h3><p>' +
    guarded.map((q, j) => (wins[j] ? '✓ ' : '◇ ') + q.name).join('<br>') +
    '</p></section></div>';
  panel('team', 'Your creatures', html);
  showModel('pet', p.id, viewForm);
}

let milestoneEnd = -1,
  milestoneIndex = 0,
  formation = -10;
function celebrate(p, evolution) {
  milestoneEnd = gameTime + 4.6;
  milestoneIndex = roster.indexOf(p);
  formation = gameTime;
  rewardSound(p.id, evolution);
  const b = $('milestone');
  b.dataset.do = 'viewpet-' + milestoneIndex;
  b.innerHTML =
    icon(evolution ? 'special' : 'heart') +
    '<span><small>' +
    (evolution ? 'New form · ' + power(p) : 'New companion') +
    '</small><strong>' +
    nameOf(p) +
    '</strong></span>' +
    icon('book');
  if (!preferences.reduced)
    b.animate(
      [
        { opacity: 0, translate: '0 10px' },
        { opacity: 1, translate: '0 0' },
      ],
      { duration: 270 },
    );
  if (p === buddy()) burst(companion.position, families[p.id].light, 24);
}

const halo = new T.InstancedMesh(
  geos.gem,
  new T.MeshBasicMaterial({ transparent: true, opacity: 0.9, depthWrite: false }),
  24,
);
halo.visible = false;
halo.frustumCulled = false;
scene.add(halo);
const shimmer = new T.Object3D();
function rewardPose(p) {
  let age = gameTime - formation,
    scale = [0.78, 1.08, 1.43][stage(p)];
  companion.scale.setScalar(scale);
  if (active !== milestoneIndex || preferences.reduced || age > 1.65 || inCombat()) return;
  // A spiralling ring of pollen traces the silhouette from paws to crown.
  halo.visible = true;
  halo.position.copy(companion.position);
  halo.material.color.setHex(families[p.id].light);
  for (let i = 0; i < halo.count; i++) {
    let u = clamp((age - (i % 3) * 0.14) / 1.37, 0, 1),
      a = (i * TAU) / halo.count + u * 3.1,
      r = scale * (0.86 + 0.25 * sin(PI * u));
    shimmer.position.set(r * cos(a), scale * (0.09 + u * 2.15), r * sin(a));
    let k = sin(u * PI) * scale;
    shimmer.scale.set(0.045 * k, 0.128 * k, 0.045 * k);
    shimmer.rotation.z = 0.42 * sin(2 * a);
    shimmer.updateMatrix();
    halo.setMatrixAt(i, shimmer.matrix);
  }
  halo.instanceMatrix.needsUpdate = true;
  companion.scale.setScalar(
    scale * (0.67 + 0.33 * smooth(0, 0.35, age) + 0.12 * sin(PI * clamp(age / 0.76, 0, 1))),
  );
}

// A single short resonant impact, with a different material for each reward.
function rewardSound(id, metal) {
  if (!ctx || ctx.state !== 'running' || !sound || !preferences.effects) return;
  let fundamental = metal ? 790 + id * 39 : 410 + id * 127;
  const now = ctx.currentTime;
  const ratios = metal ? [1, 2.38, 4.19, 5.51] : [1, 1.93, 2.8];
  ratios.forEach((ratio, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain(),
      length = metal ? 0.82 / (1 + 0.38 * i) : 0.29;
    osc.frequency.setValueAtTime(fundamental * ratio, now);
    if (!metal) osc.frequency.exponentialRampToValueAtTime(fundamental * ratio * 1.63, now + 0.103);
    osc.frequency.exponentialRampToValueAtTime(
      fundamental * ratio * (metal ? 0.992 : 0.86),
      now + length,
    );
    gain.gain.setValueAtTime(0.00001, now);
    gain.gain.exponentialRampToValueAtTime((0.00065 * preferences.effects) / (1 + i * 2), now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.00001, now + length);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + length + 0.01);
  });
}
