/*!
 * usage.js — 계산기 누적 사용수 카운터 (2026-12-05, 2026-12-06 확장)
 * 페이지에서 계산 결과가 처음 표시된 순간 1회만 집계하고, 누적 100회 이상이면 작은 숫자를 붙인다.
 *
 *   <script defer src="/usage.js" data-slug="microcalc-yt-shorts"></script>
 *   선택: data-lang="en" (문구 언어 강제), data-target="#resultCard" (결과 영역 직접 지정)
 *
 * 원칙: 실패·차단·타임아웃이면 아무것도 하지 않는다(레이아웃 변화 0, 콘솔 오류 0).
 *       같은 브라우저는 하루 1회만 전송한다. 계산기 동작에는 절대 관여하지 않는다.
 */
(function () {
  'use strict';
  try {
    var self = document.currentScript || (function () {
      var all = document.querySelectorAll('script[src*="usage.js"]');
      return all.length ? all[all.length - 1] : null;
    })();
    if (!self) return;

    var slug = (self.getAttribute('data-slug') || '').trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9-]{0,63}$/.test(slug)) return;

    // 결과 영역: 명시 지정 > 흔한 패턴(결과 카드·출력 셀) 순으로 찾는다.
    var SELECTOR = self.getAttribute('data-target') ||
      '#resultCard, .result, [data-result], .result-card, [id$="Result"], [id^="result"], ' +
      '[id*="Result"], [class*="result-card"], [id$="Out"], [class*="outcome-box"], [id^="out"]';

    var ENDPOINT = (self.getAttribute('data-endpoint') || 'https://usage-counter.jwrkh0943.workers.dev').replace(/\/+$/, '');
    var THRESHOLD = 100;
    var TIMEOUT = 1500;

    // 문구 언어: data-lang > <html lang> > en
    var LANGS = {
      ko: ['누적 ', '회 계산', 'ko-KR'],
      en: ['Calculated ', ' times', 'en-US'],
      es: ['Calculado ', ' veces', 'es-ES'],
      fr: ['Calculé ', ' fois', 'fr-FR'],
      ja: ['累計 ', '回 計算', 'ja-JP'],
      de: ['', '-mal berechnet', 'de-DE'],
      pt: ['Calculado ', ' vezes', 'pt-BR'],
      it: ['Calcolato ', ' volte', 'it-IT'],
      nl: ['', ' keer berekend', 'nl-NL'],
      pl: ['Obliczono ', ' razy', 'pl-PL'],
      id: ['Dihitung ', ' kali', 'id-ID'],
      tr: ['', ' kez hesaplandı', 'tr-TR'],
      ro: ['Calculat de ', ' ori', 'ro-RO'],
      zh: ['累计计算 ', ' 次', 'zh-CN'],
      da: ['Beregnet ', ' gange', 'da-DK'],
      no: ['Beregnet ', ' ganger', 'nb-NO'],
      sv: ['Beräknat ', ' gånger', 'sv-SE'],
      fi: ['Laskettu ', ' kertaa', 'fi-FI'],
      cs: ['Vypočteno ', ' krát', 'cs-CZ'],
      hu: ['', ' alkalommal számolva', 'hu-HU'],
      vi: ['Đã tính ', ' lần', 'vi-VN'],
      th: ['คำนวณแล้ว ', ' ครั้ง', 'th-TH'],
      ar: ['تم الحساب ', ' مرة', 'ar-EG']
    };
    var raw = (self.getAttribute('data-lang') || document.documentElement.lang || 'en').toLowerCase();
    var L = LANGS[raw.slice(0, 2)] || LANGS.en;

    // 자동화·헤드리스 브라우저는 집계하지 않는다
    try { if (navigator.webdriver) return; } catch (e) {}

    function dayKey() {
      var d = new Date();
      return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
    }
    var LS_KEY = 'usage:' + slug + ':' + dayKey();
    try { if (localStorage.getItem(LS_KEY)) return; } catch (e) {}

    var fired = false;

    function isVisible(el) {
      if (!el) return false;
      try {
        var r = el.getBoundingClientRect();
        if (r.width < 4 || r.height < 4) return false;
        var st = window.getComputedStyle(el);
        if (st.display === 'none' || st.visibility === 'hidden' || parseFloat(st.opacity) === 0) return false;
        return true;
      } catch (e) { return false; }
    }

    // 결과 영역인지: 보이고, 실제로 숫자가 들어 있는가(빈 껍데기·안내문은 제외)
    function findTarget() {
      var list;
      try { list = document.querySelectorAll(SELECTOR); } catch (e) { return null; }
      for (var i = 0; i < list.length; i++) {
        var el = list[i];
        if (!isVisible(el)) continue;
        var txt = (el.textContent || '');
        if (txt.length < 2 || !/[0-9]/.test(txt)) continue;
        return el;
      }
      return null;
    }

    function paint(n, host) {
      try {
        if (!(n >= THRESHOLD)) return;
        if (!host || document.querySelector('.uc-usage-count')) return;
        var node = document.createElement('div');
        node.className = 'uc-usage-count';
        node.setAttribute('data-n', String(n));
        node.style.cssText = 'margin:10px 0 0;padding:0;font:inherit;font-size:11.5px;line-height:1.5;' +
          'letter-spacing:.01em;opacity:.6;font-variant-numeric:tabular-nums;text-align:left;';
        node.textContent = L[0] + n.toLocaleString(L[2]) + L[1];
        var foot = host.querySelector('.result-foot') || host.querySelector('.result-rows') || host;
        foot.appendChild(node);
      } catch (e) {}
    }

    function send(host) {
      if (fired) return;
      fired = true;
      var ctrl = null, timer = null;
      try {
        if (typeof AbortController === 'function') {
          ctrl = new AbortController();
          timer = setTimeout(function () { try { ctrl.abort(); } catch (e) {} }, TIMEOUT);
        }
      } catch (e) {}

      var url = ENDPOINT + '/hit?k=' + encodeURIComponent(slug);
      var opts = { method: 'GET', mode: 'cors', credentials: 'omit', cache: 'no-store' };
      if (ctrl) opts.signal = ctrl.signal;

      try {
        fetch(url, opts).then(function (r) {
          if (timer) clearTimeout(timer);
          if (!r || !r.ok) return null;
          return r.json();
        }).then(function (d) {
          if (!d || typeof d.n !== 'number') return;
          try { localStorage.setItem(LS_KEY, String(d.n)); } catch (e) {}
          if (d.n >= THRESHOLD) paint(d.n, host);
        }).catch(function () { if (timer) clearTimeout(timer); });
      } catch (e) {
        if (timer) clearTimeout(timer);
      }
    }

    function start() {
      var t = findTarget();
      if (t) { send(t); return; }
      var obs = null, stop = null;
      try {
        obs = new MutationObserver(function () {
          var el = findTarget();
          if (el) {
            try { obs.disconnect(); } catch (e) {}
            if (stop) clearTimeout(stop);
            send(el);
          }
        });
        obs.observe(document.documentElement || document.body, {
          childList: true, subtree: true, characterData: true,
          attributes: true, attributeFilter: ['class', 'style', 'hidden', 'open']
        });
        stop = setTimeout(function () { try { obs.disconnect(); } catch (e) {} }, 20000);
      } catch (e) {}
    }

    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', function () { setTimeout(start, 60); }, { once: true });
    } else {
      setTimeout(start, 60);
    }
  } catch (e) {
    /* 조용히 종료 */
  }
})();
