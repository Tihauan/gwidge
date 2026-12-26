'use strict';

// Snow settles on the upper faces of each whorl, leaving broken, drooping tips.
function whorl(covered) {
  const points = [];
  const at = (i, ring) => {
    const a = (i * PI) / 8;
    const tip = (i % 2 === 0 ? 1 : 0.66) + 0.08 * cos(5 * a);
    const radius = [tip * (covered ? 0.91 : 1), 0.43 + 0.06 * sin(3 * a), 0.019][ring];
    const y = [
      -0.57 - 0.35 * tip + (covered ? 0.18 + 0.095 * cos(5 * a) : 0),
      0.02 + (covered ? 0.15 : 0),
      1.26 + (covered ? 0.12 : 0),
    ][ring];
    return [sin(a) * radius, y, cos(a) * radius];
  };
  for (let i = 0; i < 16; i++) {
    for (let j = 0; j < 2; j++)
      points.push(
        ...at(i, j),
        ...at(i + 1, j),
        ...at(i, j + 1),
        ...at(i + 1, j),
        ...at(i + 1, j + 1),
        ...at(i, j + 1),
      );
    points.push(...at(i + 1, 0), ...at(i, 0), 0, -0.39, 0);
  }
  let geometry = new T.BufferGeometry();
  geometry.setAttribute('position', new T.Float32BufferAttribute(points, 3));
  geometry.computeVertexNormals();
  return geometry;
}
const firSkirts = [whorl(false), whorl(true)];
function bough(parent, m, x, z) {
  const r = 1.87 - 0.351 * m,
    h = 2.61 + m * 1.14,
    spin = x * 1.14 + z * 0.18 + m * 0.66;
  const lean = sin(z + x) * 0.055;
  shape(parent, firSkirts[0], m % 2 ? 0x1d596e : 0x135367, m * lean, h, 0, r, 1.35, r, lean, spin);
  shape(parent, firSkirts[1], m % 2 ? 0xe1f8ff : 0xc2e3f9, m * lean, h, 0, r, 1.35, r, lean, spin);
}
function fallingWater(root) {
  const ribbons = new T.PlaneGeometry(4.5, 1, 44, 25),
    v = ribbons.attributes.position;
  for (let i = 0; i < v.count; i++) {
    let x = v.getX(i),
      u = 0.5 - v.getY(i),
      z = 1.9 + 1.45 * sqrt(u) + 0.14 * sin(6 * x);
    v.setXYZ(i, 22 + x * (1 + 0.1 * u), ground(22 + x, 3) + 7.03 - 7.33 * u, z);
  }
  const sheet = new T.Mesh(
    ribbons,
    new T.ShaderMaterial({
      uniforms: { u: breeze },
      side: T.DoubleSide,
      vertexShader: `varying vec2 stream;uniform float u;
    void main(){stream=uv;vec3 p=position;p.z+=.078*sin(20.*uv.y+6.*u+12.*uv.x);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
      fragmentShader: `varying vec2 stream;uniform float u;
    void main(){
     float x=stream.x+.006*sin(18.*stream.y+u*5.);
     float y=sqrt(max(0.,1.-stream.y))-.54*u;
     float ridge=.5+.3*sin(147.*x)+.18*sin(69.*x);
     float bubbles=smoothstep(.71,.95,ridge+.16*sin(y*38.+92.*x));
     float froth=1.-smoothstep(.0,.24,stream.y+.042*sin(58.*x+7.*u));
     vec3 pool=mix(vec3(.03,.52,.65),vec3(.39,.89,.97),ridge);
     gl_FragColor=vec4(mix(pool,vec3(.93,1.,1.),min(1.,froth+.56*bubbles+.22*stream.y)),1.);
    }`,
    }),
  );
  root.add(sheet);
  const foam = new T.InstancedMesh(
    geos.ball,
    new T.MeshBasicMaterial({ color: 0xdefaff, transparent: true, opacity: 0.67, depthWrite: false }),
    64,
  );
  root.add(foam);
  foam.frustumCulled = false;
  return foam;
}
const pose = new T.Object3D();
function cascade(foam, time) {
  foam.visible = hypot(P.x - 22, P.z - 3) < 36;
  if (!foam.visible) return;
  for (let i = 0; i < foam.count; i++) {
    let phase = (time * 0.95 + i * 0.618) % 1,
      x = 22 + 2.18 * cos(i * 2.39);
    pose.position.set(
      x,
      ground(x, 3) + 0.21 + phase * (1 - phase) * (i % 3 ? 2.1 : 5),
      3.1 + phase * 0.98,
    );
    pose.scale.setScalar((i % 3 ? 0.273 : 0.086) * (1 - 0.9 * phase));
    pose.updateMatrix();
    foam.setMatrixAt(i, pose.matrix);
  }
  foam.instanceMatrix.needsUpdate = true;
}
function seasonalDrift(root, gold) {
  const geom = gold ? new T.OctahedronGeometry(1) : geos.rock;
  const dust = new T.InstancedMesh(
    geom,
    new T.MeshBasicMaterial({ transparent: true, opacity: gold ? 0.88 : 0.76, depthWrite: false }),
    gold ? 108 : 192,
  );
  for (let i = 0; i < dust.count; i++)
    dust.setColorAt(i, new T.Color(gold ? [0xe7762e, 0xffcb25, 0xff8641, 0xf9431e][i % 4] : 0xe2fbff));
  dust.frustumCulled = false;
  root.add(dust);
  return dust;
}
function drift(dust, time) {
  dust.visible = !preferences.reduced && !economy;
  if (!dust.visible) return;
  const gold = region === 1,
    d = 24;
  for (let i = 0; i < dust.count; i++) {
    let phase = (time * (gold ? 0.125 : 0.16) + i * 0.38837) % 1;
    let x = (i * 8.371 + time * 0.414 - P.x) % d,
      z = (i * 11.721 - P.z) % d;
    x = P.x + ((x + d) % d) - 12 + 1.08 * sin(i + time);
    z = P.z + ((z + d) % d) - 12 + 0.34 * sin(i * 0.521 + time);
    pose.position.set(x, P.y + 8.8 - 10.1 * phase, z);
    let size =
      (gold ? 0.081 : 0.028) * sin(phase * PI) * smooth(1, 3, camera.position.distanceTo(pose.position));
    pose.rotation.set(time * 1.79 + i, i, time * 0.813);
    pose.scale.set(size, size * (gold ? 0.22 : 1), size * (gold ? 1.72 : 1));
    pose.updateMatrix();
    dust.setMatrixAt(i, pose.matrix);
  }
  dust.instanceMatrix.needsUpdate = true;
  pose.rotation.set(0, 0, 0);
}
