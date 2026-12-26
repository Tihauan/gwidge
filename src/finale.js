'use strict';

// The harbour sequence borrows the home scenery without moving the player
// or writing a different island to the save slot.
let homecoming = null,
  celebrationTime = 0;
function watchFleet() {
  if (!finishedVoyage() || inCombat()) return;
  switchMode('fleet');
  $('veil').hidden = true;
  $('fleet').hidden = false;
  if (!homecoming) {
    homecoming = group(scene);
    for (let i = 0; i < 7; i++) {
      let vessel = sailboats[i % 2].clone(),
        hull = vessel.children[0];
      hull.geometry = hull.geometry.clone();
      const paint = hull.geometry.attributes.color,
        shade = keepsakeLamps[i].material.color;
      for (let j = 0; j < paint.count; j++) {
        if (
          hull.geometry.attributes.position.getY(j) > 0.65 &&
          paint.getZ(j) < 0.75 &&
          paint.getX(j) + paint.getZ(j) > 0.4
        )
          paint.setXYZ(j, shade.r, shade.g, shade.b);
      }
      homecoming.add(vessel);
    }
    for (let i = 0; i < 42; i++) {
      const lantern = group(homecoming);
      const v = shape(lantern, 'pot', glow(i % 3 ? 0xffbe48 : 0xffe6a1), 0, 0, 0, 0.138, 0.339, 0.138);
      v.castShadow = false;
      box(lantern, 0xa5552a, 0, -0.165, 0, 0.19, 0.06, 0.19);
    }
  }
  homecoming.visible = true;
  celebrationTime = t;
  layers[region].root.visible = false;
  layers[0].root.visible = true;
  for (let boat of sailboats) boat.visible = false;
  sky.material.uniforms.zone.value = seaMat.uniforms.zone.value = 1;
}
function endFilm() {
  if (!homecoming) return;
  homecoming.visible = false;
  layers[0].root.visible = false;
  layers[region].root.visible = true;
  for (let boat of sailboats) boat.visible = true;
  sky.material.uniforms.zone.value = seaMat.uniforms.zone.value = region;
  $('fleet').hidden = true;
  mirrorTime = -1;
}
function harbourCamera() {
  const time = t - celebrationTime,
    progress = preferences.reduced ? 1 : smooth(0, 12, time);
  const distance = 24 + max(0, 1.4 - camera.aspect) * 12;
  camera.position.set(mix(-7, 1, progress), mix(12, 6.8, progress), 66 - distance + progress * 4);
  camera.lookAt(-0.38, mix(4, 1.35, progress), 65);
  player.visible = false;
  if (companion) companion.visible = false;
  homecoming.children.forEach((v, i) => {
    if (i < 7) {
      const side = i % 2 ? 1 : -1,
        k = floor(i / 2);
      const u = preferences.reduced ? 1 : smooth(0.35 * k, 10 + 0.35 * k, time);
      v.position.set(
        side * (mix(7, 1.6, u) + k * 2.05),
        0.12 + 0.09 * sin(t * 1.8 + i),
        mix(66, 57, u) + k * 1.52,
      );
      v.rotation.set(
        0.03 * sin(i + t),
        -side * (0.37 + 0.16 * sin(0.7 * t + i)),
        0.054 * sin(t * 1.9 + i),
      );
    } else {
      let y = preferences.reduced ? i % 16 : (time * 0.88 + i * 3.746) % 22;
      v.position.set(sin(i * 3.31) * 15 + cos(i + t * 0.45), 0.4 + y, 61 + sin(i) * 6);
      v.scale.setScalar(smooth(0, 2, y) * smooth(22, 18, y));
    }
  });
  for (let v of keepsakeLamps) v.visible = true;
  label('filmTitle', progress > 0.7 ? 'Welcome home, Adam' : 'Seven lights on the water');
  label(
    'filmCaption',
    progress > 0.7
      ? 'A game by Adam  •  Three islands, one home'
      : 'Captain Moss calls, “There they are! Every last boat.”',
  );
}
