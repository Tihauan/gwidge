'use strict';

// Preserve the last valid snapshot on this device. Read older one-island
// saves without requiring fields introduced by later chapters.
function validSnapshot(s) {
  return (
    s &&
    Array.isArray(s.wins) &&
    s.wins.length === 2 &&
    s.wins.every((n) => typeof n === 'boolean') &&
    Array.isArray(s.buildings) &&
    s.buildings.every(
      (o) =>
        o &&
        Number.isInteger(o.type) &&
        o.type >= 0 &&
        o.type < 4 &&
        [o.x, o.z, o.a].every(Number.isFinite) &&
        Math.abs(o.x) < 65 &&
        Math.abs(o.z) < 65,
    ) &&
    (s.tracking == null || typeof s.tracking === 'string')
  );
}
function readProgress(raw) {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw);
    if (
      !validSnapshot(v) ||
      v.v !== 1 ||
      ![0, 1, 2].includes(v.region ?? 0) ||
      ![v.x, v.z, v.yaw, v.hp, v.wood, v.stone].every(Number.isFinite) ||
      !Array.isArray(v.roster) ||
      !v.roster.every((p) => p && [0, 1, 2].includes(p.id) && Number.isFinite(p.xp) && p.xp >= 0) ||
      !Number.isInteger(v.active) ||
      v.active < -1 ||
      v.active >= v.roster.length ||
      (v.islands != null &&
        (!Array.isArray(v.islands) ||
          v.islands.length !== 3 ||
          !v.islands.every((x) => x === null || validSnapshot(x))))
    )
      return null;
    return v;
  } catch {
    return null;
  }
}
// Avoid clobbering progress if two copies of the game share a browser save.
let knownProgress = null,
  anotherSession = false;
function loadProgress() {
  try {
    let current = localStorage.getItem(saveKey),
      backup = localStorage.getItem(saveKey + '.previous');
    knownProgress = current;
    saved = readProgress(current);
    if (!saved && (current || backup)) {
      saved = readProgress(backup);
      if (saved) recovered = true;
      else {
        saveProtected = true;
        noSave = true;
      }
    }
  } catch {
    noSave = true;
  }
}
function writeProgress(data) {
  if (saveProtected) return false;
  try {
    let current = localStorage.getItem(saveKey);
    if (current !== knownProgress) {
      anotherSession = true;
      return false;
    }
    if (readProgress(current)) localStorage.setItem(saveKey + '.previous', current);
    const next = JSON.stringify(data);
    localStorage.setItem(saveKey, next);
    knownProgress = next;
    anotherSession = false;
    return true;
  } catch {
    return false;
  }
}
function saveWarning() {
  $('noSave').hidden = !noSave;
  if (noSave)
    label(
      'noSave',
      anotherSession
        ? 'Progress changed in another tab. Reload to continue from that save.'
        : saveProtected
          ? 'Unreadable save protected. This session will not overwrite it.'
          : 'Autosave unavailable. New progress may be lost.',
    );
}
canvas.addEventListener('webglcontextlost', (event) => {
  event.preventDefault();
  release();
  if (mode === 'play') pause();
  flash('Graphics interrupted. Restoring your view…', 60);
});
canvas.addEventListener('webglcontextrestored', () => {
  lastView.identity();
  requestPaint = true;
  resize();
  flash('Graphics restored.', 2);
});
window.addEventListener('blur', () => {
  if (mode === 'play') pause();
});
window.addEventListener('pageshow', () => {
  requestPaint = true;
  release();
});
