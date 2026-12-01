'use strict';

const menuAudio = (() => {
  const cues = ['confirm', 'up', 'down', 'option', 'adjust', 'tab', 'back'];
  const buffers = new Map();
  const audioElements = new Map();
  let context;
  let output;
  let resuming;

  function syncVolume() {
    const volume = sound ? advancedSettings.volume('ui') : 0;
    if (output) output.gain.value = volume;
    for (const audio of audioElements.values()) audio.volume = volume;
  }

  function prepare() {
    if (context || audioElements.size) return;
    if (location.protocol !== 'file:' && window.AudioContext) {
      try { context = new AudioContext(); } catch { /* Use native audio instead. */ }
    }
    if (!context) {
      for (const cue of cues) {
        const audio = new Audio();
        audio.preload = 'auto';
        audio.src = 'assets/ui/' + cue + '.wav';
        audioElements.set(cue,audio);
        audio.load();
      }
      return;
    }
    output = context.createGain();
    output.connect(context.destination);
    syncVolume();
    for (const cue of cues) {
      const buffer = fetch('assets/ui/' + cue + '.wav')
        .then(response => response.ok ? response.arrayBuffer() : null)
        .then(bytes => bytes && context.decodeAudioData(bytes))
        .catch(() => null);
      buffers.set(cue, buffer);
    }
  }

  function unlock() {
    prepare();
    if (!context || context.state === 'running') return;
    if (!resuming) resuming = context.resume().catch(() => {}).finally(() => { resuming = null; });
    return resuming;
  }

  function playElement(cue) {
    let audio = audioElements.get(cue);
    if (!audio) {
      audio = new Audio('assets/ui/' + cue + '.wav');
      audioElements.set(cue, audio);
    }
    audio.volume = advancedSettings.volume('ui');
    audio.currentTime = 0;
    audio.play().catch(() => {});
  }

  function play(cue) {
    if (!sound || portraitDevice.matches || !advancedSettings.volume('ui')) return;
    const ready = unlock();
    if (!context) { playElement(cue); return; }
    const requestedAt = performance.now();
    Promise.all([buffers.get(cue),ready]).then(([buffer]) => {
      // A late asset should never play an old navigation event over a later screen.
      if (!sound || portraitDevice.matches || performance.now() - requestedAt > 220) return;
      if (!buffer) { playElement(cue); return; }
      if (context.state !== 'running') return;
      const source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(output);
      source.start();
    });
  }

  return {prepare, unlock, play, syncVolume};
})();
