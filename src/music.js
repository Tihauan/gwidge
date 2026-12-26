'use strict';
// Island theme. Decode once, then let Web Audio loop independently of frame rate.
let musicOn = true,
  theme = null,
  musicGain = null,
  loadingTheme = false;
try {
  musicOn = localStorage.getItem('gwidge.music') !== 'off';
  sound = localStorage.getItem('gwidge.effects') !== 'off';
} catch {}
function updateAudio() {
  for (let [key, on, off, label] of [
    ['music', musicOn, 'quiet', 'music'],
    ['sound', sound, 'mute', 'effects'],
  ]) {
    let button = buttonFor(key);
    button.innerHTML = icon(on ? key : off);
    button.title = (on ? 'Mute ' : 'Enable ') + label;
    button.setAttribute('aria-label', button.title);
    button.dataset.enabled = String(on);
  }
  if (!musicGain) return;
  // Duck the score behind the journal. Keep it silent while paused or in the background.
  const volume =
    !musicOn || document.hidden || mode === 'pause'
      ? 0
      : (preferences.music / 100) *
        (mode === 'play' || mode === 'title' ? 1 : mode === 'settings' ? 0.78 : 0.44);
  musicGain.gain.setTargetAtTime(volume, ctx.currentTime, volume ? 0.2 : 0.035);
}
async function playTheme() {
  if (!ctx || theme || loadingTheme || !musicOn) return;
  loadingTheme = true;
  try {
    const response = await fetch('./assets/audio/island-loop.mp3');
    if (!response.ok) throw Error('Music unavailable');
    const decoded = await ctx.decodeAudioData(await response.arrayBuffer());
    musicGain = ctx.createGain();
    musicGain.gain.value = 0;
    musicGain.connect(ctx.destination);
    theme = ctx.createBufferSource();
    theme.buffer = decoded;
    theme.loop = true;
    theme.connect(musicGain);
    theme.start();
    updateAudio();
  } catch {
    theme = null;
    musicOn = false;
    updateAudio();
    flash('Music unavailable. Tap the note to try again.');
  } finally {
    loadingTheme = false;
  }
}
function toggleAudio(key) {
  if (key === 'music') musicOn = !musicOn;
  else sound = !sound;
  try {
    localStorage.setItem('gwidge.music', musicOn ? 'on' : 'off');
    localStorage.setItem('gwidge.effects', sound ? 'on' : 'off');
  } catch {}
  updateAudio();
  if (musicOn) playTheme();
  if (key === 'sound') tone(444);
}
document.addEventListener('visibilitychange', updateAudio);
