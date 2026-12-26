'use strict';

// The three landmasses share a party and backpack. Each has its own terrain,
// buildings, beacons, guardians and journal. Home remains the original save slot.
const regions = [
  {
    name: 'Gwidge Island',
    port: 'Sunrise Beach',
    peak: 'Cloudpeak',
    middle: 'Fernwood',
    story:
      'A gale scattered seven keepsakes from the lighthouse. Help Captain Moss relight the sea route. Light the three beacons to open the ferry. Guardian bells can be rung peacefully.',
    names: ['Cragroot', 'Stormtalon'],
  },
  {
    name: 'Amber Falls',
    port: 'Honey Bay',
    peak: 'Copper Mesa',
    middle: 'Maple Run',
    names: ['Clatterclaw', 'Solhart'],
    points: [
      [-23, 21, 'Orchard Rise'],
      [22, 6, 'Spray Point'],
      [-25, -15, 'Bell Arch'],
      [13, 27, 'Orchard safe'],
      [-19, 1, 'Pool safe'],
      [23, -13, 'Mesa safe'],
      [-8, 10],
      [10, -28],
    ],
    story:
      'The waterfall drowned out the harbour bell. Search the maple trails for three brass locks, then send the guardians back to sleep.',
  },
  {
    name: 'Aurora Isle',
    port: 'Starling Pier',
    peak: 'Moonspire',
    middle: 'Bluepine Hollow',
    names: ['Hushwing', 'Frostmaw'],
    points: [
      [24, 17, 'Frost Lantern'],
      [-23, 1, 'Pine Bluff'],
      [20, -21, 'North Arch'],
      [-13, 26, 'Pier safe'],
      [17, 1, 'Pine safe'],
      [-27, -10, 'Ice safe'],
      [7, 13],
      [-9, -29],
    ],
    story:
      'Look up! The lights over Moonspire point to the last keepsakes. Catch a rising wind and glide between the snowy spires.',
  },
];
const layers = [],
  mainLand = land,
  homeMarkers = [...sites],
  homeBosses = [...guarded];
let records = saved?.islands || [null, null, null],
  tokens = saved?.tokens || 0,
  feathers = saved?.feathers || 0,
  opened = saved?.opened || 0;
