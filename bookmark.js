/* rulecalc.io — "add bookmark" button + instructions modal.
 *
 * Browsers no longer allow a page to open the bookmark dialog from script
 * (window.addFavorite was removed), so the button explains the real shortcut
 * for the visitor's device and copies the link in one tap.
 *
 * Usage: <script src="/bookmark.js" defer></script>
 * Language follows <html lang>. Styles are injected, so no page CSS change.
 */
(function () {
  'use strict';
  if (window.__rcBookmark) { return; }
  window.__rcBookmark = 1;

  var EN = (document.documentElement.lang || 'ko').toLowerCase().indexOf('en') === 0;

  var UA = navigator.userAgent || '';
  var IS_IOS = /iPhone|iPad|iPod/.test(UA) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var IS_ANDROID = /Android/.test(UA);
  var IS_MAC = !IS_IOS && /Macintosh|Mac OS X/.test(UA);
  var IS_MOBILE = IS_IOS || IS_ANDROID;
  var SHORTCUT = IS_MAC ? '⌘ + D' : 'Ctrl + D';
  var OTHER_SHORTCUT = IS_MAC ? 'Ctrl + D' : '⌘ + D';

  var T = EN ? {
    btn: '⭐ Bookmark',
    btnAria: 'Add this page to bookmarks',
    title: 'Bookmark this page',
    intro: 'Browsers block pages from opening the bookmark dialog, so use one of these:',
    deskLabel: 'On this computer',
    deskMac: 'macOS — press ⌘ + D, then choose “Add”.',
    deskWin: 'Windows — press Ctrl + D, then choose “Add”.',
    mobLabel: 'On a phone or tablet',
    ios: 'iPhone / iPad (Safari) — tap Share, then “Add Bookmark” (or “Add to Home Screen”).',
    android: 'Android (Chrome) — tap ⋮ at the top right, then the star.',
    copy: 'Copy link',
    copied: 'Link copied',
    copyFail: 'Could not copy the link',
    close: 'Close',
    note: 'Works in Chrome, Edge, Safari and Firefox. The link is copied without any tracking parameters.'
  } : {
    btn: '⭐ 북마크',
    btnAria: '이 페이지를 북마크에 추가',
    title: '이 페이지를 북마크에 추가',
    intro: '브라우저가 보안상 페이지에서 즐겨찾기 창을 여는 것을 막고 있어, 아래 방법 중 하나를 쓰시면 됩니다.',
    deskLabel: '지금 쓰는 컴퓨터에서',
    deskMac: 'macOS — ⌘ + D 를 누르고 ‘추가’를 선택하세요.',
    deskWin: 'Windows — Ctrl + D 를 누르고 ‘추가’를 선택하세요.',
    mobLabel: '휴대폰·태블릿에서',
    ios: '아이폰·아이패드(Safari) — 공유 버튼을 누르고 ‘책갈피에 추가’(또는 ‘홈 화면에 추가’)를 선택하세요.',
    android: '안드로이드(Chrome) — 오른쪽 위 ⋮ 를 누르고 별표(★)를 선택하세요.',
    copy: '링크 복사',
    copied: '링크를 복사했어요',
    copyFail: '링크를 복사하지 못했어요',
    close: '닫기',
    note: '크롬·엣지·사파리·파이어폭스에서 모두 됩니다. 복사되는 주소에는 추적용 파라미터가 붙지 않습니다.'
  };

  var CSS = ''
    + '.rcb-btn{appearance:none;display:inline-flex;align-items:center;gap:6px;flex:0 0 auto;'
    + 'font:inherit;font-size:13.5px;font-weight:700;line-height:1.2;padding:8px 13px;min-height:38px;'
    + 'border-radius:999px;border:1px solid rgba(128,140,180,.45);background:rgba(128,140,180,.10);'
    + 'color:inherit;cursor:pointer;transition:border-color .15s ease,background .15s ease,transform .12s ease;'
    + 'white-space:nowrap}'
    + '.rcb-btn:hover{border-color:currentColor;background:rgba(128,140,180,.18)}'
    + '.rcb-btn:active{transform:scale(.97)}'
    + '@media (max-width:600px){.rcb-btn{font-size:13px;padding:7px 11px;min-height:36px}}'
    + '@media (max-width:640px){.rcb-btn{margin-left:auto}}'
    + '.rcb-wrap{position:fixed;inset:0;z-index:2147483000;display:none;align-items:center;justify-content:center;'
    + 'padding:20px;background:rgba(8,12,22,.55);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}'
    + '.rcb-wrap.on{display:flex}'
    + '.rcb-dlg{width:100%;max-width:430px;max-height:calc(100vh - 40px);overflow:auto;'
    + 'background:#fff;color:#101a2c;border-radius:18px;border:1px solid rgba(16,26,44,.10);'
    + 'box-shadow:0 30px 80px -20px rgba(0,0,0,.55);padding:20px 20px 16px;'
    + 'font-family:inherit;line-height:1.6;text-align:left}'
    + 'html[data-theme="dark"] .rcb-dlg{background:#141d2f;color:#eef3fb;border-color:#2a3650}'
    + '.rcb-dlg h2{margin:0 0 6px;font-size:17.5px;letter-spacing:-.02em;display:flex;align-items:center;gap:8px}'
    + '.rcb-dlg p{margin:0 0 12px;font-size:13.2px;color:#4a5670}'
    + 'html[data-theme="dark"] .rcb-dlg p{color:#b9c5da}'
    + '.rcb-sec{border:1px solid rgba(16,26,44,.10);border-radius:12px;padding:11px 13px;margin:0 0 9px;background:#f7f9fd}'
    + 'html[data-theme="dark"] .rcb-sec{background:#182236;border-color:#2a3650}'
    + '.rcb-sec .lb{display:block;font-size:11.5px;font-weight:800;letter-spacing:.02em;text-transform:uppercase;'
    + 'color:#6d7a92;margin-bottom:4px}'
    + '.rcb-sec.now{border-color:#2c5cff;box-shadow:0 0 0 1px #2c5cff inset}'
    + '.rcb-sec .line{font-size:13px;color:#22304a;margin:0}'
    + 'html[data-theme="dark"] .rcb-sec .line{color:#dbe4f4}'
    + '.rcb-sec b{font-weight:800}'
    + '.rcb-kbd{display:inline-block;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;'
    + 'font-weight:700;padding:2px 7px;border-radius:6px;border:1px solid rgba(16,26,44,.18);'
    + 'background:#fff;margin:0 2px}'
    + 'html[data-theme="dark"] .rcb-kbd{background:#0e1727;border-color:#33425f}'
    + '.rcb-acts{display:flex;gap:8px;margin-top:12px;flex-wrap:wrap}'
    + '.rcb-copy{flex:1 1 160px;appearance:none;font:inherit;font-size:14px;font-weight:800;'
    + 'padding:12px 16px;min-height:46px;border-radius:12px;border:0;cursor:pointer;'
    + 'background:linear-gradient(135deg,#2c5cff,#6f92ff);color:#fff}'
    + '.rcb-copy:hover{filter:brightness(1.05)}'
    + '.rcb-x{flex:0 0 auto;appearance:none;font:inherit;font-size:14px;font-weight:700;padding:12px 16px;'
    + 'min-height:46px;border-radius:12px;border:1px solid rgba(16,26,44,.18);background:transparent;'
    + 'color:inherit;cursor:pointer}'
    + '.rcb-note{margin:10px 0 0;font-size:11.8px;color:#7a869c}'
    + '.rcb-toast{position:fixed;left:50%;bottom:28px;transform:translateX(-50%) translateY(10px);'
    + 'z-index:2147483001;background:#101a2c;color:#fff;font-size:13px;font-weight:700;'
    + 'padding:11px 16px;border-radius:11px;box-shadow:0 14px 34px -14px rgba(0,0,0,.7);'
    + 'opacity:0;pointer-events:none;transition:opacity .18s ease,transform .18s ease;max-width:86vw;text-align:center}'
    + '.rcb-toast.on{opacity:1;transform:translateX(-50%) translateY(0)}';

  function el(tag, attrs, html) {
    var n = document.createElement(tag);
    if (attrs) { Object.keys(attrs).forEach(function (k) { n.setAttribute(k, attrs[k]); }); }
    if (html != null) { n.innerHTML = html; }
    return n;
  }

  function canonical() {
    var l = document.querySelector('link[rel="canonical"]');
    var href = l && l.getAttribute('href');
    if (href) { try { return new URL(href, location.href).href; } catch (e) {} }
    return location.origin + location.pathname;
  }

  function toast(text) {
    var t = document.querySelector('.rcb-toast');
    if (!t) { t = el('div', { 'class': 'rcb-toast', role: 'status' }); document.body.appendChild(t); }
    t.textContent = text;
    t.classList.add('on');
    clearTimeout(t._h);
    t._h = setTimeout(function () { t.classList.remove('on'); }, 2400);
  }

  function copyLink() {
    var url = canonical();
    var done = function () { toast(T.copied); };
    var fail = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = url;
        ta.setAttribute('readonly', '');
        ta.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) { done(); } else { toast(T.copyFail); }
      } catch (e) { toast(T.copyFail); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fail);
    } else { fail(); }
  }

  function buildDialog() {
    var deskLine = '<p class="line">'
      + (IS_MAC ? T.deskMac : T.deskWin)
      + '</p>';
    var altLine = '<p class="line" style="font-size:12.2px;opacity:.75">'
      + (IS_MAC ? T.deskWin.replace('Ctrl + D', '<span class="rcb-kbd">Ctrl + D</span>')
                : T.deskMac.replace('⌘ + D', '<span class="rcb-kbd">⌘ + D</span>'))
      + '</p>';
    var deskBlock = '<div class="rcb-sec' + (IS_MOBILE ? '' : ' now') + '">'
      + '<span class="lb">' + T.deskLabel + '</span>' + deskLine + altLine + '</div>';
    var mobBlock = '<div class="rcb-sec' + (IS_MOBILE ? ' now' : '') + '">'
      + '<span class="lb">' + T.mobLabel + '</span>'
      + '<p class="line">' + (IS_IOS ? T.ios : T.ios) + '</p>'
      + '<p class="line" style="margin-top:5px">' + T.android + '</p></div>';

    var wrap = el('div', { 'class': 'rcb-wrap', role: 'dialog', 'aria-modal': 'true', 'aria-labelledby': 'rcb-title' });
    wrap.innerHTML =
      '<div class="rcb-dlg" role="document">'
      + '<h2 id="rcb-title">⭐ ' + T.title + '</h2>'
      + '<p>' + T.intro + '</p>'
      + (IS_MOBILE ? mobBlock + deskBlock : deskBlock + mobBlock)
      + '<div class="rcb-acts">'
      + '<button type="button" class="rcb-copy">' + T.copy + '</button>'
      + '<button type="button" class="rcb-x">' + T.close + '</button>'
      + '</div>'
      + '<p class="rcb-note">' + T.note + '</p>'
      + '</div>';
    return wrap;
  }

  function init() {
    if (document.querySelector('.rcb-btn')) { return; }
    var style = el('style');
    style.textContent = CSS;
    document.head.appendChild(style);

    var btn = el('button', {
      type: 'button',
      'class': 'rcb-btn',
      'aria-label': T.btnAria,
      title: T.btnAria
    }, T.btn);

    var nav = document.querySelector('header.top nav.top, header .top nav, header nav, nav.top');
    if (nav) {
      nav.appendChild(btn);
    } else {
      var hdr = document.querySelector('header');
      btn.style.marginLeft = 'auto';
      if (hdr) { (hdr.querySelector('.header-inner') || hdr).appendChild(btn); }
      else { document.body.insertBefore(btn, document.body.firstChild); }
    }

    var wrap = buildDialog();
    document.body.appendChild(wrap);

    var lastFocus = null;
    function open() {
      lastFocus = document.activeElement;
      wrap.classList.add('on');
      var c = wrap.querySelector('.rcb-copy');
      if (c) { setTimeout(function () { c.focus({ preventScroll: true }); }, 30); }
    }
    function close() {
      wrap.classList.remove('on');
      if (lastFocus && lastFocus.focus) { lastFocus.focus({ preventScroll: true }); }
    }

    btn.addEventListener('click', open);
    wrap.addEventListener('click', function (e) {
      if (e.target === wrap) { close(); }
      if (e.target.classList.contains('rcb-x')) { close(); }
      if (e.target.classList.contains('rcb-copy')) { copyLink(); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && wrap.classList.contains('on')) { close(); }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
