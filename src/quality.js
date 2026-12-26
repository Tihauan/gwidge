'use strict';

// Preserve each batch's original indices for camera cutaways. Submit a compact
// copy to WebGL only when the view changes. Keep a margin for offscreen shadows.
const clipSpace = new T.Matrix4(),
  viewFrustum = new T.Frustum(),
  tmpSphere = new T.Sphere();
const lastView = new T.Matrix4();
function prepareView() {
  camera.updateMatrixWorld();
  clipSpace.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  if (lastView.equals(clipSpace)) return;
  lastView.copy(clipSpace);
  viewFrustum.setFromProjectionMatrix(clipSpace);
  drawTerrain();
  scene.traverseVisible((mesh) => {
    if (
      !mesh.isInstancedMesh ||
      !mesh.frustumCulled ||
      mesh.instanceMatrix.count < 50 ||
      !mesh.instanceColor
    )
      return;
    if (!mesh.userData.original) {
      if (economy && lightShapes.has(mesh.geometry) && mesh.count > 150)
        mesh.geometry = lightShapes.get(mesh.geometry);
      mesh.computeBoundingSphere();
      mesh.geometry.computeBoundingSphere();
      const matrix = mesh.instanceMatrix,
        color = mesh.instanceColor;
      mesh.userData.original = { matrix, color };
      mesh.instanceMatrix = matrix.clone().setUsage(T.DynamicDrawUsage);
      mesh.instanceColor = color.clone().setUsage(T.DynamicDrawUsage);
      mesh.setMatrixAt = (idx, m) => m.toArray(matrix.array, idx * 16);
    }
    let { matrix, color } = mesh.userData.original;
    const src = matrix.array,
      dst = mesh.instanceMatrix.array,
      colors = mesh.instanceColor.array;
    let count = 0;
    for (let i = 0; i < matrix.count; i++) {
      let k = i * 16;
      tmpSphere.center.set(src[k + 12], src[k + 13], src[k + 14]).applyMatrix4(mesh.matrixWorld);
      if (tmpSphere.center.y < -70) continue;
      tmpSphere.radius =
        mesh.geometry.boundingSphere.radius *
          Math.sqrt(
            Math.max(
              src[k] ** 2 + src[k + 1] ** 2 + src[k + 2] ** 2,
              src[k + 4] ** 2 + src[k + 5] ** 2 + src[k + 6] ** 2,
              src[k + 8] ** 2 + src[k + 9] ** 2 + src[k + 10] ** 2,
            ),
          ) +
        (mesh.castShadow && !economy ? 5 : 0.6);
      if (!viewFrustum.intersectsSphere(tmpSphere)) continue;
      if (
        economy &&
        tmpSphere.center.distanceTo(camera.position) > 24 + tmpSphere.radius &&
        tmpSphere.radius < 6.95
      )
        continue;
      for (let j = 0; j < 16; j++) dst[16 * count + j] = src[k + j];
      for (let j = 0; j < 3; j++) colors[3 * count + j] = color.array[3 * i + j];
      count++;
    }
    mesh.count = count;
    mesh.instanceMatrix.needsUpdate = mesh.instanceColor.needsUpdate = true;
  });
}
let avgFrame = 16,
  frames = 0,
  economy = softwareGL;
function sampleFrames(ms) {
  if (!['play', 'title'].includes(mode) || ms > 700) return;
  avgFrame += 0.077 * (ms - avgFrame);
  if (++frames < 24) return;
  frames = 0;
  let next =
    avgFrame > 38
      ? max(0.58, renderScale - 0.14)
      : avgFrame < 18
        ? min(1, renderScale + 0.07)
        : renderScale;
  if (!economy && avgFrame > 90 && next < 0.74) {
    economy = true;
    renderer.shadowMap.enabled = false;
    lastView.identity();
  }
  if (next !== renderScale) {
    renderScale = next;
    resize();
  }
}

// Keep the complete height field for picking and walking. Submit only the
// terrain patches that can be seen, at their original vertex spacing.
const terrainViews = new WeakMap();
function drawTerrain() {
  if (!economy) return;
  let geo = land.geometry,
    entry = terrainViews.get(geo);
  if (!entry) {
    const n = geo.parameters.widthSegments,
      positions = geo.attributes.position,
      source = geo.index.array;
    const tiles = [];
    for (let y = 0; y < n; y += 10)
      for (let x = 0; x < n; x += 10) {
        let bounds = new T.Box3(),
          indices = [];
        for (let j = y; j < min(n, y + 10); j++)
          for (let i = x; i < min(n, x + 10); i++) {
            let first = (j * n + i) * 6;
            for (let k = first; k < first + 6; k++) {
              let id = source[k];
              indices.push(id);
              bounds.expandByPoint(tmpSphere.center.fromBufferAttribute(positions, id));
            }
          }
        tiles.push({ indices, bounds });
      }
    entry = {
      tiles,
      index: new T.BufferAttribute(source.slice(), 1).setUsage(T.DynamicDrawUsage),
      full: geo.index,
    };
    terrainViews.set(geo, entry);
    const raycast = land.raycast;
    land.raycast = function (ray, hits) {
      let count = geo.drawRange.count;
      geo.index = entry.full;
      geo.setDrawRange(0, Infinity);
      try {
        return raycast.call(this, ray, hits);
      } finally {
        geo.index = entry.index;
        geo.setDrawRange(0, count);
      }
    };
    geo.index = entry.index;
  }
  let count = 0;
  for (let tile of entry.tiles)
    if (viewFrustum.intersectsBox(tile.bounds)) {
      entry.index.array.set(tile.indices, count);
      count += tile.indices.length;
    }
  geo.setDrawRange(0, count);
  entry.index.needsUpdate = true;
}
const lightShapes = new Map([
  [geos.cone, new T.ConeGeometry(1, 1, 5, 1, true)],
  [geos.rock, new T.IcosahedronGeometry(1, 0)],
  [geos.pole, new T.CylinderGeometry(1, 1, 1, 5)],
  [geos.pot, new T.CylinderGeometry(0.68, 1, 1, 5)],
]);
