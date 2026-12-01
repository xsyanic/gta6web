'use strict';

const controllerInput = (() => {
  const storageKey = 'grand-theft-gta.input-method';
  const buttons = {
    0:'select', 1:'back', 2:'square', 3:'triangle', 4:'previousTab', 5:'nextTab',
    9:'menu', 11:'rightStick', 12:'up', 13:'down', 14:'left', 15:'right'
  };
  let method;
  try {
    const saved = localStorage.getItem(storageKey);
    if (saved === 'keyboard' || saved === 'controller') method = saved;
  } catch { /* Preferences remain available for this visit. */ }
  let active = null;
  let previous = new Map();
  let repeatDirection = '', nextRepeat = 0, frameRequest = 0;
  let state = 'waiting', disconnected = false, choosingController = false;
  const scrollDeadzone = .18, scrollSpeed = 720; // Stage pixels per second at full tilt.
  let lastScrollFrame = null, scrollRemainder = 0;
  let onInput, onStatus, onRelease, onScroll;

  function status() {
    if (method !== 'controller') return {
      label:'Keyboard', instructions:'Use the arrow keys to navigate, Enter to select, and Esc to go back.'
    };
    if (state === 'connected') return {
      label:'Connected · ' + active.id,
      instructions:'Use the D-pad or left stick to navigate. Use the bottom face button to select and the right face button to go back. Select Pair Controller to change controllers.'
    };
    if (state === 'unavailable') return {
      label:'Controller access unavailable',
      instructions:window.isSecureContext ? 'Open this page directly in a browser with gamepad access, or choose Keyboard.' : 'Open this page over HTTPS or localhost to use a controller.'
    };
    if (state === 'unmapped') return {
      label:'Unrecognized button layout',
      instructions:'Connect a controller with a standard gamepad layout, or choose Keyboard.'
    };
    if (choosingController) return {
      label:'Choose a controller', instructions:'Press a button on the controller you want to use.'
    };
    return {
      label:disconnected ? 'Controller disconnected · Waiting for input' : 'Waiting for a controller',
      instructions:'Connect by USB or Bluetooth. If your controller doesn’t appear, press a button on it while this page is active.'
    };
  }

  function update(stateName, pad = null) {
    if (state === stateName && active?.index === pad?.index && active?.id === pad?.id) return;
    if (active && (active.index !== pad?.index || active.id !== pad?.id)) onRelease?.(null);
    lastScrollFrame = null;
    scrollRemainder = 0;
    state = stateName;
    active = pad ? {index:pad.index,id:pad.id} : null;
    if (active) disconnected = false;
    const id = active?.id || '';
    document.documentElement.dataset.padFamily = /xbox|xinput|045e/i.test(id) ? 'xbox' :
      /nintendo|joy-con|pro controller|057e/i.test(id) ? 'nintendo' : 'playstation';
    onStatus?.();
  }
  function connectedPads() {
    return Array.from(navigator.getGamepads()).filter(pad => pad?.connected);
  }
  function pressed(pad) {
    return pad.buttons.map(button => button.pressed || button.value > .55);
  }
  function direction(pad, down) {
    if (down[12]) return 'up';
    if (down[13]) return 'down';
    if (down[14]) return 'left';
    if (down[15]) return 'right';
    const [x = 0, y = 0] = pad.axes;
    if (Math.max(Math.abs(x),Math.abs(y)) < .55) return '';
    return Math.abs(x) > Math.abs(y) ? (x < 0 ? 'left' : 'right') : (y < 0 ? 'up' : 'down');
  }
  function scrollStick(tilt, time) {
    const elapsed = Math.min(time - (lastScrollFrame ?? time), 50) / 1000;
    lastScrollFrame = time;
    if (Math.abs(tilt) <= scrollDeadzone) {
      scrollRemainder = 0;
      return;
    }
    const strength = (Math.abs(tilt) - scrollDeadzone) / (1 - scrollDeadzone);
    scrollRemainder += Math.sign(tilt) * strength * scrollSpeed * elapsed;
    const pixels = Math.trunc(scrollRemainder);
    if (pixels) {
      scrollRemainder -= pixels;
      onScroll?.(pixels);
    }
  }
  function schedule() {
    if (!frameRequest && method === 'controller' && onInput && !document.hidden && document.hasFocus() && state !== 'unavailable') {
      frameRequest = requestAnimationFrame(poll);
    }
  }
  function poll(time) {
    frameRequest = 0;
    let pads;
    try { pads = connectedPads(); }
    catch { update('unavailable'); return; }

    const snapshots = new Map(pads.map(pad => [pad.index,pressed(pad)]));
    const standard = pads.filter(pad => pad.mapping === 'standard');
    const pad = standard.find(pad => pad.index === active?.index && pad.id === active.id);
    if (!pad) {
      if (active) disconnected = true;
      repeatDirection = '';
      update(standard.length || !pads.length ? 'waiting' : 'unmapped');
      const candidate = choosingController
        ? standard.find(pad => snapshots.get(pad.index).some((down,i) => down && !previous.get(pad.index)?.[i]))
        : standard[0];
      if (candidate) {
        choosingController = false;
        update('connected',candidate);
        repeatDirection = direction(candidate,snapshots.get(candidate.index));
        nextRepeat = Infinity; // Release the pairing input before navigating.
      }
    } else {
      const down = snapshots.get(pad.index), before = previous.get(pad.index) || [];
      before.forEach((held,i) => {
        if (held && !down[i] && i < 12 && buttons[i]) onRelease('pad-' + buttons[i]);
      });
      scrollStick(pad.axes[3] || 0, time);
      const navigation = direction(pad,down);
      const button = down.findIndex((held,i) => i < 12 && held && !before[i] && buttons[i]);
      let command = button < 0 ? '' : buttons[button];
      if (navigation !== repeatDirection) {
        repeatDirection = navigation;
        nextRepeat = time + 380;
        if (!command) command = navigation;
      } else if (navigation && time >= nextRepeat) {
        nextRepeat = time + 135;
        if (!command) command = navigation;
      }
      previous = snapshots;
      if (command) onInput(command,button < 0 ? null : 'pad-' + command);
      schedule();
      return;
    }
    previous = snapshots;
    schedule();
  }
  function stop() {
    lastScrollFrame = null;
    scrollRemainder = 0;
    cancelAnimationFrame(frameRequest);
    frameRequest = 0;
    repeatDirection = '';
    previous.clear();
  }
  function prime() {
    if (method !== 'controller') return;
    try {
      const pads = connectedPads();
      previous = new Map(pads.map(pad => [pad.index,pressed(pad)]));
      const pad = pads.find(pad => pad.index === active?.index && pad.id === active.id);
      repeatDirection = pad ? direction(pad,previous.get(pad.index)) : '';
      nextRepeat = Infinity;
    } catch { update('unavailable'); }
    schedule();
  }
  function pair() {
    choosingController = !!active;
    disconnected = false;
    update('waiting');
    prime();
    onStatus?.();
  }
  function applyMethod() {
    stop();
    if (method) document.documentElement.dataset.inputMethod = method;
    if (method === 'controller') pair();
    else { disconnected = false; choosingController = false; update('waiting'); onStatus?.(); }
  }
  function setMethod(next) {
    if (next === method) return;
    method = next;
    try { localStorage.setItem(storageKey,next); } catch { /* Private browsing */ }
    applyMethod();
  }
  function init(handleInput, handleStatus, handleRelease, handleScroll) {
    onInput = handleInput;
    onStatus = handleStatus;
    onRelease = handleRelease;
    onScroll = handleScroll;
    window.addEventListener('blur',stop);
    window.addEventListener('focus',prime);
    document.addEventListener('visibilitychange',() => document.hidden ? stop() : prime());
    window.addEventListener('gamepadconnected',schedule);
    window.addEventListener('gamepaddisconnected',event => {
      previous.delete(event.gamepad.index);
      if (active?.index === event.gamepad.index) {
        disconnected = true;
        update('waiting');
      }
    });
    applyMethod();
  }
  return {init,setMethod,pair,status,get method(){return method;}};
})();
