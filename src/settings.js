'use strict';

// Device preferences stay independent from the island save.
const preferences = {
  music: 54,
  effects: 75,
  look: 100,
  zoom: 100,
  reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
};
try {
  const stored = JSON.parse(localStorage.getItem('gwidge.controls'));
  if (stored)
    for (let k of Object.keys(preferences)) {
      if (typeof stored[k] === typeof preferences[k]) {
        const limits = { look: [35, 175], zoom: [80, 135], music: [0, 100], effects: [0, 100] };
        preferences[k] = k === 'reduced' ? stored[k] : clamp(stored[k], ...limits[k]);
      }
    }
} catch {}
document.body.classList.toggle('gentle', preferences.reduced);
function settings() {
  const slider = (key, name, lo, hi) =>
    '<label class="setting"><span>' +
    name +
    '</span><output id="value-' +
    key +
    '">' +
    preferences[key] +
    '%</output><input data-setting="' +
    key +
    '" type="range" min="' +
    lo +
    '" max="' +
    hi +
    '" value="' +
    preferences[key] +
    '"></label>';
  panel(
    'settings',
    'Game settings',
    slider('music', 'Music', 0, 100) +
      slider('effects', 'Sound effects', 0, 100) +
      slider('look', 'Look sensitivity', 35, 175) +
      slider('zoom', 'Camera distance', 80, 135) +
      '<label class="motion"><input type="checkbox" data-setting="reduced" ' +
      (preferences.reduced ? 'checked' : '') +
      '> Reduce motion</label><p>Softens camera movement and removes extra particles and flashes.</p><div class="stack">' +
      option('back', 'Back to the trail', 'play', 'gold') +
      '</div>',
  );
}
$('panel').addEventListener('input', (e) => {
  let control = e.target,
    key = control.dataset.setting;
  if (!key) return;
  preferences[key] = key === 'reduced' ? control.checked : Number(control.value);
  if (key !== 'reduced') label('value-' + key, preferences[key] + '%');
  document.body.classList.toggle('gentle', preferences.reduced);
  if (key === 'music' && !musicOn && preferences.music > 0) toggleAudio('music');
  if (key === 'effects' && !sound && preferences.effects > 0) toggleAudio('sound');
  updateAudio();
  try {
    localStorage.setItem('gwidge.controls', JSON.stringify(preferences));
  } catch {}
});
$('panel').addEventListener('change', (e) => {
  if (e.target.dataset.setting === 'effects') tone(415);
});
function deviceKeys(e) {
  if (e.code === 'Tab' && !$('veil').hidden) {
    const items = [...$('panel').querySelectorAll('input,button:not(:disabled)')];
    let at = items.indexOf(document.activeElement);
    if (items.length) {
      e.preventDefault();
      items[at < 0 ? 0 : (at + (e.shiftKey ? -1 : 1) + items.length) % items.length].focus();
    }
    return;
  }
  if (e.target.matches('button,input') && e.code !== 'Escape') return;
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.code)) e.preventDefault();
  advanceMotion(e.timeStamp);
  keys.add(e.code);
  if (!e.repeat) press(e.code);
}
// Short filtered noise bursts for footfalls. Vary impact and texture with the ground.
let noiseClip;
function footfall() {
  if (!sound || !ctx || ctx.state !== 'running' || preferences.effects === 0) return;
  if (!noiseClip) {
    noiseClip = ctx.createBuffer(1, Math.floor(ctx.sampleRate * 0.24), ctx.sampleRate);
    const a = noiseClip.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource(),
    filter = ctx.createBiquadFilter(),
    gain = ctx.createGain(),
    now = ctx.currentTime;
  src.buffer = noiseClip;
  src.playbackRate.value = 0.93 + Math.random() * 0.17;
  filter.type = 'lowpass';
  filter.frequency.value = cave(P.x, P.z)
    ? 2100
    : region === 2
      ? 1250
      : shore(P.x, P.z) < 10
        ? 890
        : 570;
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.00044 * preferences.effects, now + 0.009);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.132);
  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
  src.stop(now + 0.16);
}
