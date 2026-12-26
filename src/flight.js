'use strict';

// Trail movement: rise on an updraft, steer downhill on a cloth glider,
// and climb the last steep metres on foot with alternating handholds.
const glider = group(player, 0, 2.77, 0);
function sailPanel(a, b, c, shade) {
  let geom = new T.BufferGeometry();
  geom.setAttribute('position', new T.Float32BufferAttribute([...a, ...b, ...c, ...a, ...c, ...b], 3));
  geom.computeVertexNormals();
  shape(glider, geom, shade, 0, 0, 0, 1);
}
for (let s of [-1, 1]) {
  let nose = [0, 0.22, 1],
    tip = [s * 2.35, -0.19, -0.87],
    tail = [0, 0.06, -1.03],
    middle = [1.31 * s, 0.14, -0.96];
  sailPanel(nose, middle, tip, 0xff9630);
  sailPanel(nose, tail, middle, 0xffdb53);
  sailPanel([s * 0.91, 0.15, 0.19], [s * 1.72, -0.06, -0.6], [s * 0.5, 0.34, -0.53], 0x178b8f);
  rod(glider, 0x603727, nose, tip, 0.051);
  rod(glider, 0x5b3931, [1.21 * s, 0.059, -0.15], [0.48 * s, -1.09, 0.12], 0.027);
}
rod(glider, 0x47312a, [-0.62, -1.09, 0.12], [0.62, -1.09, 0.12], 0.045);
fuse(glider);
glider.visible = false;
let safeLanding = { ...start },
  air = 0,
  lift = 0,
  flightY = 0,
  climb = 0,
  airTime = 0;
const currents = [
    [-6, 21],
    [14, -12],
    [-15, 5],
    [5, 30],
  ],
  windRings = [];
for (let i = 0; i < currents.length; i++) {
  let g = group(scene);
  windRings.push(g);
  for (let j = 0; j < 3; j++) {
    let m = new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.43,
      color: 0xfffdd8,
      depthWrite: false,
      side: T.DoubleSide,
    });
    let loop = shape(g, new T.RingGeometry(0.96, 1, 25, 1, 0, 4.92), m, 0, 0, 0, 1, 1, 1, -PI / 2);
    loop.castShadow = false;
  }
}
function landFlight() {
  if (air && !free(P.x, P.z)) place(player, safeLanding.x, safeLanding.z);
  air = lift = airTime = 0;
  glider.visible = false;
  P.y = ground(P.x, P.z);
}
function launch() {
  if (mode !== 'play') return;
  if (air > 0) {
    lift = -7;
    glider.visible = false;
    return;
  }
  stopWalk();
  safeLanding = { x: P.x, z: P.z };
  training = 0;
  dodge = 0;
  flightY = P.y + 0.03;
  air = 0.03;
  airTime = 0;
  lift = 7.6 + feathers.toString(2).split('1').length * 0.17;
  glider.visible = true;
  pitch = max(pitch, 0.37);
  tone(644);
}
function stepFlight(dt) {
  let altitude = ground(P.x, P.z),
    onWind = currents.some(([x, z]) => hypot(P.x - x, P.z - z) < 2);
  if (!air) {
    P.y = altitude;
    let steep =
      ground(P.x + sin(player.rotation.y) * 0.65, P.z + cos(player.rotation.y) * 0.65) - altitude;
    climb = motion > 0.18 && steep > 0.34 ? 1 : 0;
    return;
  }
  climb = 0;
  airTime += dt;
  if (free(P.x, P.z)) safeLanding = { x: P.x, z: P.z };
  if (glider.visible && onWind && air < 7 && !cave(P.x, P.z)) lift = 5.1;
  else lift = max(glider.visible ? -1.42 + treasureCount() * 0.091 : -10, lift - dt * 10.4);
  if (glider.visible && motion < 0.16 && airTime > 0.28)
    move(player, sin(yaw) * dt * 4.4, -cos(yaw) * dt * 4.4);
  if (glider.visible) player.rotation.y = PI - yaw;
  altitude = ground(P.x, P.z);
  flightY += lift * dt;
  if (cave(P.x, P.z) && flightY > altitude + 1.66) {
    flightY = altitude + 1.66;
    lift = -0.5;
  }
  air = flightY - altitude;
  P.y = flightY;
  if (air <= 0) landFlight();
}
function poseFlight() {
  player.children[1].position.y = 0.052 - air;
  if (glider.visible) {
    arms[0].rotation.x = arms[1].rotation.x = -2.77;
    blade.visible = false;
    glider.rotation.x = 0.114;
    glider.rotation.z = sin(t * 2.27) * 0.049;
    legs[0].rotation.x = legs[1].rotation.x = 0.64;
  } else if (climb) {
    arms[0].rotation.x = -2.15 + 0.66 * sin(walk);
    arms[1].rotation.x = -2.15 - 0.66 * sin(walk);
    body.rotation.x = 0.32;
    blade.visible = false;
  } else blade.visible = played && !!activeEncounter();
  for (let [i, g] of windRings.entries()) {
    let [x, z] = currents[i];
    g.position.set(x, ground(x, z), z);
    g.visible = played && dist(g.position, P) < 22;
    if (g.visible)
      g.children.forEach((v, j) => {
        let u = (t * 0.57 + j / 3) % 1;
        v.position.y = u * 4;
        v.scale.setScalar(0.68 + u * 0.44);
        v.rotation.z = j + t * 1.54;
        v.material.opacity = 0.6 * sin(PI * u);
      });
  }
}
