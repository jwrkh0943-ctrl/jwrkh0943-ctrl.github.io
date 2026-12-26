/* rulecalc.io — "Embed this calculator" box + ?embed=1 mode for the core US calculators.
   No dependencies. Loaded with defer on the 12 US calculator pages only. */
(function () {
  var isEmbed = /[?&]embed=1(&|$)/.test(window.location.search);
  if (isEmbed) {
    document.documentElement.classList.add('embed-mode');
  }

  function init() {
    var toggle = document.querySelector('.embed-toggle');
    var panel = document.getElementById('embed-panel');
    var code = document.getElementById('embed-code');
    var copyBtn = document.querySelector('[data-embed-copy]');
    var copied = document.querySelector('.embed-copied');

    function setCopied(flag) {
      if (copied) {
        copied.textContent = flag ? 'Copied!' : '';
      }
      if (copyBtn) {
        copyBtn.textContent = flag ? 'Copied!' : 'Copy Embed Code';
        if (flag) {
          window.clearTimeout(copyBtn._t);
          copyBtn._t = window.setTimeout(function () { copyBtn.textContent = 'Copy Embed Code'; }, 1800);
        }
      }
    }

    if (toggle && panel) {
      toggle.addEventListener('click', function () {
        var open = panel.hasAttribute('hidden');
        if (open) {
          panel.removeAttribute('hidden');
        } else {
          panel.setAttribute('hidden', '');
        }
        toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
        if (open && code) {
          try { code.focus(); code.select(); } catch (e) { /* ignore */ }
        }
      });
    }

    if (copyBtn && code) {
      copyBtn.addEventListener('click', function () {
        var text = code.value;
        function fallback() {
          var ok = false;
          try {
            code.focus();
            code.select();
            ok = document.execCommand('copy');
          } catch (e) { ok = false; }
          setCopied(!!ok);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(function () { setCopied(true); }, fallback);
        } else {
          fallback();
        }
      });
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
