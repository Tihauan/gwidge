'use strict';
// Gwidge by Adam • island and rendering
const T = THREE,
  $ = (id) => document.getElementById(id),
  canvas = $('view'),
  V = T.Vector3,
  { sin, cos, min, max, abs, pow, sqrt, PI, atan2, hypot, floor } = Math,
  TAU = 2 * PI,
  clamp = (v, l, h) => max(l, min(h, v)),
  mix = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    let t = clamp((x - a) / (b - a), 0, 1);
    return t * t * (3 - 2 * t);
  },
  dist = (a, b) => hypot(a.x - b.x, a.z - b.z);
let region = 0,
  seed = 11978;
function rand() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const range = (a, b) => mix(a, b, rand()),
  pick = (a) => a[floor(rand() * a.length)];
// Software rasterizers spend most of their frame on multisampling.
function usesSoftwareGL() {
  const probe = document.createElement('canvas').getContext('webgl2');
  if (!probe) return false;
  const ext = probe.getExtension('WEBGL_debug_renderer_info');
  const software =
    ext &&
    /SwiftShader|llvmpipe|Software Rasterizer/i.test(probe.getParameter(ext.UNMASKED_RENDERER_WEBGL));
  probe.getExtension('WEBGL_lose_context')?.loseContext();
  return !!software;
}
const softwareGL = usesSoftwareGL();
let renderer;
try {
  renderer = new T.WebGLRenderer({
    canvas,
    antialias: !softwareGL,
    alpha: false,
    powerPreference: 'high-performance',
  });
} catch (err) {
  $('overlay').innerHTML =
    '<div style="padding:3em;color:#173047">Gwidge needs WebGL. Please open this file in a browser with hardware acceleration enabled.</div>';
  throw err;
}
const scene = new T.Scene(),
  camera = new T.PerspectiveCamera(54, 1, 0.075, 360);
scene.fog = new T.FogExp2(0xbde9ff, 0.0155);
renderer.shadowMap.enabled = !softwareGL;
renderer.shadowMap.type = T.PCFSoftShadowMap;
let pixelScale = min(devicePixelRatio, 1.65);
let renderScale = softwareGL ? 0.58 : 1,
  requestPaint = true;
function resize() {
  requestPaint = true;
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(renderScale * min(pixelScale, sqrt(2400000 / (innerWidth * innerHeight))));
  renderer.setSize(innerWidth, innerHeight, false);
}
resize();
addEventListener('resize', resize);
const sun = new T.DirectionalLight(0xffedc4, 2.1);
sun.castShadow = true;
sun.shadow.mapSize.set(1536, 1536);
Object.assign(sun.shadow.camera, { left: -22, right: 22, top: 22, bottom: -22, near: 0.5, far: 106 });
sun.shadow.radius = 2;
sun.shadow.normalBias = 0.029;
sun.shadow.bias = -0.00032;
scene.add(new T.HemisphereLight(0xfffaff, 0xdac6ec, 1.82), sun, sun.target);
function group(parent, x = 0, y = 0, z = 0) {
  let obj = new T.Group();
  parent.add(obj);
  obj.position.set(x, y, z);
  return obj;
}
const materials = new Map(),
  geos = {
    ball: new T.IcosahedronGeometry(1, 1),
    rock: new T.DodecahedronGeometry(1, 0),
    gem: new T.OctahedronGeometry(1),
    box: new T.BoxGeometry(),
    pole: new T.CylinderGeometry(1, 1, 1, 9),
    cone: new T.ConeGeometry(1, 1, 9),
    pot: new T.CylinderGeometry(0.68, 1, 1, 9),
    orb: new T.SphereGeometry(1, 14, 10),
    ring: new T.TorusGeometry(1, 0.12, 7, 28),
  };
