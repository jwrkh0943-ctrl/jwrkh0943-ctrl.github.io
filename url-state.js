/*! url-state.js v1 — rulecalc.io
 * Carries a whole calculation in the page URL and restores it on load.
 *
 *   .../us-overtime-pay-calculator.html?wage=32&hours=44&state=CA
 *   .../kalkulator-shopee.html?s=<base64url JSON>       (compact form, many fields)
 *
 * If the URL has no parameters the page keeps its own defaults and nothing is
 * touched. With parameters, the matching <input>/<select> fields are filled and
 * input+change are dispatched so the page's own calculation runs. While the
 * visitor edits a field the URL is updated with history.replaceState, so the
 * address bar is always a shareable link to what is on screen.
 *
 * Everything happens in the browser; nothing is sent anywhere.
 *
 * Load once, at the end of <body>:
 *   <script src="https://rulecalc.io/url-state.js" defer></script>
 */
(function () {
  'use strict';
  if (window.RCUrlState) { return; }

  var SKIP_TYPE = { hidden: 1, submit: 1, button: 1, reset: 1, file: 1, image: 1, password: 1 };
  var IGNORE_KEY = {
    embed: 1, s: 1, ref: 1, utm_source: 1, utm_medium: 1, utm_campaign: 1,
    utm_term: 1, utm_content: 1, fbclid: 1, gclid: 1, msclkid: 1, mc_cid: 1, mc_eid: 1
  };
  var filling = false;
  var timer = null;
  var defaults = null;   /* WeakMap: element -> {v: value, c: checked} */
  var pending = null;    /* params restored from the URL at boot */

  /* ---------- helpers ---------- */
  function dec(s) {
    try { return decodeURIComponent(String(s).replace(/\+/g, ' ')); } catch (e) { return String(s); }
  }
  function enc(s) { return encodeURIComponent(s); }
  function norm(k) { return String(k).toLowerCase().replace(/[^a-z0-9]+/g, ''); }

  function fromS(v) {
    try {
      var raw = atob(String(v).replace(/-/g, '+').replace(/_/g, '/'));
      var bytes = new Uint8Array(raw.length), i;
      for (i = 0; i < raw.length; i++) { bytes[i] = raw.charCodeAt(i); }
      var txt = window.TextDecoder ? new TextDecoder('utf-8').decode(bytes) : raw;
      var obj = JSON.parse(txt);
      return (obj && typeof obj === 'object' && !(obj instanceof Array)) ? obj : null;
    } catch (e) { return null; }
  }

  function fire(el, type) {
    var ev;
    try { ev = new Event(type, { bubbles: true }); }
    catch (e) { ev = document.createEvent('Event'); ev.initEvent(type, true, false); }
    try { el.dispatchEvent(ev); } catch (e2) {}
  }

  /* ---------- read ---------- */
  function read() {
    var out = {}, q = location.search, parts, i, p, eq, key, val, obj, k;
    if (!q || q.length < 2) { return out; }
    parts = q.slice(1).split('&');
    for (i = 0; i < parts.length; i++) {
      p = parts[i];
      if (!p) { continue; }
      eq = p.indexOf('=');
      key = dec(eq < 0 ? p : p.slice(0, eq));
      val = eq < 0 ? '' : dec(p.slice(eq + 1));
      if (key === 's') {
        obj = fromS(val);
        if (obj) {
          for (k in obj) {
            if (Object.prototype.hasOwnProperty.call(obj, k) && !IGNORE_KEY[k]) { out[k] = String(obj[k]); }
          }
        }
        continue;
      }
      if (IGNORE_KEY[key]) { continue; }
      out[key] = val;
    }
    return out;
  }

  /* ---------- find fields ---------- */
  function allFields() {
    return document.querySelectorAll('input[id],input[name],select[id],select[name],textarea[id],textarea[name]');
  }

  function lookup(key) {
    var res = [], byName, byId, i, el, nk;
    try { byName = document.getElementsByName(key); } catch (e) { byName = null; }
    if (byName && byName.length) {
      for (i = 0; i < byName.length; i++) { res.push(byName[i]); }
    }
    byId = document.getElementById(key);
    if (byId && res.indexOf(byId) < 0) { res.push(byId); }
    if (res.length) { return res; }

    /* fallback: tolerate case / punctuation differences */
    nk = norm(key);
    if (!nk) { return res; }
    var fields = allFields();
    for (i = 0; i < fields.length; i++) {
      el = fields[i];
      if (norm(el.id) === nk || norm(el.name) === nk) { res.push(el); }
    }
    return res;
  }

  function setField(el, val) {
    var tag = el.tagName.toLowerCase(), t = (el.type || '').toLowerCase(), i, opt = null;
    if (tag === 'select') {
      for (i = 0; i < el.options.length; i++) {
        if (el.options[i].value === val || el.options[i].text === val) { opt = el.options[i]; break; }
      }
      if (!opt) { return false; }
      el.value = opt.value;
    } else if (t === 'checkbox') {
      el.checked = /^(1|true|yes|on|y)$/i.test(val) || val === el.value;
    } else if (t === 'radio') {
      if (el.value !== val) { return false; }
      var group = el.name ? document.getElementsByName(el.name) : [];
      for (i = 0; i < group.length; i++) { if (group[i] !== el) { group[i].checked = false; } }
      el.checked = true;
    } else {
      el.value = val;
    }
    fire(el, 'input');
    fire(el, 'change');
    return true;
  }

  function fill(params) {
    var keys = [], count = 0, i, j, k, els, el, hit;
    for (k in params) { if (Object.prototype.hasOwnProperty.call(params, k)) { keys.push(k); } }
    for (i = 0; i < keys.length; i++) {
      els = lookup(keys[i]);
      hit = false;
      for (j = 0; j < els.length; j++) {
        el = els[j];
        if (!el || !el.tagName) { continue; }
        if (!/^(input|select|textarea)$/i.test(el.tagName)) { continue; }
        if (SKIP_TYPE[(el.type || '').toLowerCase()] || el.disabled) { continue; }
        if (el.readOnly) { continue; }
        if (setField(el, params[keys[i]])) {
          count++;
          hit = true;
          if ((el.type || '') !== 'radio') { break; }
        }
      }
      if (!hit) { /* key not on this page */ }
    }
    return count;
  }

  /* ---------- defaults + sync ---------- */
  function snapshot() {
    defaults = new WeakMap();
    var fields = allFields(), i, el;
    for (i = 0; i < fields.length; i++) {
      el = fields[i];
      defaults.set(el, { v: el.value, c: !!el.checked });
    }
  }

  function keyOf(el) {
    var t = (el.type || '').toLowerCase();
    if (t === 'radio' || t === 'checkbox') { return el.name || el.id; }
    return el.id || el.name;
  }

  function valueOf(el) {
    var t = (el.type || '').toLowerCase();
    if (t === 'checkbox') {
      if (!el.checked) { return ''; }
      return (el.value && el.value !== 'on') ? el.value : '1';
    }
    if (t === 'radio') { return el.checked ? el.value : ''; }
    return el.value;
  }

  function changed(el) {
    var d, t = (el.type || '').toLowerCase();
    if (!defaults) { return true; }
    d = defaults.get(el);
    if (!d) { return true; }
    if (t === 'checkbox' || t === 'radio') { return !!el.checked !== d.c; }
    return el.value !== d.v;
  }

  function sync() {
    if (filling || window.self !== window.top) { return; }
    var fields = allFields(), rows = [], seen = {}, i, el, key, val, t, out = [], j, dup;
    for (i = 0; i < fields.length; i++) {
      el = fields[i];
      t = (el.type || '').toLowerCase();
      if (SKIP_TYPE[t] || el.disabled || el.readOnly) { continue; }
      key = keyOf(el);
      if (!key || seen[key]) { continue; }
      val = valueOf(el);
      if (val === '' || !changed(el)) { continue; }
      seen[key] = 1;
      rows.push({ k: key, v: val, t: t });
    }
    /* a paired <input type=range> mirroring a number field adds nothing */
    for (i = 0; i < rows.length; i++) {
      dup = false;
      if (rows[i].t === 'range') {
        for (j = 0; j < rows.length; j++) {
          if (j !== i && rows[j].t !== 'range' && rows[j].v === rows[i].v) { dup = true; break; }
        }
      }
      if (!dup) { out.push(enc(rows[i].k) + '=' + enc(rows[i].v)); }
    }
    var q = out.length ? '?' + out.join('&') : '';
    if (/(^|[?&])embed=1(&|$)/.test(location.search)) { q += (q ? '&' : '?') + 'embed=1'; }
    try { history.replaceState(history.state, '', location.pathname + q + location.hash); } catch (e) {}
  }

  function onUserInput(e) {
    var el = e.target;
    if (!el || !el.tagName || !/^(input|select|textarea)$/i.test(el.tagName)) { return; }
    if (filling) { return; }
    if (timer) { clearTimeout(timer); }
    timer = setTimeout(sync, 180);
  }

  /* ---------- boot ---------- */
  function verify() {
    var keys = [], i, els, ok = 0;
    if (!pending) { return; }
    for (var k in pending) { if (Object.prototype.hasOwnProperty.call(pending, k)) { keys.push(k); } }
    for (i = 0; i < keys.length; i++) {
      els = lookup(keys[i]);
      if (els.length && valueOf(els[0]) === pending[keys[i]]) { ok++; }
    }
    if (ok < keys.length) {
      filling = true;
      fill(pending);
      filling = false;
    }
  }

  function boot() {
    var p = read(), n = 0, k;
    for (k in p) { if (Object.prototype.hasOwnProperty.call(p, k)) { n++; } }
    snapshot();               /* the page's own defaults, before anything is restored */
    if (n) {
      pending = p;
      filling = true;
      fill(p);
      filling = false;
    }
    if (n) {
      setTimeout(verify, 400);
      setTimeout(function () { if (document.readyState === 'complete') { verify(); } }, 1400);
    }
  }

  document.addEventListener('input', onUserInput, true);
  document.addEventListener('change', onUserInput, true);

  /* boot after the page's own DOMContentLoaded handlers, so their defaults are in place */
  if (document.readyState === 'complete') {
    boot();
  } else {
    document.addEventListener('DOMContentLoaded', boot);
  }

  window.RCUrlState = {
    version: '1',
    params: read,
    fill: fill,
    sync: sync,
    url: function () { return location.href.split('#')[0]; }
  };
})();
