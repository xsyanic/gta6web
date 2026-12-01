'use strict';

const keyboardBindings = (() => {
  const movement = {'Move forward':'KeyW','Move left':'KeyA','Move backward':'KeyS','Move right':'KeyD'};
  const steering = {'Steer left':'KeyA','Steer right':'KeyD'};
  const cinemaDefaults = {share:'KeyY',shareX:'KeyX'};
  const followKey = 'KeyA';
  const layouts = {
    Menu: {previousRow:'ArrowUp',nextRow:'ArrowDown',decrease:'ArrowLeft',increase:'ArrowRight',continue:'Enter',back:'Escape',
      prevTab:'KeyQ',nextTab:'KeyE',restoreSetting:'KeyR',restoreTab:'Shift+KeyR',settings:'KeyF',previewPause:'KeyP',sound:'KeyM'},
    'On Foot': {...movement,Run:'ShiftLeft','Jump / Climb':'Space',Crouch:'ControlLeft',Cover:'KeyQ',Interact:'KeyE',Aim:'MouseRight',Shoot:'MouseLeft',
      Holster:'Tab',Melee:'KeyR',Cellphone:'ArrowUp','Look Behind':'KeyC'},
    Aiming: {...movement,Aim:'MouseRight',Shoot:'MouseLeft',Reload:'KeyR','Zoom Scope In':'WheelUp','Zoom Scope Out':'WheelDown','Switch Shoulder':'KeyH',Cover:'KeyQ'},
    Melee: {...movement,Run:'ShiftLeft','Lock On':'MouseRight','Light Attack':'MouseLeft','Heavy Attack':'KeyR',Grapple:'KeyE',Dodge:'Space',Block:'KeyQ'},
    'Land / Water Vehicles': {Accelerate:'KeyW','Brake / Reverse':'KeyS',...steering,Handbrake:'Space',Horn:'KeyE',Headlights:'KeyH','Exit Vehicle':'KeyF','Radio Controls':'KeyQ','Look Behind':'KeyC'},
    Aircraft: {Accelerate:'KeyW',Decelerate:'KeyS','Yaw left':'KeyA','Yaw right':'KeyD','Pitch up':'Numpad5','Pitch down':'Numpad8','Roll left':'Numpad4','Roll right':'Numpad6','Landing Gear':'KeyG',Fire:'Space','Exit Aircraft':'KeyF'},
    Bicycle: {Pedal:'KeyW',...steering,Sprint:'CapsLock','Front Brake':'KeyQ','Rear Brake':'KeyS','Bunny Hop':'Space',Dismount:'KeyF','Look Behind':'KeyC'}
  };
  for (const [context,layout] of Object.entries(layouts)) {
    if (context !== 'Menu') Object.assign(layout,{Map:'KeyM',Pause:'Escape'});
  }
  const menuNames = {previousRow:'Previous row',nextRow:'Next row',decrease:'Previous value',increase:'Next value',continue:'Select',back:'Back',
    prevTab:'Previous tab',nextTab:'Next tab',restoreSetting:'Restore default',restoreTab:'Restore all',settings:'Open settings',previewPause:'Pause preview',sound:'Toggle sound'};
  const names = {ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Enter ↵',Escape:'Esc',Space:'Space',Backquote:'`',Minus:'−',Equal:'=',
    BracketLeft:'[',BracketRight:']',Backslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',ShiftLeft:'Left Shift',ShiftRight:'Right Shift',
    ControlLeft:'Left Ctrl',ControlRight:'Right Ctrl',CapsLock:'Caps Lock',MouseLeft:'Left Click',MouseRight:'Right Click',WheelUp:'Wheel Up',WheelDown:'Wheel Down'};
  const bindable = /^(?:Shift\+)?(?:Key[A-Z]|Digit[0-9]|Numpad(?:[0-9]|Add|Subtract|Decimal|Divide|Multiply|Enter)|Arrow(?:Up|Down|Left|Right)|Enter|Escape|Space|Tab|Backspace|Delete|Insert|Home|End|PageUp|PageDown|Shift(?:Left|Right)|Control(?:Left|Right)|CapsLock|Backquote|Minus|Equal|BracketLeft|BracketRight|Backslash|Semicolon|Quote|Comma|Period|Slash)$/;
  const storage = 'grand-theft-gta.keyboard-bindings.v1';
  const overrides = {};
  let cinemaOverrides = {};
  function get(context,action) { return overrides[context]?.[action] ?? layouts[context][action]; }
  function valid(context,code) {
    return typeof code === 'string' && bindable.test(code) && (context !== 'Menu' || !/(?:Tab|ShiftLeft|ShiftRight|ControlLeft|ControlRight|CapsLock)$/.test(code));
  }
  function readOverrides(context,defaults,saved) {
    const changes = {};
    for (const [action,code] of Object.entries(defaults)) {
      const value = saved?.[action];
      if (valid(context,value) && value !== code) changes[action] = value;
    }
    const merged = Object.values({...defaults,...changes});
    return new Set(merged).size === merged.length ? changes : {};
  }
  try {
    const saved = JSON.parse(localStorage.getItem(storage) || '{}');
    for (const [context,defaults] of Object.entries(layouts)) {
      overrides[context] = readOverrides(context,defaults,saved?.[context]);
    }
    // Keep existing end-scene shortcuts from profiles that once exposed them in Menu controls.
    const savedCinema = Object.fromEntries(Object.entries(saved?.Menu ?? {}).filter(([,code]) => code !== followKey));
    cinemaOverrides = readOverrides('Menu',cinemaDefaults,savedCinema);
  } catch { /* New profiles and private windows use the default bindings. */ }
  const cinemaKeys = {...cinemaDefaults,...cinemaOverrides,followX:followKey};
  function save() {
    const saved = {...overrides,Menu:{...overrides.Menu,...cinemaOverrides}};
    try { localStorage.setItem(storage,JSON.stringify(saved)); } catch { /* Keep edits for this visit. */ }
    document.dispatchEvent(new Event('keyboardbindingschange'));
  }
  function label(code) {
    if (code.startsWith('Shift+')) return 'Shift + ' + label(code.slice(6));
    return names[code] ?? code.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ').replace(/^Page(Up|Down)$/,'Page $1');
  }
  function hint(action) { return label(cinemaKeys[action] ?? get('Menu',({start:'continue',reset:'restoreSetting'})[action] || action)); }
  function combination(event) {
    return (event.shiftKey && !event.code.startsWith('Shift') ? 'Shift+' : '') + event.code;
  }
  function command(event) {
    const code = combination(event);
    const primary = Object.keys(layouts.Menu).find(action => get('Menu',action) === code);
    if (primary) return primary;
    const alias = {Space:'continue',Backspace:'back',PageUp:'prevTab',PageDown:'nextTab'}[code];
    return alias && get('Menu',alias) === layouts.Menu[alias] ? alias : undefined;
  }
  function cinemaCommand(event) {
    const code = combination(event);
    return Object.keys(cinemaKeys).find(action => cinemaKeys[action] === code);
  }
  function actionName(context,action) { return context === 'Menu' ? menuNames[action] : action; }
  function bind(context,action,code) {
    const conflict = Object.keys(layouts[context]).find(k => k !== action && get(context,k) === code);
    if (conflict) return 'Already assigned to ' + actionName(context,conflict) + '. Choose another key.';
    overrides[context] ??= {};
    if (code === layouts[context][action]) delete overrides[context][action];
    else overrides[context][action] = code;
    save();
    return '';
  }
  function edit(context,action,button) {
    const dialog = document.getElementById('binding-dialog');
    if (dialog.open) return;
    dialog.querySelector('h2').textContent = actionName(context,action);
    const message = dialog.querySelector('[role=status]');
    message.textContent = 'Press a key to assign it.';
    const reset = dialog.querySelector('[data-key-default]');
    reset.disabled = get(context,action) === layouts[context][action];
    function assign(code) {
      const error = bind(context,action,code);
      if (error) message.textContent = error;
      else dialog.close();
    }
    reset.onclick = () => assign(layouts[context][action]);
    const cancel = dialog.querySelector('[data-key-cancel]');
    cancel.onclick = () => dialog.close();
    let loneModifier = '';
    dialog.onkeydown = event => {
      event.stopPropagation();
      if (!event.repeat) loneModifier = /^(Shift|Control)(Left|Right)$/.test(event.code) ? event.code : '';
      if (event.key === 'Tab' && context === 'Menu') return;
      if (event.key === 'Escape') { event.preventDefault(); dialog.close(); return; }
      if ((event.key === 'Enter' || event.key === ' ') && event.target.closest('button')) return;
      event.preventDefault();
      if (event.repeat || event.isComposing || event.code.startsWith('Shift') || event.code.startsWith('Control')) return;
      const code = combination(event);
      if (!event.altKey && !event.metaKey && !event.ctrlKey && valid(context,code)) assign(code);
      else message.textContent = 'Choose a letter, number, arrow, or another keyboard key.';
    };
    dialog.onkeyup = event => {
      event.stopPropagation();
      if (context !== 'Menu' && event.code === loneModifier && !event.altKey && !event.metaKey) assign(event.code);
    };
    dialog.onclose = () => {
      dialog.onkeydown = dialog.onkeyup = null;
      if (button.isConnected) button.focus({preventScroll:true});
    };
    dialog.showModal();
    dialog.querySelector('[role=status]').focus({preventScroll:true});
  }
  function dirty(context) { return !!Object.keys(overrides[context] || {}).length; }
  function restore(context) { delete overrides[context]; save(); }
  function restoreAll() {
    for (const context of Object.keys(overrides)) delete overrides[context];
    save();
  }
  return {layouts,actionName,get,label,hint,command,cinemaCommand,edit,dirty,restore,restoreAll};
})();
