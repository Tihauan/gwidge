'use strict';

// The stick and camera own separate pointers. A second finger touching
// the view itself cancels the drag and suppresses taps until both lift.
const contacts = new Set();
let cameraDrag = null,
  joystick = null;
const pad = $('stick'),
  knob = $('knob');
canvas.onpointerdown = (e) => {
  if (!['play', 'place', 'lookout'].includes(mode)) return;
  canvas.setPointerCapture(e.pointerId);
  contacts.add(e.pointerId);
  cameraDrag = contacts.size === 1 ? { ...gamePoint(e.clientX, e.clientY), distance: 0 } : null;
};
canvas.onpointermove = (e) => {
  if (!cameraDrag || !contacts.has(e.pointerId)) return;
  let point = gamePoint(e.clientX, e.clientY);
  let dx = point.x - cameraDrag.x,
    dy = point.y - cameraDrag.y;
  cameraDrag.distance += abs(dx) + abs(dy);
  Object.assign(cameraDrag, point);
  if (mode === 'lookout') {
    viewBearing += dx * 0.005;
    viewAngle = clamp(viewAngle + dy * 0.004, -0.05, 1.22);
    return;
  }
  yaw += dx * 0.00005 * preferences.look;
  pitch = clamp(pitch + dy * 0.00004 * preferences.look, -0.05, 0.94);
};
function endCamera(e) {
  if (!contacts.delete(e.pointerId)) return;
  const tap = e.type === 'pointerup' && cameraDrag && cameraDrag.distance < 9;
  cameraDrag = null;
  if (tap) tapWorld(gamePoint(e.clientX, e.clientY));
}
canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = endCamera;
canvas.oncontextmenu = (e) => e.preventDefault();
pad.onpointerdown = (e) => {
  if (joystick !== null) return;
  joystick = e.pointerId;
  pad.setPointerCapture(joystick);
  pad.onpointermove(e);
};
pad.onpointermove = (e) => {
  if (e.pointerId !== joystick) return;
  advanceMotion(e.timeStamp);
  const b = pad.getBoundingClientRect(),
    x = e.clientX - b.left - b.width / 2,
    y = e.clientY - b.top - b.height / 2;
  const n = max(b.width * 0.37, hypot(x, y));
  stick.x = x / n;
  stick.y = y / n;
  knob.style.transform =
    'translate(' + stick.x * pad.clientWidth * 0.37 + 'px,' + stick.y * pad.clientHeight * 0.37 + 'px)';
};
function resetStick() {
  joystick = null;
  stick.x = stick.y = 0;
  knob.style.transform = '';
}
pad.onpointerup =
  pad.onpointercancel =
  pad.onlostpointercapture =
    (e) => {
      if (e.pointerId !== joystick) return;
      advanceMotion(e.timeStamp);
      resetStick();
    };
function resetPointers() {
  contacts.clear();
  cameraDrag = null;
  displayTouch = null;
  resetStick();
}
addEventListener('keydown', deviceKeys);
addEventListener('resize', resetPointers);
window.visualViewport?.addEventListener('resize', resetPointers);
