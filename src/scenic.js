'use strict';

// Decorative scenery uses a separate seed so trees, resources and saves keep their coordinates.
const sailboats = [],
  gardenTiles = [],
  lanterns = [],
  snowfall = [],
  beaconLens = group(scene);
function decorateIsland() {
  const islandSeed = seed;
  seed = 840275;
  const coast = group(scene),
    flora = group(scene),
    cavern = group(scene);
  // A striped lighthouse on the breakwater, with an animated Fresnel lens.
  const tower = group(coast, -0.38, 0, 66.5);
  for (let i = 0; i < 14; i++) {
    let a = i * 2.4,
      r = range(1.3, 3.8);
    rock(
      tower,
      i % 2 ? 0x526d84 : 0x82919c,
      cos(a) * r,
      0.24,
      sin(a) * r,
      1.8,
      range(0.72, 1.86),
      1.76,
      0.26,
      a,
    );
  }
  rock(tower, 0x71ba55, 0, 1.38, 0, 3.31, 0.84, 3.12);
  for (let i = 0; i < 5; i++) {
    let width = 1.47 - 0.133 * i;
    shape(
      tower,
      new T.CylinderGeometry(width - 0.133, width, 1.18, 12),
      i % 2 ? 0xef553e : 0xfff3da,
      0,
      2.52 + i * 1.17,
      0,
      1,
    );
    if (i % 2 === 0)
      for (let a of [0, PI / 2, PI, PI * 1.5])
        box(
          tower,
          0x223952,
          cos(a) * (width - 0.05),
          2.52 + i * 1.17,
          sin(a) * (width - 0.05),
          0.13,
          0.53,
          0.324,
          0,
          -a,
        );
  }
  shape(tower, 'pole', 0x21425a, 0, 7.88, 0, 1.41, 0.25, 1.41);
  shape(tower, 'pole', 0xffda73, 0, 8.558, 0, 0.81, 1.14, 0.81);
  for (let j = 0; j < 10; j++) {
    let a = (j * TAU) / 10;
    shape(tower, 'pole', 0x223649, cos(a) * 0.861, 8.51, sin(a) * 0.861, 0.054, 1.17, 0.054);
  }
  cone(tower, 0xc83525, 0, 9.689, 0, 1.32, 1.22, 1.32);
  ball(tower, 0xffcb43, 0, 10.36, 0, 0.163);
  beaconLens.position.set(tower.position.x, 8.56, tower.position.z);
  let lamp = ball(beaconLens, glow(0xfff8b5), 0, 0, -0.872, 0.325, 0.31, 0.173);
  lamp.castShadow = false;
  // A reef and two little sailboats. Bows rise and roll on the swell.
  for (let i = 0; i < 25; i++) {
    let a = i * 2.4,
      r = range(57, 62);
    rock(
      coast,
      0x678796,
      cos(a) * r,
      0.085,
      sin(a) * r,
      range(0.66, 1.49),
      range(0.24, 0.91),
      1.07,
      0.23,
      a,
    );
  }
  for (let [x, z, c] of [
    [5, 53.8, 0xfa6132],
    [-29, 45.4, 0x2297d0],
    [48, -35, 0xf5a425],
  ]) {
    let g = group(scene, x, 0.11, z);
    sailboats.push(g);
    shape(g, 'pot', 0x613720, 0, 0.113, 0, 1.73, 0.67, 0.637, PI);
    shape(g, 'pole', 0xe88d35, 0, 0.397, 0, 1.734, 0.14, 0.655);
    shape(g, 'pole', 0x91482d, 0, 1.84, 0, 0.055, 3.61, 0.055);
    // Double-sided triangular sails with a coloured stripe.
    for (let s of [-1, 1]) {
      let sail = new T.BufferGeometry();
      let h = s < 0 ? 3.34 : 2.86;
      sail.setAttribute(
        'position',
        new T.Float32BufferAttribute(
          [
            0.1 * s,
            h,
            0,
            1.45 * s,
            0.68,
            0,
            0.1 * s,
            0.68,
            0,
            0.1 * s,
            h,
            0,
            0.1 * s,
            0.68,
            0,
            1.45 * s,
            0.68,
            0,
          ],
          3,
        ),
      );
      sail.computeVertexNormals();
      shape(g, sail, s < 0 ? 0xfff7dc : c, 0, 0, 0, 1);
      rod(g, 0x84522f, [0.1 * s, 0.67, 0], [1.45 * s, 0.67, 0], 0.031);
    }
    box(g, c, 0.341, 3.43, 0, 0.673, 0.308, 0.038);
    fuse(g);
  }
  // Shells, starfish and driftwood along the sand.
  for (let i = 0; i < 370; i++) {
    let a = i * 2.4,
      r = 49,
      x,
      z;
    for (let j = 0; j < 5; j++) {
      x = cos(a) * r;
      z = sin(a) * r;
      r += shore(x, z) - 4.5;
    }
    x += range(-1.3, 1.3);
    z += range(-1.3, 1.3);
    let y = ground(x, z);
    if (y < 0.08) continue;
    if (i % 5 === 0) {
      for (let j = 0; j < 5; j++) {
        let v = (j * TAU) / 5 + a;
        shape(
          coast,
          'gem',
          0xff7643,
          x + sin(v) * 0.104,
          y + 0.082,
          z + cos(v) * 0.104,
          0.057,
          0.044,
          0.162,
          0,
          v,
        );
      }
      rock(coast, 0xffb565, x, y + 0.094, z, 0.089, 0.056, 0.091);
    } else if (i % 6 === 0) {
      rod(coast, 0xbf894f, [x, y + 0.068, z], [x + 0.42, y + 0.059, z + 0.31], 0.073);
    } else
      rock(coast, pick([0xffceac, 0xfef1d4, 0xc89a84]), x, y + 0.068, z, 0.104, 0.067, 0.137, 0.085, a);
  }
  batch(coast, false);
  // Clumps of ground cover, toadstools and tiny flower heads at the edges of the path.
  function fern(x, z, k) {
    if (z > 33 && z < 36.45 && abs(x) < 5.4) return;
    let g = group(flora, x, ground(x, z) - 0.028, z);
    g.scale.setScalar(k);
    for (let j = 0; j < 9; j++) {
      let a = j * 2.4,
        r = range(0.18, 0.37);
      shape(
        g,
        'gem',
        pick([0x258348, 0x49ae49, 0x7bc634, 0xbadc4f]),
        cos(a) * r,
        range(0.15, 0.265),
        sin(a) * r,
        0.138,
        0.059,
        r + 0.167,
        -range(0.27, 0.97),
        PI / 2 - a,
      );
    }
  }
  for (let i = 0; i < 500; i++) {
    let z = range(-18, 40),
      x = i < 100 ? trail(z) + (i % 2 ? 1 : -1) * range(2.36, 4.7) : range(-46, 46);
    if (shore(x, z) < 6 || cave(x, z) || abs(x - trail(z)) < 1.98 || ground(x, z) > 9) continue;
    fern(x, z, range(0.57, 1.36));
    if (i % 3 === 0)
      for (let j = 0; j < 3; j++) {
        let px = x + range(-0.63, 0.63),
          pz = z + range(-0.4, 0.4),
          h = ground(px, pz),
          k = range(0.085, 0.183);
        if (pz > 33 && pz < 36.5 && abs(px) < 4.2) continue;
        shape(flora, 'pole', 0xffedd3, px, h + k, pz, k * 0.296, k * 2.6, k * 0.296);
        rock(flora, j % 2 ? 0xffad31 : 0xf35235, px, h + k * 2.16, pz, k * 1.25, k * 0.86, k * 1.24);
        for (let n of [-1, 1])
          rock(flora, 0xffecba, px + k * n * 0.57, h + k * 2.75, pz, k * 0.207, k * 0.18, k * 0.2);
      }
  }
  for (let x of [-2.9, -2.36, 2.8, 3.32, 4.76]) fern(x, range(36, 37.25), 0.74);
  for (let q of blockers) {
    if (q.type === 'stone' && q.y < 10 && q.y > 1.3) {
      for (let i = 0; i < 4; i++) {
        let a = range(0, TAU);
        rock(
          flora,
          0x669c44,
          q.x + cos(a) * q.r * 0.51,
          q.y + q.r * 0.811,
          q.z + sin(a) * q.r * 0.51,
          0.43 * q.r,
          0.184 * q.r,
          0.425 * q.r,
        );
      }
    }
    if (q.type === 'wood' && q.parts && !q.palm) {
      // Tree roots, forked boughs and fruit disappear with their own canopy.
      let g = group(flora, q.x, q.y, q.z);
      g.tree = q;
      let k = q.r / 0.34;
      for (let j = 0; j < 4; j++) {
        let a = j * 1.59;
        rod(g, 0x73442a, [0, 0.64 * k, 0], [cos(a) * k, 0.035, sin(a) * k], 0.188 * k, 'cone');
      }
      if (!q.pine && rand() < 0.58) {
        for (let j = 0; j < 11; j++) {
          let a = j * 2.4,
            r = range(1, 2.46) * k,
            y = range(1.86, 2.73) * k;
          rock(
            g,
            j % 2 ? 0xff782b : 0xf7cd23,
            r * cos(a),
            y,
            r * sin(a),
            0.156 * k,
            0.201 * k,
            0.156 * k,
          );
          rod(g, 0x3d6737, [r * cos(a), y, r * sin(a)], [r * cos(a), y + 1.5 * k, r * sin(a)], 0.015);
        }
      }
    }
  }
  // Amber lamps, stepping stones and festoon flags frame the approach to the forest.
  for (let j = 0; j < 79; j++) {
    let z = range(-1, 34),
      x = trail(z) + range(-1.85, 1.85),
      y = ground(x, z);
    rock(
      flora,
      pick([0xe3b777, 0xf6d595, 0xd3a478]),
      x,
      y + 0.023,
      z,
      range(0.107, 0.3),
      0.038,
      0.106,
      0.025,
      rand(),
    );
  }
  for (let z of [29, 16, 6]) {
    let x = trail(z);
    for (let s of [-1, 1]) {
      let a = x + s * 3.2;
      let y = ground(a, z),
        r = group(flora, a, y, z);
      shape(r, 'pole', 0x62402d, 0, 1.074, 0, 0.079, 2.25, 0.079);
      shape(r, 'pole', 0x254556, 0, 1.841, 0, 0.213, 0.096, 0.213);
      cone(r, 0x1e4c59, 0, 2.354, 0, 0.336, 0.31, 0.336);
      shape(r, 'pole', 0xffcb55, 0, 2.058, 0, 0.164, 0.371, 0.164);
      for (let j = 0; j < 4; j++)
        box(r, 0x224755, 0.138 * (j % 2 ? 1 : -1), 2, 0.138 * (j < 2 ? 1 : -1), 0.027, 0.417, 0.027);
    }
  }
  let z = 22,
    x = trail(z);
  for (let i = 0; i <= 16; i++) {
    let u = (i - 8) / 8,
      h = ground(x, z) + 3.6 + u * u * 1.2;
    if (i === 0 || i === 16)
      rod(flora, 0x825632, [x + u * 4, ground(x + u * 4, z) - 0.3, z], [x + u * 4, h + 0.19, z], 0.081);
    if (i > 0)
      rod(
        flora,
        0x7b5d46,
        [x + u * 4, h, z],
        [x + u * 4 - 0.5, ground(x, z) + 3.6 + (u - 0.125) ** 2 * 1.2, z],
        0.019,
      );
    if (i > 0 && i < 16)
      cone(
        flora,
        [0xffd249, 0x19bca6, 0xff7443, 0xffefb4][i % 4],
        x + u * 4,
        h - 0.225,
        z,
        0.219,
        0.46,
        0.046,
        PI,
        0,
        u * 0.43,
      );
  }
  gardenTiles.push(...sceneryTiles(flora, 20, false));
  for (let cell of gardenTiles) for (let mesh of cell.children) mesh.computeBoundingSphere();
  // Hanging crystals, seams in the cave walls, alpine cairns and circling snow.
  for (let i = 0; i < 90; i++) {
    let s = i % 2 ? 1 : -1,
      z = range(-17, -3),
      x = s * range(0.44, 3.28),
      h = ground(x, z);
    let len = range(0.57, 2.37);
    shape(cavern, 'gem', pick([0x9186ff, 0x559acb, 0x59dce9]), x, h + 6.6, z, 0.248, len, 0.221, -0.08);
    if (i % 3 === 0) {
      let X = s * 3.83,
        Y = h + range(0.7, 3.8);
      shape(cavern, 'gem', 0x53ebfb, X, Y, z, 0.34, 0.92, 0.17, 0.55, 0.13, s * 0.74);
      rod(cavern, 0x80eefa, [X, Y, z], [X + 0.22, Y + 0.79, z + 0.88], 0.055);
    }
  }
  for (let i = 0; i < 24; i++) {
    let a = i * 2.4,
      r = range(6.7, 10.3),
      x = 6 + cos(a) * r,
      z = -32 + sin(a) * r,
      h = ground(x, z);
    if (abs(x - trail(z)) < 3 || h < 12) continue;
    for (let k = 0; k < 4; k++)
      rock(
        cavern,
        k === 3 ? 0xe5faff : 0x6485a7,
        x,
        h + 0.187 * k,
        z,
        0.398 - k * 0.061,
        0.141,
        0.35 - k * 0.052,
        0.014,
        a,
      );
    if (i % 2 === 0)
      for (let k = -1; k <= 1; k++)
        shape(
          cavern,
          'gem',
          0x89e7ff,
          x + k * 0.353,
          h + 0.35,
          z - 0.23,
          0.202,
          0.97 - abs(k) * 0.35,
          0.174,
          0,
          0,
          -k * 0.32,
        );
  }
  batch(cavern, false);
  let flakes = new T.BufferGeometry(),
    pts = [];
  for (let i = 0; i < 440; i++) pts.push(range(-14, 14), range(-1, 11), range(-14, 14));
  flakes.setAttribute('position', new T.Float32BufferAttribute(pts, 3));
  const winter = new T.Points(
    flakes,
    new T.PointsMaterial({
      color: 0xffffff,
      size: 0.055,
      transparent: true,
      opacity: 0.83,
      depthWrite: false,
    }),
  );
  winter.position.set(6, 16, -32);
  scene.add(winter);
  snowfall.push(winter);
  seed = islandSeed;
}
function animateCoast(time) {
  for (let group of gardenTiles)
    for (let obj of group.children) {
      let b = obj.boundingSphere;
      obj.visible = b.center.distanceTo(camera.position) < 21 + b.radius;
    }
  for (let [j, g] of sailboats.entries()) {
    g.position.y = 0.12 + 0.112 * sin(time * 1.33 + j);
    g.rotation.z = 0.068 * sin(time * 1.24 + j);
    g.rotation.y = 0.34 + 0.31 * cos(time * 0.33 + j);
  }
  beaconLens.rotation.y = time * 1.27;
  let winter = snowfall[0];
  winter.visible = P.z < -8;
  if (winter.visible) {
    let points = winter.geometry.attributes.position;
    for (let j = 0; j < points.count; j++)
      points.setY(j, ((((j * 7.63 - time * 0.822) % 13) + 13) % 13) - 1.6);
    points.needsUpdate = true;
    winter.position.x = 6 + sin(time * 0.61) * 1.6;
  }
}