function mat(c) {
  if (c.isMaterial) return c;
  if (!materials.has(c)) materials.set(c, new T.MeshLambertMaterial({ color: c, flatShading: true }));
  return materials.get(c);
}
const glow = (color) => new T.MeshBasicMaterial({ color });
function shape(p, k, c, x, y, z, w, h = w, d = w, rx = 0, ry = 0, rz = 0) {
  const o = new T.Mesh(geos[k] || k, mat(c));
  p.add(o);
  o.position.set(x, y, z);
  o.scale.set(w, h, d);
  o.rotation.set(rx, ry, rz);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const ball = (p, ...v) => shape(p, 'ball', ...v),
  box = (p, ...v) => shape(p, 'box', ...v),
  rock = (p, ...v) => shape(p, 'rock', ...v),
  cone = (p, ...v) => shape(p, 'cone', ...v),
  orb = (p, ...v) => shape(p, 'orb', ...v);
function rod(p, c, a, b, r, type = 'pole') {
  let u = new V(...a),
    v = new V(...b),
    m = u.clone().lerp(v, 0.5),
    o = shape(p, type, c, m.x, m.y, m.z, r, u.distanceTo(v), r);
  o.quaternion.setFromUnitVectors(new V(0, 1, 0), v.sub(u).normalize());
  return o;
}
// Batch scenery by shape. Each instance retains its own transform and colour.
function batch(g, cast = true) {
  g.updateWorldMatrix(true, true);
  const inv = g.matrixWorld.clone().invert(),
    sets = new Map();
  g.traverse((o) => {
    if (!o.isMesh) return;
    let list = sets.get(o.geometry) || [];
    list.push(o);
    sets.set(o.geometry, list);
  });
  g.clear();
  for (const [geo, list] of sets) {
    const m = new T.InstancedMesh(geo, mat(0xffffff), list.length);
    m.receiveShadow = true;
    m.castShadow = cast;
    list.forEach((v, i) => {
      let transform = new T.Matrix4().multiplyMatrices(inv, v.matrixWorld);
      m.setMatrixAt(i, transform);
      m.setColorAt(i, v.material.color);
      if (v.parent?.tree) v.parent.tree.parts.push({ m, i, transform });
    });
    g.add(m);
  }
  return g;
}
const sky = new T.Mesh(
  new T.SphereGeometry(260, 36, 22),
  new T.ShaderMaterial({
    side: T.BackSide,
    depthWrite: false,
    uniforms: { zone: { value: 0 } },
    vertexShader:
      'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:
      'varying vec3 v;uniform float zone;void main(){vec3 n=normalize(v);float h=smoothstep(-.05,.56,n.y);vec3 c=mix(vec3(.86,.973,1.),vec3(.118,.64,.98),pow(h,.53));if(zone>.5)c=zone<1.5?mix(vec3(1.,.853,.62),vec3(.28,.65,.95),sqrt(h)):mix(vec3(.46,.48,.78),vec3(.035,.06,.24),sqrt(h));vec3 dir=normalize(vec3(-.43,.34,.92));float mu=max(0.,dot(n,dir));if(zone<1.5)c+=vec3(.34,.26,.13)*pow(mu,27.)+vec3(1.,.83,.56)*smoothstep(.998,.999,mu);gl_FragColor=vec4(c,1.);}',
  }),
);
sky.renderOrder = 10;
scene.add(sky);
const clouds = group(scene),
  white = new T.MeshBasicMaterial({ color: 0xffffff, fog: false });
for (let i = 0; i < 21; i++) {
  let a = i * 2.4,
    r = range(110, 145),
    x = sin(a) * r,
    z = cos(a) * r,
    y = range(10, 55);
  for (let j = -3; j <= 3; j++) {
    let s = range(5, 12);
    let o = ball(
      clouds,
      white,
      x + j * cos(a) * 5,
      y + rand() * 2,
      z - j * sin(a) * 5,
      s * 1.35,
      s * (1 - abs(j) * 0.24),
      s,
    );
    o.castShadow = false;
  }
}
const cloudBatch = batch(clouds, false);
for (let m of cloudBatch.children) m.material = new T.MeshBasicMaterial({ fog: false });
const ridge = group(scene);
for (let i = 0; i < 51; i++) {
  let a = i * 2.4,
    r = range(94, 117),
    x = sin(a) * r,
    z = cos(a) * r,
    h = range(5, 16),
    s = range(14, 32);
  rock(ridge, 0x597ca7, x, h * 0.05 - 2, z, s * 0.82, h * 0.82, s * 0.84, 0.14, a);
  rock(
    ridge,
    0x497891,
    x + s * 0.23,
    h * 0.19 - 3,
    z + 2,
    s * 0.54,
    h * 0.91,
    s * 0.68,
    0.136,
    a + 0.71,
  );
  if (h > 28) cone(ridge, 0xeaf9ff, x, h * 0.89 - 2, z, s * 0.17, h * 0.25, s * 0.17);
}
batch(ridge, false);
function shore(x, z) {
  if (region) return coastLine(x, z);
  return (
    52 -
    hypot(x, z * 1.04) +
    sin(0.16 * x + 0.1 * z) * 2 +
    cos(0.27 * z - x * 0.05) * 1.6 -
    13 * Math.exp(-((x + 19) ** 2 + (z - 37) ** 2) / 118)
  );
}
function trail(z) {
  if (region) return islandTrail(z);
  return sin((z - 38) * 0.175) * 2.65 * smooth(-1, 15, z) + smooth(-13, -31, z) * 6;
}
function summit(x, z) {
  return 15 * smooth(34, 5, hypot((x - 6) * 1.09, z + 32)) * smooth(-11, -28, z);
}
function ground(x, z) {
  if (region) return islandGround(x, z);
  let edge = shore(x, z),
    peak = summit(x, z),
    u = smooth(2, 13, edge),
    w = smooth(0, 6, edge);
  return (
    -1.7 +
    2.35 * w +
    u *
      (1.8 +
        0.65 * sin(x * 0.28) * cos(z * 0.16) +
        0.45 * sin(z * 0.46 + x * 0.13) +
        0.6 * sin(z * 0.21) +
        0.16 * cos(x * 0.67 + z * 0.51) +
        peak)
  );
}
function cave(x, z) {
  return !region && z < -2 && z > -18 && abs(x) < 5.4;
}
const surface = new T.Color();
function tint(x, z, y) {
  let e = shore(x, z),
    a = abs(x - trail(z)),
    dust = 1 - smooth(1.45, 2.8, a + 0.35 * sin(z * 1.3 + x * 0.6)),
    l = 0.038 * sin(x * 2 + z) * cos(z * 2.65) + 0.016 * sin(7 * x);
  surface
    .setHex(0x86cb44)
    .lerp(new T.Color(0x47b76b), smooth(1, 26, abs(x) + 4 * sin(z * 0.45)))
    .lerp(new T.Color(0x52a753), 0.28 + 0.28 * cos(z * 0.76 + x * 0.31));
  surface.lerp(new T.Color(0xf5c679), dust * 0.93);
  if (y > 7) surface.lerp(new T.Color(0x80939e), smooth(7, 16, y) * (0.86 - 0.3 * dust));
  if (y > 12) surface.lerp(new T.Color(0xe4f6ff), smooth(12, 16, y + sin(x * 0.6)));
  if (cave(x, z)) surface.lerp(new T.Color(0x635887), 0.88);
  return surface
    .lerp(new T.Color(0xffdf96), 1 - smooth(6, 10, e + sin(x * 0.7)))
    .lerp(new T.Color(0x31cbbb), 1 - smooth(0.5, 3, e))
    .offsetHSL(0, 0, l);
}
let landGeo = new T.PlaneGeometry(124, 124, 186, 186);
landGeo.rotateX(-PI / 2);
{
  let pos = landGeo.attributes.position,
    arr = [];
  for (let i = 0; i < pos.count; i++) {
    let x = pos.getX(i) + range(-0.16, 0.16),
      z = pos.getZ(i) + range(-0.16, 0.16),
      y = ground(x, z);
    pos.setXYZ(i, x, y, z);
    arr.push(...tint(x, z, y).toArray());
  }
  landGeo.setAttribute('color', new T.Float32BufferAttribute(arr, 3));
  landGeo.computeVertexNormals();
}
let land = new T.Mesh(landGeo, new T.MeshLambertMaterial({ vertexColors: true, flatShading: true }));
land.receiveShadow = true;
scene.add(land);
const seaMat = new T.ShaderMaterial({
  uniforms: { time: { value: 0 }, zone: { value: 0 } },
  vertexShader:
    'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 v;uniform float time;uniform float zone;uniform sampler2D mirrorMap;uniform mat4 mirrorMatrix;uniform float mirrorBlend;
void main(){float a=sin(v.x*1.1+v.z*4.+time*2.)+sin(v.x*1.45-v.z*2.+time)+cos(v.z*7.-time*2.7);float d=smoothstep(46.,85.,length(v.xz));vec3 c=mix(vec3(.09,.84,.83),vec3(.07,.55,.88),d);c+=smoothstep(2.2,2.6,a)*.57+.025*a;
 float x=v.x, z=v.z;
 float shore=52.-length(vec2(x,z*1.04))+sin(.16*x+.1*z)*2.+cos(.27*z-x*.05)*1.6-13.*exp(-dot(vec2(x+19.,z-37.),vec2(x+19.,z-37.))/118.);
 if(zone>.5){
   float edge=zone<1.5 ? length(vec2(x*.97,z*1.04)) : length(vec2(x*1.12,z*.96));
   shore=51.-edge+2.*sin(.23*x+.11*z)+1.4*cos(.195*z-x*.1);
   c=mix(c,zone<1.5?vec3(.11,.64,.65):vec3(.16,.29,.55),.66);
 }
 if(mirrorBlend>0.){
   vec4 clip=mirrorMatrix*vec4(v,1.);
   vec2 uv=clip.xy/clip.w*.5+.5;
   uv+=vec2(.007*a,.008*sin(v.z*7.+time)+.012*a);
   vec3 refl=texture2D(mirrorMap,clamp(uv,vec2(.003),vec2(.997))).rgb;
   float fresnel=pow(1.-clamp(normalize(cameraPosition-v).y,0.,1.),3.);
   c=mix(c,pow(refl,vec3(.62)),mirrorBlend*(.17+.29*fresnel));
 }
 float curl=shore+.16*sin(1.7*x+1.15*z+time)+.09*a+.42*sin(time*1.67);
 c=mix(c,vec3(.39,.92,.88),smoothstep(-2.,3.7,shore));
 float crest=smoothstep(.72,.975,sin(3.2*curl-time*1.8))*.52*smoothstep(-1.,2.,shore);
 c=mix(c,vec3(.95,1.,.992),min(1.,crest+smoothstep(2.55,3.54,curl)));
 gl_FragColor=vec4(mix(c,(zone>1.5?vec3(.46,.48,.78):zone>.5?vec3(1.,.853,.62):vec3(.86,.973,1.)),smoothstep(60.,154.,distance(cameraPosition,v))),1.);}`,
});
let water = new T.Mesh(new T.PlaneGeometry(640, 640).rotateX(-PI / 2), seaMat);
water.renderOrder = 9;
scene.add(water);
const scenery = group(scene),
  meadow = group(scene),
  blockers = [],
  resources = [];
function obstacle(x, z, r, type = 'rock', h = 3) {
  let o = { x, z, r, type, h, y: ground(x, z) };
  blockers.push(o);
  return o;
}
function tree(x, z, s, pine = false) {
  let y = ground(x, z),
    g = group(scenery, x, y - 0.25, z);
  g.scale.setScalar(s);
  g.tree = obstacle(x, z, s * 0.34, 'wood', s * 4.6);
  g.tree.parts = [];
  g.tree.pine = pine;
  resources.push({ x, z, kind: 'wood' });
  shape(g, 'pot', 0x815341, 0, 1.55, 0, 0.37, 3.8, 0.37, 0, 0, 0.045);
  if (pine) {
    for (let j = 0; j < 3; j++)
      cone(
        g,
        [0x167962, 0x249264, 0x42ae66][j],
        0,
        2.7 + j * 1.24,
        0,
        2.05 - j * 0.44,
        3.55 - j * 0.5,
        2.05 - j * 0.44,
      );
    return;
  }
  let tones = pick([
    [0x197c55, 0x4ab342, 0x89d535],
    [0x228d51, 0x6abf32, 0xb7dc38],
    [0x117760, 0x2cab63, 0x79cb40],
  ]);
  for (let j = 0; j < 5; j++) {
    let a = j * 2.4,
      X = cos(a) * 1.38,
      Z = sin(a) * 1.38,
      H = 3.45 + rand();
    rod(g, 0x85523b, [0, 1.4, 0], [X, H, Z], 0.16);
    rock(g, j % 2 ? tones[1] : tones[0], X, H + 0.22, Z, 1.83, 1.6, 1.87, a, 0.4);
    rock(g, tones[1], X, H + 0.8, Z, 1.66, 1.55, 1.72, 0.1, a);
  }
  rock(g, tones[2], 0, 5.64, 0, 2.3, 1.93, 2.3, 0.15, rand());
}
function boulder(x, z, s) {
  let y = ground(x, z);
  rock(
    scenery,
    pick([0x8293a5, 0xa0a5b4, 0x809097]),
    x,
    y + 0.16 * s,
    z,
    s,
    0.83 * s,
    s,
    0.18,
    range(0, 4),
  );
  obstacle(x, z, s * 0.83, 'stone', s);
  resources.push({ x, z, kind: 'stone' });
}
const clear = (x, z, r) => blockers.every((o) => hypot(o.x - x, o.z - z) > o.r + r);
for (let j = -2; j <= 2; j++) {
  let z = -10 + j * 3.35;
  for (let side of [-1, 1]) {
    let x = side * 7.5,
      h = ground(x, z);
    rock(scenery, 0x5d6682, x, h + 2.6, z, 3.9, 6.6, 3.7, 0.1, j * 0.09);
    obstacle(x, z, 3.7, 'rock', 8);
    for (let k = 0; k < 4; k++) {
      let a = k * 0.36;
      rock(
        scenery,
        k % 2 ? 0x676581 : 0x767798,
        side * (5.8 - k * 1.02),
        h + 5.9 + k * 0.87,
        z,
        2.93,
        2.45,
        3.1,
        0.2,
        j * 0.08,
        side * a,
      );
    }
    let cx = side * range(2.9, 3.55);
    for (let k = -1; k <= 1; k++)
      shape(
        scenery,
        'gem',
        pick([0x80eaff, 0x7972fa, 0xb67aff]),
        cx + k * 0.41,
        ground(cx, z) + 0.45,
        z + 0.3 * k,
        0.48,
        range(0.92, 2.1),
        0.47,
        0.05,
        0.1,
        -k * 0.35,
      );
  }
  rock(scenery, 0x569b70, 0, ground(0, z) + 11, z, 6, 2.2, 4.2);
}
for (let i = 0; i < 65; i++) {
  let x = range(-40, 40),
    z = range(-43, -14);
  if (shore(x, z) < 9 || abs(x - trail(z)) < 9 || !clear(x, z, 2)) continue;
  let y = ground(x, z),
    h = range(4, 11),
    r = range(3, 6);
  rock(scenery, 0x7488a1, x, y + h * 0.08, z, r, h, r, 0.04, range(0, 3));
  if (h + y > 16) rock(scenery, 0xf5fbff, x, y + h * 0.74, z, r * 0.78, h * 0.42, r * 0.78, 0.14, 0.12);
  obstacle(x, z, r * 0.95, 'rock', h);
}
for (let [x, z, s] of [
  [-7, 34, 1.24],
  [6.9, 32, 1.4],
  [-8, 23, 1.3],
  [10, 24, 1.3],
  [-13, 17, 1],
  [4, 16, 1.2],
  [-7, 12, 1.2],
])
  tree(x, z, s);
for (let i = 0; i < 550; i++) {
  let x = range(-51, 51),
    z = range(-48, 39);
  if (
    shore(x, z) < 7 ||
    abs(x - trail(z)) < (z > 9 ? 5.8 : 4.6) ||
    hypot(x - 6, z + 32) < 9 ||
    !clear(x, z, 3.3) ||
    (abs(x) < 11 && z > 27) ||
    ground(x, z) > 17
  )
    continue;
  tree(x, z, range(0.65, 1.35), z < -8);
}
for (let i = 0; i < 230; i++) {
  let x = range(-51, 51),
    z = range(-44, 47);
  if (shore(x, z) < 2 || abs(x - trail(z)) < 3 || !clear(x, z, 1.9) || hypot(x - 6, z + 32) < 9)
    continue;
  boulder(x, z, range(0.55, 1.45));
}
boulder(3.9, 36, 0.81);
boulder(-4.2, 32, 0.92);
function flower(x, z, s, c, layer = meadow) {
  let y = ground(x, z);
  rod(layer, 0x50952a, [x, y - 0.08, z], [x, y + 0.3 * s, z], 0.025 * s);
  for (let j = 0; j < 5; j++)
    rock(
      layer,
      c,
      x + cos(j * 1.257) * s * 0.084,
      y + s * 0.3,
      z + sin(j * 1.257) * s * 0.084,
      0.085 * s,
      0.06 * s,
      0.085 * s,
    );
  rock(layer, 0xffac20, x, y + 0.35 * s, z, 0.07 * s);
}
for (let i = 0; i < 3500; i++) {
  let x = range(-49, 49),
    z = range(-39, 46);
  if (i < 350) {
    x = range(-9, 9);
    z = range(29, 43);
  }
  let y = ground(x, z),
    edge = shore(x, z);
  if (edge < 4 || y > 16 || cave(x, z)) continue;
  if (abs(x - trail(z)) < 1.6 || edge < 7) {
    if (rand() < 0.15) rock(meadow, 0xe8a95c, x, y + 0.025, z, 0.115, 0.05, 0.08);
    continue;
  }
  let s = range(0.53, 1.34);
  if (z > 33 && z < 37 && abs(x) < 4.4) s *= 0.14;
  if (i % 10 === 0) flower(x, z, s, pick([0xfffaf0, 0xffcb16, 0xff7c61, 0xfffaf0]));
  else
    for (let j = -1; j <= 1; j++)
      cone(
        meadow,
        pick([0x85c830, 0x57ab31, 0xb0de37]),
        x + j * 0.095,
        y + 0.1 * s,
        z,
        0.055 * s,
        0.36 * s,
        0.066 * s,
        0.2,
        0.3,
        -j * 0.4,
      );
}
// Keep the GPU from drawing distant grass or trees behind the camera.
function sceneryTiles(source, size, cast) {
  let cells = new Map();
  for (let m of [...source.children]) {
    let k = floor(m.position.x / size) + ':' + floor(m.position.z / size);
    if (!cells.has(k)) cells.set(k, group(scene));
    cells.get(k).add(m);
  }
  for (let cell of cells.values()) batch(cell, cast);
  return [...cells.values()];
}
const treeTiles = sceneryTiles(scenery, 26, true),
  grassTiles = sceneryTiles(meadow, 18, false);
for (let group of [...treeTiles, ...grassTiles]) for (let o of group.children) o.computeBoundingSphere();
const crystalLight = new T.PointLight(0x88ffff, 32, 12);
crystalLight.position.set(1, 5, -10);
scene.add(crystalLight);
const specks = group(scene),
  sparks = [];
for (let i = 0; i < 95; i++) {
  let v = shape(
    specks,
    'gem',
    glow(i % 2 ? 0xfff7a3 : 0xffffff),
    range(-17, 17),
    range(0.4, 9),
    range(-20, 17),
    range(0.012, 0.036),
  );
  v.castShadow = false;
  sparks.push(v);
}
const birds = [];
for (let i = 0; i < 11; i++) {
  let g = group(scene);
  for (let side of [-1, 1]) box(g, 0x345775, side * 0.37, 0, 0, 0.82, 0.055, 0.18, 0, side * 0.27, 0);
  birds.push(g);
}
function animateScene(t) {
  breeze.value = t;
  if (region) animateFrontier(t);
  else animateCoast(t);
  for (let cell of grassTiles)
    for (let o of cell.children) {
      let b = o.boundingSphere;
      o.visible = b.center.distanceTo(camera.position) < 30 + b.radius;
    }
  seaMat.uniforms.time.value = t;
  sky.position.copy(camera.position);
  clouds.position.x = sin(t * 0.032) * 6;
  sun.target.position.copy(player.position);
  sun.position.copy(player.position).add(intro() ? new V(-24, 32, -24) : new V(-27, 40, 18));
  specks.visible = !preferences.reduced && !economy;
  specks.position.copy(player.position);
  sparks.forEach((s, i) => {
    s.position.y = (i * 0.57 + t * 0.23) % 9;
    s.rotation.y = t * 2 + i;
    s.position.x = 17 * sin(i * 7 + t * 0.056);
  });
  birds.forEach((g, i) => {
    let a = t * 0.086 + i * 0.06;
    if (i < 4)
      g.position.set(
        sin(t * 0.12 + i * 0.33) * 17 - 7,
        8 + sin(t * 0.72 + i) * 0.91,
        61 + cos(t * 0.12 + i * 0.33) * 6,
      );
    else g.position.set(-11 + cos(a) * 24 + i * 1.7, 17 + sin(i) * 2.5, -11 - sin(a) * 19 + (i % 3));
    g.rotation.y = a;
    g.children.forEach((wing, j) => (wing.rotation.z = (j ? 1 : -1) * sin(6 * t + i) * 0.57));
  });
}

// Near-shore rock stacks and palms
const islets = group(scene);
for (let i = 0; i < 13; i++) {
  let x = i * 7 - 42,
    z = 68 + sin(i) * 5,
    h = 2 + 5 * (0.5 + 0.5 * cos(i * 0.96)),
    sz = range(3, 8);
  if (i === 5 || i === 6 || i === 7) continue;
  rock(islets, 0x628596, x, 0.3, z, sz, h, sz, 0.08, 0, 0.04);
  rock(islets, 0x65b647, x, h * 0.72, z, sz * 0.81, h * 0.38, sz * 0.85);
  for (let j = -2; j <= 2; j++) {
    let xx = x + j * sz * 0.29,
      yy = h * (1.16 - 0.07 * abs(j));
    rod(islets, 0x875a46, [xx, yy - 1.6, z], [xx, yy + 1, z], 0.18);
    rock(islets, j % 2 ? 0x278e6e : 0x4ba650, xx, yy + 1, z, 1.66, 2.1, 1.66);
  }
}
function palm(x, z, s, side) {
  let y = ground(x, z),
    g = group(islets, x, y - 0.25, z);
  g.scale.setScalar(s);
  g.tree = obstacle(x, z, 0.49, 'wood', 4);
  g.tree.palm = s;
  g.tree.parts = [];
  for (let j = 0; j < 11; j++) {
    let h = j * 0.47;
    rod(
      g,
      j % 2 ? 0xa35a2e : 0xbf7836,
      [0.047 * h * h * side, h - 0.1, 0],
      [0.047 * (h + 0.47) ** 2 * side, h + 0.47, 0],
      0.279 - j * 0.008,
      'pot',
    );
  }
  for (let j = 0; j < 11; j++) {
    let a = j * 2.4,
      length = range(2.4, 3.8),
      up = range(0.05, 1.25);
    let leaf = group(g, 1.24 * side, 5, 0);
    leaf.rotation.y = a;
    leaf.tree = g.tree;
    for (let k = 0; k < 7; k++) {
      let u = k / 7;
      shape(
        leaf,
        'gem',
        k % 2 ? 0x4aa82e : 0x67bd2a,
        length * u,
        up * u + sin(u * 3.4) * 0.68 - u * u * 1.16,
        0,
        0.5,
        0.136,
        0.66 * sin(0.3 + u * 2.8),
        0,
        0,
        0.64 + up * 0.25 - u * 1.56,
      );
    }
  }
  for (let j = -1; j <= 1; j++)
    ball(g, 0xae6030, side * 1.24 + 0.25 * j, 4.76, -0.22, 0.274, 0.32, 0.294);
  resources.push({ x, z, kind: 'wood' });
}
palm(-5.3, 40, 1.04, 1);
palm(7.5, 42, 1.29, -1);
palm(12, 40, 0.8, -1);
palm(-9, 38, 0.78, 1);
for (let [x, z] of [
  [-2.27, 37.22],
  [2.43, 36.69],
  [3.25, 36.38],
  [0.81, 36.38],
  [-1.42, 36.3],
  [4.59, 35.8],
  [5.32, 36.12],
]) {
  for (let j = 0; j < 4; j++)
    flower(
      x + range(-0.36, 0.37),
      z + range(-0.24, 0.24),
      range(0.58, 1.11),
      pick([0xff6470, 0xfffcfa, 0xffb521]),
    );
}
batch(meadow, false);
batch(islets);
