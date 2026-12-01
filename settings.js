'use strict';

// All positions are on the same 1920 × 1080 stage as the source footage.
const advancedSettings = (() => {
  let tab = 0, selected = 0, preview = 'On Foot', subpage = '', paused = false;
  const saved = {};
  let rows = [];
  let list;
  const allRows = settingsTabs.map(section => section.groups.flatMap(group => group.rows.map(row =>
    ({...row, group: group.name, key: row.id || [section.name, group.name, row.label].join('/')}))));
  const controllers = [
    ['Map','Holster','Aim / Interact','Cellphone','Radio Controls','Objective / Minimap','Detonate Explosives','Run','Move'],
    ['Pause','Cover','Shoot','Interact','Melee','Crouch','Jump / Climb','Look Behind','Look']
  ];
  const controllerKeys = [
    ['▱','L1','L2','↑','←','↓','→','L3','L'], ['≡','R1','R2','△','□','○','×','R3','R']
  ];
  const previewMaps = {
    Aiming: [ ['Map','Holster','Aim / Interact','Zoom Scope In','Switch Shoulder','Zoom Scope Out','Detonate Explosives','Run','Move'], ['Pause','Cover','Shoot','Quick Swap Weapon','Melee','Crouch','','Zoom / Throw Path','Look'] ],
    Melee: [controllers[0], ['Pause','Cover','Heavy Attack','Grapple','Light Attack','Dodge','Block','Look Behind','Look']],
    'Land / Water Vehicles': [['Map','Handbrake','Brake / Reverse','Cellphone','Radio Controls','Objective / Minimap','Headlights','Horn','Steer'], ['Pause','Take Cover','Accelerate','Exit Vehicle','Change Weapon','Cinematic Camera','Handbrake','Look Behind','Look']],
    Aircraft: [['Map','Yaw Left','Decelerate','Cellphone','Radio Controls','Objective / Minimap','Landing Gear','Gear','Pitch / Roll'], ['Pause','Yaw Right','Accelerate','Exit Aircraft','Change Weapon','Cinematic Camera','Fire','Look Behind','Look']],
    Bicycle: [controllers[0], ['Pause','Rear Brake','Front Brake','Dismount','Change Weapon','Cinematic Camera','Pedal','Look Behind','Look']]
  };
  const escape = text => String(text).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
  const initial = row => row.initial ?? 0;
  const maxValue = row => row.max ?? (row.values?.length || 1) - 1;

  function value(row) {
    if (row.id === 'input-method') return controllerInput.method === 'controller' ? 1 : 0;
    if (row.id === 'ui-text-size') return prefs.type;
    if (row.id === 'subtitles') return prefs.subtitles ? (saved[row.key] || 1) : 0;
    if (row.id === 'subtitle-size') return prefs.subtitles ? prefs.subtitles - 1 : (saved[row.key] ?? initial(row));
    return saved[row.key] ?? initial(row);
  }
  function set(row, next) {
    if (row.id === 'input-method') { controllerInput.setMethod(next ? 'controller' : 'keyboard'); return; }
    saved[row.key] = next;
    if (row.id === 'ui-text-size') prefs.type = next;
    if (row.id === 'subtitle-size' && prefs.subtitles) prefs.subtitles = next + 1;
    if (row.id === 'screen-narration') {
      if (next) narrate('Screen narration on.');
      else window.speechSynthesis?.cancel();
    }
    if (row.id === 'subtitles') {
      if (prefs.subtitles) saved['subtitle-size'] = prefs.subtitles - 1;
      prefs.subtitles = next ? (saved['subtitle-size'] ?? defaults.subtitles - 1) + 1 : 0;
    }
    applyPrefs();
  }
  function volume(sceneName) {
    const master = (saved['master-volume'] ?? 10) / 10;
    if (sceneName === 'ui') return master * (saved['Audio/Volume/UI'] ?? 10) / 10;
    if (sceneName === 'presents') return saved['mute-licensed-music'] ? 0 : master * (saved['music-volume'] ?? 10) / 10;
    return master;
  }
  function read(values) {
    if (!values || typeof values !== 'object') return;
    for (const row of allRows.flat()) {
      const n = values[row.key];
      if (Number.isInteger(n) && n >= 0 && n <= maxValue(row)) saved[row.key] = n;
    }
    if (Number.isInteger(values.safeZone) && Math.abs(values.safeZone) <= 8) saved.safeZone = values.safeZone;
  }
  function available() {
    return allRows[tab].filter(row => {
      if (!row.when) return true;
      const parent = allRows[tab].find(other => other.label === row.when.label);
      return parent?.values[value(parent)] === row.when.value;
    });
  }
  function isSwitch(row) {
    return row.values?.length === 2 && row.values[0] === 'Off' && row.values[1] === 'On';
  }
  function valueName(row) {
    return row.values?.[value(row)] ?? (row.max !== undefined ? String(value(row)) : '');
  }
  function rowMarkup(row, index) {
    const val = value(row), label = escape(row.label);
    const current = row.preview ? '' : valueName(row);
    let adjust = '';
    if (row.preview) {
      adjust = '<i class="preview-dot' + (preview === row.label ? ' on' : '') + '"></i>';
    } else if (row.max !== undefined) {
      adjust = '<input type="range" aria-label="' + label + '" data-slider="' + index + '" min="0" max="' + row.max +
        '" value="' + val + '" style="--fill:' + (100*val/row.max) + '%"><output>' + val + '</output>';
    } else if (isSwitch(row)) {
      adjust = '<span class="switch-name">' + current + '</span><i class="switch-track' + (val ? ' on' : '') + '"></i>';
    } else if (row.values) {
      adjust = (tab ? '<span class="option-name">' + escape(current) + '</span>' : '') +
        '<span class="choice-count">' + (val+1) + ' <em>/</em> ' + row.values.length + '</span>' +
        '<button type="button" class="setting-arrow minus" data-delta="-1" aria-label="Previous ' + label + '"></button>' +
        '<button type="button" class="setting-arrow" data-delta="1" aria-label="Next ' + label + '"></button>';
    }
    return '<div class="setting-row' + (selected === index ? ' is-active' : '') + '" data-setting="' + index + '">' +
      '<button type="button" class="setting-name" aria-label="' + label + (current ? ', ' + escape(current) : '') + '">' +
      '<span>' + (!tab && row.values ? escape(current) : label) + '</span></button><span class="setting-adjust">' + adjust + '</span></div>';
  }
  function drawList() {
    rows = available();
    selected = Math.min(selected, rows.length-1);
    let group = '';
    list.firstElementChild.innerHTML = rows.map((row,index) => {
      let title = '';
      if (row.group !== group) {
        const unlabelled = !index && ['Display','UI'].includes(settingsTabs[tab].name);
        title = unlabelled ? '<div class="settings-list-spacer"></div>' : '<h2>' + escape(row.group) + '</h2>';
        group = row.group;
      }
      return title + rowMarkup(row,index);
    }).join('');
    syncScrollbar();
  }
  function syncScrollbar() {
    const rail = menu.querySelector('.settings-scroll');
    if (!rail || !list?.clientHeight) return;
    const height = list.clientHeight;
    const overflow = list.scrollHeight - height;
    const thumb = !tab && !overflow ? 569 : height * height / list.scrollHeight;
    rail.style.setProperty('--thumb',thumb + 'px');
    rail.style.setProperty('--scroll-y',(overflow ? list.scrollTop * (height - thumb) / overflow : 0) + 'px');
  }
  const heldBindings = new Set(['Aim / Interact', 'Look Behind']);
  const onFootAlternates = {
    Holster:'Loadout', Cellphone:'Waink App', 'Radio Controls':'Radio Menu',
    'Objective / Minimap':'Quick Navigation', 'Detonate Explosives':'Partner Menu', Crouch:'Rest'
  };
  function bindingState(name, key, alternate = false) {
    let icon = padIcon(key);
    if (alternate || heldBindings.has(name)) icon = '<span class="control-backplate">' + icon + '</span>';
    return '<span class="binding-state' + (alternate ? ' alternate' : '') + '">' + icon + '<b>' + escape(name) + '</b></span>';
  }
  function controllerPane(scheme) {
    const context = preview;
    const maps = previewMaps[context] || controllers;
    const mappings = maps.map(side => side.slice());
    if (scheme === 1 && context === 'On Foot') {
      [mappings[0][7], mappings[1][4], mappings[1][5], mappings[1][6]] =
        [mappings[1][5], mappings[1][6], mappings[1][4], mappings[0][7]];
    } else if (scheme === 1) {
      [mappings[1][3],mappings[1][6]] = [mappings[1][6],mappings[1][3]];
    } else if (scheme === 2) {
      for (const index of [1,2,7,8]) [mappings[0][index],mappings[1][index]] = [mappings[1][index],mappings[0][index]];
    }
    const labels = mappings.map((side,s) => '<div class="pad-labels ' + (s ? 'right' : 'left') + '">' + side.map((name,i) => {
      const key = controllerKeys[s][i];
      const alternate = context === 'On Foot' && onFootAlternates[name];
      return '<span class="binding' + (alternate ? ' has-alternate' : '') + '">' +
        (name ? bindingState(name,key) : '') + (alternate ? bindingState(alternate,key,true) : '') + '</span>';
    }).join('') + '</div>').join('');
    return '<h2 class="controller-title">' + escape(context) + '</h2>' + labels + controllerArt();
  }
  function keyboardPane(context) {
    const buttons = Object.keys(keyboardBindings.layouts[context]).map(action => {
      const name = escape(keyboardBindings.actionName(context,action));
      const key = escape(keyboardBindings.label(keyboardBindings.get(context,action)));
      return '<div><dt>' + name + '</dt><dd><button type="button" data-binding="' + escape(action) +
        '" aria-label="Remap ' + name + '"><kbd class="pc-key">' + key + '</kbd></button></dd></div>';
    });
    if (context !== 'Menu') buttons.push('<div><dt>Look</dt><dd>Mouse</dd></div>');
    return '<h2>' + escape(context === 'Menu' ? 'Menu controls' : context) + '</h2>' +
      '<div class="binding-tools"><p>Select a key to reassign it.</p><button type="button" data-reset-keys>Restore bindings</button></div>' +
      '<dl class="keyboard-bindings">' + buttons.join('') + '</dl>';
  }
  function syncKeys() {
    const pane = menu.querySelector('.keyboard-detail');
    if (!pane) return;
    const context = pane.dataset.keyContext;
    for (const button of pane.querySelectorAll('[data-binding]')) {
      button.firstElementChild.textContent = keyboardBindings.label(keyboardBindings.get(context,button.dataset.binding));
    }
    pane.querySelector('[data-reset-keys]').disabled = !keyboardBindings.dirty(context);
  }
  function changedKeys() {
    return !tab && controllerInput.method !== 'controller' && Object.keys(keyboardBindings.layouts).some(keyboardBindings.dirty);
  }
  function detail() {
    const row = rows[selected];
    const pane = menu.querySelector('.setting-detail');
    const inputRow = row.id === 'input-method' || row.id === 'pair-controller';
    const keyboard = !tab && controllerInput.method !== 'controller';
    pane.classList.toggle('keyboard-detail',keyboard);
    pane.classList.toggle('input-detail',inputRow && !keyboard);
    if (keyboard) {
      const context = inputRow || row.id === 'menu-bindings' ? 'Menu' : preview;
      const id = 'keyboard/' + context;
      if (pane.dataset.diagram !== id) {
        pane.dataset.keyContext = context;
        pane.innerHTML = keyboardPane(context);
        pane.scrollTop = 0;
        syncKeys();
        pane.dataset.diagram = id;
      }
    } else if (inputRow) {
      delete pane.dataset.diagram;
      pane.innerHTML = '<h2>' + escape(row.label) + '</h2><p class="input-instructions"></p><p role="status"></p>';
      updateInputStatus();
    } else if (!tab) {
      const scheme = value(rows.find(option => option.label === 'Control Scheme'));
      const id = preview + '/' + scheme;
      if (pane.dataset.diagram !== id) {
        pane.innerHTML = controllerPane(scheme);
        pane.dataset.diagram = id;
      }
      pane.classList.toggle('preview-paused',paused);
    } else {
      const illustration = settingIllustration(row, valueName(row));
      pane.innerHTML = '<h2>' + escape(row.label) + '</h2>' + illustration +
        '<p>' + escape(row.details?.[value(row)] || row.description || '') + '</p>';
    }
    menu.querySelector('.list-count').innerHTML = (selected+1) + ' <em>/</em> <small>' + rows.length + '</small>';
    const bar = menu.querySelector('.settings-actions');
    const dirty = changedKeys() || allRows[tab].some(r => value(r) !== initial(r));
    const resettable = (keyboard && keyboardBindings.dirty(pane.dataset.keyContext)) || (!row.preview && !row.open && value(row) !== initial(row));
    bar.innerHTML = (!tab && !keyboard && !inputRow ? prompt('previewPause', paused ? 'Resume preview' : 'Pause preview','R3') : '') +
      prompt('restoreTab','Restore all','△') + (row.open ? '' : prompt('restoreSetting','Restore default','□')) +
      (row.preview || row.open || inputRow || row.id === 'menu-bindings' ? prompt('continue','Select','A') : '') + prompt('back','Back','B');
    bar.querySelector('[data-action="restoreTab"]').disabled = !dirty;
    const restore = bar.querySelector('[data-action="restoreSetting"]');
    if (restore) restore.disabled = !resettable;
  }
  function updateInputStatus() {
    const pane = menu.querySelector('.input-detail');
    if (!pane) return;
    const status = controllerInput.status();
    pane.querySelector('.input-instructions').textContent = status.instructions;
    pane.querySelector('[role="status"]').textContent = status.label;
  }
  function focus(index, scroll = false, audible = true) {
    if (index < 0 || index >= rows.length) return;
    if (index !== selected) {
      if (audible) menuAudio.play(index > selected ? 'down' : 'up');
      list.querySelector('.is-active')?.classList.remove('is-active');
      selected = index;
      list.querySelector('[data-setting="' + index + '"]').classList.add('is-active');
      detail();
      narrate(rows[selected].label + '. ' + valueName(rows[selected]));
    }
    if (scroll) {
      const el = list.querySelector('.is-active');
      const fade = parseFloat(getComputedStyle(list).scrollPaddingTop);
      if (el.offsetTop < list.scrollTop + fade) list.scrollTop = el.offsetTop - fade;
      else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight - fade)
        list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight + fade;
    }
  }
  function refresh(focusTarget) {
    const offset = list.scrollTop;
    drawList();
    list.scrollTop = offset;
    detail();
    if (focusTarget) list.querySelector('.is-active ' + focusTarget)?.focus({preventScroll:true});
  }
  function adjust(direction, target) {
    const row = rows[selected];
    if (row.open || row.preview) return;
    const max = maxValue(row);
    const next = row.values ? (value(row) + direction + max+1) % (max+1) : Math.max(0,Math.min(max,value(row)+direction));
    if (next === value(row)) return;
    set(row,next);
    menuAudio.play('adjust');
    refresh(target);
  }
  function enter() {
    const row = rows[selected];
    if (row.id === 'pair-controller') { controllerInput.pair(); menuAudio.play('confirm'); }
    else if (row.id === 'menu-bindings') { menu.querySelector('[data-binding]')?.focus(); }
    else if (row.preview) { menuAudio.play('confirm'); preview = row.label; refresh('.setting-name'); }
    else if (row.open) { menuAudio.play('confirm'); subpage = row.open; draw(); }
    else adjust(1,'.setting-name');
  }
  function tabs() {
    return '<nav class="settings-tabs" aria-label="Settings categories"><button data-action="prevTab" aria-label="Previous category">' +
      keycap('prevTab','L1') + '</button>' + settingsTabs.map((section,index) => '<button data-tab="' + index + '" aria-pressed="' +
        (index === tab) + '"><span>' + escape(section.name) + '</span></button>').join('') +
      '<button data-action="nextTab" aria-label="Next category">' + keycap('nextTab','R1') + '</button></nav>';
  }
  function syncSafeZone() {
    const inset = saved.safeZone || 0;
    menu.style.setProperty('--safe-inset',(40+inset*4)+'px');
    menu.querySelector('[data-action="restoreSetting"]').disabled = inset === 0;
  }
  function draw() {
    if (subpage) {
      menu.dataset.page = subpage;
      const safe = subpage === 'safe-zone';
      const backdrop = safe ? scenery('settings') + '<div class="safe-guide" aria-hidden="true"></div>' : '';
      menu.innerHTML = backdrop + menuLayout((safe ? '<h1 class="legal-heading">Safe Zone</h1>' : brightnessScreen()) +
        '<div class="game-actions stack">' + adjustHint(safe ? 'safe zone' : 'brightness') +
        prompt('restoreSetting','Restore default','□') + prompt('back','Back','B') + '</div>');
      if (safe) syncSafeZone();
      else syncBrightness();
    } else {
      menu.dataset.page = 'settings';
      menu.innerHTML = scenery('settings') + menuLayout('<h1 class="settings-heading">Settings</h1>' + tabs() +
        '<div class="settings-catalog' + (tab === 0 ? ' scheme' : '') + '"><div class="settings-list" aria-label="' +
        escape(settingsTabs[tab].name) + ' options"><scroll-fade-content></scroll-fade-content></div><div class="settings-scroll" aria-hidden="true"><i></i></div><div class="list-count"></div><section class="setting-detail" aria-label="Setting preview"></section></div>' +
        '<div class="game-actions settings-actions"></div>');
      list = menu.querySelector('.settings-list');
      list.addEventListener('scroll',syncScrollbar,{passive:true});
      const rail = menu.querySelector('.settings-scroll');
      let startY = 0, startScroll = 0;
      rail.onpointerdown = event => {
        if (event.button !== 0) return;
        const ratio = list.scrollHeight / rail.getBoundingClientRect().height;
        if (event.target === rail) list.scrollTop = (event.clientY - rail.getBoundingClientRect().top) * ratio - list.clientHeight/2;
        startY = event.clientY;
        startScroll = list.scrollTop;
        rail.setPointerCapture(event.pointerId);
      };
      rail.onpointermove = event => {
        if (rail.hasPointerCapture(event.pointerId)) list.scrollTop = startScroll +
          (event.clientY-startY)*list.scrollHeight/rail.getBoundingClientRect().height;
      };
      drawList(); detail();
    }
  }
  function selectTab(index) {
    const next = (index+settingsTabs.length) % settingsTabs.length;
    if (next === tab) return;
    menuAudio.play('tab');
    tab = next;
    selected = 0; draw(); announce(settingsTabs[tab].name);
  }
  function open() {
    tab = selected = 0; preview = 'On Foot'; paused = false; subpage = '';
    showScene('settings');
    menu.setAttribute('aria-label','Settings');
    draw();
  }
  function act(action) {
    if (action === 'back') {
      menuAudio.play('back');
      if (subpage) { subpage = ''; draw(); focus(selected,true); }
      else { menu.setAttribute('aria-label','Initial setup'); setup(step); }
      return;
    }
    if (subpage) {
      if (!['decrease','increase','restoreSetting','continue'].includes(action)) return;
      if (action === 'continue') { act('back'); return; }
      const dir = action === 'increase' ? 1 : -1;
      if (subpage === 'brightness') {
        const next = action === 'restoreSetting' ? defaults.brightness : Math.max(0,Math.min(30,prefs.brightness+dir));
        if (next === prefs.brightness) return;
        menuAudio.play(action === 'restoreSetting' ? 'confirm' : 'adjust');
        prefs.brightness = next;
        applyPrefs(); syncBrightness();
      } else {
        const current = saved.safeZone || 0;
        const next = action === 'restoreSetting' ? 0 : Math.max(-8,Math.min(8,current+dir));
        if (next === current) return;
        menuAudio.play(action === 'restoreSetting' ? 'confirm' : 'adjust');
        saved.safeZone = next;
        syncSafeZone();
      }
      return;
    }
    switch (action) {
      case 'prevTab': selectTab(tab-1); break;
      case 'nextTab': selectTab(tab+1); break;
      case 'previousRow': focus(Math.max(0,selected-1),true); break;
      case 'nextRow': focus(Math.min(rows.length-1,selected+1),true); break;
      case 'increase': adjust(1); break;
      case 'decrease': adjust(-1); break;
      case 'continue': enter(); break;
      case 'previewPause':
        if (menu.querySelector('[data-action="previewPause"]')) { paused = !paused; menuAudio.play('confirm'); detail(); }
        break;
      case 'restoreSetting': {
        const context = menu.querySelector('.keyboard-detail')?.dataset.keyContext;
        if (context && keyboardBindings.dirty(context)) {
          keyboardBindings.restore(context);
          menuAudio.play('confirm');
        } else if ((rows[selected].values || rows[selected].max !== undefined) && value(rows[selected]) !== initial(rows[selected])) {
          set(rows[selected],initial(rows[selected])); menuAudio.play('confirm'); refresh();
        }
        break;
      }
      case 'restoreTab':
        if (changedKeys() || allRows[tab].some(row => value(row) !== initial(row))) {
          if (changedKeys()) keyboardBindings.restoreAll();
          allRows[tab].forEach(row => { if (row.values || row.max !== undefined) set(row,initial(row)); });
          menuAudio.play('confirm'); refresh();
        }
        break;
    }
  }
  function key(event) {
    const k = event.key.toLowerCase();
    if (k === 'tab' || (event.target.closest('button') && (k === 'enter' || k === ' '))) return;
    const command = keyboardBindings.command(event);
    const focusedControl = event.target.closest('[data-binding],[data-reset-keys],[data-tab]');
    if (command === 'continue' && focusedControl) {
      event.preventDefault();
      if (!event.repeat) focusedControl.click();
      return;
    }
    if (command) {
      event.preventDefault();
      const button = menuPrompt(command);
      if (event.repeat && button) return;
      const inRows = !!event.target.closest('.settings-list');
      pressAction(command,button,event.code,() => {
        act(command);
        if (inRows && !subpage && scene === 'settings') list.querySelector('.is-active .setting-name')?.focus({preventScroll:true});
      });
    }
  }
  function bind() {
    document.addEventListener('keyboardbindingschange',() => {
      if (menu.querySelector('.keyboard-detail')) { syncKeys(); detail(); }
    });
    menu.addEventListener('pointermove',event => {
      const el = event.target.closest('[data-setting]');
      if (scene === 'settings' && el && event.pointerType !== 'touch') focus(Number(el.dataset.setting));
    });
    menu.addEventListener('focusin',event => {
      const el = event.target.closest('[data-setting]'); if (el) focus(Number(el.dataset.setting),false,event.target.matches(':focus-visible'));
    });
    menu.addEventListener('click',event => {
      if (scene !== 'settings' || subpage) return;
      const pane = event.target.closest('.keyboard-detail');
      if (pane) {
        const key = event.target.closest('[data-binding]');
        if (key) keyboardBindings.edit(pane.dataset.keyContext,key.dataset.binding,key);
        if (event.target.closest('[data-reset-keys]')) keyboardBindings.restore(pane.dataset.keyContext);
        return;
      }
      const button = event.target.closest('[data-tab]');
      if (button) { selectTab(Number(button.dataset.tab)); menu.querySelector('[data-tab="'+tab+'"]').focus({preventScroll:true}); return; }
      const el = event.target.closest('[data-setting]');
      if (!el || event.target.matches('input')) return;
      focus(Number(el.dataset.setting),false,false);
      const delta = event.target.closest('[data-delta]');
      if (delta) adjust(Number(delta.dataset.delta),'[data-delta="' + delta.dataset.delta + '"]');
      else enter();
    });
    menu.addEventListener('input',event => {
      const input = event.target.closest('[data-slider]'); if (!input) return;
      const n = Number(input.dataset.slider), row = rows[n];
      if (value(row) === Number(input.value)) return;
      set(row,Number(input.value));
      menuAudio.play('adjust');
      input.style.setProperty('--fill', (100*value(row)/row.max)+'%');
      input.nextElementSibling.value = value(row);
      input.closest('[data-setting]').querySelector('.setting-name').setAttribute('aria-label',row.label+', '+value(row));
      detail();
    });
  }
  function narrate(message) {
    if (!saved['screen-narration'] || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const speech = new SpeechSynthesisUtterance(message);
    speech.lang = 'en-US';
    window.speechSynthesis.speak(speech);
  }
  return {open,act,key,bind,read,volume,saved,narrate,updateInputStatus};
})();
