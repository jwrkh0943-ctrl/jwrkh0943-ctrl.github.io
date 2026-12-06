/* report-share.js v3 — shared "result report" block, mobile sticky CTA,
 * and a 6-language "Embed this calculator" widget for the tool lab.
 *
 * Usage (end of body, after the page's own scripts):
 *   <script src="https://jwrkh0943-ctrl.github.io/report-share.js"
 *           data-report-target="#resultCard"
 *           data-cta-href="https://…"
 *           data-cta-label="무료로 더 계산하기"
 *           data-cta-note="관련 무료 도구"
 *           data-lang="ko"></script>
 *
 * Optional attributes
 *   data-embed-only="1"      only the embed widget (pages that already have their own report block)
 *   data-embed-height="720"  default iframe height baked into the copied code
 *   data-embed-hide=""       extra CSS selectors to hide inside an embed
 *
 * Embed mode: the page opened with ?embed=1 inside someone else's site
 * (or inside any iframe) drops its header, footer and fixed bars and shows the
 * calculator plus a small source bar.
 *
 * Everything is optional except the script tag.
 */
(function () {
  'use strict';
  var script = document.currentScript;
  if (!script) { return; }

  function attr(name, fallback) {
    var v = script.getAttribute(name);
    return (v === null || v === '') ? fallback : v;
  }

  /* ---------- language ---------- */
  function guessLang() {
    var p = (location.pathname || '').toLowerCase();
    if (/\/cz-calc\//.test(p)) { return 'cs'; }
    if (/\/jp-calc\//.test(p) || /\/ja\//.test(p)) { return 'ja'; }
    if (/\/de-rechner\//.test(p) || /\/de\//.test(p)) { return 'de'; }
    if (/\/es-calc\//.test(p) || /\/es\//.test(p)) { return 'es'; }
    if (/\/fr-calc\//.test(p) || /\/fr\//.test(p)) { return 'fr'; }
    if (/\/taxcheck-kr\//.test(p)) { return 'ko'; }
    if (/\/pl-ksef\//.test(p)) { return 'pl'; }
    if (/\/id-calc\//.test(p)) { return 'id'; }
    if (/\/tw-calc\//.test(p)) { return 'zh'; }
    if (/\/fi-calc\//.test(p)) { return 'fi'; }
    if (/\/ro-calc\//.test(p)) { return 'ro'; }
    if (/\/se-calc\//.test(p)) { return 'sv'; }
    if (/\/dk-calc\//.test(p)) { return 'da'; }
    if (/\/pt-calc\//.test(p)) { return 'pt'; }
    return 'en';
  }
  var LANG = attr('data-lang', '').slice(0, 2).toLowerCase();
  if (!LANG) {
    var htmlLang = (document.documentElement.lang || '').slice(0, 2).toLowerCase();
    LANG = /^(ko|en|es|fr|ja|de|cs|pl|id|it|nl|pt|zh|ar|sv|da|no|nb|fi|ro)$/.test(htmlLang) ? htmlLang : guessLang();
  }
  if (!/^(ko|en|es|fr|ja|de|cs|pl|id|it|nl|pt|zh|ar|sv|da|no|nb|fi|ro)$/.test(LANG)) { LANG = 'en'; }

  var S = {
    ko: { copy: '리포트 복사', copied: '리포트를 복사했어요', fail: '복사에 실패했어요', share: '링크 공유', shared: '링크를 복사했어요', label: '이 결과, 저장해 두세요', bar: '결과 요약 · 공유', cta: '무료 도구 더 보기', a11y: '계산 결과 저장 및 공유' },
    en: { copy: 'Copy report', copied: 'Report copied', fail: 'Could not copy', share: 'Share link', shared: 'Link copied', label: 'Save or share this result', bar: 'Result summary', cta: 'More free tools', a11y: 'Save or share the result' },
    cs: { copy: 'Zkopírovat výsledek', copied: 'Výsledek zkopírován', fail: 'Kopírování selhalo', share: 'Sdílet odkaz', shared: 'Odkaz zkopírován', label: 'Uložte si nebo sdílejte tento výsledek', bar: 'Výsledek a sdílení', cta: 'Další volné kalkulačky', a11y: 'Uložit nebo sdílet výsledek' },
    nl: { copy: 'Rapport kopiëren', copied: 'Rapport gekopieerd', fail: 'Kopiëren mislukt', share: 'Link delen', shared: 'Link gekopieerd', label: 'Bewaar of deel dit resultaat', bar: 'Resultaat en delen', cta: 'Meer gratis tools', a11y: 'Resultaat bewaren of delen' },
    de: { copy: 'Bericht kopieren', copied: 'Bericht kopiert', fail: 'Kopieren fehlgeschlagen', share: 'Link teilen', shared: 'Link kopiert', label: 'Ergebnis speichern oder teilen', bar: 'Ergebnis & Teilen', cta: 'Weitere Gratis-Rechner', a11y: 'Ergebnis speichern oder teilen' },
    ja: { copy: '結果をコピー', copied: 'コピーしました', fail: 'コピーできませんでした', share: 'リンクを共有', shared: 'リンクをコピーしました', label: '結果を保存・共有', bar: '結果の保存と共有', cta: '無料ツールをもっと見る', a11y: '計算結果の保存と共有' },
    es: { copy: 'Copiar informe', copied: 'Informe copiado', fail: 'No se pudo copiar', share: 'Compartir enlace', shared: 'Enlace copiado', label: 'Guarda o comparte este resultado', bar: 'Resumen y compartir', cta: 'Más herramientas gratis', a11y: 'Guardar o compartir el resultado' },
    fr: { copy: 'Copier le rapport', copied: 'Rapport copié', fail: 'Copie impossible', share: 'Partager le lien', shared: 'Lien copié', label: 'Enregistrez ou partagez ce résultat', bar: 'Résumé et partage', cta: 'Plus d’outils gratuits', a11y: 'Enregistrer ou partager le résultat' },
    pl: { copy: 'Kopiuj raport', copied: 'Raport skopiowany', fail: 'Nie udało się skopiować', share: 'Udostępnij link', shared: 'Link skopiowany', label: 'Zapisz lub udostępnij wynik', bar: 'Wynik i udostępnianie', cta: 'Więcej darmowych narzędzi', a11y: 'Zapisz lub udostępnij wynik' },
    it: { copy: 'Copia il rapporto', copied: 'Rapporto copiato', fail: 'Copia non riuscita', share: 'Condividi il link', shared: 'Link copiato', label: 'Salva o condividi questo risultato', bar: 'Risultato e condivisione', cta: 'Altri strumenti gratuiti', a11y: 'Salva o condividi il risultato' },
    id: { copy: 'Salin laporan', copied: 'Laporan disalin', fail: 'Gagal menyalin', share: 'Bagikan tautan', shared: 'Tautan disalin', label: 'Simpan atau bagikan hasil ini', bar: 'Ringkasan & bagikan', cta: 'Alat gratis lainnya', a11y: 'Simpan atau bagikan hasil' },
    zh: { copy: '複製結果', copied: '已複製結果', fail: '複製失敗', share: '分享連結', shared: '已複製連結', label: '把這個結果存下來或分享', bar: '結果摘要 · 分享', cta: '更多免費工具', a11y: '儲存或分享計算結果' },
    pt: { copy: 'Copiar relatório', copied: 'Relatório copiado', fail: 'Não foi possível copiar', share: 'Partilhar link', shared: 'Link copiado', label: 'Guarde ou partilhe este resultado', bar: 'Resumo e partilha', cta: 'Mais ferramentas gratuitas', a11y: 'Guardar ou partilhar o resultado' },
    ar: { copy: 'نسخ التقرير', copied: 'تم نسخ التقرير', fail: 'تعذر النسخ', share: 'مشاركة الرابط', shared: 'تم نسخ الرابط', label: 'احفظ هذه النتيجة أو شاركها', bar: 'الملخص والمشاركة', cta: 'المزيد من الأدوات المجانية', a11y: 'حفظ النتيجة أو مشاركتها' },
    sv: { copy: 'Kopiera rapport', copied: 'Rapporten kopierad', fail: 'Kunde inte kopiera', share: 'Dela länk', shared: 'Länken kopierad', label: 'Spara eller dela resultatet', bar: 'Resultat och delning', cta: 'Fler gratis kalkylatorer', a11y: 'Spara eller dela resultatet' },
    da: { copy: 'Kopiér rapport', copied: 'Rapporten er kopieret', fail: 'Kunne ikke kopiere', share: 'Del link', shared: 'Linket er kopieret', label: 'Gem eller del dette resultat', bar: 'Resultat og deling', cta: 'Flere gratis beregnere', a11y: 'Gem eller del resultatet' },
    no: { copy: 'Kopier regnestykket', copied: 'Regnestykket er kopiert', fail: 'Kunne ikke kopiere', share: 'Del lenke', shared: 'Lenken er kopiert', label: 'Lagre eller del dette resultatet', bar: 'Resultat og deling', cta: 'Flere gratis kalkulatorer', a11y: 'Lagre eller del resultatet' }
,
    fi: { copy: 'Kopioi raportti', copied: 'Raportti kopioitu', fail: 'Kopiointi epäonnistui', share: 'Jaa linkki', shared: 'Linkki kopioitu', label: 'Tallenna tai jaa tämä tulos', bar: 'Tulosyhteenveto', cta: 'Lisää ilmaisia työkaluja', a11y: 'Tallenna tai jaa laskennan tulos' },
    ro: { copy: 'Copiază raportul', copied: 'Raport copiat', fail: 'Copierea a eșuat', share: 'Distribuie linkul', shared: 'Link copiat', label: 'Salvează sau distribuie rezultatul', bar: 'Rezumat și distribuire', cta: 'Mai multe instrumente gratuite', a11y: 'Salvează sau distribuie rezultatul' },
  };
  var t = S[LANG] || S.en;

  /* ---------- embed strings ---------- */
  var E = {
    ko: {
      row: '이 계산기를 내 블로그·사이트에 붙여 넣으세요',
      btn: '임베드',
      title: '내 사이트에 이 계산기 넣기',
      lede: '아래 코드를 블로그나 사이트의 HTML에 붙여 넣으면 방문자가 페이지를 떠나지 않고 바로 계산할 수 있어요. 티스토리·워드프레스는 HTML(코드) 블록, 네이버 블로그는 HTML 소스 편집, Notion은 /embed 를 쓰면 됩니다.',
      copy: '코드 복사',
      copied: '임베드 코드를 복사했어요',
      preview: '미리보기',
      note: '무료로 쓰실 수 있어요. 아래 출처 링크만 그대로 남겨 주세요.',
      close: '닫기',
      view: '원본 계산기 열기',
      free: '무료 · 회원가입 없음'
    },
    en: {
      row: 'Put this calculator on your own site',
      btn: 'Embed',
      title: 'Embed this calculator',
      lede: 'Paste the code below into the HTML of your blog or site — visitors calculate right there, without leaving your page. WordPress: Custom HTML block · Blogger: HTML view · Notion: /embed.',
      copy: 'Copy code',
      copied: 'Embed code copied',
      preview: 'Preview',
      note: 'Free to use — just keep the source link below.',
      close: 'Close',
      view: 'Open the full calculator',
      free: 'Free · no sign-up'
    },
    cs: {
      row: 'Vložte tuto kalkulačku na svůj web',
      btn: 'Vložit',
      title: 'Vložit kalkulačku na vlastní web',
      lede: 'Zkopírujte kód níže do HTML svého blogu nebo webu — návštěvníci počítají přímo u vás, bez opuštění stránky. WordPress: blok Vlastní HTML · Blogger: zobrazení HTML · Notion: /embed.',
      copy: 'Zkopírovat kód',
      copied: 'Kód pro vložení zkopírován',
      preview: 'Náhled',
      note: 'Použití je zdarma — ponechte prosím odkaz na zdroj níže.',
      close: 'Zavřít',
      view: 'Otevřít celou kalkulačku',
      free: 'Zdarma · bez registrace'
    },
    nl: {
      row: 'Zet deze rekenmachine op je eigen site',
      btn: 'Insluiten',
      title: 'Deze rekenmachine insluiten',
      lede: 'Plak de code hieronder in de HTML van je blog of site — bezoekers rekenen meteen op je eigen pagina. WordPress: HTML-blok · Blogger: HTML-weergave · Notion: /embed.',
      copy: 'Code kopiëren',
      copied: 'Insluitcode gekopieerd',
      preview: 'Voorbeeld',
      note: 'Gratis te gebruiken — laat alleen de bronlink hieronder staan.',
      close: 'Sluiten',
      view: 'Open de volledige rekenmachine',
      free: 'Gratis · geen registratie'
    },
    es: {
      row: 'Pon esta calculadora en tu web',
      btn: 'Insertar',
      title: 'Insertar esta calculadora en tu web',
      lede: 'Pega el código de abajo en el HTML de tu blog o web: tus visitantes calculan ahí mismo, sin salir de tu página. WordPress: bloque HTML personalizado · Blogger: vista HTML · Notion: /embed.',
      copy: 'Copiar código',
      copied: 'Código copiado',
      preview: 'Vista previa',
      note: 'Es gratis: solo mantén el enlace de la fuente.',
      close: 'Cerrar',
      view: 'Abrir la calculadora completa',
      free: 'Gratis · sin registro'
    },
    pt: {
      row: 'Incorpore esta calculadora no seu site',
      btn: 'Incorporar',
      title: 'Incorporar esta calculadora',
      lede: 'Cole o código abaixo no HTML do seu blog ou site: os visitantes calculam aí mesmo, sem sair da sua página. WordPress: bloco HTML personalizado · Blogger: vista HTML · Notion: /embed.',
      copy: 'Copiar código',
      copied: 'Código de incorporação copiado',
      preview: 'Pré-visualizar',
      note: 'Gratuito — basta manter o link da fonte abaixo.',
      close: 'Fechar',
      view: 'Abrir a calculadora completa',
      free: 'Gratuito · sem registo'
    },
    fr: {
      row: 'Intégrez cette calculatrice à votre site',
      btn: 'Intégrer',
      title: 'Intégrer cette calculatrice',
      lede: 'Collez le code ci-dessous dans le HTML de votre blog ou site : vos visiteurs calculent directement, sans quitter votre page. WordPress : bloc HTML personnalisé · Blogger : vue HTML · Notion : /embed.',
      copy: 'Copier le code',
      copied: 'Code copié',
      preview: 'Aperçu',
      note: 'Gratuit — conservez simplement le lien source ci-dessous.',
      close: 'Fermer',
      view: 'Ouvrir la calculatrice complète',
      free: 'Gratuit · sans inscription'
    },
    ja: {
      row: 'この計算ツールを自分のサイトに埋め込む',
      btn: '埋め込み',
      title: 'この計算ツールをサイトに埋め込む',
      lede: '下のコードをブログやサイトのHTMLに貼り付けると、訪問者はページを離れずにその場で計算できます。WordPress：カスタムHTMLブロック／Blogger：HTMLビュー／Notion：/embed。',
      copy: 'コードをコピー',
      copied: '埋め込みコードをコピーしました',
      preview: 'プレビュー',
      note: '無料でご利用いただけます。下の出典リンクだけは残してください。',
      close: '閉じる',
      view: '計算ツールを開く',
      free: '無料・登録不要'
    },
    pl: {
      row: 'Osadź to narzędzie na swojej stronie',
      btn: 'Osadź',
      title: 'Osadź to narzędzie',
      lede: 'Wklej kod poniżej w HTML swojego bloga lub strony — odwiedzający sprawdzą wszystko na miejscu, bez opuszczania Twojej witryny. WordPress: blok HTML · Blogger: widok HTML · Notion: /embed.',
      copy: 'Kopiuj kod',
      copied: 'Kod osadzenia skopiowany',
      preview: 'Podgląd',
      note: 'Bezpłatnie — zostaw tylko link do źródła poniżej.',
      close: 'Zamknij',
      view: 'Otwórz pełne narzędzie',
      free: 'Bezpłatnie · bez rejestracji'
    },
    it: {
      row: 'Incorpora questo strumento nel tuo sito',
      btn: 'Incorpora',
      title: 'Incorpora questo strumento',
      lede: 'Incolla il codice qui sotto nell’HTML del tuo blog o sito: i visitatori calcolano direttamente, senza lasciare la pagina. WordPress: blocco HTML · Blogger: vista HTML · Notion: /embed.',
      copy: 'Copia il codice',
      copied: 'Codice di incorporazione copiato',
      preview: 'Anteprima',
      note: 'Gratuito — lascia solo il link alla fonte qui sotto.',
      close: 'Chiudi',
      view: 'Apri lo strumento completo',
      free: 'Gratuito · senza registrazione'
    },
    id: {
      row: 'Pasang kalkulator ini di situsmu',
      btn: 'Sematkan',
      title: 'Sematkan kalkulator ini',
      lede: 'Tempel kode di bawah ke HTML blog atau situsmu — pengunjung bisa menghitung langsung tanpa meninggalkan halaman. WordPress: blok HTML khusus · Blogger: tampilan HTML · Notion: /embed.',
      copy: 'Salin kode',
      copied: 'Kode sematan disalin',
      preview: 'Pratinjau',
      note: 'Gratis dipakai — cukup pertahankan tautan sumber di bawah.',
      close: 'Tutup',
      view: 'Buka kalkulator lengkap',
      free: 'Gratis · tanpa pendaftaran'
    },
    ar: {
      row: 'ضمّن هذه الأداة في موقعك',
      btn: 'ضمّن',
      title: 'ضمّن هذه الأداة',
      lede: 'الصق الكود أدناه في HTML مدونتك أو موقعك — يحسب الزائر مباشرة دون مغادرة صفحتك. ووردبريس: كتلة HTML · بلوجر: عرض HTML · نوشن: /embed.',
      copy: 'نسخ الكود',
      copied: 'تم نسخ كود التضمين',
      preview: 'معاينة',
      note: 'مجاني — أبقِ رابط المصدر أدناه.',
      close: 'إغلاق',
      view: 'افتح الأداة كاملة',
      free: 'مجاني · بلا تسجيل'
    },
    fi: {
      row: 'Liitä tämä laskuri omalle sivustollesi',
      btn: 'Upota',
      title: 'Upota tämä laskuri',
      lede: 'Liitä alla oleva koodi blogisi tai sivustosi HTML:ään — vierailijat laskevat suoraan sivullasi. WordPress: HTML-lohko · Blogger: HTML-näkymä · Notion: /embed.',
      copy: 'Kopioi koodi',
      copied: 'Upotuskoodi kopioitu',
      preview: 'Esikatselu',
      note: 'Ilmainen käyttää — jätä lähdelinkki alle.',
      close: 'Sulje',
      view: 'Avaa koko laskuri',
      free: 'Ilmainen · ei rekisteröitymistä'
    },
    ro: {
      row: 'Pune acest calculator pe site-ul tău',
      btn: 'Încorporează',
      title: 'Încorporează acest calculator',
      lede: 'Lipește codul de mai jos în HTML-ul blogului sau site-ului tău — vizitatorii calculează direct pe pagina ta. WordPress: bloc HTML · Blogger: vizualizare HTML · Notion: /embed.',
      copy: 'Copiază codul',
      copied: 'Cod de încorporare copiat',
      preview: 'Previzualizare',
      note: 'Gratuit — păstrează linkul sursă de mai jos.',
      close: 'Închide',
      view: 'Deschide calculatorul complet',
      free: 'Gratuit · fără cont'
    },
    de: {
      row: 'Diesen Rechner auf Ihrer Website einbetten',
      btn: 'Einbetten',
      title: 'Diesen Rechner einbetten',
      lede: 'Fügen Sie den Code unten in den HTML-Code Ihres Blogs oder Ihrer Website ein – Besucher rechnen direkt auf Ihrer Seite. WordPress: Custom-HTML-Block · Blogger: HTML-Ansicht · Notion: /embed.',
      copy: 'Code kopieren',
      copied: 'Einbettungscode kopiert',
      preview: 'Vorschau',
      note: 'Kostenlos – bitte nur den Quellenlink unten stehen lassen.',
      close: 'Schließen',
      view: 'Rechner in voller Ansicht öffnen',
      free: 'Kostenlos · ohne Anmeldung'
    },
    zh: {
      row: '把這個計算機放進你的網站',
      btn: '嵌入',
      title: '嵌入這個計算機',
      lede: '把下面的程式碼貼進部落格或網站的 HTML，訪客不用離開你的頁面就能直接計算。WordPress 用自訂 HTML 區塊、Blogger 用 HTML 檢視、Notion 用 /embed。',
      copy: '複製程式碼',
      copied: '已複製嵌入程式碼',
      preview: '預覽',
      note: '可免費使用，請保留下方的來源連結。',
      close: '關閉',
      view: '開啟完整計算機',
      free: '免費 · 免註冊'
    },
    sv: {
      row: 'Sätt den här kalkylatorn på din egen sajt',
      btn: 'Bädda in',
      title: 'Bädda in kalkylatorn',
      lede: 'Klistra in koden nedan i HTML:en på din blogg eller sajt — besökarna räknar direkt utan att lämna sidan. WordPress: HTML-block · Blogger: HTML-vy · Notion: /embed.',
      copy: 'Kopiera kod',
      copied: 'Inbäddningskoden kopierad',
      preview: 'Förhandsvisning',
      note: 'Gratis att använda — behåll källänken nedan.',
      close: 'Stäng',
      view: 'Öppna hela kalkylatorn',
      free: 'Gratis · ingen registrering'
    },
    da: {
      row: 'Sæt denne beregner på din egen side',
      btn: 'Indlejr',
      title: 'Indlejr denne beregner',
      lede: 'Indsæt koden nedenfor i HTML\'en på din blog eller side — besøgende regner direkte uden at forlade siden. WordPress: HTML-blok · Blogger: HTML-visning · Notion: /embed.',
      copy: 'Kopiér kode',
      copied: 'Indlejringskode kopieret',
      preview: 'Forhåndsvisning',
      note: 'Gratis at bruge — behold kildehenvisningen nedenfor.',
      close: 'Luk',
      view: 'Åbn hele beregneren',
      free: 'Gratis · ingen tilmelding'
    }
  };
  var e = E[LANG] || E.en;

  var TARGET_SEL = attr('data-report-target', '.result-card, .result-col, .result, #resultCard, .score-wrap, .quick-result, #mediaMeta, [data-report]');
  var CTA_HREF = attr('data-cta-href', 'https://jwrkh0943-ctrl.github.io/#tools');
  var CTA_LABEL = attr('data-cta-label', t.cta);
  var CTA_NOTE = attr('data-cta-note', '');
  var TITLE = attr('data-report-title', document.title);
  var REPORT_MAX_ROWS = parseInt(attr('data-max-rows', '9'), 10);
  var EMBED_ONLY = attr('data-embed-only', '') === '1';
  var EMBED_HEIGHT = parseInt(attr('data-embed-height', '720'), 10) || 720;
  var HOME = 'https://jwrkh0943-ctrl.github.io/';

  /* ======================================================================
     shared helpers
     ====================================================================== */
  function clean(s) {
    return (s || '').replace(/\s+/g, ' ').trim();
  }

  var toastEl = null;
  function toast(msg) {
    if (!toastEl) {
      toastEl = document.createElement('div');
      toastEl.style.cssText = 'position:fixed;left:50%;bottom:96px;transform:translateX(-50%);z-index:200;'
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

  function copyText(text, okMsg, onMethod) {
    var done = function (method) { toast(okMsg); if (onMethod) { onMethod(method); } };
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
        done('execCommand');
      } catch (err) { toast(S[LANG].fail); }
    };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () { done('clipboard'); }, fail);
    } else { fail(); }
  }

  function track(event, params) {
    try {
      if (window.gtag) {
        var p = params || {};
        p.page_location = location.href;
        p.page_title = document.title;
        p.lang = LANG;
        window.gtag('event', event, p);
      }
    } catch (err) { /* analytics is best-effort */ }
  }

  /* ======================================================================
     brand / canonical helpers (shared by the embed widget)
     ====================================================================== */
  function siteName() {
    var m = document.querySelector('meta[property="og:site_name"]');
    var n = m && m.getAttribute('content');
    if (n && clean(n)) { return clean(n); }
    var ttl = clean(document.title).split(/[|｜–—·:]/)[0];
    return ttl || location.hostname;
  }

  function canonicalUrl() {
    var l = document.querySelector('link[rel="canonical"]');
    var href = l && l.getAttribute('href');
    if (href) { try { return new URL(href, location.href).href; } catch (err) { /* fall through */ } }
    return location.origin + location.pathname;
  }

  function siteRoot() {
    var seg = location.pathname.split('/').filter(Boolean)[0];
    return location.origin + '/' + (seg ? seg + '/' : '');
  }

  function pageTitle() {
    var m = document.querySelector('meta[property="og:title"]');
    var n = m && m.getAttribute('content');
    var ttl = clean(n || document.title);
    return ttl.length > 90 ? ttl.slice(0, 88) + '…' : ttl;
  }

  /* the short name used in the iframe's source bar (no marketing tail) */
  function shortTitle() {
    var t = clean(pageTitle()).split(/[|｜–—·:]/)[0];
    if (t.length > 60) { t = t.slice(0, 58) + '…'; }
    return t || siteName();
  }

  /* ======================================================================
     embed mode (the page is inside someone else's site)
     ====================================================================== */
  var IS_EMBED = /[?&]embed=1\b/.test(location.search) || (window.self !== window.top);

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }

  function initEmbedMode() {
    document.documentElement.classList.add('rs-embed');

    var extra = attr('data-embed-hide', '');
    var css = ''
      + 'html.rs-embed{background:#fff}'
      + 'html.rs-embed body{margin-top:0!important;padding-top:0!important;overflow-x:hidden}'
      + 'html.rs-embed body > header,html.rs-embed body > footer,html.rs-embed body > nav,'
      + 'html.rs-embed .site-header,html.rs-embed .site-footer,html.rs-embed header.site,html.rs-embed footer.site,'
      + 'html.rs-embed .mobile-bar,html.rs-embed .mobile-summary,html.rs-embed .rs-bar,html.rs-embed .rs-embed-row,html.rs-embed .rs-inline,'
      + 'html.rs-embed .skip-link,html.rs-embed .skip,html.rs-embed .breadcrumbs,html.rs-embed .breadcrumb,'
      + 'html.rs-embed .cookie-bar,html.rs-embed #cookie,html.rs-embed .topbar'
      + (extra ? ',' + extra : '')
      + '{display:none!important}'
      + '.rs-embed-brand{display:flex;flex-wrap:wrap;gap:4px 8px;align-items:center;justify-content:center;'
      + 'padding:12px 14px 16px;border-top:1px solid #e4e7ec;margin-top:8px;'
      + 'font:12.5px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Apple SD Gothic Neo",sans-serif;color:#667085;text-align:center}'
      + '.rs-embed-brand a{color:#344054;font-weight:650;text-decoration:none}'
      + '.rs-embed-brand a:hover{text-decoration:underline}'
      + '.rs-embed-brand .rs-eb-free{color:#067647;font-weight:700}';

    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    /* belt and braces: some themes put the header/footer inside a wrapper */
    var kill = '.site-header,.site-footer,header.site,footer.site,.mobile-bar,.mobile-summary,.rs-bar,.rs-embed-row,.rs-inline,.topbar';
    Array.prototype.forEach.call(document.querySelectorAll(kill), function (n) {
      if (n.parentNode) { n.style.display = 'none'; }
    });
    Array.prototype.forEach.call(document.body.children, function (n) {
      if (n.tagName === 'HEADER' || n.tagName === 'FOOTER' || n.tagName === 'NAV') { n.style.display = 'none'; }
    });

    var bar = document.createElement('div');
    bar.className = 'rs-embed-brand';
    bar.innerHTML =
      '<span>' + e.free + '</span><span aria-hidden="true">·</span>' +
      '<a href="' + canonicalUrl() + '" target="_blank" rel="noopener">' + esc(shortTitle()) + '</a>' +
      '<span>by</span>' +
      '<a href="' + siteRoot() + '" target="_blank" rel="noopener">' + esc(siteName()) + '</a>' +
      '<span aria-hidden="true">·</span>' +
      '<a href="' + HOME + '" target="_blank" rel="noopener">Tools Lab</a>';
    document.body.appendChild(bar);

    track('embed_view', { calculator: location.pathname, referrer: document.referrer || '' });
  }

  /* ======================================================================
     embed widget (row + modal + copy)
     ====================================================================== */
  function embedCode() {
    var url = canonicalUrl();
    var src = url + (url.indexOf('?') > -1 ? '&' : '?') + 'embed=1';
    var name = esc(pageTitle());
    var brand = esc(siteName());
    return ''
      + '<iframe src="' + src + '" title="' + name + '" width="100%" height="' + EMBED_HEIGHT + '"\n'
      + '  style="border:0;border-radius:14px;max-width:100%;width:100%" loading="lazy"\n'
      + '  referrerpolicy="no-referrer-when-downgrade"></iframe>\n'
      + '<p style="font:12px/1.6 -apple-system,BlinkMacSystemFont,Segoe UI,Roboto,sans-serif;margin:8px 0 0;color:#667085">\n'
      + '  <a href="' + url + '" rel="nofollow" style="color:inherit;text-decoration:underline">' + name + '</a>\n'
      + '  — free calculator by <a href="' + siteRoot() + '" rel="nofollow" style="color:inherit;text-decoration:underline">' + brand + '</a>\n'
      + '  · <a href="' + HOME + '" rel="nofollow" style="color:inherit;text-decoration:underline">Tools Lab</a>\n'
      + '</p>';
  }

  function initEmbedWidget() {
    if (IS_EMBED) { return; }

    var css = ''
      + '.rs-embed-row{display:flex;flex-wrap:wrap;gap:10px 12px;align-items:center;justify-content:space-between;'
      + 'max-width:920px;margin:26px auto 8px;padding:14px 16px;border-radius:14px;'
      + 'border:1px dashed color-mix(in srgb, currentColor 24%, transparent);'
      + 'background:color-mix(in srgb, currentColor 3%, transparent);'
      + 'font-family:inherit;font-size:13.5px;line-height:1.45}'
      + '.rs-embed-row .rs-embed-txt{flex:1 1 220px;min-width:0;opacity:.82;font-weight:600}'
      + '.rs-embed-row .rs-embed-ico{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-weight:800;'
      + 'font-size:12px;letter-spacing:.04em;opacity:.7;border:1px solid currentColor;border-radius:6px;padding:2px 5px}'
      + '.rs-embed-open{font:inherit;font-size:13px;font-weight:750;cursor:pointer;border-radius:10px;'
      + 'padding:10px 15px;min-height:40px;border:1px solid color-mix(in srgb, currentColor 26%, transparent);'
      + 'background:color-mix(in srgb, currentColor 9%, transparent);color:inherit}'
      + '.rs-embed-open:hover{border-color:color-mix(in srgb, currentColor 45%, transparent)}'
      /* modal */
      + '.rs-modal{position:fixed;inset:0;z-index:210;display:flex;align-items:center;justify-content:center;'
      + 'padding:16px;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Apple SD Gothic Neo","Noto Sans KR",sans-serif}'
      + '.rs-modal[hidden]{display:none}'
      + '.rs-modal-bg{position:absolute;inset:0;background:#0b1020cc;-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px)}'
      + '.rs-modal-box{position:relative;width:100%;max-width:600px;max-height:calc(100vh - 32px);overflow:auto;'
      + 'background:#fff;color:#12151f;border-radius:18px;padding:22px 22px 18px;'
      + 'box-shadow:0 30px 80px -24px #000a;box-sizing:border-box}'
      + '.rs-modal-box h2{margin:0 40px 8px 0;font-size:18px;line-height:1.35;letter-spacing:-.01em}'
      + '.rs-modal-lede{margin:0 0 14px;font-size:13px;line-height:1.62;color:#4b5266}'
      + '.rs-modal-x{position:absolute;top:10px;right:10px;width:38px;height:38px;border-radius:50%;border:0;'
      + 'background:#f2f3f7;color:#3b4154;font-size:20px;line-height:1;cursor:pointer}'
      + '.rs-modal-x:hover{background:#e7e9f0}'
      + '.rs-code{width:100%;box-sizing:border-box;font:12px/1.6 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace;'
      + 'color:#2a2f3d;background:#f6f7fa;border:1px solid #dfe2ea;border-radius:12px;padding:12px;'
      + 'resize:vertical;min-height:132px;white-space:pre;overflow:auto}'
      + '.rs-modal-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin:12px 0 0}'
      + '.rs-copy-code{font:inherit;font-size:14px;font-weight:800;cursor:pointer;border:0;border-radius:11px;'
      + 'padding:12px 18px;min-height:44px;background:#2f6bff;color:#fff}'
      + '.rs-copy-code:hover{background:#265ae0}'
      + '.rs-modal-preview{font-size:13px;font-weight:700;color:#2f5ad8;text-decoration:none;padding:12px 4px}'
      + '.rs-modal-preview:hover{text-decoration:underline}'
      + '.rs-modal-note{margin:12px 0 0;font-size:12px;line-height:1.55;color:#7a8194}'
      + '@media (max-width:480px){.rs-modal-box{padding:18px 16px 16px;border-radius:16px}'
      + '.rs-modal-box h2{font-size:16.5px}.rs-code{font-size:11px}}';

    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);

    var row = document.createElement('div');
    row.className = 'rs-embed-row';
    row.innerHTML = '<span class="rs-embed-txt"><span class="rs-embed-ico" aria-hidden="true">&lt;/&gt;</span> ' + e.row + '</span>'
      + '<button type="button" class="rs-embed-open" aria-haspopup="dialog">' + e.btn + '</button>';

    var foot = document.querySelector('footer.site-footer') || document.querySelector('footer.site') || document.querySelector('footer');
    if (foot && foot.parentNode) {
      foot.parentNode.insertBefore(row, foot);
    } else {
      var host = document.querySelector('main') || document.querySelector('#main') || document.body;
      host.appendChild(row);
    }

    /* modal */
    var modal = document.createElement('div');
    modal.className = 'rs-modal';
    modal.hidden = true;
    modal.innerHTML =
      '<div class="rs-modal-bg" data-close="1"></div>'
      + '<div class="rs-modal-box" role="dialog" aria-modal="true" aria-labelledby="rs-modal-title">'
      + '<button type="button" class="rs-modal-x" aria-label="' + e.close + '" data-close="1">×</button>'
      + '<h2 id="rs-modal-title">' + e.title + '</h2>'
      + '<p class="rs-modal-lede">' + e.lede + '</p>'
      + '<textarea class="rs-code" readonly spellcheck="false" rows="8"></textarea>'
      + '<div class="rs-modal-actions">'
      + '<button type="button" class="rs-copy-code">' + e.copy + '</button>'
      + '<a class="rs-modal-preview" href="#" target="_blank" rel="noopener"></a>'
      + '</div>'
      + '<p class="rs-modal-note">' + e.note + '</p>'
      + '</div>';
    document.body.appendChild(modal);

    var codeBox = modal.querySelector('.rs-code');
    var preview = modal.querySelector('.rs-modal-preview');
    var prevFocus = null;

    function open() {
      codeBox.value = embedCode();
      preview.textContent = e.preview + ' ↗';
      preview.href = canonicalUrl() + (canonicalUrl().indexOf('?') > -1 ? '&' : '?') + 'embed=1';
      modal.hidden = false;
      prevFocus = document.activeElement;
      row.querySelector('.rs-embed-open').setAttribute('aria-expanded', 'true');
      document.documentElement.style.overflow = 'hidden';
      var btn = modal.querySelector('.rs-modal-x');
      if (btn) { btn.focus(); }
      track('embed_open', { calculator: location.pathname, page_path: location.pathname });
    }

    function close() {
      modal.hidden = true;
      row.querySelector('.rs-embed-open').setAttribute('aria-expanded', 'false');
      document.documentElement.style.overflow = '';
      if (prevFocus && prevFocus.focus) { prevFocus.focus(); }
    }

    row.querySelector('.rs-embed-open').addEventListener('click', open);
    modal.addEventListener('click', function (ev) {
      if (ev.target.getAttribute && ev.target.getAttribute('data-close') === '1') { close(); }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape' && !modal.hidden) { close(); }
    });
    codeBox.addEventListener('focus', function () { codeBox.select(); });
    codeBox.addEventListener('click', function () { codeBox.select(); });
    modal.querySelector('.rs-copy-code').addEventListener('click', function () {
      copyText(codeBox.value, e.copied, function (method) {
        track('embed_copied', { calculator: location.pathname, method: method });
      });
    });
    preview.addEventListener('click', function () {
      track('embed_preview', { calculator: location.pathname });
    });

    window.__reportShareEmbed = { row: row, modal: modal, open: open, close: close, code: embedCode };
  }

  /* ======================================================================
     result report block + mobile sticky CTA
     ====================================================================== */
  function initReport() {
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
    try { heroForBar = heroOf(readEl); } catch (err) { heroForBar = ''; }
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
    document.addEventListener('click', function (ev) {
      if (bar.contains(ev.target) || inline.contains(ev.target)) { return; }
      setTimeout(check, 120);
    }, true);
    setTimeout(check, 100);

    inline.querySelector('.rs-copy').addEventListener('click', function () {
      copyText(buildReport(), t.copied);
      track('report_share', { method: 'copy_report' });
    });
    inline.querySelector('.rs-share').addEventListener('click', function () {
      var text = buildReport();
      if (navigator.share) {
        navigator.share({ title: TITLE, text: text, url: location.href }).then(function () {
          track('report_share', { method: 'web_share' });
        }, function () {});
      } else {
        copyText(text, t.shared);
        track('report_share', { method: 'copy_report_link' });
      }
    });
    bar.querySelector('.rs-bar-copy').addEventListener('click', function () {
      copyText(buildReport(), t.copied);
      track('report_share', { method: 'sticky_copy' });
    });
    var ctaEl = bar.querySelector('.rs-bar-cta');
    try {
      var ctaUrl = new URL(CTA_HREF, location.href);
      ctaEl.rel = 'noopener';
      if (ctaUrl.host !== location.host) {
        ctaEl.target = '_blank';
        ctaEl.rel = 'sponsored noopener';
      }
    } catch (err) { ctaEl.rel = 'noopener'; }
    ctaEl.addEventListener('click', function () { track('report_share', { method: 'sticky_cta' }); });

    window.addEventListener('resize', function () { if (revealed) { fitBottomBars(); } });

    window.__reportShare = { target: target, anchor: anchor, readEl: readEl, buildReport: buildReport, reveal: reveal, bar: bar, inline: inline };
  }

  /* ======================================================================
     boot
     ====================================================================== */
  if (IS_EMBED) {
    initEmbedMode();
  } else {
    initEmbedWidget();
    if (!EMBED_ONLY) { initReport(); }
  }
})();
