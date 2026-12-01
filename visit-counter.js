'use strict';

// todo: maybe add api later

const visitCounter = (() => {
  const footer = document.getElementById('cinema-footer');
  const counter = document.getElementById('visitor-count');
  const number = document.getElementById('visitor-total');
  const presence = document.getElementById('visitor-presence');
  const onlineNumber = document.getElementById('visitor-online');
  const portrait = matchMedia('(orientation: portrait) and (pointer: coarse)');
  const presenceStorageKey = 'gtgta-presence-id';
  const validId = /^[0-9a-f]{32}$/;
  const visitId = randomId();
  let presenceId = getPresenceId();
  let registered = false, watching = false, offersPresence = false, useSocket = false, hasConnected = false;
  let pageActive = true;
  let subscribed = false;
  let feed, reconnectTimer, socketTimeout;
  let socketPresenceReady = false, socketViewer = null, heartbeatTimer;
  let httpViewing = false, httpShowing = false, httpSequence = 0, httpTimer;
  let loadingTotal = false;
  let total = null;

  function randomId() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), byte => byte.toString(16).padStart(2, '0')).join('');
  }

  function getPresenceId() {
    try {
      const saved = localStorage.getItem(presenceStorageKey);
      if (validId.test(saved)) return saved;
      const id = randomId();
      localStorage.setItem(presenceStorageKey, id);
      return id;
    } catch {
      return visitId;
    }
  }

  function canView() {
    return pageActive && !document.hidden;
  }

  function canShow() {
    return watching && canView() && !portrait.matches;
  }

  function paint() {
    if (!canShow() || total === null) return;
    const label = total.toLocaleString();
    if (number.textContent !== label) number.textContent = label;
    counter.hidden = false;
  }

  function updateTotal(count) {
    if (!Number.isSafeInteger(count) || count < 0) return;
    total = Math.max(total ?? count, count);
    paint();
  }

  function updateSnapshot(snapshot) {
    const count = snapshot?.count ?? snapshot;
    if (!Number.isSafeInteger(count) || count < 0) return;
    clearTimeout(socketTimeout);
    if (canShow()) {
      const online = snapshot?.online;
      presence.hidden = !Number.isSafeInteger(online) || online < 0;
      if (!presence.hidden) onlineNumber.textContent = online.toLocaleString();
    }
    updateTotal(count);
  }

  async function loadTotal() {
    if (loadingTotal || total !== null) return;
    loadingTotal = true;
    try {
      const response = await fetch('/api/visitors/live', {signal:AbortSignal.timeout?.(5000)});
      if (!response.ok) return;
      const value = (await response.text()).match(/^data: (\d+)$/m)?.[1];
      if (value !== undefined) updateTotal(Number(value));
    } catch { /* The live connection can still provide the total. */ }
    finally { loadingTotal = false; }
  }

  function waitForSocket(socket) {
    clearTimeout(socketTimeout);
    socketTimeout = setTimeout(() => {
      if (feed !== socket) return;
      feed = null;
      useSocket = false;
      presence.hidden = true;
      clearSocketPresence();
      socket.close();
      syncFeed();
    }, 4000);
  }

  function clearSocketPresence() {
    clearInterval(heartbeatTimer);
    socketViewer = null;
  }

  function syncSocketPresence(socket) {
    const viewer = canView() ? presenceId : null;
    if (!socketPresenceReady || socket.readyState !== WebSocket.OPEN || socketViewer === viewer) return;
    clearSocketPresence();
    socketViewer = viewer;
    socket.send(viewer ? `view:${viewer}` : 'away');
    if (viewer) {
      heartbeatTimer = setInterval(() => {
        if (feed === socket && canView() && socket.readyState === WebSocket.OPEN) socket.send('presence-ping');
      }, 25_000);
    }
  }

  async function updateHttpPresence(active) {
    const sequence = ++httpSequence;
    clearTimeout(httpTimer);
    let updated = false;
    try {
      const response = await fetch('/api/visitors/live?presence=active', {
        headers:{'X-Visitor-Presence':`${presenceId}.${visitId}.${sequence}.${active ? '1' : '0'}`},
        keepalive:!active, signal:AbortSignal.timeout?.(5000)
      });
      if (!active || !response.ok) return;
      const snapshot = response.headers.get('Content-Type')?.startsWith('text/event-stream')
        ? Number((await response.text()).match(/^data: (\d+)$/m)?.[1])
        : await response.json();
      if (httpSequence === sequence) {
        updateSnapshot(snapshot);
        updated = Number.isSafeInteger(snapshot?.online);
      }
    } catch { /* Expired leases are removed by the server if a request cannot be sent. */ }
    finally {
      if (active && httpSequence === sequence) {
        if (!updated) presence.hidden = true;
        httpTimer = setTimeout(() => updateHttpPresence(true), canShow() ? 10_000 : 30_000);
      }
    }
  }

  function syncHttpPresence() {
    const active = registered && offersPresence && !useSocket && canView();
    const showing = active && canShow();
    if (httpViewing === active && httpShowing === showing) return;
    httpViewing = active;
    httpShowing = showing;
    updateHttpPresence(active);
  }

  function updateSubscription(socket) {
    const visible = canShow();
    if (socket.readyState !== WebSocket.OPEN || subscribed === visible) return;
    subscribed = visible;
    socket.send(visible ? 'watch' : 'unwatch');
    if (visible) waitForSocket(socket);
    else clearTimeout(socketTimeout);
  }

  function syncFeed() {
    clearTimeout(reconnectTimer);
    syncHttpPresence();
    const visible = canShow();
    if (visible) {
      footer.hidden = false;
      paint();
      if (total === null && !httpViewing) loadTotal();
    } else presence.hidden = true;
    if (!registered || !pageActive || (!useSocket && (offersPresence || !visible))) {
      const previous = feed;
      feed = null;
      clearTimeout(socketTimeout);
      clearSocketPresence();
      previous?.close();
      return;
    }
    if (feed) {
      if (useSocket) {
        syncSocketPresence(feed);
        updateSubscription(feed);
      }
      return;
    }
    if (useSocket && !canView()) return;
    const url = new URL('/api/visitors/live', location.origin);
    if (offersPresence) url.searchParams.set('presence', '1');
    let source;
    if (useSocket) {
      url.protocol = location.protocol === 'https:' ? 'wss:' : 'ws:';
      url.searchParams.set('view', 'active');
      subscribed = canShow();
      socketPresenceReady = false;
      url.searchParams.set('watch', subscribed ? '1' : '0');
      try { source = new WebSocket(url); }
      catch {
        useSocket = false;
        syncFeed();
        return;
      }
      let presenceUpgradeTimer;
      source.onopen = () => {
        if (feed !== source) return;
        hasConnected = true;
        // Existing connections can survive a deferred server upgrade.
        presenceUpgradeTimer = setTimeout(() => {
          if (feed === source && !socketPresenceReady) source.close();
        }, 310_000 + Math.random() * 20_000);
        if (subscribed) waitForSocket(source);
        else clearTimeout(socketTimeout);
        syncSocketPresence(source);
        updateSubscription(source);
      };
      source.onclose = () => {
        clearTimeout(presenceUpgradeTimer);
        if (feed !== source) return;
        clearTimeout(socketTimeout);
        clearSocketPresence();
        feed = null;
        presence.hidden = true;
        if (!hasConnected) useSocket = false;
        reconnectTimer = setTimeout(syncFeed, hasConnected ? 1000 + Math.random() * 2000 : 0);
      };
      source.addEventListener('message', event => {
        if (feed !== source || event.data !== 'presence-ready') return;
        clearTimeout(presenceUpgradeTimer);
        socketPresenceReady = true;
        syncSocketPresence(source);
      });
    } else {
      source = new EventSource(url);
      source.onerror = () => {
        if (feed !== source || source.readyState !== EventSource.CLOSED) return;
        feed = null;
        reconnectTimer = setTimeout(syncFeed, 5000);
      };
    }
    feed = source;
    if (useSocket) waitForSocket(source);
    source.onmessage = event => {
      if (feed !== source) return;
      let snapshot;
      try { snapshot = JSON.parse(event.data); }
      catch { return; }
      updateSnapshot(snapshot);
    };
  }

  async function registerVisit() {
    if (location.protocol === 'file:') return;
    try {
      const response = await fetch('/api/visitors', {
        method:'POST', headers:{'Content-Type':'application/json', Prefer:'return=minimal'},
        body:JSON.stringify({visitor:visitId}), keepalive:true, signal:AbortSignal.timeout?.(8000)
      });
      registered = response.ok;
      offersPresence = response.headers.get('X-Visitor-Feed') === 'websocket';
      useSocket = offersPresence && typeof WebSocket === 'function';
    } catch { /* Retry with the same ID after a network failure. */ }
    if (registered) syncFeed();
    else setTimeout(registerVisit, 30000);
  }

  function hide() {
    watching = false;
    footer.hidden = true;
    syncFeed();
  }
  function show() {
    if (watching) return;
    watching = true;
    syncFeed();
  }
  document.addEventListener('visibilitychange', syncFeed);
  portrait.addEventListener('change', syncFeed);
  window.addEventListener('storage', event => {
    if (event.key !== presenceStorageKey || !validId.test(event.newValue) || event.newValue === presenceId) return;
    if (localStorage.getItem(presenceStorageKey) !== event.newValue) return;
    presenceId = event.newValue;
    if (httpViewing) updateHttpPresence(true);
    else syncFeed();
  });
  window.addEventListener('pagehide', () => {
    pageActive = false;
    syncFeed();
  });
  window.addEventListener('pageshow', () => {
    pageActive = true;
    syncFeed();
  });
  registerVisit();
  return {hide, show};
})();
