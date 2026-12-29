// Count page loads only. The footer displays a single, non-interactive total.
(() => {
  'use strict';
  const site = 'guohoushan.github.io';
  // Owner-selected earlier views, added only to the displayed homepage total.
  const legacyPageViews = 80;
  const local = ['http://127.0.0.1:8741', 'http://localhost:8741'].includes(location.origin);
  const endpoint = local ? '/api/profile-visits' : document.currentScript.dataset.counter;
  if (!['/', '/index.html'].includes(location.pathname)) return;
  if (!local && (location.origin !== 'https://' + site ||
      !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint))) return;

  const counter = document.getElementById('view-counter');
  const key = 'guohoushan-profile-last-view';
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'Unknown';
  const time = Date.now();

  async function pageViews(options) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await fetch(endpoint, {
        credentials: 'omit', referrerPolicy: local ? 'origin' : 'no-referrer',
        mode: local ? 'same-origin' : 'cors', cache: 'no-store', signal: controller.signal,
        ...options
      });
      if (!response.ok) throw new Error('Counter unavailable');
      const data = await response.json();
      if (data.site !== site || !Array.isArray(data.rows)) throw new Error('Wrong counter');
      let total = 0;
      for (const {views} of data.rows) {
        if (!Number.isSafeInteger(views) || views < 0) throw new Error('Invalid count');
        total += views;
      }
      if (!Number.isSafeInteger(total) || total > Number.MAX_SAFE_INTEGER - legacyPageViews) {
        throw new Error('Invalid total');
      }
      return total;
    } finally {
      clearTimeout(timer);
    }
  }

  async function start() {
    // Verify the site's identity before sending any visit information.
    let views = await pageViews();
    let last;
    try {
      const previous = localStorage.getItem(key);
      localStorage.setItem(key, JSON.stringify({zone, time}));
      last = JSON.parse(previous);
    } catch { /* Without storage each load can start a new visit. */ }
    const newVisit = last?.zone !== zone || !Number.isFinite(last.time) ||
      Math.abs(time - last.time) >= 30 * 60 * 1000;

    try {
      views = await pageViews({
        method: 'POST', keepalive: true,
        headers: {'Content-Type': local ? 'application/json' : 'text/plain'},
        body: JSON.stringify({site, zone, newVisit})
      });
    } catch {
      // The write may have succeeded. Keep the verified GET count (even zero) and never retry.
    }
    const displayed = legacyPageViews + views;
    counter.textContent = displayed.toLocaleString('en-US') + (displayed === 1 ? ' page view' : ' page views');
    counter.hidden = false;
  }

  start().catch(() => { /* Leave the counter hidden if no verified total is available. */ });
})();
