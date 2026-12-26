'use strict';

// WebKit can allow pinch zoom even with the viewport meta tag. Cancel only
// browser gestures, leaving pointer events available for simultaneous controls.
const gameSurface = document.getElementById('game');
const activeListener = { capture: true, passive: false };
function cancelZoom(event) {
  if (event.cancelable) event.preventDefault();
}
for (const name of ['gesturestart', 'gesturechange', 'gestureend']) {
  gameSurface.addEventListener(name, cancelZoom, activeListener);
}
gameSurface.addEventListener(
  'touchmove',
  (event) => {
    if (event.touches.length > 1 || (event.scale != null && event.scale !== 1)) cancelZoom(event);
  },
  activeListener,
);
gameSurface.addEventListener(
  'wheel',
  (event) => {
    if (event.ctrlKey) cancelZoom(event);
  },
  activeListener,
);
gameSurface.addEventListener('dblclick', cancelZoom, activeListener);

// If the browser already zoomed, keep the entire HUD and drawing surface
// inside the visual viewport, even while the layout viewport stays unchanged.
function fitGameSurface() {
  const view = window.visualViewport;
  if (!view) return;
  const scale = view.scale || 1;
  gameSurface.style.transform =
    scale === 1
      ? 'none'
      : 'translate(' + view.offsetLeft + 'px,' + view.offsetTop + 'px) scale(' + 1 / scale + ')';
}
window.visualViewport?.addEventListener('resize', fitGameSurface);
window.visualViewport?.addEventListener('scroll', fitGameSurface);
window.addEventListener('pageshow', fitGameSurface);
window.addEventListener('resize', fitGameSurface);
fitGameSurface();

function gamePoint(clientX, clientY) {
  const rect = gameSurface.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) * innerWidth) / rect.width,
    y: ((clientY - rect.top) * innerHeight) / rect.height,
  };
}
