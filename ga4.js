/* Page analytics for the tool lab (jwrkh0943-ctrl.github.io).
   Loaded once per page from every tool site under this domain.
   Change the measurement ID here and every page follows. */
(function () {
  var ID = 'G-W654E98LBV';

  if (!ID || ID.indexOf('PLACEHOLDER') !== -1) { return; }

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;

  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ID);
  document.head.appendChild(s);

  gtag('js', new Date());
  gtag('config', ID, { anonymize_ip: true });

  /* Outbound clicks on partner / affiliate links become an 'affiliate_click' event,
     so clicks can be read next to the page they came from. */
  var PARTNERS = /(elevenlabs\.io|opus\.pro|vidiq\.com|make\.com|gusto\.com|deel\.com|getjobber\.com|housecallpro\.com|remote\.com|rippling\.com|quickbooks|adp\.com|gumroad\.com|coupang\.com|amazon\.|tistory\.com|naver\.com|youtube\.com)/i;

  document.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!a) { return; }

    var href = a.getAttribute('href') || '';
    if (!href || href.charAt(0) === '#') { return; }

    var host = '';
    try { host = new URL(a.href, location.href).hostname.replace(/^www\./, ''); } catch (err) { return; }
    if (host === location.hostname) { return; }

    var tagged = a.getAttribute('data-aff') || '';
    if (!tagged && !PARTNERS.test(host)) { return; }

    gtag('event', 'affiliate_click', {
      affiliate: tagged || host,
      link_domain: host,
      link_url: a.href,
      link_text: (a.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 90),
      page_path: location.pathname
    });
  }, true);
})();

/* 누적 사용수 카운터 자동 로더 (2026-12-06): 경로→슬러그 표에 있는 계산기 페이지에만
   usage.js 를 붙인다. 이미 <script data-slug> 가 있는 페이지는 usage-auto.js 가 스스로 건너뛴다. */
(function () {
  try {
    if (document.querySelector('script[src*="usage.js"]')) return;
    var s = document.createElement('script');
    s.src = '/usage-auto.js';
    s.defer = true;
    (document.head || document.documentElement).appendChild(s);
  } catch (e) {}
})();