function snapshot() {
  return {
    wins: [...wins],
    discoveries,
    tracking,
    buildings: structures.map(({ x, z, a, type }) => ({ x, z, a, type })),
  };
}
function victories(i) {
  return i === region && played
    ? wins
    : records[i]?.wins || (i === 0 ? saved?.wins : null) || [false, false];
}
function ferryReady() {
  const lights = region === 0 ? discoveries : records[0]?.discoveries || 0;
  return victories(0).every(Boolean) || (lights & 7) === 7;
}
function rememberHome() {
  let root = group(scene),
    keep = [
      root,
      sky,
      clouds,
      ridge,
      sun,
      sun.target,
      player,
      water,
      cursor,
      specks,
      ...birds,
      ...mascots,
      ...windRings,
      halo,
      printDust,
      harbour,
      survey,
      hearts,
    ];
  for (let o of [...scene.children]) if (!keep.includes(o) && !o.isHemisphereLight) root.add(o);
  layers[0] = {
    root,
    land: mainLand,
    obstacles: [...blockers],
    stuff: [...resources],
    points: homeMarkers,
    bosses: homeBosses,
  };
  if (saved && !records[0])
    records[0] = {
      wins: saved.wins,
      discoveries: saved.discoveries || 0,
      tracking: saved.tracking,
      buildings: saved.buildings,
    };
}
function coastLine(x, z) {
  return (
    51 -
    hypot(x * (region === 1 ? 0.97 : 1.12), z * (region === 1 ? 1.04 : 0.96)) +
    2 * sin(0.23 * x + 0.11 * z) +
    1.4 * cos(0.195 * z - x * 0.1)
  );
}
function islandTrail(z) {
  const mid = region === 1 ? -8 : 7,
    end = region === 1 ? 10 : -9;
  return (
    mix(0, mid, smooth(38, 11, z)) +
    (end - mid) * smooth(11, -28, z) +
    1.57 * sin((z - 38) * 0.31) * smooth(38, 31, z)
  );
}
function islandGround(x, z) {
  let gold = region === 1,
    sea = coastLine(x, z),
    dx = x - (gold ? 10 : -9),
    dz = z + (gold ? 28 : 29);
  let peak = (gold ? 15 : 21) * smooth(36, 5, hypot(dx, dz)),
    knoll = 7 * smooth(22, 3, hypot(x + (gold ? 23 : -22), z + 12));
  let ridge = gold
    ? 4.7 * smooth(20, 3, hypot(x - 22, z - 3))
    : 5 * smooth(17, 2, hypot(x + 20, z - 13));
  return (
    -1.7 +
    2.35 * smooth(0, 6, sea) +
    smooth(4, 13, sea) *
      (1.36 + 0.55 * sin(0.27 * x + 0.17 * z) + 0.27 * cos(0.36 * z - 0.19 * x) + peak + knoll + ridge)
  );
}
function makeFrontier(i) {
  const rng = seed;
  seed = 893 + i * 71;
  const gold = i === 1,
    def = regions[i],
    root = group(scene),
    forest = group(root),
    rocks = group(root),
    decor = group(root);
  let points = def.points.map(([x, z, name], j) => ({
    x,
    z,
    name: name || def.names[j - 6],
    color: [0x60ffe3, 0xffad27, 0xd18dff][j % 3],
  }));
  let terrain = new T.PlaneGeometry(120, 120, 168, 168);
  terrain.rotateX(-PI / 2);
  let positions = terrain.attributes.position,
    colors = [];
  for (let j = 0; j < positions.count; j++) {
    let x = positions.getX(j),
      z = positions.getZ(j),
      y = ground(x, z),
      d = shore(x, z);
    positions.setY(j, y);
    let paint = new T.Color(gold ? 0x9ba842 : 0x5c96ad);
    paint.lerp(new T.Color(gold ? 0xffad39 : 0xa7dce5), 0.44 + 0.28 * sin(0.43 * x) * cos(0.24 * z));
    paint.lerp(new T.Color(gold ? 0xb1532e : 0xe9f9ff), smooth(5, 13, y));
    paint.lerp(new T.Color(gold ? 0xffdf8f : 0x879dbc), 1 - smooth(1.47, 2.52, abs(x - trail(z))));
    paint.lerp(new T.Color(gold ? 0xf9cd7b : 0xc2e8f4), 1 - smooth(6, 9, d));
    paint.offsetHSL(0, 0, 0.033 * sin(x * 3.71 + z * 2.7));
    colors.push(...paint.toArray());
  }
  terrain.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
  terrain.computeVertexNormals();
  let island = new T.Mesh(terrain, mainLand.material);
  island.receiveShadow = true;
  root.add(island);
  for (let [j, s] of points.slice(0, 6).entries()) {
    let base = group(root, s.x, ground(s.x, s.z), s.z);
    s.base = base;
    let fixed = group(base);
    obstacle(s.x, s.z, j < 3 ? 0.69 : 0.64, 'landmark', 1.45);
    if (j < 3) {
      for (let k = 0; k < 4; k++)
        shape(
          fixed,
          'pot',
          k % 2 ? 0xd07939 : 0x455679,
          0,
          0.09 + k * 0.31,
          0,
          1.12 - k * 0.21,
          0.48,
          1.12 - k * 0.21,
        );
      for (let k of [-1, 1])
        shape(fixed, 'gem', s.color, k * 0.96, 0.94, 0, 0.224, 1.27, 0.243, 0, 0, k * 0.14);
      s.jewel = group(base, 0, 2.12, 0);
      s.gem = shape(s.jewel, 'gem', s.color, 0, 0, 0, 0.45, 0.82, 0.45);
      shape(s.jewel, 'ring', 0xfed146, 0, 0, 0, 0.78, 0.78, 0.53, 0.42);
      s.beam = shape(
        base,
        'pole',
        new T.MeshBasicMaterial({ color: s.color, transparent: true, opacity: 0.32, depthWrite: false }),
        0,
        6,
        0,
        0.15,
        11,
        0.15,
      );
      s.beam.castShadow = false;
    } else {
      box(fixed, 0x522d49, 0, 0.384, 0, 1.54, 0.87, 1.14);
      s.lid = group(base, 0, 0.784, -0.546);
      box(s.lid, 0xb96327, 0, 0.224, 0.56, 1.55, 0.47, 1.14);
      for (let k of [-1, 1]) {
        box(fixed, 0xffb930, 0.58 * k, 0.43, 0, 0.123, 0.89, 1.2);
        box(s.lid, 0xffd348, 0.58 * k, 0.224, 0.56, 0.14, 0.53, 1.18);
      }
      for (let k of [-1, 1]) shape(fixed, 'gem', 0x66ffff, 0, 0.68, k * 0.59, 0.156, 0.23, 0.09);
      s.spark = shape(base, 'gem', glow(0xffe254), 0, 1.8, 0, 0.186, 0.39, 0.186);
      fuse(s.lid);
    }
    fuse(fixed);
  }
  function clearSpot(x, z, r) {
    return (
      shore(x, z) > 6 &&
      abs(x - trail(z)) > 3.74 + r &&
      points.every((s, k) => dist(s, { x, z }) > (k >= 6 ? 7 : 4) + r) &&
      clear(x, z, 2.5 + r)
    );
  }
  for (let j = 0; j < 480; j++) {
    let x = range(-46, 46),
      z = range(-44, 42),
      k = range(0.62, 1.22),
      y = ground(x, z);
    if (!clearSpot(x, z, 0.6) || y > 15) continue;
    let g = group(forest, x, y - 0.26, z);
    g.scale.setScalar(k);
    g.tree = obstacle(x, z, 0.34 * k, 'wood', k * 5.6);
    g.tree.parts = [];
    g.tree.pine = !gold;
    resources.push({ x, z, kind: 'wood' });
    shape(g, 'pot', 0x61362a, 0, 1.93, 0, 0.325, 4.3, 0.329);
    if (gold) {
      let shades = pick([
        [0xa1391a, 0xf75d1f, 0xffa023],
        [0xc25c1c, 0xfea217, 0xffdd38],
        [0x923137, 0xe54427, 0xff8844],
      ]);
      for (let m = 0; m < 6; m++) {
        let a = m * 2.4,
          X = cos(a) * 1.31,
          Z = sin(a) * 1.26,
          h = range(3, 4.1);
        rod(g, 0x723620, [0, 1.38, 0], [X, h, Z], 0.116);
        rock(g, shades[m % 2], X, h, Z, 1.54, 1.63, 1.52, 0, a);
        rock(g, shades[2], X, h + 1.16, Z, 1.32, 0.985, 1.41, 0.2, a);
      }
      rock(g, shades[2], 0, 5.15, 0, 1.89, 1.54, 1.97);
    } else for (let m = 0; m < 4; m++) bough(g, m, x, z);
  }
  batch(forest);
  for (let j = 0; j < 200; j++) {
    let x = range(-46, 46),
      z = range(-45, 40);
    if (!clearSpot(x, z, 0.85)) continue;
    let r = range(0.68, 1.36),
      y = ground(x, z);
    rock(rocks, gold ? 0xb0613b : 0x536383, x, y, z, r, r * 1.03, r, 0.1, rand());
    rock(rocks, gold ? 0xffb358 : 0xf5ffff, x, y + r * 0.73, z, 0.89 * r, 0.35 * r, 0.85 * r);
    obstacle(x, z, r * 0.8, 'stone', r);
    resources.push({ x, z, kind: 'stone' });
  }
  for (let j = 0; j < 1650; j++) {
    let x = range(-46, 46),
      z = range(-45, 44),
      y = ground(x, z);
    if (y < 0.46) continue;
    let k = range(0.08, 0.38);
    if (abs(x - trail(z)) < 2.1 || shore(x, z) < 7)
      rock(decor, gold ? 0xc8803d : 0x496483, x, y + 0.04, z, k, 0.048, k * 0.53, 0.04, x);
    else if (gold) {
      for (let m of [-1, 0, 1])
        shape(
          decor,
          'gem',
          j % 3 ? 0xa9cb39 : 0xea5f1c,
          x + m * 0.067,
          y + 0.12,
          z,
          0.051,
          k,
          0.042,
          0,
          x,
          m * 0.42,
        );
    } else
      shape(
        decor,
        'gem',
        j % 3 ? 0x83dcff : 0x7867df,
        x,
        y + 0.06,
        z,
        k * 0.52,
        k * 1.94,
        k * 0.56,
        0,
        0.48,
        sin(x) * 0.54,
      );
  }
  let movingParts = [];
  if (gold) {
    // Basalt shelves and a continuous cataract above the eastern beacon.
    for (let j = -5; j <= 5; j++) {
      let x = 22 + j * 1.15,
        z = 1,
        h = ground(x, z),
        wall = 6.9 + 0.38 * cos(j);
      shape(rocks, 'pot', j % 2 ? 0x914329 : 0xab5432, x, h + 2, z, 1.46, wall + 4, 1.46);
      rock(rocks, 0x759a36, x, h + wall - 0.39, z, 1.34, 0.66, 1.65);
      obstacle(x, z, 1.32, 'rock', wall);
    }
    for (let j = -5; j <= 5; j++) {
      let x = 22 + j * 0.456,
        h = ground(x, 3);
      ball(rocks, 0xbaf9ff, x, h + 0.139, 3.21, 0.43, 0.32, 0.59);
    }
    // Keep the decorative generator at the same position for existing saves.
    for (let n = 0; n < 35; n++) rand();
    for (let j = 0; j < 9; j++) {
      let a = (j * PI) / 8;
      rock(
        rocks,
        0xb56438,
        -25 + cos(a) * 3.54,
        ground(-25, -15) + sin(a) * 5.5,
        -17,
        1.34,
        1.58,
        1.24,
        0.15,
        a,
      );
    }
  } else {
    for (let j = 0; j < 4; j++) {
      const curtain = new T.PlaneGeometry(150, 7, 80, 2),
        pos = curtain.attributes.position;
      for (let n = 0; n < pos.count; n++)
        pos.setY(n, pos.getY(n) + sin(pos.getX(n) * 0.124 + j) * 4 + cos(pos.getX(n) * 0.18) * 1.68);
      let glowMesh = new T.Mesh(
        curtain,
        new T.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          side: T.DoubleSide,
          uniforms: { u: { value: 0 } },
          vertexShader:
            'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader:
            'varying vec2 v;uniform float u;void main(){vec3 c=mix(vec3(.23,1.,.75),vec3(.62,.44,1.),v.y);gl_FragColor=vec4(c,(1.-v.y)*(.48+.09*sin(v.x*138.+u)) * smoothstep(0.,.07,v.y));}',
        }),
      );
      glowMesh.position.set(0, 21 + j * 3, -58 - j * 4);
      root.add(glowMesh);
      movingParts.push(glowMesh);
    }
    for (let j = 0; j < 25; j++) {
      let a = j * 2.4,
        r = range(53, 61);
      shape(
        rocks,
        'gem',
        j % 2 ? 0x36cbe2 : 0xb1effc,
        cos(a) * r,
        0,
        sin(a) * r,
        2.9,
        range(5, 19),
        2.72,
        0.23,
        a,
      );
    }
    let pts = [];
    for (let j = 0; j < 1200; j++) pts.push(range(-100, 100), range(12, 75), range(-100, 100));
    let geo = new T.BufferGeometry();
    geo.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
    root.add(new T.Points(geo, new T.PointsMaterial({ color: 0xffffff, size: 0.21, fog: false })));
  }
  batch(decor, false);
  batch(rocks);
  seed = rng;
  return {
    root,
    foam: gold ? fallingWater(root) : null,
    dust: seasonalDrift(root, gold),
    land: island,
    obstacles: [...blockers],
    stuff: [...resources],
    points: points.slice(0, 6),
    bosses: points.slice(6),
    movingParts,
  };
}
function animateFrontier(time) {
  let layer = layers[region];
  if (layer.foam) cascade(layer.foam, time);
  drift(layer.dust, time);
  layer.movingParts.forEach((v, j) => {
    v.position.x = sin(time * 0.17 + j) * 4;
    v.material.uniforms.u.value = time + j;
  });
  for (let s of beacons) {
    s.jewel.rotation.y = time * 1.64;
    s.jewel.position.y = 2.08 + 0.19 * sin(time * 2.4);
  }
  for (let s of chests) s.spark.position.y = 1.83 + 0.18 * sin(time * 3);
}
function selectIsland(i) {
  if (layers[region]) layers[region].root.visible = false;
  region = i;
  blockers.length = resources.length = 0;
  let layer = (layers[i] ??= makeFrontier(i));
  layer.root.visible = true;
  land = layer.land;
  blockers.splice(0, blockers.length, ...layer.obstacles);
  resources.splice(0, resources.length, ...layer.stuff);
  sites.splice(0, 6, ...layer.points);
  beacons.splice(0, 3, ...sites.slice(0, 3));
  chests.splice(0, 3, ...sites.slice(3));
  guarded.splice(0, 2, ...layer.bosses);
  spawnPoint.name = regions[i].port;
  atlasSites.splice(0, 9, ...sites, ...guarded, spawnPoint);
  seaMat.uniforms.zone.value = i;
  sky.material.uniforms.zone.value = i;
  scene.fog.color.setHex([0xbde9ff, 0xffdaa4, 0x6577ba][i]);
  sun.color.setHex([0xffedc4, 0xffd696, 0xbcd8ff][i]);
  clouds.visible = i !== 2;
  walkGrid = null;
  arrangeDens();
  setTrailSpots();
  addScenery();
  paintChart();
}
function sail(i) {
  if (!played || i === region || !regions[i] || (i && !ferryReady())) return;
  if (inCombat()) return flash('Move away from enemies before sailing.');
  shoppingFor = -1;
  rescue();
  cuddleUntil = 0;
  records[region] = snapshot();
  for (let o of mobs) {
    scene.remove(o.g);
    if (o.warn) {
      scene.remove(o.warn);
      o.warn.material.dispose();
    }
  }
  for (let s of structures) scene.remove(s.g);
  for (let f of fx) {
    scene.remove(f.g);
    f.g.material.dispose();
  }
  fx.length = 0;
  structures = [];
  mobs.length = 0;
  cursor.visible = false;
  selection = null;
  selectIsland(i);
  let record = records[i] || { wins: [false, false], discoveries: 0, tracking: 'auto', buildings: [] };
  wins = [...record.wins];
  discoveries = record.discoveries;
  tracking = record.tracking || 'auto';
  for (let item of record.buildings) construct(item);
  refreshSites();
  spawnWorld();
  rescue();
  hp = maxHP();
  switchMode('play');
  save();
  flash('Welcome to ' + regions[i].name + '!', 3);
}
