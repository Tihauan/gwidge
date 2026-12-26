'use strict';

// Render a small mirrored view only near the coast. Distort it in the sea shader.
const reflection = new T.WebGLRenderTarget(512, 320),
  reflected = new T.PerspectiveCamera(),
  reflectMatrix = new T.Matrix4(),
  look = new V();
let mirrorTime = -1;
Object.assign(seaMat.uniforms, {
  mirrorMap: { value: reflection.texture },
  mirrorMatrix: { value: reflectMatrix },
  mirrorBlend: { value: 0 },
});
function mirrorSea() {
  const q = seaMat.uniforms,
    blend = intro() ? 1 : 1 - smooth(5, 14, shore(camera.position.x, camera.position.z));
  q.mirrorBlend.value = renderScale < 0.72 ? 0 : blend;
  if (!blend || renderScale < 0.72 || camera.position.y < 0.2 || t - mirrorTime < 0.075) return;
  mirrorTime = t;
  reflected.copy(camera);
  reflected.position.y *= -1;
  camera.getWorldDirection(look);
  look.y *= -1;
  reflected.up.set(0, -1, 0);
  reflected.lookAt(look.add(reflected.position));
  reflected.updateMatrixWorld();
  reflectMatrix.multiplyMatrices(reflected.projectionMatrix, reflected.matrixWorldInverse);
  water.visible = false;
  renderer.shadowMap.autoUpdate = false;
  renderer.setRenderTarget(reflection);
  renderer.render(scene, reflected);
  renderer.setRenderTarget(null);
  renderer.shadowMap.autoUpdate = true;
  water.visible = true;
}
const leafCloud = new T.MeshLambertMaterial({ color: 0xffffff });
leafCloud.onBeforeCompile = (shader) => {
  shader.uniforms.lightClock = breeze;
  shader.vertexShader =
    'varying float canopyLight;uniform float lightClock;\n' +
    shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
 vec3 foot=instanceMatrix[3].xyz;
 float leaf=step(instanceColor.r,instanceColor.g);
 transformed.x+=.028*leaf*(1.+position.y)*sin(lightClock*1.72+foot.z+foot.x*.54);
 canopyLight=.86+.19*position.y+.09*sin(foot.z*1.8+position.x*5.)*sin(position.y*6.+foot.x);`,
    );
  shader.fragmentShader =
    'varying float canopyLight;\n' +
    shader.fragmentShader.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\n diffuseColor.rgb*=canopyLight;',
    );
};
for (const tile of treeTiles)
  for (const obj of tile.children) if (obj.geometry === geos.rock) obj.material = leafCloud;
const softCloud = new T.ShaderMaterial({
  vertexShader: `varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}`,
  fragmentShader: `varying vec3 v;void main(){float k=smoothstep(-1.,.55,v.y-.2*v.x);gl_FragColor=vec4(mix(vec3(.69,.85,.98),vec3(1.,.993,.938),k),1.);}`,
});
for (let m of clouds.children) m.material = softCloud;
const printDust = new T.InstancedMesh(
  geos.rock,
  new T.MeshBasicMaterial({ transparent: true, opacity: 0.38, depthWrite: false }),
  24,
);
const trailDust = [],
  stamp = new T.Object3D();
printDust.frustumCulled = false;
scene.add(printDust);
let lastStride = 0;
function footprints() {
  printDust.visible = played && mode === 'play';
  if (!printDust.visible) return;
  const stride = floor((walk + 0.8) / PI);
  if (stride !== lastStride && motion > 0.48 && !air) {
    footfall();
    let x = P.x + cos(player.rotation.y) * (stride % 2 ? 0.18 : -0.18),
      z = P.z - sin(player.rotation.y) * (stride % 2 ? 0.18 : -0.18);
    const c =
      region === 2 || P.y > 14
        ? 0xd4faff
        : abs(trail(z) - x) < 2.4 || shore(x, z) < 9
          ? 0xffdb94
          : 0x9bdb54;
    for (let i = 0; i < 4; i++) trailDust.push({ x, z, y: P.y + 0.09, a: t, c, b: i * 1.571 + stride });
  }
  lastStride = stride;
  while (trailDust.length && (trailDust.length > 24 || t - trailDust[0].a > 0.47)) trailDust.shift();
  printDust.count = preferences.reduced ? 0 : trailDust.length;
  for (let [i, v] of trailDust.entries()) {
    let u = (t - v.a) / 0.47;
    stamp.position.set(v.x + sin(v.b) * u * 0.27, v.y + 0.153 * u, v.z + cos(v.b) * u * 0.27);
    stamp.scale.setScalar(0.078 * (1 - u));
    stamp.updateMatrix();
    printDust.setMatrixAt(i, stamp.matrix);
    printDust.setColorAt(i, new T.Color(v.c));
  }
  if (trailDust.length) {
    printDust.instanceMatrix.needsUpdate = printDust.instanceColor.needsUpdate = true;
  }
}
