/* report-share.js — one shared "result report" block + mobile sticky CTA for the tool lab.
 *
 * Usage (end of body, after the page's own scripts):
 *   <script src="https://jwrkh0943-ctrl.github.io/report-share.js"
 *           data-report-target="#resultCard"
 *           data-cta-href="https://…"
 *           data-cta-label="무료로 더 계산하기"
 *           data-cta-note="관련 무료 도구"
 *           data-lang="ko"></script>
 *
 * Everything is optional except the script tag. The block appears only after the page's
 * result area actually changes, so it never sits there with an empty result.
 */
(function () {
  'use strict';
  var script = document.currentScript;
  if (!script) { return; }

  function attr(name, fallback) {
    var v = script.getAttribute(name);
    return (v === null || v === '') ? fallback : v;
  }

  var LANG = attr('data-lang', (document.documentElement.lang || 'en').slice(0, 2)).toLowerCase();
  var S = {
    ko: { copy: '리포트 복사', copied: '리포트를 복사했어요', fail: '복사에 실패했어요', share: '링크 공유', shared: '링크를 복사했어요', label: '이 결과, 저장해 두세요', bar: '결과 요약 · 공유', cta: '무료 도구 더 보기', a11y: '계산 결과 저장 및 공유' },
    en: { copy: 'Copy report', copied: 'Report copied', fail: 'Could not copy', share: 'Share link', shared: 'Link copied', label: 'Save or share this result', bar: 'Result summary', cta: 'More free tools', a11y: 'Save or share the result' },
    de: { copy: 'Bericht kopieren', copied: 'Bericht kopiert', fail: 'Kopieren fehlgeschlagen', share: 'Link teilen', shared: 'Link kopiert', label: 'Ergebnis speichern oder teilen', bar: 'Ergebnis & Teilen', cta: 'Weitere Gratis-Rechner', a11y: 'Ergebnis speichern oder teilen' },
    ja: { copy: '結果をコピー', copied: 'コピーしました', fail: 'コピーできませんでした', share: 'リンクを共有', shared: 'リンクをコピーしました', label: '結果を保存・共有', bar: '結果の保存と共有', cta: '無料ツールをもっと見る', a11y: '計算結果の保存と共有' },
    es: { copy: 'Copiar informe', copied: 'Informe copiado', fail: 'No se pudo copiar', share: 'Compartir enlace', shared: 'Enlace copiado', label: 'Guarda o comparte este resultado', bar: 'Resumen y compartir', cta: 'Más herramientas gratis', a11y: 'Guardar o compartir el resultado' },
    fr: { copy: 'Copier le rapport', copied: 'Rapport copié', fail: 'Copie impossible', share: 'Partager le lien', shared: 'Lien copié', label: 'Enregistrez ou partagez ce résultat', bar: 'Résumé et partage', cta: 'Plus d’outils gratuits', a11y: 'Enregistrer ou partager le résultat' }
  };
  var t = S[LANG] || S.en;

  var TARGET_SEL = attr('data-report-target', '.result-card, .result-col, .result, #resultCard, .score-wrap, .quick-result, #mediaMeta, [data-report]');
  var CTA_HREF = attr('data-cta-href', 'https://jwrkh0943-ctrl.github.io/#tools');
  var CTA_LABEL = attr('data-cta-label', t.cta);
  var CTA_NOTE = attr('data-cta-note', '');
  var TITLE = attr('data-report-title', document.title);
  var REPORT_MAX_ROWS = parseInt(attr('data-max-rows', '9'), 10);

  var css = ''
    + '.rs-inline{display:flex;flex-wrap:wrap;gap:10px;align-items:center;justify-content:space-between;'
    + 'margin:14px 0 0;padding:11px 13px;border-radius:14px;font-family:inherit;font-size:13.5px;'
    + 'border:1px solid color-mix(in srgb, currentColor 16%, transparent);'
    + 'background:color-mix(in srgb, currentColor 5%, transparent);}'
    + '.rs-inline[hidden]{display:none}'
    + '.rs-inline .rs-label{font-weight:650;opacity:.85;line-height:1.45;flex:1 1 150px;min-width:0}'
    + '.rs-inline .rs-btns{display:flex;gap:8px;flex:0 0 auto}'
    + '.rs-btn{font:inherit;font-size:13px;font-weight:700;cursor:pointer;border-radius:10px;'
    + 'padding:9px 13px;min-height:40px;display:inline-flex;align-items:center;gap:6px;'
    + 'border:1px solid color-mix(in srgb, currentColor 22%, transparent);'
    + 'background:color-mix(in srgb, currentColor 8%, transparent);color:inherit;line-height:1}'
    + '.rs-btn:hover{border-color:color-mix(in srgb, currentColor 40%, transparent)}'
    + '.rs-btn.rs-copy{background:var(--brand, var(--accent, #2f6bff));border-color:transparent;color:#fff}'
    + '.rs-bar{position:fixed;left:0;right:0;bottom:0;z-index:70;display:none;align-items:center;gap:10px;'
    + 'padding:9px 12px calc(9px + env(safe-area-inset-bottom));background:#101528f2;color:#eef1fa;'
    + 'border-top:1px solid #2a3050;box-shadow:0 -10px 26px -20px #000c;'
    + 'font-family:"Pretendard Variable",Pretendard,-apple-system,BlinkMacSystemFont,"Apple SD Gothic Neo","Segoe UI",Roboto,sans-serif;'
    + '-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px)}'
    + '.rs-bar.is-on{display:flex}'
    + '.rs-bar .rs-bar-text{min-width:0;flex:1 1 auto;line-height:1.3}'
    + '.rs-bar .rs-bar-text b{display:block;font-size:12.5px;font-weight:750;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.rs-bar .rs-bar-text span{display:block;font-size:11px;color:#9aa3c0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}'
    + '.rs-bar .rs-bar-copy{flex:0 0 auto;font:inherit;font-size:12.5px;font-weight:750;padding:9px 11px;border-radius:10px;'
    + 'border:1px solid #3a426b;background:#1c2238;color:#dfe5f6;cursor:pointer;min-height:40px}'
    + '.rs-bar .rs-bar-cta{flex:0 0 auto;font-size:12.5px;font-weight:800;padding:10px 13px;border-radius:10px;'
    + 'text-decoration:none;color:#fff;background:var(--brand, var(--accent, #2f6bff));min-height:40px;'
    + 'display:inline-flex;align-items:center;max-width:47vw;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}'
    + '@media (max-width:768px){.rs-bar.is-on{display:flex}}'
    + '@media (min-width:769px){.rs-bar.is-on{display:none}}';

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  function findTarget() {
    var nodes = document.querySelectorAll(TARGET_SEL);
    for (var i = 0; i < nodes.length; i++) {
      var n = nodes[i];
      if (n.closest && n.closest('.rs-inline')) { continue; }
      return n;
    }
    return null;
  }

  var target = findTarget();
  if (!target) { return; }

  /* A result that lives in a row of stat cards (or a table) reads better with the whole
     group: put the report block after the group, and read the group. */
  var anchor = target;
  var group = target.closest && target.closest('.stats, .counters, .result-rows, .result-tbl, table, .rows');
  if (group) { anchor = group; }
  var readEl = anchor;

  /* ---------- report text ---------- */
  function clean(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  function currencyOf(text) {
    if (/€|EUR/.test(text)) { return '€'; }
    if (/¥|円|JPY/.test(text)) { return '¥'; }
    if (/원|KRW/.test(text)) { return '₩'; }
    if (/\$|USD/.test(text)) { return '$'; }
    return '';
  }

  function heroOf(root) {
    var sel = '#resultAmount, #score-val, .hero-num, .big-num, .amount-out, .result-amount, .rs-hero';
    var el = root.matches && root.matches(sel) ? root : root.querySelector(sel);
    if (!el) { return ''; }
    var v = clean(el.textContent);
    return v.length <= 24 ? v : '';
  }

  function rowsOf(root) {
    var out = [];
    var seen = {};
    var cands = root.querySelectorAll('.rowline, .rrow, .brow, tr, .result-rows > div, dl > div, .rows > div, .stat, .counter, li');
    for (var i = 0; i < cands.length && out.length < REPORT_MAX_ROWS; i++) {
      var el = cands[i];
      if (el.closest('.rs-inline')) { continue; }
      /* keep leaf-ish rows only, and never read a table header as a result */
      if (el.querySelector('.rowline, .rrow, .brow, tr')) { continue; }
      if (el.tagName === 'TR' && (el.querySelector('th') || (el.closest && el.closest('thead')))) { continue; }
      var kids = el.children;
      if (kids.length < 2 || kids.length > 3) { continue; }
      var statCard = el.classList.contains('stat') || el.classList.contains('counter');
      var label = clean(kids[statCard ? 1 : 0].textContent);
      var value = clean(kids[statCard ? 0 : kids.length - 1].textContent);
      if (!label || !value || label === value) { continue; }
      if (label.length > 34 || value.length > 26) { continue; }
      var key = label + '|' + value;
      if (seen[key]) { continue; }
      seen[key] = 1;
      out.push(label + ': ' + value);
    }
    return out;
  }

  function textOf(root) {
    var lines = [];
    var hero = heroOf(root);
    if (hero) { lines.push(hero); }
    var rows = rowsOf(root);
    if (rows.length) {
      lines = lines.concat(rows);
    } else {
      var clone = root.cloneNode(true);
      Array.prototype.forEach.call(clone.querySelectorAll('button, input, select, textarea, script, style, svg, .rs-inline'), function (n) {
        if (n.parentNode) { n.parentNode.removeChild(n); }
      });
      var raw = (clone.innerText || clone.textContent || '').split('\n');
      var cap = hero ? Math.min(4, REPORT_MAX_ROWS) : REPORT_MAX_ROWS;
      for (var i = 0; i < raw.length && lines.length < cap; i++) {
        var l = clean(raw[i]);
        if (l && l !== hero && l.length <= 60 && lines.indexOf(l) === -1) { lines.push(l); }
      }
    }
    return lines;
  }

  function buildReport() {
    var lines = textOf(readEl);
    var parts = [TITLE];
    if (lines.length) { parts.push(''); parts = parts.concat(lines); }
    parts.push('');
    parts.push(location.origin + location.pathname);
    return parts.join('\n');
  }

  /* ---------- ui ---------- */
  var inline = document.createElement('div');
  inline.className = 'rs-inline';
  inline.hidden = true;
  inline.setAttribute('role', 'group');
  inline.setAttribute('aria-label', t.a11y);
  inline.innerHTML =
    '<span class="rs-label">' + t.label + '</span>' +
    '<span class="rs-btns">' +
    '<button type="button" class="rs-btn rs-copy">' + t.copy + '</button>' +
    '<button type="button" class="rs-btn rs-share">' + t.share + '</button>' +
    '</span>';
  if (anchor.parentNode) {
    anchor.parentNode.insertBefore(inline, anchor.nextSibling);
  }

  var bar = document.createElement('div');
  bar.className = 'rs-bar';
  bar.setAttribute('role', 'complementary');
  bar.setAttribute('aria-label', t.a11y);
  var heroForBar = '';
  try { heroForBar = heroOf(readEl); } catch (e) { heroForBar = ''; }
  bar.innerHTML =
    '<span class="rs-bar-text"><b>' + (heroForBar || t.bar) + '</b><span>' + (CTA_NOTE || t.bar) + '</span></span>' +
    '<button type="button" class="rs-bar-copy">' + t.copy + '</button>' +
    '<a class="rs-bar-cta" href="' + CTA_HREF + '">' + CTA_LABEL + '</a>';
  document.body.appendChild(bar);

  var lastText = clean(readEl.innerText || readEl.textContent || '');
  var revealed = false;

  function fitBottomBars() {
    /* stack above any fixed bar the page already shows (mobile summary, mobile bar) */
    var offset = 0;
    var bars = document.querySelectorAll('.mobile-summary, .mobile-bar');
    for (var i = 0; i < bars.length; i++) {
      var b = bars[i];
      if (b === bar) { continue; }
      var cs = window.getComputedStyle(b);
      if (cs.position !== 'fixed' || cs.display === 'none') { continue; }
      var r = b.getBoundingClientRect();
      if (r.height > 0) { offset = Math.max(offset, Math.round(r.height)); }
    }
    var mobile = window.matchMedia && window.matchMedia('(max-width: 768px)').matches;
    bar.style.bottom = offset + 'px';
    var h = (mobile && bar.classList.contains('is-on')) ? bar.offsetHeight : 0;
    document.body.style.paddingBottom = (h ? offset + h : 0) + 'px';
  }

  function reveal() {
    if (revealed) { return; }
    revealed = true;
    inline.hidden = false;
    if (window.matchMedia && window.matchMedia('(max-width: 768px)').matches) {
      bar.classList.add('is-on');
      fitBottomBars();
      requestAnimationFrame(fitBottomBars);
      setTimeout(fitBottomBars, 200);
    } else {
      bar.classList.remove('is-on');
      fitBottomBars();
    }
    /* keep the CTA line in sync with the numbers once they exist */
    var h = heroOf(readEl);
    if (h) {
      var b = bar.querySelector('.rs-bar-text b');
      if (b) { b.textContent = h; }
    }
  }

  function hasValue(text) {
    /* "0원", "$0.00", "—" mean nothing has been calculated yet */
    var digits = (text || '').replace(/[^0-9]/g, '');
    return digits.length > 0 && /[1-9]/.test(digits);
  }

  function check() {
    var now = clean(readEl.innerText || readEl.textContent || '');
    if (now && now !== lastText) {
      lastText = now;
      reveal();
    }
    var visible = !readEl.hidden && readEl.getAttribute('aria-hidden') !== 'true';
    if (!revealed && visible && now) {
      /* a result that was already rendered by the time this script ran */
      var hero = heroOf(readEl);
      if (attr('data-always', '') === '1' || (hero && hasValue(hero)) || (!hero && now.length > 40)) { reveal(); }
    }
  }

  if (window.MutationObserver) {
    var mo = new MutationObserver(check);
    mo.observe(readEl, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['hidden', 'aria-hidden', 'class', 'value'] });
  }
  document.addEventListener('input', function () { setTimeout(check, 60); }, true);
  document.addEventListener('change', function () { setTimeout(check, 60); }, true);
  document.addEventListener('click', function (e) {
    if (bar.contains(e.target) || inline.contains(e.target)) { return; }
    setTimeout(check, 120);
  }, true);
  setTimeout(check, 100);

  /* ---------- actions ---------- */
  function copyText(text, okMsg) {
    var done = function () { toast(okMsg); };
    var fail = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = text;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.left = '-9999px';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        done();
      } catch (err) { toast(t.fail); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(done, fail);
    } else { fail(); }
  }

  var toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:80;'
        + 'background:#101528;color:#fff;font-size:13px;font-weight:650;padding:10px 14px;border-radius:10px;'
        + 'box-shadow:0 10px 30px -12px #000a;opacity:0;transition:opacity .18s ease;pointer-events:none;'
        + 'font-family:inherit;max-width:80vw;text-align:center';
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = msg;
    toastEl.style.opacity = '1';
    clearTimeout(toastEl._h);
    toastEl._h = setTimeout(function () { toastEl.style.opacity = '0'; }, 2200);
  }

  function track(method) {
    try {
      if (window.gtag) {
        window.gtag('event', 'report_share', { method: method, page_location: location.href, page_title: document.title });
      }
    } catch (e) { /* analytics is best-effort */ }
  }

  inline.querySelector('.rs-copy').addEventListener('click', function () {
    copyText(buildReport(), t.copied);
    track('copy_report');
  });
  inline.querySelector('.rs-share').addEventListener('click', function () {
    var text = buildReport();
    if (navigator.share) {
      navigator.share({ title: TITLE, text: text, url: location.href }).then(function () { track('web_share'); }, function () {});
    } else {
      copyText(text, t.shared);
      track('copy_report_link');
    }
  });
  bar.querySelector('.rs-bar-copy').addEventListener('click', function () {
    copyText(buildReport(), t.copied);
    track('sticky_copy');
  });
  var ctaEl = bar.querySelector('.rs-bar-cta');
  try {
    var ctaUrl = new URL(CTA_HREF, location.href);
    ctaEl.rel = 'noopener';
    if (ctaUrl.host !== location.host) {
      ctaEl.target = '_blank';
      ctaEl.rel = 'sponsored noopener';
    }
  } catch (e) { ctaEl.rel = 'noopener'; }
  ctaEl.addEventListener('click', function () { track('sticky_cta'); });

  window.addEventListener('resize', function () { if (revealed) { fitBottomBars(); } });

  /* expose for tests */
  window.__reportShare = { target: target, anchor: anchor, readEl: readEl, buildReport: buildReport, reveal: reveal, bar: bar, inline: inline };
})();
