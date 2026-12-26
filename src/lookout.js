'use strict';

// A raised view at each rest stop lets hikers orient themselves by the terrain.
let viewBearing = 0,
  viewAngle = 0.43;
function lookAround() {
  let site = nearbyPost();
  if (!site) return;
  switchMode('lookout');
  $('veil').hidden = true;
  $('vista').hidden = false;
  viewBearing = atan2(-P.x, P.z);
  viewAngle = P.y < 9 ? 0.52 : 0.427;
  label('vistaTitle', panoramaNames[region][outposts.indexOf(site)]);
  $('sightings').innerHTML = atlasSites
    .map(
      (q, i) =>
        '<button data-do="sight-' +
        i +
        '" class="sight" aria-label="' +
        q.name +
        '">' +
        icon(i < 3 ? 'sun' : i < 6 ? 'catch' : i < 8 ? 'bell' : i === 8 ? 'home' : 'pet') +
        '<span>' +
        q.name +
        ' · ' +
        Math.ceil(dist(q, P)) +
        ' m</span></button>',
    )
    .join('');
}
function lookoutCamera() {
  const d = t - (lookoutCamera.time || t);
  lookoutCamera.time = t;
  viewBearing += (held('ArrowRight') - held('ArrowLeft')) * min(0.07, d) * 1.61;
  player.visible = false;
  if (companion) companion.visible = false;
  camera.position.set(P.x, max(17.5, P.y + 10), P.z);
  camera.rotation.set(-viewAngle, -viewBearing, 0, 'YXZ');
  camera.updateMatrixWorld();
  clearView(camera.position, new V(0, 0, 1), 0.01);
  let marks = [];
  atlasSites.forEach((s, i) => {
    let v = new V(s.x, ground(s.x, s.z) + 1.88, s.z).project(camera);
    let b = buttonFor('sight-' + i);
    if (!b) return;
    b.hidden = true;
    let x = innerWidth * (1 + v.x) * 0.5,
      y = innerHeight * (1 - v.y) * 0.5;
    if (v.z < 0 || v.z > 1 || x < 35 || x > innerWidth - 35 || y < 85 || y > innerHeight - 83) return;
    marks.push({ b, x, y });
  });
  let placed = [];
  for (let { b, x, y } of marks.sort(
    (a, b) => abs(a.x - innerWidth * 0.5) - abs(b.x - innerWidth * 0.5),
  )) {
    x = clamp(x, 95, innerWidth - 95);
    for (
      let trial = 0;
      trial < 5 && placed.some((p) => abs(p.x - x) < 190 && abs(p.y - y) < 48);
      trial++
    )
      y -= 49;
    if (y < 90) continue;
    b.style.left = x + 'px';
    b.style.top = y + 'px';
    b.hidden = false;
    placed.push({ x, y });
  }
}
function sight(i) {
  if (mode !== 'lookout') return;
  showMap();
  selectSite(i);
}
