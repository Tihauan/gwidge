'use strict';

// Paint small variations into the ground instead of repeating a flat colour.
const breeze = { value: 0 };
function terrainFinish(material) {
  material.onBeforeCompile = (shader) => {
    shader.vertexShader =
      'varying vec3 groundPoint;\n' +
      shader.vertexShader.replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\n groundPoint = position;',
      );
    shader.fragmentShader =
      'varying vec3 groundPoint;\n' +
      shader.fragmentShader.replace(
        '#include <color_fragment>',
        `#include <color_fragment>
   vec2 p=groundPoint.xz;
   float brokenLight=sin(p.x*3.3+sin(p.y*4.7))*sin(p.y*3.5+cos(p.x*2.7));
   float vein=sin(p.x*1.7+p.y*1.16+sin(p.x*4.8))*sin(p.y*5.1);
   float grain=fract(52.982*fract(dot(floor(p*47.),vec2(.06711056,.00583715))));
   diffuseColor.rgb*=1.+.041*brokenLight+.028*vein+.055*(grain-.5);`,
      );
  };
  material.needsUpdate = true;
}
function shadeGround() {
  let geo = land.geometry,
    p = geo.attributes.position,
    c = geo.attributes.color;
  if (geo.userData.painted) return;
  geo.userData.painted = true;
  let nx = geo.parameters.widthSegments + 1,
    m = geo.parameters.widthSegments / geo.parameters.width;
  for (let o of blockers) {
    const tree = o.type === 'wood',
      radius = tree ? 3.7 : o.r + 1;
    let col = Math.round(o.x * m + (nx - 1) / 2),
      row = Math.round(o.z * m + (nx - 1) / 2),
      n = Math.ceil(m * radius);
    for (let j = row - n; j <= row + n; j++)
      for (let i = col - n; i <= col + n; i++) {
        let k = j * nx + i;
        if (k < 0 || k >= p.count) continue;
        let d = hypot(p.getX(k) - o.x, p.getZ(k) - o.z);
        if (d > radius) continue;
        let a = (tree ? 0.24 : 0.28) * smooth(radius, 0, d);
        c.setXYZ(k, c.getX(k) * (1 - a), c.getY(k) * (1 - a * 0.83), c.getZ(k) * (1 - a * 0.34));
      }
  }
  c.needsUpdate = true;
}
const swayingLeaves = mat(0xffffff).clone();
swayingLeaves.onBeforeCompile = (shader) => {
  shader.uniforms.windTime = breeze;
  shader.vertexShader =
    'uniform float windTime;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
  #ifdef USE_INSTANCING
   vec3 base=instanceMatrix[3].xyz;
   float sway=sin(windTime*1.53+base.x*.69+base.z*.41)+.37*sin(windTime*3.7+base.z*.6);
   transformed.x+=.048*sway*(.62+position.y);
   transformed.z+=.021*sway;
  #endif`,
    );
};
function finishWorld() {
  terrainFinish(mainLand.material);
  for (let cell of [...gardenTiles, ...grassTiles])
    for (let o of cell.children) {
      if (o.geometry === geos.gem || o.geometry === geos.cone) o.material = swayingLeaves;
    }
}
function addScenery() {
  const parent = layers[region].root;
  if (parent.userData.polished) return;
  parent.userData.polished = true;
  shadeGround();
  const g = group(parent),
    old = seed;
  seed = 701 + region;
  // A plank jetty with rope rails, freight and a lifesaver on each south beach.
  let edge = 42;
  while (shore(-3, edge) > 3.3 && edge < 58) edge += 0.1;
  let dock = group(g, -3, 0.74, edge);
  for (let j = 0; j < 20; j++) {
    box(dock, j % 2 ? 0xa35d37 : 0xc78751, 0, 0, 0.37 * j, 2.52, 0.144, 0.35);
    for (let s of [-1, 1]) box(dock, 0x56332c, s * 0.91, 0.078, 0.37 * j, 0.061, 0.022, 0.062);
  }
  for (let s of [-1, 1]) {
    for (let j = 0; j < 4; j++) {
      let z = j * 2.32;
      shape(dock, 'pole', 0x684236, s * 1.23, -0.242, z, 0.123, 2.37, 0.123);
      shape(dock, 'pole', 0xf3da96, s * 1.23, 0.719, z, 0.135, 0.185, 0.135);
      if (j === 3) continue;
      for (let h = 0; h < 5; h++)
        rod(
          dock,
          0xecc88b,
          [s * 1.23, 0.73 - 0.175 * sin(h * 0.628), z + h * 0.464],
          [s * 1.23, 0.73 - 0.175 * sin((h + 1) * 0.628), z + (h + 1) * 0.464],
          0.022,
        );
    }
    for (let j = 0; j < 2; j++) {
      let crate = group(dock, s * 0.68, 0.42, 4.55 + j * 0.77);
      box(crate, 0x8e532e, 0, 0, 0, 0.66, 0.68, 0.66);
      for (let v of [-1, 1]) {
        box(crate, 0xe2a467, 0, v * 0.29, 0, 0.71, 0.084, 0.713);
        box(crate, 0xd99050, v * 0.29, 0, 0, 0.085, 0.67, 0.7);
      }
      box(crate, 0xc58245, 0, 0, -0.353, 0.087, 0.838, 0.042, 0, 0, 0.75);
    }
  }
  shape(dock, 'ring', 0xf25124, 1.22, 0.536, 0.29, 0.357, 0.357, 0.715, 0, 0.31);
  // Forest borders: fiddleheads, white bells, spotted caps, fallen cones and ferns.
  for (let o of blockers) {
    if (o.type !== 'wood' || rand() < 0.22) continue;
    for (let j = 0; j < 3; j++) {
      let a = range(0, TAU),
        r = range(0.74, 2.36),
        x = o.x + r * cos(a),
        z = o.z + r * sin(a),
        y = ground(x, z);
      if (shore(x, z) < 4 || abs(trail(z) - x) < 1.9 || dens.some((q) => dist(q, { x, z }) < 2.8))
        continue;
      if (region === 2) {
        rock(g, 0xe6faff, x, y, z, 0.76, 0.19, 0.58, 0, a);
        for (let s of [-1, 1])
          shape(g, 'gem', 0xa2e9ff, x + s * 0.1, y + 0.14, z, 0.077, 0.323, 0.078, 0.21, 0, -s * 0.44);
      } else if (j === 0) {
        for (let n = 0; n < 3; n++)
          rock(g, n % 2 ? 0x9b6239 : 0xba7745, x, y + 0.056 + n * 0.056, z, 0.087, 0.063, 0.078, 0.1, n);
      } else if (j === 1) {
        rod(g, 0x337832, [x, y, z], [x + 0.07, y + 0.56, z], 0.017);
        for (let n = 0; n < 3; n++) {
          let s = n % 2 ? 1 : -1;
          shape(
            g,
            'pot',
            region ? 0xffbe57 : 0xfffce5,
            x + 0.07 + s * 0.062,
            y + 0.262 + 0.12 * n,
            z,
            0.052,
            0.095,
            0.056,
            0,
            0,
            s * 0.389,
          );
        }
      } else {
        for (let n = 0; n < 5; n++) {
          let angle = a + 1.257 * n;
          shape(
            g,
            'gem',
            region ? 0xd77512 : 0x52922c,
            x + 0.185 * cos(angle),
            y + 0.113,
            z + 0.185 * sin(angle),
            0.058,
            0.285,
            0.087,
            0.68,
            angle,
            angle,
          );
        }
      }
    }
  }
  // Small stone waymarkers follow the bend of each path.
  for (let z = 31; z >= -24; z -= 4.25) {
    for (let s of [-1, 1]) {
      let x = trail(z) + s * 2.03;
      if (cave(x, z)) continue;
      for (let j = 0; j < 3; j++) {
        let k = z + 0.34 * j;
        rock(
          g,
          region === 2 ? 0xe8f7ff : region ? 0xa56545 : 0xc9a676,
          x,
          ground(x, k) + 0.039,
          k,
          0.192,
          0.094,
          0.133,
          0.08,
          j,
        );
      }
    }
  }
  if (region === 2) {
    // Fire-warmed marker lanterns guide the snow trail.
    for (let j = 0; j < 12; j++) {
      let z = 33 - j * 5.4,
        x = trail(z) + (j % 2 ? 1 : -1) * 2.65,
        y = ground(x, z);
      shape(g, 'pole', 0x203c5a, x, y + 0.493, z, 0.101, 1.34, 0.101);
      box(g, 0xffd973, x, y + 1.27, z, 0.31, 0.392, 0.303);
      cone(g, 0x38456d, x, y + 1.62, z, 0.332, 0.32, 0.332);
      rock(g, 0xe3f5ff, x, y + 1.686, z, 0.29, 0.129, 0.295);
    }
  }
  batch(g, false);
  seed = old;
}
