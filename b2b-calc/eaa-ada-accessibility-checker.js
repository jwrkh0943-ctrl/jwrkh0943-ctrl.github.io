/* EAA & ADA accessibility checker — HTML scan (10 WCAG 2.1 AA rule groups)
   + accessibility statement generator. Runs entirely in the browser. */
(function () {
  'use strict';

  var KIT_URL = 'https://7118239603124.gumroad.com/l/eaa-ada-accessibility-kit';

  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  }
  function clip(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }
  function fmt(str, map) {
    return String(str).replace(/\{(\w+)\}/g, function (m, k) { return map[k] != null ? map[k] : m; });
  }

  var T = {
    en: {
      title: 'EAA & ADA Accessibility Checker — scan your HTML for 10 WCAG 2.1 AA errors | B2B Calc Lab',
      desc: 'Paste your HTML and see the accessibility errors a regulator or a plaintiff notices first. Free 10-point WCAG 2.1 AA scan plus a free EAA/ADA accessibility statement generator. Browser-only, nothing uploaded.',
      skip: 'Skip to the accessibility scan', navCalc: 'B2B calculators', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'All tools',
      eyebrow: 'EU Accessibility Act · US ADA Title III · WCAG 2.1 AA',
      h1a: 'Paste your HTML.', h1b: 'See the accessibility errors a complaint names first.',
      sub: 'Ten rule groups, one second, no upload. The tool reads your page source in the browser and shows what a regulator or a plaintiff’s attorney finds immediately: images with no alt text, inputs with no label, zoom switched off, headings out of order. Then it writes your accessibility statement — in English, German, French or Spanish.',
      meta1: 'Runs in your browser · nothing is uploaded', meta2: 'EAA in force since 28 June 2025 · German fine up to €100,000', meta3: 'Free · no sign-up',
      hbTitle: 'What this scan can and cannot do — read this before you rely on it',
      hbBody: 'An automated scan reads code. Most published estimates put automated detection at roughly a third of the WCAG 2.1 AA failures a manual audit finds, and the share is lower for anything that depends on how the page behaves.',
      hb1: 'It cannot test keyboard order, focus visibility, colour contrast of real states, screen-reader output, reflow at 400 %, or whether the words make sense.',
      hb2: 'It is not a certificate, an audit or legal advice, and a green score is not a defence. Automated accessibility overlays that claimed to make sites compliant drew a $1 million FTC order in January 2025.',
      hb3: 'What it does well: the cheap, concrete, beginner errors that appear in most complaints and that you can fix this afternoon, with the exact code to replace.',
      hbSrc: 'Sources:',
      scanTitle: '1. Paste the page source',
      scanSub: 'Open your page, press Ctrl+U (Cmd+Option+U on a Mac), select all and paste. A fragment works too — the checks that need the whole document will say so.',
      taLabel: 'HTML source', taHint: 'Nothing is sent anywhere: the source is parsed by your browser and disappears when the tab closes.',
      btnScan: 'Scan the HTML', btnClear: 'Clear',
      btnSampleBad: 'Load a sample shop page (10 errors)', btnSampleGood: 'Load the fixed version',
      sampleNote: 'The samples are a small fictional shop. Comparing the two is the fastest way to see what each check means.',
      resLabel: 'Scan result', resEmpty: 'No page scanned yet',
      resEmptySub: 'Paste your source and press Scan. The sample button is there if you want to see the output first.',
      manualTitle: 'Still to check by hand (the scan cannot)',
      man1: 'Tab through the page with the keyboard only: is the focus ring always visible, and can you reach everything in a sensible order?',
      man2: 'Zoom to 200 % and to a 320 px viewport: does the text reflow without sideways scrolling?',
      man3: 'Measure contrast of body text (4.5:1), large text and UI edges (3:1) — including hover, focus and error states.',
      man4: 'Listen to the page with a screen reader (VoiceOver, NVDA): are the heading list and the form fields announced sensibly?',
      man5: 'Fill the form with an error on purpose: is the error announced and described, not only coloured red?',
      ctaTitle: 'Want the fixes written out, not just found?',
      ctaBody: 'The $29 remediation kit turns each finding into a patch you can paste, and adds the paperwork an EAA or ADA request actually asks for.',
      cta1: 'Before/after patches for the 10 code errors, plus 14 more rules (focus, contrast, tables, modals, carousels)',
      cta2: '30-point manual audit checklist — keyboard, focus, screen reader, zoom, forms (CSV + PDF)',
      cta3: 'Accessibility statement templates in EN, DE, FR and ES, with the right enforcement body in each',
      cta4: 'EAA microenterprise self-assessment (fewer than 10 staff, €2m) — do you even have to comply?',
      ctaBtn: 'Get the $29 kit', ctaNote: 'Opens the store in a new tab · 30-day money-back guarantee',
      disclaimer: 'This is a code scanner, not an audit and not legal advice. Automated rules cover a minority of WCAG 2.1 AA; the standard is met by the page as rendered and used, not by the source alone. EAA enforcement differs by member state and ADA liability turns on facts a scan cannot see. Have a qualified auditor or your counsel review anything you publish.',

      /* result */
      band4: 'No error in these 10 rule groups', band3: 'Close — finish the list', band2: 'Fix before you get a letter', band1: 'Critical exposure',
      band4sub: 'Keep the evidence, then do the five manual checks below — they are not optional.',
      band3sub: 'The cheap errors are gone. What is left is usually contrast, focus or keyboard order.',
      band2sub: 'These are the findings that appear in demand letters and enforcement notices.',
      band1sub: 'A page in this state fails basic assistive-technology use on most templates.',
      sCount: '{n} findings in {k} rule groups', sCount1: '{n} finding in {k} rule groups', sNone: 'No finding — but a clean scan is not a certificate',
      sevCritical: 'critical', sevMajor: 'major', sevMinor: 'minor',
      foundOne: '{n} element', foundMany: '{n} elements', moreOf: '+ {n} more of the same',
      fix: 'Replace with', copyFix: 'Copy', copiedFix: 'Copied',
      fragNote: 'Pasted as a fragment: the page language and title checks were skipped. Paste the whole document to test them.',
      viewportOk: 'Zoom is not blocked.', noIssues: 'All ten checks passed on this source.',
      scoreAria: 'Accessibility score {n} out of 100',
      scanEmpty: 'Paste some HTML first — or press one of the sample buttons.',
      c2link: 'Inside a link, the alt text has to describe where the link goes.',
      c4place: 'A placeholder disappears when typing starts and is not reliably announced. Add a real label.',
      c6note: '<code>h{from}</code> is followed by <code>h{to}</code>. Use <code>h{next}</code> here, or style an <code>h{next}</code> to look like a sub-heading.',
      c6h1: 'The page has headings but no h1. One h1 that names the page is the entry point for screen-reader navigation.',
      c7note: '<code>id="{id}"</code> appears more than once. Rename the second one and update every <code>for</code> / <code>aria-labelledby</code> that pointed at it.',
      c10main: 'A <code>&lt;main&gt;</code> element tells assistive technology where the content starts, and gives the skip link somewhere to go.',
      c10nav: 'Wrap the navigation in <code>&lt;nav&gt;</code> with a label so it can be jumped to and skipped.',
      c10skip: 'There is a landmark but no skip link. Keyboard users otherwise tab through the whole header on every page.',

      /* check titles + why */
      c1t: 'Missing page language', c1w: 'Without <code>lang</code> a screen reader guesses: English text gets a German or Spanish voice, or the browser offers to translate a page that is already in your language. Regulators cite WCAG 3.1.1 first because it is one attribute.',
      c2t: 'Image without alternative text', c2w: 'An <code>&lt;img&gt;</code> with no <code>alt</code> is read out as its file name — or skipped, leaving a silent hole. A missing <code>alt</code> is the most common single allegation in US demand letters.',
      c3t: 'Link or button with no accessible name', c3w: 'A link or button whose only content is an icon, or that contains nothing at all, is announced as “link” or “button”. The person cannot tell what it does before activating it.',
      c4t: 'Form field with no label', c4w: 'A placeholder is not a label: it disappears when typing starts and many screen readers do not read it. An unlabelled checkout field is where a purchase silently fails.',
      c5t: 'Embedded frame with no title', c5w: 'A map, a video or a payment iframe without a <code>title</code> is announced as “frame”. The person cannot decide whether to enter it.',
      c6t: 'Heading level skipped', c6w: 'Headings are the table of contents for anyone using a screen reader. Jumping from <code>h1</code> to <code>h4</code> makes the structure misleading, and usually means the visual size was chosen instead of the level.',
      c7t: 'Duplicate id attribute', c7w: 'Two elements with the same <code>id</code> break <code>label for</code>, <code>aria-labelledby</code> and fragment links: the browser resolves only the first. This one is entirely mechanical, so it is also entirely indefensible.',
      c8t: 'Zoom blocked in the viewport tag', c8w: '<code>user-scalable=no</code> or <code>maximum-scale=1</code> stops pinch-zoom on phones — the main way people with low vision enlarge a page. WCAG 1.4.4 asks for 200 % without loss of content.',
      c9t: 'Missing or empty page title', c9w: 'The <code>&lt;title&gt;</code> is the first thing a screen reader announces and the only label on a browser tab. Without it, every page of the site is indistinguishable.',
      c10t: 'No main landmark', c10w: 'Without <code>&lt;main&gt;</code> (and a skip link) a keyboard user has to tab past the whole navigation on every page. Landmarks are also how screen-reader users jump between regions.',

      /* statement */
      stTitle: '2. Generate your accessibility statement',
      stIntro: 'The EAA asks a service provider to publish how accessibility is ensured, which parts are still not accessible, and how to complain. The ADA has no prescribed wording, but a statement with a feedback route is read more kindly than none. Fill this in and copy the HTML onto an <code>/accessibility</code> page.',
      fCompany: 'Company or organisation', fSite: 'Website address', fEmail: 'Contact email for accessibility feedback', fPhone: 'Phone (optional)',
      fStandard: 'Standard you are aiming at', std1: 'WCAG 2.1 level AA (what the EAA points to)', std2: 'WCAG 2.2 level AA (newer, stricter)', std3: 'EN 301 549 (the harmonised European standard)',
      fLevel: 'Where you actually stand', lvl1: 'Partly conformant — some known gaps', lvl2: 'Fully conformant — audited', lvl3: 'Not yet conformant — remediation under way',
      fJur: 'Which law applies to you', jur1: 'EU — European Accessibility Act', jur2: 'Both — EU and US customers', jur3: 'US — ADA Title III',
      fLimit: 'Known limitations (optional)', fLimitNote: 'Naming a real gap is what makes the statement credible — and what EAA annex 3 asks for.',
      fDate: 'Date of this review', btnGen: 'Build the statement', btnStClear: 'Reset',
      stWarn: 'The statement is written in the interface language you selected. Nothing you type leaves the page.',
      outTitle: 'Your statement', btnStCopy: 'Copy', btnStDownload: 'Download .html', btnStPrint: 'Print',
      stDisclaimer: 'Template, not legal advice. Keep the statements true: saying a site conforms when it does not is worse than saying it is being fixed. Review it whenever the site changes.',
      stEmpty: 'Fill the form and press “Build the statement”. The HTML appears here, ready to paste.',
      stCopied: 'Statement copied', stFill: 'Company and website are still placeholders — replace [Company name] and [website address] before publishing.',
      stPrinted: 'Opening the print dialog…',

      /* prose */
      p1h: 'What the law actually asks for',
      p1a: 'The <strong>European Accessibility Act</strong> (Directive (EU) 2019/882) had to become national law in every member state by <strong>28 June 2025</strong>. It covers consumer-facing digital services — online shops, banking, e-books, transport and ticketing, telecoms, audiovisual services — sold to people in the EU, wherever the business is based. The technical benchmark is the harmonised standard <strong>EN 301 549</strong>, which for web content points at <strong>WCAG 2.1 level AA</strong>.',
      p1b: 'Germany transposed it as the <strong>BFSG</strong>. Section 37 sets fines of up to <strong>€100,000</strong> for offering a service that is not accessible or doing so without the information annex 3 requires — the accessibility statement. Market surveillance authorities usually ask for a fix first and escalate only if nothing happens, but a competitor or an association can also send a cease-and-desist letter.',
      p1c: 'In the <strong>United States</strong> there is still no regulation that defines web accessibility for private businesses under ADA Title III. Courts apply the ADA to websites directly, and WCAG 2.1 AA is the benchmark most settlements name. UsableNet projects about <strong>6,176</strong> website and app accessibility lawsuits in 2026, a record, after roughly 4,928 in 2025. Most settle in the low five figures plus the plaintiff’s fees.',
      p2h: 'The ten checks, and what a scan cannot see',
      tCheck: 'Check', tWcag: 'WCAG 2.1', tSeen: 'Why it gets cited', tBlind: 'What the scan cannot tell',
      r1: 'Page language', r1b: 'A screen reader reads English with the wrong pronunciation.', r1c: 'Whether parts of the page change language mid-document.',
      r2: 'Image text alternatives', r2b: 'The most common single allegation in demand letters.', r2c: 'Whether the alt text describes the image usefully.',
      r3: 'Name for links and buttons', r3b: 'Icon-only buttons with no name appear as “button”.', r3c: 'Whether the name is meaningful out of context.',
      r4: 'Form field labels', r4b: 'Checkout fields that a screen reader cannot identify.', r4c: 'Whether errors are announced and described.',
      r5: 'Frame titles', r5b: 'Embedded maps, videos and payment frames announced as “frame”.', r5c: 'Whether the embedded content is itself accessible.',
      r6: 'Heading order', r6b: 'A heading list that jumps from h1 to h4 is unusable for navigation.', r6c: 'Whether the headings are worded usefully.',
      r7: 'Duplicate IDs', r7b: 'Breaks <code>aria-labelledby</code> and form association.', r7c: 'Nothing further — this one is fully mechanical.',
      r8: 'Zoom not blocked', r8b: '<code>user-scalable=no</code> stops pinch-zoom on phones.', r8c: 'Whether the layout survives 400 % reflow.',
      r9: 'Page title', r9b: 'Tabs, bookmarks and screen readers announce nothing.', r9c: 'Whether the title distinguishes the page from others.',
      r10: 'Landmarks', r10b: 'No way to skip the navigation block.', r10c: 'Whether the visual reading order matches the code.',
      p3h: 'Why an overlay does not end the story',
      p3a: 'An accessibility overlay is a script that rewrites how a page is presented to the visitor. It can change contrast and text size. It cannot rewrite the HTML that assistive technology receives, cannot invent the missing label a checkout field needs, and cannot know whether a heading makes sense. In January 2025 the US Federal Trade Commission ordered accessiBe to pay <strong>$1 million</strong> and barred it from claiming that its automated widget makes any website WCAG compliant without competent evidence. Lawsuits against companies running overlays continued every month of 2025.',
      p3b: 'The order that works is duller: fix the source, test with a keyboard and a screen reader, publish a statement that admits what is left, and give people a route to complain that a human answers.',
      p4h: 'What to do this week',
      p4a: '<strong>Scan every template, not just the home page</strong> — product, cart, checkout, account, confirmation.',
      p4b: '<strong>Fix the ten here</strong>, in this order. They are cheap and they are what complaints list.',
      p4c: '<strong>Tab through checkout once</strong> and fix whatever traps or hides the focus.',
      p4d: '<strong>Publish the statement</strong> on a stable URL and link it in the footer.',
      p4e: '<strong>Log it</strong>: date, what you fixed, what you tested with. That log is the evidence.',
      p4f: 'The paid kit carries the other twelve rule groups, the manual checklist as a file, statement templates in four languages and the microenterprise test. The free checker and the kit apply the same rules.',
      faqh: 'Questions people ask',
      f1q: 'I am a small shop. Does the EAA apply to me?', f1a: 'If you provide a service and employ fewer than 10 people with turnover or a balance sheet total of at most €2 million, you are a microenterprise and the service requirements do not apply to you (Article 4(5), Article 3(23)). The exemption is for services only, and it does not survive growth — check again each year. The kit includes a one-page test.',
      f2q: 'My site is in the US only. Why should I care?', f2a: 'Because ADA Title III litigation does not need a regulator: a single plaintiff can file, and about 6,176 suits are projected for 2026. Most are filed against retail and e-commerce sites, and the plaintiff’s legal fees usually dwarf the fix.',
      f3q: 'A plugin promised full WCAG compliance. Is that enough?', f3a: 'No, and the promise itself is now a liability: the FTC’s accessiBe order in January 2025 treated exactly that claim as deceptive advertising absent competent evidence. Use plugins as a supplement, never as the fix.',
      f4q: 'Do I have to publish an accessibility statement in the US?', f4a: 'There is no federal rule that requires one for a private business. In practice a short statement with a real contact and an honest list of gaps is one of the cheapest pieces of evidence that you take access seriously — and it is required for EU-facing services.',
      f5q: 'Is WCAG 2.2 going to replace 2.1?', f5a: 'Not for the EAA: EN 301 549 points at WCAG 2.1 AA, so that is the benchmark regulators use. WCAG 2.2 AA adds nine criteria (focus not obscured, dragging alternatives, target size and others) and is the safer target for new builds. The scan reports against 2.1.',
      f6q: 'Can I scan a page on someone else’s site?', f6a: 'Yes, if you view its source in your browser and paste it. Only do that to check your own site or a supplier’s, and remember that a scan without the rendered page misses state-dependent problems.',
      srch: 'Official sources', relTitle: 'Related free tools',
      rel1: 'B2B cost calculators', rel2: 'EU AI Act Article 50 checker', rel3: 'German calculators', rel4: 'French calculators', rel5: 'Spanish calculators', rel6: 'All tools',
      footAbout: 'Free browser tools for the boring, expensive parts of running a business. No upload, no sign-up, no tracking beyond page views.',
      footTools: 'Tools', footPrivacy: 'Privacy', footLegal: 'Legal',
      footDisclaimer: 'Code scanner and drafting aid only. Not an audit, not a conformance certificate, not legal advice.',
      footRights: 'Information only, no liability for decisions taken on it.'
    },
    de: {
      title: 'EAA- & ADA-Barrierefreiheits-Check — 10 WCAG-2.1-AA-Fehler im HTML finden | B2B Calc Lab',
      desc: 'HTML einfügen und sehen, welche Barrierefreiheitsfehler eine Behörde oder ein Abmahnanwalt zuerst findet. Kostenloser 10-Punkte-Scan nach WCAG 2.1 AA plus Generator für die Erklärung zur Barrierefreiheit. Nur im Browser, nichts wird hochgeladen.',
      skip: 'Zum Barrierefreiheits-Check springen', navCalc: 'B2B-Rechner', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'Alle Tools',
      eyebrow: 'Europäisches Barrierefreiheitsgesetz · US ADA Title III · WCAG 2.1 AA',
      h1a: 'HTML einfügen.', h1b: 'Und sehen, welche Fehler zuerst in einer Abmahnung stehen.',
      sub: 'Zehn Regelgruppen, eine Sekunde, kein Upload. Das Tool liest den Quelltext im Browser und zeigt, was eine Marktüberwachungsbehörde oder ein Klägeranwalt sofort findet: Bilder ohne Alternativtext, Eingabefelder ohne Label, abgeschaltetes Zoomen, falsche Überschriftenreihenfolge. Danach schreibt es Ihre Erklärung zur Barrierefreiheit — auf Deutsch, Englisch, Französisch oder Spanisch.',
      meta1: 'Läuft im Browser · nichts wird hochgeladen', meta2: 'EAA gilt seit 28. Juni 2025 · Bußgeld in Deutschland bis 100.000 €', meta3: 'Kostenlos · ohne Anmeldung',
      hbTitle: 'Was dieser Scan kann — und was nicht',
      hbBody: 'Ein automatischer Scan liest Code. Veröffentlichte Schätzungen gehen davon aus, dass automatische Prüfungen etwa ein Drittel der WCAG-2.1-AA-Fehler finden, die ein manuelles Audit aufdeckt — bei allem, was vom Verhalten der Seite abhängt, deutlich weniger.',
      hb1: 'Er kann keine Tab-Reihenfolge, Fokus-Sichtbarkeit, Kontraste in echten Zuständen, Screenreader-Ausgabe, Reflow bei 400 % oder die Verständlichkeit der Texte prüfen.',
      hb2: 'Er ist kein Zertifikat, kein Audit und keine Rechtsberatung; ein grüner Score ist keine Verteidigung. Automatische Overlays, die volle WCAG-Konformität versprachen, kosteten accessiBe im Januar 2025 eine FTC-Anordnung über 1 Mio. US-Dollar.',
      hb3: 'Was er gut macht: die billigen, konkreten Anfängerfehler, die in den meisten Abmahnungen stehen und die Sie heute Nachmittag beheben können — mit dem exakten Code zum Ersetzen.',
      hbSrc: 'Quellen:',
      scanTitle: '1. Quelltext einfügen',
      scanSub: 'Seite öffnen, Strg+U drücken (Mac: Cmd+Option+U), alles markieren und einfügen. Ein Fragment geht auch — Prüfungen, die das ganze Dokument brauchen, sagen das dann.',
      taLabel: 'HTML-Quelltext', taHint: 'Nichts wird gesendet: Der Quelltext wird im Browser geparst und ist beim Schließen des Tabs weg.',
      btnScan: 'HTML prüfen', btnClear: 'Leeren',
      btnSampleBad: 'Beispiel-Shop laden (10 Fehler)', btnSampleGood: 'Die korrigierte Version laden',
      sampleNote: 'Die Beispiele sind ein kleiner erfundener Shop. Der Vergleich zeigt am schnellsten, was jede Prüfung bedeutet.',
      resLabel: 'Ergebnis', resEmpty: 'Noch keine Seite geprüft',
      resEmptySub: 'Quelltext einfügen und auf „HTML prüfen“ drücken. Die Beispiel-Schaltfläche zeigt das Ergebnis vorab.',
      manualTitle: 'Bleibt Handarbeit (das kann der Scan nicht)',
      man1: 'Mit der Tastatur durch die Seite tabben: Ist der Fokus immer sichtbar, ist alles in sinnvoller Reihenfolge erreichbar?',
      man2: 'Auf 200 % zoomen und auf 320 px Breite: bricht der Text ohne seitliches Scrollen um?',
      man3: 'Kontraste messen: Fließtext 4,5:1, große Schrift und Bedienelemente 3:1 — auch bei Hover, Fokus und Fehlermeldungen.',
      man4: 'Die Seite mit einem Screenreader hören (NVDA, VoiceOver): Werden Überschriftenliste und Formularfelder sinnvoll angesagt?',
      man5: 'Das Formular absichtlich falsch ausfüllen: Wird der Fehler angesagt und beschrieben, nicht nur rot markiert?',
      ctaTitle: 'Die Korrekturen auch geschrieben, nicht nur gefunden?',
      ctaBody: 'Das Kit für 29 $ macht aus jedem Befund einen Patch zum Einfügen und liefert die Unterlagen, die eine EAA- oder ADA-Anfrage tatsächlich verlangt.',
      cta1: 'Vorher/Nachher-Patches für die 10 Code-Fehler plus 14 weitere Regeln (Fokus, Kontrast, Tabellen, Dialoge, Karussells)',
      cta2: 'Manuelle Prüfliste mit 30 Punkten — Tastatur, Fokus, Screenreader, Zoom, Formulare (CSV + PDF)',
      cta3: 'Vorlagen für die Erklärung zur Barrierefreiheit in DE, EN, FR und ES — jeweils mit der richtigen Aufsichtsbehörde',
      cta4: 'EAA-Kleinstunternehmer-Test (unter 10 Beschäftigte, 2 Mio. €) — müssen Sie überhaupt?',
      ctaBtn: 'Kit für 29 $ holen', ctaNote: 'Öffnet den Shop in einem neuen Tab · 30 Tage Geld-zurück',
      disclaimer: 'Das ist ein Code-Scanner, kein Audit und keine Rechtsberatung. Automatische Regeln decken nur einen Teil von WCAG 2.1 AA ab; die Norm erfüllt die Seite, wie sie dargestellt und benutzt wird, nicht der Quelltext allein. Die Durchsetzung des EAA unterscheidet sich je Mitgliedstaat, und ADA-Haftung hängt von Tatsachen ab, die ein Scan nicht sieht. Lassen Sie alles, was Sie veröffentlichen, von einer qualifizierten Stelle oder Ihrem Rechtsbeistand prüfen.',
      band4: 'Kein Fehler in diesen 10 Regelgruppen', band3: 'Fast durch — Liste abschließen', band2: 'Vor dem nächsten Brief beheben', band1: 'Kritische Angriffsfläche',
      band4sub: 'Sichern Sie den Nachweis und machen Sie die fünf manuellen Prüfungen unten — sie sind nicht optional.',
      band3sub: 'Die billigen Fehler sind weg. Was bleibt, sind meist Kontrast, Fokus oder Tastaturreihenfolge.',
      band2sub: 'Diese Befunde stehen in Abmahnungen und Behördenbescheiden.',
      band1sub: 'So sind die meisten Templates für assistive Technik kaum benutzbar.',
      sCount: '{n} Befunde in {k} Regelgruppen', sCount1: '{n} Befund in {k} Regelgruppen', sNone: 'Kein Befund — ein sauberer Scan ist trotzdem kein Zertifikat',
      sevCritical: 'kritisch', sevMajor: 'wichtig', sevMinor: 'gering',
      foundOne: '{n} Element', foundMany: '{n} Elemente', moreOf: '+ {n} weitere desselben Musters',
      fix: 'Ersetzen durch', copyFix: 'Kopieren', copiedFix: 'Kopiert',
      fragNote: 'Als Fragment eingefügt: Sprach- und Titelprüfung wurden übersprungen. Ganzes Dokument einfügen, um sie zu testen.',
      viewportOk: 'Zoom ist nicht blockiert.', noIssues: 'Alle zehn Prüfungen sind für diesen Quelltext bestanden.',
      scoreAria: 'Barrierefreiheits-Score {n} von 100',
      scanEmpty: 'Erst HTML einfügen — oder eine der Beispiel-Schaltflächen drücken.',
      c2link: 'Innerhalb eines Links muss der Alternativtext beschreiben, wohin der Link führt.',
      c4place: 'Ein Platzhalter verschwindet beim Tippen und wird nicht zuverlässig vorgelesen. Ein echtes Label ergänzen.',
      c6note: 'Auf <code>h{from}</code> folgt <code>h{to}</code>. Hier <code>h{next}</code> verwenden oder ein <code>h{next}</code> optisch als Unterüberschrift gestalten.',
      c6h1: 'Die Seite hat Überschriften, aber keine h1. Eine h1, die die Seite benennt, ist der Einstieg für die Screenreader-Navigation.',
      c7note: '<code>id="{id}"</code> kommt mehrfach vor. Die zweite umbenennen und alle <code>for</code> / <code>aria-labelledby</code> angleichen, die darauf zeigen.',
      c10main: 'Ein <code>&lt;main&gt;</code>-Element zeigt assistiver Technik, wo der Inhalt beginnt, und gibt dem Sprunglink ein Ziel.',
      c10nav: 'Die Navigation in <code>&lt;nav&gt;</code> mit Label legen, damit sie anspringbar und überspringbar ist.',
      c10skip: 'Es gibt ein Landmark, aber keinen Sprunglink. Sonst tabbt man sich auf jeder Seite durch den ganzen Kopfbereich.',
      stTitle: '2. Erklärung zur Barrierefreiheit erzeugen',
      stIntro: 'Das BFSG verlangt von Dienstleistungserbringern die Informationen nach Anlage 3: allgemeine Beschreibung, Verständnishilfen, Beschreibung der Erfüllung der Anforderungen und die zuständige Marktüberwachungsbehörde. Die ADA schreibt keinen Wortlaut vor, aber eine Erklärung mit Rückmeldeweg wird besser bewertet als keine. Ausfüllen und das HTML auf eine <code>/barrierefreiheit</code>-Seite kopieren.',
      fCompany: 'Unternehmen oder Organisation', fSite: 'Webadresse', fEmail: 'Kontakt-E-Mail für Barrierefreiheits-Feedback', fPhone: 'Telefon (optional)',
      fStandard: 'Angestrebter Standard', std1: 'WCAG 2.1 Stufe AA (darauf verweist das BFSG)', std2: 'WCAG 2.2 Stufe AA (neuer, strenger)', std3: 'EN 301 549 (harmonisierte europäische Norm)',
      fLevel: 'Wo Sie tatsächlich stehen', lvl1: 'Teilweise konform — bekannte Lücken', lvl2: 'Vollständig konform — auditiert', lvl3: 'Noch nicht konform — Umsetzung läuft',
      fJur: 'Welches Recht gilt', jur1: 'EU — Europäisches Barrierefreiheitsgesetz', jur2: 'Beides — EU- und US-Kunden', jur3: 'USA — ADA Title III',
      fLimit: 'Bekannte Einschränkungen (optional)', fLimitNote: 'Eine echte Lücke zu benennen macht die Erklärung glaubwürdig — und genau das verlangt Anlage 3.',
      fDate: 'Datum dieser Prüfung', btnGen: 'Erklärung erzeugen', btnStClear: 'Zurücksetzen',
      stWarn: 'Die Erklärung entsteht in der gewählten Oberflächensprache. Nichts, was Sie eingeben, verlässt die Seite.',
      outTitle: 'Ihre Erklärung', btnStCopy: 'Kopieren', btnStDownload: '.html herunterladen', btnStPrint: 'Drucken',
      stDisclaimer: 'Vorlage, keine Rechtsberatung. Bleiben Sie bei der Wahrheit: Zu behaupten, eine Seite sei konform, wenn sie es nicht ist, ist schlimmer als zu sagen, dass sie überarbeitet wird. Prüfen Sie die Erklärung bei jeder Änderung.',
      stEmpty: 'Formular ausfüllen und „Erklärung erzeugen“ drücken. Das HTML erscheint hier zum Kopieren.',
      stCopied: 'Erklärung kopiert', stFill: 'Unternehmen und Website sind noch Platzhalter — ersetzen Sie [Company name] und [website address] vor der Veröffentlichung.',
      stPrinted: 'Druckdialog wird geöffnet…',
      p1h: 'Was das Recht tatsächlich verlangt',
      p1a: 'Das <strong>Europäische Barrierefreiheitsgesetz</strong> (Richtlinie (EU) 2019/882) musste bis zum <strong>28. Juni 2025</strong> in allen Mitgliedstaaten in nationales Recht umgesetzt sein. Es erfasst verbrauchernahe digitale Dienste — Onlineshops, Bankdienstleistungen, E-Books, Verkehr und Ticketing, Telekommunikation, audiovisuelle Dienste — die Menschen in der EU angeboten werden, egal wo das Unternehmen sitzt. Technischer Maßstab ist die harmonisierte Norm <strong>EN 301 549</strong>, die für Webinhalte auf <strong>WCAG 2.1 Stufe AA</strong> verweist.',
      p1b: 'Deutschland hat es als <strong>BFSG</strong> umgesetzt. § 37 sieht Bußgelder bis <strong>100.000 €</strong> vor, wenn eine Dienstleistung nicht barrierefrei oder ohne die Informationen nach Anlage 3 angeboten wird — also ohne Erklärung zur Barrierefreiheit. Die Marktüberwachung fordert zuerst zur Nachbesserung auf und eskaliert erst dann; daneben können Wettbewerber oder Verbände abmahnen.',
      p1c: 'In den <strong>USA</strong> gibt es weiterhin keine Verordnung, die Web-Barrierefreiheit für private Unternehmen nach ADA Title III definiert. Gerichte wenden die ADA direkt auf Websites an, und WCAG 2.1 AA ist der Maßstab, den die meisten Vergleiche nennen. UsableNet rechnet für 2026 mit rund <strong>6.176</strong> Klagen zu Websites und Apps — Rekord, nach etwa 4.928 im Jahr 2025. Die meisten enden im niedrigen fünfstelligen Bereich plus Anwaltskosten der Gegenseite.',
      p2h: 'Die zehn Prüfungen — und was ein Scan nicht sieht',
      tCheck: 'Prüfung', tWcag: 'WCAG 2.1', tSeen: 'Warum es zitiert wird', tBlind: 'Was der Scan nicht sagen kann',
      r1: 'Sprache der Seite', r1b: 'Der Screenreader liest Englisch mit falscher Aussprache.', r1c: 'Ob Teile der Seite die Sprache mitten im Dokument wechseln.',
      r2: 'Alternativtexte für Bilder', r2b: 'Die häufigste Einzelbehauptung in Abmahnungen.', r2c: 'Ob der Alternativtext das Bild sinnvoll beschreibt.',
      r3: 'Namen für Links und Buttons', r3b: 'Icon-Buttons ohne Namen erscheinen als „Schaltfläche“.', r3c: 'Ob der Name aus dem Kontext heraus verständlich ist.',
      r4: 'Labels für Formularfelder', r4b: 'Checkout-Felder, die ein Screenreader nicht zuordnen kann.', r4c: 'Ob Fehler angesagt und beschrieben werden.',
      r5: 'Titel für Frames', r5b: 'Eingebettete Karten, Videos und Zahlungsframes werden „Frame“ genannt.', r5c: 'Ob der eingebettete Inhalt selbst barrierefrei ist.',
      r6: 'Überschriftenreihenfolge', r6b: 'Eine Überschriftenliste, die von h1 auf h4 springt, ist zur Navigation unbrauchbar.', r6c: 'Ob die Überschriften sinnvoll formuliert sind.',
      r7: 'Doppelte IDs', r7b: 'Bricht <code>aria-labelledby</code> und die Label-Zuordnung.', r7c: 'Nichts weiter — das ist rein mechanisch.',
      r8: 'Zoom nicht blockiert', r8b: '<code>user-scalable=no</code> verhindert Pinch-Zoom am Handy.', r8c: 'Ob das Layout 400 % Reflow übersteht.',
      r9: 'Seitentitel', r9b: 'Tabs, Lesezeichen und Screenreader sagen nichts an.', r9c: 'Ob der Titel die Seite von anderen unterscheidet.',
      r10: 'Landmarks', r10b: 'Kein Weg, den Navigationsblock zu überspringen.', r10c: 'Ob die visuelle Lesereihenfolge zum Code passt.',
      p3h: 'Warum ein Overlay nicht das Ende der Geschichte ist',
      p3a: 'Ein Barrierefreiheits-Overlay ist ein Skript, das die Darstellung für Besucher umschreibt. Es kann Kontrast und Schriftgröße ändern. Es kann nicht das HTML umschreiben, das assistive Technik bekommt, kein fehlendes Label erfinden und nicht wissen, ob eine Überschrift Sinn ergibt. Im Januar 2025 verpflichtete die US-Handelsaufsicht FTC accessiBe zu <strong>1 Mio. US-Dollar</strong> und untersagte die Behauptung, das automatische Widget mache jede Website WCAG-konform — ohne belastbare Nachweise. Klagen gegen Unternehmen mit Overlays liefen 2025 in jedem Monat weiter.',
      p3b: 'Was funktioniert, ist unspektakulär: den Quelltext reparieren, mit Tastatur und Screenreader testen, eine Erklärung veröffentlichen, die zugibt, was fehlt, und einen Beschwerdeweg anbieten, den ein Mensch beantwortet.',
      p4h: 'Was diese Woche zu tun ist',
      p4a: '<strong>Jedes Template prüfen</strong>, nicht nur die Startseite — Produkt, Warenkorb, Checkout, Konto, Bestätigung.',
      p4b: '<strong>Die zehn hier beheben</strong>, in dieser Reihenfolge. Sie sind billig und stehen in den Abmahnungen.',
      p4c: '<strong>Einmal durch den Checkout tabben</strong> und alles reparieren, was den Fokus fängt oder verbirgt.',
      p4d: '<strong>Die Erklärung veröffentlichen</strong> — auf einer stabilen URL, verlinkt im Footer.',
      p4e: '<strong>Protokollieren</strong>: Datum, was behoben wurde, womit getestet wurde. Dieses Protokoll ist der Nachweis.',
      p4f: 'Das kostenpflichtige Kit enthält die zwölf weiteren Regelgruppen, die manuelle Prüfliste als Datei, Vorlagen in vier Sprachen und den Kleinstunternehmer-Test. Kostenloser Checker und Kit wenden dieselben Regeln an.',
      faqh: 'Häufige Fragen',
      f1q: 'Ich bin ein kleiner Shop. Gilt das EAA für mich?', f1a: 'Wenn Sie eine Dienstleistung erbringen und weniger als 10 Personen beschäftigen bei höchstens 2 Mio. € Umsatz oder Bilanzsumme, sind Sie Kleinstunternehmen — die Dienstleistungsanforderungen gelten dann nicht (Artikel 4(5), Artikel 3(23)). Die Ausnahme gilt nur für Dienstleistungen und endet mit dem Wachstum: prüfen Sie jährlich neu. Das Kit enthält einen Ein-Seiten-Test.',
      f2q: 'Meine Seite ist nur in den USA. Warum sollte mich das interessieren?', f2a: 'Weil ADA-Title-III-Klagen keine Behörde brauchen: Ein einzelner Kläger genügt, und für 2026 werden rund 6.176 Verfahren erwartet. Die meisten richten sich gegen Handel und E-Commerce, und die Anwaltskosten der Gegenseite übersteigen die Reparatur meist deutlich.',
      f3q: 'Ein Plugin verspricht volle WCAG-Konformität. Reicht das?', f3a: 'Nein, und das Versprechen ist selbst ein Risiko: Die FTC-Anordnung gegen accessiBe vom Januar 2025 behandelte genau diese Aussage ohne belastbare Nachweise als irreführende Werbung. Plugins sind Ergänzung, nie die Reparatur.',
      f4q: 'Muss ich in den USA eine Erklärung zur Barrierefreiheit veröffentlichen?', f4a: 'Eine Bundesregel, die das von privaten Unternehmen verlangt, gibt es nicht. In der Praxis ist eine kurze Erklärung mit echtem Kontakt und ehrlicher Lückenliste einer der billigsten Nachweise, dass Sie Zugang ernst nehmen — und für EU-Dienste ist sie Pflicht.',
      f5q: 'Ersetzt WCAG 2.2 das 2.1?', f5a: 'Für das EAA nicht: EN 301 549 verweist auf WCAG 2.1 AA, und das ist der Maßstab der Aufsicht. WCAG 2.2 AA ergänzt neun Kriterien (Fokus nicht verdeckt, Alternativen zum Ziehen, Zielgröße u. a.) und ist für neue Builds das sicherere Ziel. Der Scan prüft gegen 2.1.',
      f6q: 'Kann ich eine fremde Seite scannen?', f6a: 'Ja, wenn Sie den Quelltext im Browser ansehen und einfügen. Tun Sie das nur für die eigene Seite oder die eines Lieferanten, und bedenken Sie: Ohne gerenderte Seite fehlen zustandsabhängige Probleme.',
      srch: 'Offizielle Quellen', relTitle: 'Verwandte Gratis-Tools',
      rel1: 'B2B-Kostenrechner', rel2: 'EU-KI-Verordnung Artikel 50', rel3: 'Deutsche Rechner', rel4: 'Französische Rechner', rel5: 'Spanische Rechner', rel6: 'Alle Tools',
      footAbout: 'Kostenlose Browser-Tools für die langweiligen, teuren Teile eines Geschäfts. Kein Upload, keine Anmeldung, kein Tracking außer Seitenaufrufen.',
      footTools: 'Tools', footPrivacy: 'Datenschutz', footLegal: 'Rechtliches',
      footDisclaimer: 'Nur Code-Scanner und Formulierungshilfe. Kein Audit, kein Konformitätszertifikat, keine Rechtsberatung.',
      footRights: 'Nur Information, keine Haftung für darauf gestützte Entscheidungen.'
    },
    fr: {
      title: 'Vérificateur d’accessibilité EAA & ADA — 10 erreurs WCAG 2.1 AA dans votre HTML | B2B Calc Lab',
      desc: 'Collez votre HTML et voyez les erreurs d’accessibilité qu’un régulateur ou l’avocat d’un plaignant repère en premier. Scan gratuit en 10 points WCAG 2.1 AA et générateur de déclaration d’accessibilité EAA/ADA. Dans le navigateur, rien n’est téléversé.',
      skip: 'Aller au scan d’accessibilité', navCalc: 'Calculateurs B2B', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'Tous les outils',
      eyebrow: 'Accessibilité européenne (EAA) · ADA Title III (US) · WCAG 2.1 AA',
      h1a: 'Collez votre HTML.', h1b: 'Voyez les erreurs qu’une mise en demeure cite en premier.',
      sub: 'Dix groupes de règles, une seconde, aucun téléversement. L’outil lit le code source dans le navigateur et montre ce qu’une autorité de surveillance ou l’avocat d’un plaignant trouve immédiatement : images sans texte alternatif, champs sans étiquette, zoom désactivé, titres dans le désordre. Il rédige ensuite votre déclaration d’accessibilité — en français, anglais, allemand ou espagnol.',
      meta1: 'Fonctionne dans votre navigateur · rien n’est téléversé', meta2: 'EAA applicable depuis le 28 juin 2025 · amende allemande jusqu’à 100 000 €', meta3: 'Gratuit · sans inscription',
      hbTitle: 'Ce que ce scan peut faire — et ne peut pas faire',
      hbBody: 'Un scan automatique lit du code. Les estimations publiées situent la détection automatique autour d’un tiers des échecs WCAG 2.1 AA qu’un audit manuel révèle, et bien moins dès que le problème dépend du comportement de la page.',
      hb1: 'Il ne teste pas l’ordre de tabulation, la visibilité du focus, les contrastes réels, la sortie d’un lecteur d’écran, le reflow à 400 % ni la clarté des textes.',
      hb2: 'Ce n’est ni un certificat, ni un audit, ni un conseil juridique ; un score vert n’est pas une défense. Les surcouches automatiques qui promettaient la conformité WCAG ont valu à accessiBe une injonction de la FTC de 1 million de dollars en janvier 2025.',
      hb3: 'Ce qu’il fait bien : les erreurs concrètes et bon marché qui reviennent dans la plupart des plaintes, avec le code exact à mettre à la place — corrigeables cet après-midi.',
      hbSrc: 'Sources :',
      scanTitle: '1. Collez le code source',
      scanSub: 'Ouvrez la page, appuyez sur Ctrl+U (Cmd+Option+U sur Mac), sélectionnez tout et collez. Un fragment suffit aussi — les contrôles qui exigent le document entier le disent.',
      taLabel: 'Code HTML', taHint: 'Rien n’est envoyé : le code est analysé par votre navigateur et disparaît à la fermeture de l’onglet.',
      btnScan: 'Analyser le HTML', btnClear: 'Effacer',
      btnSampleBad: 'Charger une boutique d’exemple (10 erreurs)', btnSampleGood: 'Charger la version corrigée',
      sampleNote: 'Les exemples sont une petite boutique fictive. Comparer les deux est le moyen le plus rapide de comprendre chaque contrôle.',
      resLabel: 'Résultat', resEmpty: 'Aucune page analysée',
      resEmptySub: 'Collez votre code et lancez l’analyse. Le bouton d’exemple permet de voir le résultat d’abord.',
      manualTitle: 'Reste à vérifier à la main (le scan ne peut pas)',
      man1: 'Parcourez la page au clavier uniquement : le focus est-il toujours visible, tout est-il atteignable dans un ordre logique ?',
      man2: 'Zoomez à 200 % et à 320 px de large : le texte se réorganise-t-il sans défilement horizontal ?',
      man3: 'Mesurez les contrastes : 4,5:1 pour le texte courant, 3:1 pour les grands textes et les composants — y compris au survol, au focus et en erreur.',
      man4: 'Écoutez la page avec un lecteur d’écran (NVDA, VoiceOver) : la liste des titres et les champs sont-ils annoncés correctement ?',
      man5: 'Provoquez une erreur dans un formulaire : est-elle annoncée et décrite, et pas seulement colorée en rouge ?',
      ctaTitle: 'Les corrections écrites, pas seulement trouvées ?',
      ctaBody: 'Le kit à 29 $ transforme chaque constat en correctif à coller et fournit les documents qu’une demande EAA ou ADA réclame réellement.',
      cta1: 'Correctifs avant/après pour les 10 erreurs de code, plus 14 règles (focus, contraste, tableaux, modales, carrousels)',
      cta2: 'Liste de vérification manuelle en 30 points — clavier, focus, lecteur d’écran, zoom, formulaires (CSV + PDF)',
      cta3: 'Modèles de déclaration d’accessibilité en FR, EN, DE et ES, avec l’autorité compétente de chaque pays',
      cta4: 'Auto-test micro-entreprise EAA (moins de 10 salariés, 2 M€) — êtes-vous même concerné ?',
      ctaBtn: 'Obtenir le kit à 29 $', ctaNote: 'Ouvre la boutique dans un nouvel onglet · garantie 30 jours',
      disclaimer: 'Ceci est un scan de code, pas un audit ni un conseil juridique. Les règles automatiques ne couvrent qu’une partie de WCAG 2.1 AA ; la norme est remplie par la page telle qu’elle est rendue et utilisée, pas par le seul code source. L’application de l’EAA varie selon l’État membre et la responsabilité ADA dépend de faits qu’un scan ne voit pas. Faites relire par un auditeur qualifié ou votre conseil avant publication.',
      band4: 'Aucune erreur dans ces 10 groupes', band3: 'Presque bon — terminez la liste', band2: 'À corriger avant la prochaine lettre', band1: 'Exposition critique',
      band4sub: 'Conservez la preuve, puis faites les cinq vérifications manuelles ci-dessous — elles ne sont pas optionnelles.',
      band3sub: 'Les erreurs faciles ont disparu. Restent souvent contraste, focus ou ordre clavier.',
      band2sub: 'Ce sont les constats qui figurent dans les mises en demeure et les notifications.',
      band1sub: 'Dans cet état, la plupart des gabarits sont inutilisables avec une technologie d’assistance.',
      sCount: '{n} constats dans {k} groupes de règles', sCount1: '{n} constat dans {k} groupes de règles', sNone: 'Aucun constat — un scan propre n’est pas un certificat',
      sevCritical: 'critique', sevMajor: 'majeur', sevMinor: 'mineur',
      foundOne: '{n} élément', foundMany: '{n} éléments', moreOf: '+ {n} autres du même type',
      fix: 'À remplacer par', copyFix: 'Copier', copiedFix: 'Copié',
      fragNote: 'Collé comme fragment : les contrôles de langue et de titre ont été ignorés. Collez le document entier pour les tester.',
      viewportOk: 'Le zoom n’est pas bloqué.', noIssues: 'Les dix contrôles passent sur ce code.',
      scoreAria: 'Score d’accessibilité {n} sur 100',
      scanEmpty: 'Collez d’abord du HTML — ou appuyez sur un bouton d’exemple.',
      c2link: 'Dans un lien, le texte alternatif doit décrire la destination du lien.',
      c4place: 'Un placeholder disparaît à la saisie et n’est pas annoncé de façon fiable. Ajoutez une vraie étiquette.',
      c6note: '<code>h{from}</code> est suivi de <code>h{to}</code>. Utilisez <code>h{next}</code> ici, ou appliquez le style d’un sous-titre à un <code>h{next}</code>.',
      c6h1: 'La page a des titres mais pas de h1. Un h1 qui nomme la page est le point d’entrée de la navigation au lecteur d’écran.',
      c7note: '<code>id="{id}"</code> apparaît plusieurs fois. Renommez le second et mettez à jour chaque <code>for</code> / <code>aria-labelledby</code> qui le visait.',
      c10main: 'Un élément <code>&lt;main&gt;</code> indique aux technologies d’assistance où commence le contenu et donne une cible au lien d’évitement.',
      c10nav: 'Encadrez la navigation dans <code>&lt;nav&gt;</code> avec un libellé pour qu’on puisse l’atteindre et l’éviter.',
      c10skip: 'Il y a un repère mais pas de lien d’évitement. Sinon, on tabule dans tout l’en-tête à chaque page.',
      stTitle: '2. Générez votre déclaration d’accessibilité',
      stIntro: 'L’EAA demande au prestataire de service de publier comment l’accessibilité est assurée, quelles parties restent inaccessibles et comment se plaindre. La France n’impose pas de modèle pour les sites privés ; la déclaration RGAA sert de référence de forme. Remplissez et collez le HTML sur une page <code>/accessibilite</code>.',
      fCompany: 'Entreprise ou organisation', fSite: 'Adresse du site', fEmail: 'E-mail de contact pour l’accessibilité', fPhone: 'Téléphone (facultatif)',
      fStandard: 'Norme visée', std1: 'WCAG 2.1 niveau AA (référence de l’EAA)', std2: 'WCAG 2.2 niveau AA (plus récent, plus strict)', std3: 'EN 301 549 (norme européenne harmonisée)',
      fLevel: 'Où vous en êtes réellement', lvl1: 'Partiellement conforme — écarts connus', lvl2: 'Totalement conforme — audité', lvl3: 'Pas encore conforme — remédiation en cours',
      fJur: 'Quel droit s’applique', jur1: 'UE — directive accessibilité (EAA)', jur2: 'Les deux — clients UE et US', jur3: 'États-Unis — ADA Title III',
      fLimit: 'Limites connues (facultatif)', fLimitNote: 'Nommer un vrai écart rend la déclaration crédible — et c’est ce que demande l’Annexe 3 de l’EAA.',
      fDate: 'Date de cette revue', btnGen: 'Générer la déclaration', btnStClear: 'Réinitialiser',
      stWarn: 'La déclaration est rédigée dans la langue d’interface choisie. Rien de ce que vous saisissez ne quitte la page.',
      outTitle: 'Votre déclaration', btnStCopy: 'Copier', btnStDownload: 'Télécharger .html', btnStPrint: 'Imprimer',
      stDisclaimer: 'Modèle, pas un conseil juridique. Restez exact : affirmer qu’un site est conforme quand il ne l’est pas est pire que dire qu’il est en cours de correction. Relisez la déclaration à chaque changement.',
      stEmpty: 'Remplissez le formulaire et appuyez sur « Générer la déclaration ». Le HTML apparaît ici, prêt à coller.',
      stCopied: 'Déclaration copiée', stFill: 'L’entreprise et le site sont encore des exemples — remplacez [Company name] et [website address] avant publication.',
      stPrinted: 'Ouverture de la boîte d’impression…',
      p1h: 'Ce que la loi demande vraiment',
      p1a: 'La <strong>directive (UE) 2019/882</strong>, dite European Accessibility Act, devait être transposée dans chaque État membre au plus tard le <strong>28 juin 2025</strong>. Elle couvre les services numériques grand public — boutiques en ligne, banque, livres numériques, transport et billetterie, télécoms, services audiovisuels — proposés à des personnes dans l’UE, quel que soit le pays de l’entreprise. La référence technique est la norme harmonisée <strong>EN 301 549</strong>, qui renvoie pour le web à <strong>WCAG 2.1 niveau AA</strong>.',
      p1b: 'En Allemagne, la transposition (BFSG) prévoit jusqu’à <strong>100 000 €</strong> d’amende pour un service non accessible ou proposé sans les informations de l’annexe 3 — la déclaration d’accessibilité. En France, la surveillance du marché relève notamment de la DGCCRF pour le commerce en ligne ; la mise en demeure précède généralement la sanction.',
      p1c: 'Aux <strong>États-Unis</strong>, aucune réglementation ne définit encore l’accessibilité web des entreprises privées sous l’ADA Title III. Les tribunaux appliquent directement l’ADA et WCAG 2.1 AA est la référence citée dans la plupart des transactions. UsableNet projette environ <strong>6 176</strong> poursuites liées aux sites et applications en 2026, un record, après environ 4 928 en 2025. La plupart se règlent dans la fourchette basse des cinq chiffres, plus les honoraires du plaignant.',
      p2h: 'Les dix contrôles, et ce qu’un scan ne voit pas',
      tCheck: 'Contrôle', tWcag: 'WCAG 2.1', tSeen: 'Pourquoi c’est cité', tBlind: 'Ce que le scan ignore',
      r1: 'Langue de la page', r1b: 'Le lecteur d’écran lit l’anglais avec la mauvaise prononciation.', r1c: 'Si des passages changent de langue dans le document.',
      r2: 'Alternatives des images', r2b: 'Le grief le plus fréquent dans les mises en demeure.', r2c: 'Si le texte alternatif décrit utilement l’image.',
      r3: 'Nom des liens et boutons', r3b: 'Un bouton icône sans nom est annoncé « bouton ».', r3c: 'Si le nom reste compréhensible hors contexte.',
      r4: 'Étiquettes des champs', r4b: 'Des champs de commande qu’un lecteur d’écran ne peut identifier.', r4c: 'Si les erreurs sont annoncées et décrites.',
      r5: 'Titres des cadres', r5b: 'Cartes, vidéos et cadres de paiement annoncés « cadre ».', r5c: 'Si le contenu intégré est lui-même accessible.',
      r6: 'Ordre des titres', r6b: 'Une liste de titres qui saute de h1 à h4 est inutilisable pour naviguer.', r6c: 'Si les titres sont formulés utilement.',
      r7: 'Identifiants en double', r7b: 'Casse <code>aria-labelledby</code> et l’association des étiquettes.', r7c: 'Rien de plus — c’est purement mécanique.',
      r8: 'Zoom non bloqué', r8b: '<code>user-scalable=no</code> empêche le zoom tactile sur mobile.', r8c: 'Si la mise en page survit au reflow à 400 %.',
      r9: 'Titre de page', r9b: 'Onglets, favoris et lecteurs d’écran n’annoncent rien.', r9c: 'Si le titre distingue la page des autres.',
      r10: 'Repères (landmarks)', r10b: 'Aucun moyen d’éviter le bloc de navigation.', r10c: 'Si l’ordre visuel correspond au code.',
      p3h: 'Pourquoi une surcouche ne règle pas tout',
      p3a: 'Une surcouche d’accessibilité est un script qui réécrit la présentation pour le visiteur. Elle peut modifier le contraste et la taille du texte. Elle ne peut pas réécrire le HTML reçu par les technologies d’assistance, inventer l’étiquette manquante d’un champ de commande, ni savoir si un titre a du sens. En janvier 2025, la FTC américaine a condamné accessiBe à <strong>1 million de dollars</strong> et lui a interdit d’affirmer que son widget automatique rend un site conforme WCAG sans preuves. Les poursuites contre des entreprises utilisant une surcouche ont continué chaque mois de 2025.',
      p3b: 'Ce qui marche est plus terne : corriger le code, tester au clavier et au lecteur d’écran, publier une déclaration qui admet ce qui reste, et offrir un canal de plainte auquel un humain répond.',
      p4h: 'À faire cette semaine',
      p4a: '<strong>Scannez chaque gabarit</strong>, pas seulement l’accueil — produit, panier, commande, compte, confirmation.',
      p4b: '<strong>Corrigez les dix ci-dessus</strong>, dans cet ordre. Ils coûtent peu et ce sont eux que les plaintes listent.',
      p4c: '<strong>Traversez la commande au clavier</strong> une fois et corrigez ce qui piège ou cache le focus.',
      p4d: '<strong>Publiez la déclaration</strong> à une URL stable et liez-la dans le pied de page.',
      p4e: '<strong>Consignez</strong> : date, corrections, outils de test. Ce journal est la preuve.',
      p4f: 'Le kit payant contient les douze autres groupes de règles, la liste manuelle en fichier, les modèles en quatre langues et le test micro-entreprise. Le vérificateur gratuit et le kit appliquent les mêmes règles.',
      faqh: 'Questions fréquentes',
      f1q: 'Je suis une petite boutique. L’EAA me concerne-t-il ?', f1a: 'Si vous fournissez un service avec moins de 10 salariés et un chiffre d’affaires ou un bilan d’au plus 2 M€, vous êtes une micro-entreprise : les exigences de service ne s’appliquent pas (article 4 §5, article 3 §23). L’exemption ne couvre que les services et disparaît avec la croissance — à revérifier chaque année. Le kit contient un test d’une page.',
      f2q: 'Mon site n’est vendu qu’aux États-Unis. Pourquoi m’en soucier ?', f2a: 'Parce que le contentieux ADA Title III n’a pas besoin d’un régulateur : un seul plaignant suffit, et environ 6 176 procédures sont projetées pour 2026. La plupart visent le commerce et l’e-commerce, et les honoraires du plaignant dépassent largement la correction.',
      f3q: 'Un plugin promet une conformité WCAG totale. Est-ce suffisant ?', f3a: 'Non, et la promesse est devenue un risque : l’injonction de la FTC contre accessiBe en janvier 2025 a traité exactement cette affirmation comme de la publicité trompeuse, faute de preuves. Un plugin complète, il ne corrige pas.',
      f4q: 'Faut-il publier une déclaration d’accessibilité aux États-Unis ?', f4a: 'Aucune règle fédérale ne l’exige d’une entreprise privée. En pratique, une déclaration courte avec un contact réel et une liste honnête des écarts est l’une des preuves les moins chères que l’accessibilité est prise au sérieux — et elle est obligatoire pour les services tournés vers l’UE.',
      f5q: 'WCAG 2.2 va-t-il remplacer 2.1 ?', f5a: 'Pas pour l’EAA : EN 301 549 renvoie à WCAG 2.1 AA, c’est donc la référence des régulateurs. WCAG 2.2 AA ajoute neuf critères (focus non masqué, alternatives au glisser, taille des cibles, etc.) et constitue une cible plus sûre pour un nouveau site. Le scan évalue selon 2.1.',
      f6q: 'Puis-je scanner le site de quelqu’un d’autre ?', f6a: 'Oui, en affichant son code source et en le collant. Faites-le pour votre site ou celui d’un fournisseur, et rappelez-vous qu’un scan sans la page rendue manque les problèmes liés à l’état.',
      srch: 'Sources officielles', relTitle: 'Outils gratuits liés',
      rel1: 'Calculateurs B2B', rel2: 'Règlement IA européen, article 50', rel3: 'Calculateurs allemands', rel4: 'Calculateurs français', rel5: 'Calculateurs espagnols', rel6: 'Tous les outils',
      footAbout: 'Des outils gratuits dans le navigateur pour les parties ennuyeuses et coûteuses d’une entreprise. Sans téléversement, sans inscription, sans suivi au-delà des pages vues.',
      footTools: 'Outils', footPrivacy: 'Confidentialité', footLegal: 'Mentions légales',
      footDisclaimer: 'Scan de code et aide à la rédaction uniquement. Ni audit, ni certificat de conformité, ni conseil juridique.',
      footRights: 'Information seule, aucune responsabilité pour les décisions prises à partir d’elle.'
    },
    es: {
      title: 'Comprobador de accesibilidad EAA y ADA — 10 errores WCAG 2.1 AA en tu HTML | B2B Calc Lab',
      desc: 'Pega tu HTML y ve los errores de accesibilidad que un regulador o el abogado de un demandante encuentra primero. Escaneo gratuito de 10 puntos WCAG 2.1 AA y generador de declaración de accesibilidad EAA/ADA. En el navegador, sin subir nada.',
      skip: 'Ir al escaneo de accesibilidad', navCalc: 'Calculadoras B2B', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'Todas las herramientas',
      eyebrow: 'Ley europea de accesibilidad · ADA Title III (EE. UU.) · WCAG 2.1 AA',
      h1a: 'Pega tu HTML.', h1b: 'Mira qué errores cita primero una reclamación.',
      sub: 'Diez grupos de reglas, un segundo, sin subir nada. La herramienta lee el código fuente en el navegador y muestra lo que una autoridad de vigilancia o el abogado de un demandante ve de inmediato: imágenes sin texto alternativo, campos sin etiqueta, zoom bloqueado, títulos fuera de orden. Después redacta tu declaración de accesibilidad — en español, inglés, alemán o francés.',
      meta1: 'Funciona en tu navegador · no se sube nada', meta2: 'EAA en vigor desde el 28 de junio de 2025 · multa alemana de hasta 100.000 €', meta3: 'Gratis · sin registro',
      hbTitle: 'Qué puede y qué no puede hacer este escaneo',
      hbBody: 'Un escaneo automático lee código. Las estimaciones publicadas sitúan la detección automática en torno a un tercio de los fallos WCAG 2.1 AA que encuentra una auditoría manual, y bastante menos cuando el problema depende del comportamiento de la página.',
      hb1: 'No prueba el orden de tabulación, la visibilidad del foco, el contraste real, la salida de un lector de pantalla, el reflujo al 400 % ni si el texto se entiende.',
      hb2: 'No es un certificado, ni una auditoría, ni asesoramiento jurídico, y una puntuación verde no es una defensa. Las capas automáticas que prometían conformidad WCAG le costaron a accessiBe una orden de la FTC de 1 millón de dólares en enero de 2025.',
      hb3: 'Lo que hace bien: los errores concretos y baratos que aparecen en la mayoría de las reclamaciones, con el código exacto que hay que poner en su lugar — y que puedes arreglar esta tarde.',
      hbSrc: 'Fuentes:',
      scanTitle: '1. Pega el código fuente',
      scanSub: 'Abre la página, pulsa Ctrl+U (Cmd+Option+U en Mac), selecciona todo y pega. Un fragmento también sirve — las comprobaciones que necesitan el documento completo lo indican.',
      taLabel: 'Código HTML', taHint: 'No se envía nada: el código lo analiza tu navegador y desaparece al cerrar la pestaña.',
      btnScan: 'Analizar el HTML', btnClear: 'Borrar',
      btnSampleBad: 'Cargar una tienda de ejemplo (10 errores)', btnSampleGood: 'Cargar la versión corregida',
      sampleNote: 'Los ejemplos son una pequeña tienda ficticia. Comparar las dos versiones es la forma más rápida de entender cada comprobación.',
      resLabel: 'Resultado', resEmpty: 'Todavía no hay página analizada',
      resEmptySub: 'Pega tu código y pulsa Analizar. El botón de ejemplo muestra el resultado antes.',
      manualTitle: 'Queda por revisar a mano (el escaneo no puede)',
      man1: 'Recorre la página solo con el teclado: ¿el foco siempre se ve y llegas a todo en un orden lógico?',
      man2: 'Amplía al 200 % y a 320 px de ancho: ¿el texto se reajusta sin desplazamiento horizontal?',
      man3: 'Mide contrastes: 4,5:1 en texto normal, 3:1 en texto grande y componentes — también en hover, foco y error.',
      man4: 'Escucha la página con un lector de pantalla (NVDA, VoiceOver): ¿se anuncian bien la lista de títulos y los campos?',
      man5: 'Provoca un error en un formulario: ¿se anuncia y se describe, y no solo se pinta de rojo?',
      ctaTitle: '¿Quieres las correcciones escritas, no solo encontradas?',
      ctaBody: 'El kit de 29 $ convierte cada hallazgo en un parche que puedes pegar y añade los documentos que una solicitud EAA o ADA pide de verdad.',
      cta1: 'Parches antes/después para los 10 errores de código y 14 reglas más (foco, contraste, tablas, modales, carruseles)',
      cta2: 'Lista de verificación manual de 30 puntos — teclado, foco, lector de pantalla, zoom, formularios (CSV + PDF)',
      cta3: 'Plantillas de declaración de accesibilidad en ES, EN, DE y FR, con la autoridad competente de cada país',
      cta4: 'Autotest de microempresa EAA (menos de 10 personas, 2 M€) — ¿te afecta siquiera?',
      ctaBtn: 'Obtener el kit de 29 $', ctaNote: 'Abre la tienda en una pestaña nueva · garantía de 30 días',
      disclaimer: 'Esto es un escáner de código, no una auditoría ni asesoramiento jurídico. Las reglas automáticas cubren solo una parte de WCAG 2.1 AA; la norma la cumple la página tal como se muestra y se usa, no el código por sí solo. La aplicación de la EAA varía por Estado miembro y la responsabilidad ADA depende de hechos que un escaneo no ve. Revisa con un auditor cualificado o tu abogado cualquier cosa que publiques.',
      band4: 'Ningún error en estos 10 grupos', band3: 'Casi — termina la lista', band2: 'Corrige antes de la próxima carta', band1: 'Exposición crítica',
      band4sub: 'Guarda la prueba y haz las cinco comprobaciones manuales de abajo: no son opcionales.',
      band3sub: 'Los errores baratos ya no están. Lo que queda suele ser contraste, foco u orden del teclado.',
      band2sub: 'Estos son los hallazgos que aparecen en reclamaciones y requerimientos.',
      band1sub: 'Así, la mayoría de las plantillas son inutilizables con tecnología de asistencia.',
      sCount: '{n} hallazgos en {k} grupos de reglas', sCount1: '{n} hallazgo en {k} grupos de reglas', sNone: 'Sin hallazgos — un escaneo limpio no es un certificado',
      sevCritical: 'crítico', sevMajor: 'importante', sevMinor: 'menor',
      foundOne: '{n} elemento', foundMany: '{n} elementos', moreOf: '+ {n} más del mismo tipo',
      fix: 'Sustituir por', copyFix: 'Copiar', copiedFix: 'Copiado',
      fragNote: 'Pegado como fragmento: se omitieron las comprobaciones de idioma y título. Pega el documento completo para probarlas.',
      viewportOk: 'El zoom no está bloqueado.', noIssues: 'Las diez comprobaciones pasan en este código.',
      scoreAria: 'Puntuación de accesibilidad {n} sobre 100',
      scanEmpty: 'Pega primero algo de HTML o pulsa un botón de ejemplo.',
      c2link: 'Dentro de un enlace, el texto alternativo debe describir a dónde lleva el enlace.',
      c4place: 'Un placeholder desaparece al escribir y no se anuncia de forma fiable. Añade una etiqueta real.',
      c6note: '<code>h{from}</code> va seguido de <code>h{to}</code>. Usa <code>h{next}</code> aquí, o dale el estilo de subtítulo a un <code>h{next}</code>.',
      c6h1: 'La página tiene títulos pero ningún h1. Un h1 que nombre la página es el punto de entrada para navegar con lector de pantalla.',
      c7note: '<code>id="{id}"</code> aparece más de una vez. Renombra el segundo y actualiza cada <code>for</code> / <code>aria-labelledby</code> que apuntaba a él.',
      c10main: 'Un elemento <code>&lt;main&gt;</code> dice a la tecnología de asistencia dónde empieza el contenido y da destino al enlace de salto.',
      c10nav: 'Envuelve la navegación en <code>&lt;nav&gt;</code> con una etiqueta para poder saltarla.',
      c10skip: 'Hay un landmark pero no un enlace de salto. Si no, hay que tabular por toda la cabecera en cada página.',
      stTitle: '2. Genera tu declaración de accesibilidad',
      stIntro: 'La EAA pide al prestador de servicios publicar cómo se garantiza la accesibilidad, qué partes siguen sin ser accesibles y cómo reclamar. La ADA no impone un texto, pero una declaración con vía de contacto se valora mejor que ninguna. Rellena y pega el HTML en una página <code>/accesibilidad</code>.',
      fCompany: 'Empresa u organización', fSite: 'Dirección del sitio web', fEmail: 'Correo de contacto para accesibilidad', fPhone: 'Teléfono (opcional)',
      fStandard: 'Norma que persigues', std1: 'WCAG 2.1 nivel AA (a la que remite la EAA)', std2: 'WCAG 2.2 nivel AA (más reciente y estricta)', std3: 'EN 301 549 (norma europea armonizada)',
      fLevel: 'Dónde estás en realidad', lvl1: 'Parcialmente conforme — huecos conocidos', lvl2: 'Totalmente conforme — auditado', lvl3: 'Aún no conforme — corrección en marcha',
      fJur: 'Qué ley te aplica', jur1: 'UE — Ley europea de accesibilidad', jur2: 'Ambas — clientes UE y EE. UU.', jur3: 'EE. UU. — ADA Title III',
      fLimit: 'Limitaciones conocidas (opcional)', fLimitNote: 'Nombrar un hueco real es lo que hace creíble la declaración — y lo que pide el anexo 3 de la EAA.',
      fDate: 'Fecha de esta revisión', btnGen: 'Crear la declaración', btnStClear: 'Restablecer',
      stWarn: 'La declaración se redacta en el idioma de interfaz elegido. Nada de lo que escribes sale de la página.',
      outTitle: 'Tu declaración', btnStCopy: 'Copiar', btnStDownload: 'Descargar .html', btnStPrint: 'Imprimir',
      stDisclaimer: 'Plantilla, no asesoramiento jurídico. Mantén la verdad: afirmar que un sitio cumple cuando no cumple es peor que decir que se está corrigiendo. Revísala cada vez que cambie el sitio.',
      stEmpty: 'Rellena el formulario y pulsa «Crear la declaración». El HTML aparece aquí, listo para pegar.',
      stCopied: 'Declaración copiada', stFill: 'La empresa y el sitio siguen siendo de ejemplo: sustituye [Company name] y [website address] antes de publicar.',
      stPrinted: 'Abriendo el diálogo de impresión…',
      p1h: 'Lo que la ley pide de verdad',
      p1a: 'La <strong>Ley europea de accesibilidad</strong> (Directiva (UE) 2019/882) debía ser derecho nacional en todos los Estados miembros antes del <strong>28 de junio de 2025</strong>. Cubre servicios digitales para consumidores — tiendas en línea, banca, libros electrónicos, transporte y venta de billetes, telecomunicaciones, servicios audiovisuales — ofrecidos a personas en la UE, esté donde esté la empresa. La referencia técnica es la norma armonizada <strong>EN 301 549</strong>, que para web remite a <strong>WCAG 2.1 nivel AA</strong>.',
      p1b: 'En Alemania se aplica como <strong>BFSG</strong>: la sección 37 prevé multas de hasta <strong>100.000 €</strong> por ofrecer un servicio no accesible o sin las informaciones del anexo 3 — la declaración de accesibilidad. En España la vigilancia de mercado corresponde, según el sector, a las autoridades de consumo. Normalmente se pide primero corregir y solo después se sanciona.',
      p1c: 'En <strong>Estados Unidos</strong> sigue sin haber una norma que defina la accesibilidad web de empresas privadas bajo ADA Title III. Los tribunales aplican la ADA directamente y WCAG 2.1 AA es la referencia que citan la mayoría de los acuerdos. UsableNet proyecta unas <strong>6.176</strong> demandas sobre webs y apps en 2026, un récord, tras unas 4.928 en 2025. La mayoría se cierran en la parte baja de cinco cifras más los honorarios del demandante.',
      p2h: 'Las diez comprobaciones y lo que un escaneo no ve',
      tCheck: 'Comprobación', tWcag: 'WCAG 2.1', tSeen: 'Por qué se cita', tBlind: 'Lo que el escaneo no dice',
      r1: 'Idioma de la página', r1b: 'El lector de pantalla lee el inglés con mala pronunciación.', r1c: 'Si partes de la página cambian de idioma dentro del documento.',
      r2: 'Alternativas de las imágenes', r2b: 'La alegación más frecuente en las reclamaciones.', r2c: 'Si el texto alternativo describe útilmente la imagen.',
      r3: 'Nombre de enlaces y botones', r3b: 'Un botón de solo icono se anuncia como «botón».', r3c: 'Si el nombre sigue teniendo sentido fuera de contexto.',
      r4: 'Etiquetas de formulario', r4b: 'Campos de pago que un lector de pantalla no puede identificar.', r4c: 'Si los errores se anuncian y se describen.',
      r5: 'Títulos de marcos', r5b: 'Mapas, vídeos y marcos de pago anunciados como «marco».', r5c: 'Si el contenido incrustado es accesible.',
      r6: 'Orden de los títulos', r6b: 'Una lista de títulos que salta de h1 a h4 no sirve para navegar.', r6c: 'Si los títulos están bien redactados.',
      r7: 'IDs duplicados', r7b: 'Rompe <code>aria-labelledby</code> y la asociación de etiquetas.', r7c: 'Nada más — esto es puramente mecánico.',
      r8: 'Zoom no bloqueado', r8b: '<code>user-scalable=no</code> impide el zoom táctil en el móvil.', r8c: 'Si el diseño sobrevive al reflujo al 400 %.',
      r9: 'Título de la página', r9b: 'Pestañas, marcadores y lectores no anuncian nada.', r9c: 'Si el título distingue la página de las demás.',
      r10: 'Landmarks', r10b: 'Ninguna forma de saltar el bloque de navegación.', r10c: 'Si el orden visual coincide con el código.',
      p3h: 'Por qué una capa automática no lo resuelve',
      p3a: 'Una capa de accesibilidad es un script que reescribe cómo se presenta la página al visitante. Puede cambiar contraste y tamaño del texto. No puede reescribir el HTML que recibe la tecnología de asistencia, ni inventar la etiqueta que falta en un campo de pago, ni saber si un título tiene sentido. En enero de 2025 la FTC estadounidense ordenó a accessiBe pagar <strong>1 millón de dólares</strong> y le prohibió afirmar que su widget automático hace conforme cualquier web sin pruebas. Las demandas contra empresas con capas siguieron cada mes de 2025.',
      p3b: 'Lo que funciona es más aburrido: arreglar el código, probar con teclado y lector de pantalla, publicar una declaración que admita lo que falta y ofrecer una vía de reclamación que conteste una persona.',
      p4h: 'Qué hacer esta semana',
      p4a: '<strong>Analiza cada plantilla</strong>, no solo la portada — producto, carrito, pago, cuenta, confirmación.',
      p4b: '<strong>Corrige los diez de aquí</strong>, en este orden. Son baratos y son los que las reclamaciones enumeran.',
      p4c: '<strong>Recorre el pago con el teclado</strong> una vez y arregla lo que atrape u oculte el foco.',
      p4d: '<strong>Publica la declaración</strong> en una URL estable y enlázala en el pie.',
      p4e: '<strong>Regístralo</strong>: fecha, qué corregiste, con qué probaste. Ese registro es la prueba.',
      p4f: 'El kit de pago incluye los otros doce grupos de reglas, la lista manual en archivo, plantillas en cuatro idiomas y el test de microempresa. El comprobador gratuito y el kit aplican las mismas reglas.',
      faqh: 'Preguntas frecuentes',
      f1q: 'Tengo una tienda pequeña. ¿Me aplica la EAA?', f1a: 'Si prestas un servicio con menos de 10 personas empleadas y una cifra de negocio o balance de como máximo 2 M€, eres microempresa y los requisitos de servicio no te aplican (artículo 4.5, artículo 3.23). La exención es solo para servicios y desaparece al crecer: revísalo cada año. El kit incluye un test de una página.',
      f2q: 'Mi sitio solo vende en EE. UU. ¿Por qué me importa?', f2a: 'Porque el litigio ADA Title III no necesita regulador: basta un demandante, y se proyectan unas 6.176 demandas para 2026. La mayoría van contra comercio y comercio electrónico, y los honorarios del demandante suelen superar de largo la corrección.',
      f3q: 'Un plugin promete conformidad WCAG total. ¿Basta?', f3a: 'No, y la promesa es ya un riesgo: la orden de la FTC contra accessiBe de enero de 2025 trató exactamente esa afirmación como publicidad engañosa sin pruebas. Un plugin complementa; nunca es la corrección.',
      f4q: '¿Tengo que publicar una declaración de accesibilidad en EE. UU.?', f4a: 'No hay norma federal que lo exija a una empresa privada. En la práctica, una declaración corta con un contacto real y una lista honesta de huecos es una de las pruebas más baratas de que te tomas el acceso en serio — y es obligatoria para servicios dirigidos a la UE.',
      f5q: '¿WCAG 2.2 sustituirá a 2.1?', f5a: 'No para la EAA: EN 301 549 remite a WCAG 2.1 AA, así que ese es el listón de los reguladores. WCAG 2.2 AA añade nueve criterios (foco no oscurecido, alternativas al arrastre, tamaño de objetivo, etc.) y es un objetivo más seguro para sitios nuevos. El escaneo evalúa según 2.1.',
      f6q: '¿Puedo analizar la web de otro?', f6a: 'Sí, si ves su código fuente en el navegador y lo pegas. Hazlo para tu sitio o el de un proveedor, y recuerda que un escaneo sin la página renderizada pierde los problemas que dependen del estado.',
      srch: 'Fuentes oficiales', relTitle: 'Herramientas gratuitas relacionadas',
      rel1: 'Calculadoras B2B', rel2: 'Reglamento europeo de IA, artículo 50', rel3: 'Calculadoras alemanas', rel4: 'Calculadoras francesas', rel5: 'Calculadoras españolas', rel6: 'Todas las herramientas',
      footAbout: 'Herramientas gratuitas en el navegador para las partes aburridas y caras de llevar un negocio. Sin subir archivos, sin registro, sin seguimiento más allá de las páginas vistas.',
      footTools: 'Herramientas', footPrivacy: 'Privacidad', footLegal: 'Aviso legal',
      footDisclaimer: 'Solo escáner de código y ayuda de redacción. Ni auditoría, ni certificado de conformidad, ni asesoramiento jurídico.',
      footRights: 'Solo información, sin responsabilidad por las decisiones tomadas a partir de ella.'
    }
  };

  /* ---------------- statement templates ---------------- */
  var ST = {
    en: {
      pageTitle: 'Accessibility statement',
      lvl: { full: 'fully conformant', partial: 'partially conformant', none: 'not yet conformant' },
      build: function (v) {
        var company = safe(v.company), site = safe(v.siteShort), email = safe(v.email), phone = safe(v.phone);
        var standard = safe(v.standard), lvl = this.lvl[v.level] || this.lvl.partial, date = safe(v.date);
        var next = String(v.date || '').slice(0, 4);
        next = next ? String(parseInt(next, 10) + 1) + String(v.date).slice(4) : 'the next review';
        var out = [];
        out.push({ t: 'h1', v: 'Accessibility statement for ' + site });
        out.push({ t: 'p', v: company + ' wants everyone to be able to use ' + site + ', including people who rely on a screen reader, a keyboard, a screen magnifier or switch access. This statement says where we stand, what we are still fixing and how to tell us when something does not work. It was last reviewed on ' + date + '.' });
        out.push({ t: 'h2', v: 'Conformance status' });
        out.push({ t: 'p', v: site + ' is built to ' + standard + '. We assess it as ' + lvl + '. That assessment is our own: no third party has audited the site, and an automated scan alone does not make a website compliant.' });
        out.push({ t: 'p', v: 'Accessibility is a moving target — pages change, templates get rebuilt and third-party widgets arrive with their own code. This statement describes the site as it was on ' + date + '.' });
        out.push({ t: 'h2', v: 'How accessibility is ensured' });
        out.push({ t: 'ul', v: [
          'Semantic HTML: one h1 per page, headings in order, real lists, and landmarks (header, nav, main, footer).',
          'Every image has a text alternative, or is marked as decorative with an empty alt attribute.',
          'Every form field has a visible label, not only a placeholder.',
          'The site can be used with a keyboard alone: visible focus, a skip link, and no keyboard trap.',
          'Text can be enlarged to 200 % and the layout reflows to a 320 px viewport without horizontal scrolling.',
          'Colour contrast meets the WCAG 2.1 AA thresholds: 4.5:1 for body text, 3:1 for large text and interface components.',
          'Accessibility is part of our release checklist, and the automated scan is re-run after every change.'
        ] });
        out.push({ t: 'h2', v: 'Known limitations' });
        out.push({ t: 'p', v: safe(v.limit) || 'We know of no blocking barrier at the time of this statement. Every barrier we do know of is listed here with its reason and an alternative way to get the information or the service.' });
        out.push({ t: 'h2', v: 'Feedback and contact' });
        out.push({ t: 'p', v: 'If you find a barrier, or need information in another format, write to ' + email + (phone ? ' or call ' + phone : '') + '. Please tell us which page you were on and what you were trying to do. We answer within five working days and fix confirmed barriers as quickly as we can.' });
        out.push({ t: 'h2', v: 'Enforcement procedure' });
        if (v.jur !== 'us') {
          out.push({ t: 'p', v: 'If you are not satisfied with our answer you can contact the market surveillance authority responsible for the European Accessibility Act in your country. In Germany that is the Marktüberwachungsstelle der Länder für die Barrierefreiheit von Produkten und Dienstleistungen (MLBF).' });
        }
        if (v.jur !== 'eu') {
          out.push({ t: 'p', v: 'In the United States you can also contact the U.S. Department of Justice, ADA Information Line: 800-514-0301 (voice), 833-610-1264 (TTY), or file a complaint at ada.gov.' });
        }
        out.push({ t: 'h2', v: 'How this statement was prepared' });
        out.push({ t: 'p', v: 'This statement was prepared on ' + date + ' by ' + company + ', using an automated scan of the HTML against ten WCAG 2.1 AA rule groups, followed by manual keyboard, zoom and screen-reader checks. Automated testing covers only part of WCAG; the manual checks are recorded in our internal audit log, which we can share on request.' });
        out.push({ t: 'h2', v: 'Review' });
        out.push({ t: 'p', v: 'This statement is reviewed at least once a year and whenever the site changes substantially. The next review is due by ' + next + '.' });
        return out;
      }
    },
    de: {
      pageTitle: 'Erklärung zur Barrierefreiheit',
      lvl: { full: 'vollständig konform', partial: 'teilweise konform', none: 'noch nicht konform' },
      build: function (v) {
        var company = safe(v.company), site = safe(v.siteShort), email = safe(v.email), phone = safe(v.phone);
        var standard = safe(v.standard), lvl = this.lvl[v.level] || this.lvl.partial, date = safe(v.date);
        var next = String(v.date || '').slice(0, 4);
        next = next ? String(parseInt(next, 10) + 1) + String(v.date).slice(4) : 'die nächste Prüfung';
        var out = [];
        out.push({ t: 'h1', v: 'Erklärung zur Barrierefreiheit für ' + site });
        out.push({ t: 'p', v: company + ' möchte, dass alle ' + site + ' nutzen können — auch Menschen, die einen Screenreader, eine Tastatur, eine Bildschirmlupe oder eine Schaltersteuerung verwenden. Diese Erklärung sagt, wo wir stehen, was wir noch beheben und wie Sie uns erreichen, wenn etwas nicht funktioniert. Letzte Prüfung: ' + date + '.' });
        out.push({ t: 'h2', v: 'Stand der Barrierefreiheit' });
        out.push({ t: 'p', v: site + ' ist auf ' + standard + ' ausgelegt. Wir bewerten den Stand als ' + lvl + '. Diese Einschätzung ist unsere eigene: Es gab kein Audit durch Dritte, und ein automatischer Scan allein macht keine Website konform.' });
        out.push({ t: 'p', v: 'Barrierefreiheit ist ein bewegtes Ziel — Seiten ändern sich, Templates werden neu gebaut, Drittanbieter-Widgets bringen eigenen Code mit. Diese Erklärung beschreibt die Seite in dem Stand vom ' + date + '.' });
        out.push({ t: 'h2', v: 'Wie die Barrierefreiheit sichergestellt wird' });
        out.push({ t: 'ul', v: [
          'Semantisches HTML: eine h1 pro Seite, Überschriften in Reihenfolge, echte Listen und Landmarks (header, nav, main, footer).',
          'Jedes Bild hat einen Alternativtext oder ist mit leerem alt-Attribut als dekorativ markiert.',
          'Jedes Formularfeld hat ein sichtbares Label, nicht nur einen Platzhalter.',
          'Die Seite ist mit der Tastatur allein bedienbar: sichtbarer Fokus, Sprunglink, keine Tastaturfalle.',
          'Text lässt sich auf 200 % vergrößern, das Layout bricht bei 320 px Breite ohne seitliches Scrollen um.',
          'Die Kontraste erfüllen WCAG 2.1 AA: 4,5:1 für Fließtext, 3:1 für große Schrift und Bedienelemente.',
          'Barrierefreiheit ist Teil unserer Release-Checkliste; der automatische Scan läuft nach jeder Änderung erneut.'
        ] });
        out.push({ t: 'h2', v: 'Bekannte Einschränkungen' });
        out.push({ t: 'p', v: safe(v.limit) || 'Zum Zeitpunkt dieser Erklärung ist uns keine blockierende Barriere bekannt. Jede bekannte Barriere wird hier mit Grund und einer Alternative genannt, um die Information oder die Dienstleistung doch zu erhalten.' });
        out.push({ t: 'h2', v: 'Rückmeldung und Kontakt' });
        out.push({ t: 'p', v: 'Wenn Sie auf eine Barriere stoßen oder Informationen in einem anderen Format brauchen, schreiben Sie an ' + email + (phone ? ' oder rufen Sie ' + phone + ' an' : '') + '. Bitte nennen Sie die Seite und was Sie tun wollten. Wir antworten innerhalb von fünf Werktagen und beheben bestätigte Barrieren so schnell wie möglich.' });
        out.push({ t: 'h2', v: 'Durchsetzungsverfahren und zuständige Behörde' });
        if (v.jur !== 'us') {
          out.push({ t: 'p', v: 'Wenn Sie mit unserer Antwort nicht zufrieden sind, können Sie sich an die für das Europäische Barrierefreiheitsgesetz zuständige Marktüberwachungsbehörde in Ihrem Land wenden. In Deutschland ist das die Marktüberwachungsstelle der Länder für die Barrierefreiheit von Produkten und Dienstleistungen (MLBF).' });
        }
        if (v.jur !== 'eu') {
          out.push({ t: 'p', v: 'In den Vereinigten Staaten können Sie sich außerdem an das U.S. Department of Justice wenden, ADA Information Line: 800-514-0301 (Sprache), 833-610-1264 (TTY), oder unter ada.gov Beschwerde einlegen.' });
        }
        out.push({ t: 'h2', v: 'Wie diese Erklärung erstellt wurde' });
        out.push({ t: 'p', v: 'Diese Erklärung wurde am ' + date + ' von ' + company + ' erstellt: mit einem automatischen Scan des HTML gegen zehn Regelgruppen nach WCAG 2.1 AA und anschließenden manuellen Prüfungen mit Tastatur, Zoom und Screenreader. Automatische Prüfungen decken nur einen Teil von WCAG ab; die manuellen Prüfungen sind in unserem internen Prüfprotokoll festgehalten, das wir auf Anfrage bereitstellen.' });
        out.push({ t: 'h2', v: 'Überprüfung' });
        out.push({ t: 'p', v: 'Diese Erklärung wird mindestens einmal jährlich und bei wesentlichen Änderungen der Seite überprüft. Die nächste Prüfung ist bis ' + next + ' fällig.' });
        return out;
      }
    },    fr: {
      pageTitle: 'Déclaration d’accessibilité',
      lvl: { full: 'totalement conforme', partial: 'partiellement conforme', none: 'pas encore conforme' },
      build: function (v) {
        var company = safe(v.company), site = safe(v.siteShort), email = safe(v.email), phone = safe(v.phone);
        var standard = safe(v.standard), lvl = this.lvl[v.level] || this.lvl.partial, date = safe(v.date);
        var next = String(v.date || '').slice(0, 4);
        next = next ? String(parseInt(next, 10) + 1) + String(v.date).slice(4) : 'la prochaine revue';
        var out = [];
        out.push({ t: 'h1', v: 'Déclaration d’accessibilité de ' + site });
        out.push({ t: 'p', v: company + ' souhaite que chacun puisse utiliser ' + site + ', y compris les personnes qui utilisent un lecteur d’écran, un clavier, une loupe logicielle ou un contacteur. Cette déclaration dit où nous en sommes, ce que nous corrigeons encore et comment nous signaler un problème. Dernière revue : ' + date + '.' });
        out.push({ t: 'h2', v: 'État de conformité' });
        out.push({ t: 'p', v: site + ' est conçu pour ' + standard + '. Nous l’évaluons comme ' + lvl + '. Cette évaluation est la nôtre : aucun tiers n’a audité le site, et un scan automatique ne rend pas un site conforme à lui seul.' });
        out.push({ t: 'p', v: 'L’accessibilité évolue en permanence — les pages changent, les gabarits sont refaits, les widgets tiers arrivent avec leur propre code. Cette déclaration décrit le site dans son état du ' + date + '.' });
        out.push({ t: 'h2', v: 'Comment l’accessibilité est assurée' });
        out.push({ t: 'ul', v: [
          'HTML sémantique : un h1 par page, des titres dans l’ordre, de vraies listes et des repères (header, nav, main, footer).',
          'Chaque image a une alternative textuelle, ou est marquée décorative par un attribut alt vide.',
          'Chaque champ de formulaire a une étiquette visible, et pas seulement un placeholder.',
          'Le site est utilisable au clavier seul : focus visible, lien d’évitement, aucun piège au clavier.',
          'Le texte peut être agrandi à 200 % et la mise en page se réorganise à 320 px de large sans défilement horizontal.',
          'Les contrastes respectent les seuils WCAG 2.1 AA : 4,5:1 pour le texte courant, 3:1 pour les grands textes et les composants d’interface.',
          'L’accessibilité fait partie de notre liste de contrôle de mise en production ; le scan automatique est relancé à chaque changement.'
        ] });
        out.push({ t: 'h2', v: 'Limites connues' });
        out.push({ t: 'p', v: safe(v.limit) || 'Aucune barrière bloquante n’est connue à la date de cette déclaration. Toute barrière connue est listée ici avec sa raison et une alternative pour obtenir malgré tout l’information ou le service.' });
        out.push({ t: 'h2', v: 'Retour et contact' });
        out.push({ t: 'p', v: 'Si vous rencontrez une barrière, ou si vous avez besoin de l’information dans un autre format, écrivez à ' + email + (phone ? ' ou appelez le ' + phone : '') + '. Indiquez la page concernée et ce que vous vouliez faire. Nous répondons sous cinq jours ouvrés et corrigeons les barrières confirmées dès que possible.' });
        out.push({ t: 'h2', v: 'Voie de recours' });
        if (v.jur !== 'us') {
          out.push({ t: 'p', v: 'Si notre réponse ne vous satisfait pas, vous pouvez vous adresser à l’autorité de surveillance du marché compétente pour la directive (UE) 2019/882 dans votre pays. En France, le contrôle du commerce en ligne relève notamment de la DGCCRF.' });
        }
        if (v.jur !== 'eu') {
          out.push({ t: 'p', v: 'Aux États-Unis, vous pouvez aussi contacter le U.S. Department of Justice, ADA Information Line : 800-514-0301 (voix), 833-610-1264 (TTY), ou déposer une plainte sur ada.gov.' });
        }
        out.push({ t: 'h2', v: 'Comment cette déclaration a été établie' });
        out.push({ t: 'p', v: 'Cette déclaration a été établie le ' + date + ' par ' + company + ', à partir d’un scan automatique du HTML sur dix groupes de règles WCAG 2.1 AA, complété par des vérifications manuelles au clavier, au zoom et au lecteur d’écran. Les tests automatiques ne couvrent qu’une partie de WCAG ; les vérifications manuelles sont consignées dans notre journal d’audit interne, communicable sur demande.' });
        out.push({ t: 'h2', v: 'Révision' });
        out.push({ t: 'p', v: 'Cette déclaration est revue au moins une fois par an et à chaque modification substantielle du site. La prochaine revue est due avant ' + next + '.' });
        return out;
      }
    },
    es: {
      pageTitle: 'Declaración de accesibilidad',
      lvl: { full: 'totalmente conforme', partial: 'parcialmente conforme', none: 'aún no conforme' },
      build: function (v) {
        var company = safe(v.company), site = safe(v.siteShort), email = safe(v.email), phone = safe(v.phone);
        var standard = safe(v.standard), lvl = this.lvl[v.level] || this.lvl.partial, date = safe(v.date);
        var next = String(v.date || '').slice(0, 4);
        next = next ? String(parseInt(next, 10) + 1) + String(v.date).slice(4) : 'la próxima revisión';
        var out = [];
        out.push({ t: 'h1', v: 'Declaración de accesibilidad de ' + site });
        out.push({ t: 'p', v: company + ' quiere que todo el mundo pueda usar ' + site + ', incluidas las personas que utilizan un lector de pantalla, un teclado, una lupa de pantalla o un conmutador. Esta declaración dice en qué punto estamos, qué seguimos corrigiendo y cómo avisarnos cuando algo no funciona. Última revisión: ' + date + '.' });
        out.push({ t: 'h2', v: 'Estado de conformidad' });
        out.push({ t: 'p', v: site + ' está construido para ' + standard + '. Lo evaluamos como ' + lvl + '. Esta evaluación es nuestra: ningún tercero ha auditado el sitio, y un escaneo automático no hace conforme a una web por sí solo.' });
        out.push({ t: 'p', v: 'La accesibilidad es un objetivo móvil: las páginas cambian, las plantillas se rehacen y los widgets de terceros llegan con su propio código. Esta declaración describe el sitio en su estado del ' + date + '.' });
        out.push({ t: 'h2', v: 'Cómo se garantiza la accesibilidad' });
        out.push({ t: 'ul', v: [
          'HTML semántico: un h1 por página, títulos en orden, listas reales y landmarks (header, nav, main, footer).',
          'Cada imagen tiene alternativa textual o está marcada como decorativa con un alt vacío.',
          'Cada campo de formulario tiene etiqueta visible, no solo un placeholder.',
          'El sitio se puede usar solo con teclado: foco visible, enlace de salto y ninguna trampa de teclado.',
          'El texto se puede ampliar al 200 % y el diseño se reajusta a 320 px de ancho sin desplazamiento horizontal.',
          'Los contrastes cumplen los umbrales WCAG 2.1 AA: 4,5:1 en texto normal y 3:1 en texto grande y componentes de interfaz.',
          'La accesibilidad forma parte de nuestra lista de publicación y el escaneo automático se repite tras cada cambio.'
        ] });
        out.push({ t: 'h2', v: 'Limitaciones conocidas' });
        out.push({ t: 'p', v: safe(v.limit) || 'En la fecha de esta declaración no conocemos ninguna barrera bloqueante. Toda barrera conocida se enumera aquí con su motivo y una alternativa para obtener igualmente la información o el servicio.' });
        out.push({ t: 'h2', v: 'Comentarios y contacto' });
        out.push({ t: 'p', v: 'Si encuentras una barrera o necesitas la información en otro formato, escribe a ' + email + (phone ? ' o llama al ' + phone : '') + '. Indica la página y qué intentabas hacer. Respondemos en un máximo de cinco días laborables y corregimos las barreras confirmadas lo antes posible.' });
        out.push({ t: 'h2', v: 'Vía de reclamación' });
        if (v.jur !== 'us') {
          out.push({ t: 'p', v: 'Si nuestra respuesta no te satisface, puedes dirigirte a la autoridad de vigilancia del mercado competente para la Directiva (UE) 2019/882 en tu país; en España, según el sector, a las autoridades de consumo.' });
        }
        if (v.jur !== 'eu') {
          out.push({ t: 'p', v: 'En Estados Unidos también puedes contactar con el U.S. Department of Justice, ADA Information Line: 800-514-0301 (voz), 833-610-1264 (TTY), o presentar una reclamación en ada.gov.' });
        }
        out.push({ t: 'h2', v: 'Cómo se ha elaborado esta declaración' });
        out.push({ t: 'p', v: 'Esta declaración se elaboró el ' + date + ' por ' + company + ', con un escaneo automático del HTML sobre diez grupos de reglas WCAG 2.1 AA y comprobaciones manuales posteriores con teclado, zoom y lector de pantalla. Las pruebas automáticas cubren solo una parte de WCAG; las manuales quedan registradas en nuestro registro interno de auditoría, disponible si lo solicitas.' });
        out.push({ t: 'h2', v: 'Revisión' });
        out.push({ t: 'p', v: 'Esta declaración se revisa al menos una vez al año y siempre que el sitio cambie de forma sustancial. La próxima revisión vence antes del ' + next + '.' });
        return out;
      }
    }
  };

  function safe(v) {
    return String(v == null ? '' : v).replace(/[<>]/g, '').replace(/&/g, '&amp;');
  }

  /* ---------------- sample documents ---------------- */
  var SAMPLE_BAD = [
    '<!doctype html>',
    '<html>',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no">',
    '</head>',
    '<body>',
    '<div class="top"><a href="/"><img src="logo.png"></a><a href="/cart"><svg width="20" height="20" aria-hidden="true"><path d="M2 2h16v16H2z"/></svg></a></div>',
    '<nav><a href="/shop">Shop</a><a href="/sale">Sale</a></nav>',
    '<h1>Winter sale</h1>',
    '<h3>New arrivals</h3>',
    '<img src="hero.jpg">',
    '<div id="promo">Extra 10% off with code WINTER</div>',
    '<div id="promo">Free returns until 31 January</div>',
    '<h2>Our bestsellers</h2>',
    '<img src="shoe.jpg"><a href="/product/1">Buy now</a>',
    '<form action="/subscribe" method="post">',
    '<input type="email" name="email" placeholder="Email address">',
    '<button type="submit">Subscribe</button>',
    '</form>',
    '<iframe src="https://maps.example.com/embed?q=berlin"></iframe>',
    '<footer><a href="/terms">Terms</a></footer>',
    '</body>',
    '</html>'
  ].join('\n');

  var SAMPLE_GOOD = [
    '<!doctype html>',
    '<html lang="en">',
    '<head>',
    '<meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<title>Nordwind — winter sale on boots and coats</title>',
    '</head>',
    '<body>',
    '<a class="skip-link" href="#main">Skip to main content</a>',
    '<header>',
    '<a href="/" aria-label="Nordwind home"><img src="logo.png" alt="Nordwind"></a>',
    '<a href="/cart" aria-label="Cart, 2 items"><svg width="20" height="20" aria-hidden="true" focusable="false"><path d="M2 2h16v16H2z"/></svg></a>',
    '<nav aria-label="Main"><a href="/shop">Shop</a><a href="/sale">Sale</a></nav>',
    '</header>',
    '<main id="main">',
    '<h1>Winter sale</h1>',
    '<h2>New arrivals</h2>',
    '<img src="hero.jpg" alt="Model wearing the Nordwind parka in navy, outside a shop in the snow">',
    '<div id="promo-code">Extra 10% off with code WINTER</div>',
    '<div id="promo-returns">Free returns until 31 January</div>',
    '<h2>Our bestsellers</h2>',
    '<a href="/product/1"><img src="shoe.jpg" alt="Nordwind trail shoe, side view, grey and orange"></a>',
    '<a href="/product/1">Buy the trail shoe</a>',
    '<form action="/subscribe" method="post">',
    '<label for="newsletter-865">Email address</label>',
    '<input id="newsletter-865" type="email" name="email" autocomplete="email">',
    '<button type="submit">Subscribe</button>',
    '</form>',
    '<iframe src="https://maps.example.com/embed?q=berlin" title="Map: Nordwind store, Torstrasse 12, Berlin"></iframe>',
    '</main>',
    '<footer><a href="/terms">Terms</a></footer>',
    '</body>',
    '</html>'
  ].join('\n');

  var lang = 'en';
  var state = { scan: null, out: 'html', statement: null };

  function pickLang() {
    try {
      var q = (location.search.match(/[?&]lang=(en|de|fr|es)/i) || [])[1];
      if (q) { return q.toLowerCase(); }
      var saved = localStorage.getItem('eaa-ada-lang');
      if (saved && T[saved]) { return saved; }
    } catch (e) {}
    var n = (navigator.language || 'en').slice(0, 2).toLowerCase();
    return T[n] ? n : 'en';
  }

  function applyLang(next) {
    lang = next;
    var t = T[lang];
    document.documentElement.lang = lang;
    document.body.setAttribute('data-lang', lang);
    document.title = t.title;
    var md = document.querySelector('meta[name="description"]');
    if (md) { md.setAttribute('content', t.desc); }
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var k = nodes[i].getAttribute('data-i18n');
      if (t[k] != null) { nodes[i].innerHTML = t[k]; }
    }
    var sw = document.querySelectorAll('[data-setlang]');
    for (var j = 0; j < sw.length; j++) {
      sw[j].setAttribute('aria-pressed', sw[j].getAttribute('data-setlang') === lang ? 'true' : 'false');
    }
    var sk = document.querySelector('.skip-link');
    if (sk) { sk.textContent = t.skip; }
    try { localStorage.setItem('eaa-ada-lang', lang); } catch (e) {}
    renderScan();
    if (state.statement) { buildStatement(); }
    else {
      var pre = $('stPre');
      if (pre) { pre.textContent = t.stEmpty; pre.className = 'is-empty'; }
    }
  }

  /* ---------------- scan engine ---------------- */
  function accName(doc, el) {
    var al = el.getAttribute('aria-label');
    if (al && al.trim()) { return al.trim(); }
    var lb = el.getAttribute('aria-labelledby');
    if (lb) {
      var txt = lb.split(/\s+/).map(function (id) {
        var n = doc.getElementById(id);
        return n ? n.textContent.trim() : '';
      }).join(' ').trim();
      if (txt) { return txt; }
    }
    var own = (el.textContent || '').replace(/\s+/g, ' ').trim();
    if (own) { return own; }
    var img = el.querySelector('img[alt]');
    if (img && img.getAttribute('alt').trim()) { return img.getAttribute('alt').trim(); }
    var svgT = el.querySelector('svg title');
    if (svgT && svgT.textContent.trim()) { return svgT.textContent.trim(); }
    var tag = (el.tagName || '').toLowerCase();
    if (tag === 'input') {
      var v = el.getAttribute('value');
      if (v && v.trim()) { return v.trim(); }
      var altI = el.getAttribute('alt');
      if (altI && altI.trim()) { return altI.trim(); }
    }
    return '';
  }

  function labelFor(doc, el) {
    if (el.getAttribute('aria-label') || el.getAttribute('aria-labelledby')) { return 'aria'; }
    var id = el.getAttribute('id');
    if (id) {
      var esc2 = String(id).replace(/["\\]/g, '\\$&');
      try { if (doc.querySelector('label[for="' + esc2 + '"]')) { return 'for'; } } catch (e) {}
    }
    var p = el.parentNode, hops = 0;
    while (p && hops < 4) {
      if (p.tagName && p.tagName.toLowerCase() === 'label') { return 'wrap'; }
      p = p.parentNode; hops++;
    }
    if (el.getAttribute('title')) { return 'title'; }
    if (el.getAttribute('placeholder')) { return 'placeholder'; }
    return '';
  }

  function tagOf(el) {
    return clip(el.outerHTML, 200);
  }

  function scanHtml(raw) {
    var doc;
    try { doc = new DOMParser().parseFromString(raw, 'text/html'); }
    catch (e) { return { error: true }; }
    var hasDoc = /<\s*html[\s>]/i.test(raw) || /<!doctype/i.test(raw);
    var body = doc.body || doc.documentElement;
    function all(sel, root) {
      try { return Array.prototype.slice.call((root || body).querySelectorAll(sel)); }
      catch (e) { return []; }
    }
    var rows = [];
    function push(id, sev, items) {
      if (items && items.length) { rows.push({ id: id, sev: sev, items: items }); }
    }

    /* 1 — html lang */
    if (hasDoc) {
      var langAttr = (doc.documentElement.getAttribute('lang') || '').trim();
      if (!langAttr) {
        var m0 = raw.match(/<html[^>]*>/i); var bits = m0 ? m0[0] : raw.replace(/^\s+/, '').slice(0, 120);
        push('c1', 'critical', [{
          html: clip(bits, 180),
          fix: '<html lang="en">',
          note: ''
        }]);
      }
    }

    /* 2 — img alt */
    var imgs = all('img').filter(function (im) { return !im.hasAttribute('alt'); });
    push('c2', 'critical', imgs.slice(0, 4).map(function (im) {
      var src = im.getAttribute('src') || '';
      var inLink = im.closest ? !!im.closest('a') : false;
      return {
        html: tagOf(im),
        fix: '<img alt="' + (inLink ? 'What the link opens — the shoe product page' : 'Describe what this image shows') + '" src="' + esc(src) + '">',
        note: inLink ? T[lang].c2link : ''
      };
    }).concat(imgs.length > 4 ? [{ more: imgs.length - 4 }] : []));

    /* 3 — accessible name */
    var named = all('a[href], button, [role="button"], input[type="submit"], input[type="button"], input[type="image"]');
    var nameless = named.filter(function (el) { return !accName(doc, el); });
    push('c3', 'critical', nameless.slice(0, 4).map(function (el) {
      var t = el.tagName.toLowerCase();
      var attr = t === 'a' ? 'href' : 'type';
      return {
        html: tagOf(el),
        fix: t === 'a'
          ? '<a href="' + esc(el.getAttribute('href') || '/cart') + '" aria-label="Shopping cart, 2 items">…</a>'
          : '<button type="button" aria-label="Close the dialog">…</button>',
        note: ''
      };
    }).concat(nameless.length > 4 ? [{ more: nameless.length - 4 }] : []));

    /* 4 — form labels */
    var fields = all('input, select, textarea').filter(function (el) {
      var t = (el.getAttribute('type') || '').toLowerCase();
      return ['hidden', 'submit', 'button', 'reset', 'image'].indexOf(t) === -1;
    });
    var unlabelled = fields.filter(function (el) { return labelFor(doc, el) === '' || labelFor(doc, el) === 'placeholder'; });
    push('c4', 'critical', unlabelled.slice(0, 4).map(function (el) {
      var id = el.getAttribute('id');
      if (id) {
        return {
          html: tagOf(el),
          fix: '<label for="' + esc(id) + '">Email address</label>\n' + clip(el.outerHTML, 120),
          note: T[lang].c4place
        };
      }
      var newId = (el.getAttribute('name') || 'field').replace(/[^a-z0-9_-]/gi, '-').toLowerCase() + '-1';
      return {
        html: tagOf(el),
        fix: '<label for="' + esc(newId) + '">Email address</label>\n' + clip(el.outerHTML, 120).replace(/^<input/i, '<input id="' + esc(newId) + '"'),
        note: T[lang].c4place
      };
    }).concat(unlabelled.length > 4 ? [{ more: unlabelled.length - 4 }] : []));

    /* 5 — iframe title */
    var frames = all('iframe').filter(function (fr) { return !(fr.getAttribute('title') || '').trim(); });
    push('c5', 'major', frames.slice(0, 3).map(function (fr) {
      return {
        html: tagOf(fr),
        fix: '<iframe src="' + esc(fr.getAttribute('src') || '') + '" title="Map: store location, Torstrasse 12, Berlin"></iframe>',
        note: ''
      };
    }));

    /* 6 — heading order */
    var heads = all('h1,h2,h3,h4,h5,h6');
    var jumps = [], prev = 0, h1 = 0;
    heads.forEach(function (h) {
      var lvl = parseInt(h.tagName.charAt(1), 10);
      if (lvl === 1) { h1++; }
      if (prev && lvl - prev > 1) { jumps.push({ el: h, from: prev, to: lvl }); }
      prev = lvl;
    });
    var headItems = jumps.slice(0, 3).map(function (j) {
      return {
        html: tagOf(j.el),
        fix: '<h' + (j.from + 1) + '>…</h' + (j.from + 1) + '>   <!-- then h' + (j.from + 2) + ', or drop to body text -->',
        note: fmt(T[lang].c6note, { from: j.from, to: j.to, next: j.from + 1 })
      };
    });
    if (!h1 && heads.length) {
      headItems.push({ html: '<h' + heads[0].tagName.charAt(1) + '>…</h' + heads[0].tagName.charAt(1) + '>', fix: '<h1>One h1 that names the page</h1>', note: T[lang].c6h1 });
    }
    if (headItems.length) { rows.push({ id: 'c6', sev: 'major', items: headItems }); }

    /* 7 — duplicate ids */
    var ids = {}, dupes = {};
    all('[id]').forEach(function (el) {
      var v = el.getAttribute('id');
      if (!v) { return; }
      ids[v] = (ids[v] || 0) + 1;
      if (ids[v] === 2) { dupes[v] = el; }
    });
    var dupeKeys = Object.keys(dupes);
    push('c7', 'major', dupeKeys.slice(0, 4).map(function (k) {
      return {
        html: tagOf(dupes[k]),
        fix: '<div id="' + esc(k) + '-b">   <!-- and update any label for / aria-labelledby that pointed here -->',
        note: fmt(T[lang].c7note, { id: esc(k) })
      };
    }));

    /* 8 — zoom */
    if (hasDoc) {
      var vp = doc.querySelector('meta[name="viewport"]');
      var content = vp ? (vp.getAttribute('content') || '') : '';
      var blocked = /user-scalable\s*=\s*(no|0)/i.test(content) || /maximum-scale\s*=\s*(1(\.0+)?|0?\.\d+)/i.test(content);
      if (blocked) {
        push('c8', 'critical', [{
          html: '<meta name="viewport" content="' + esc(content) + '">',
          fix: '<meta name="viewport" content="width=device-width, initial-scale=1">',
          note: ''
        }]);
      }
    }

    /* 9 — title */
    if (hasDoc) {
      var title = (doc.title || '').trim();
      if (!title) {
        push('c9', 'major', [{ html: '<head> … no <title> … </head>', fix: '<title>Nordwind — winter boots and coats, Berlin</title>', note: '' }]);
      }
    }

    /* 10 — landmarks */
    var hasMain = !!(doc.querySelector('main, [role="main"]'));
    var hasNav = !!(doc.querySelector('nav, [role="navigation"]'));
    var skipLink = all('a[href^="#"]').some(function (a) {
      return /skip|zum inhalt|aller au contenu|saltar/i.test((a.textContent || '') + ' ' + (a.getAttribute('aria-label') || ''));
    });
    var landItems = [];
    if (!hasMain) {
      landItems.push({
        html: '<body>\n  <header>…</header>\n  <div class="content">…</div>\n</body>',
        fix: '<a class="skip-link" href="#main">Skip to main content</a>\n<header>…</header>\n<main id="main">…</main>',
        note: T[lang].c10main
      });
    }
    if (!hasNav) {
      landItems.push({ html: '<div class="menu">…</div>', fix: '<nav aria-label="Main">…</nav>', note: T[lang].c10nav });
    }
    if (hasMain && !skipLink) {
      landItems.push({ html: '<main id="main">…</main>', fix: '<a class="skip-link" href="#main">Skip to main content</a>', note: T[lang].c10skip });
    }
    if (landItems.length) { rows.push({ id: 'c10', sev: hasMain ? 'minor' : 'major', items: landItems }); }

    /* score */
    var weights = { critical: 10, major: 7, minor: 3 };
    var penalty = 0, counts = { critical: 0, major: 0, minor: 0 };
    rows.forEach(function (r) {
      var n = r.items.filter(function (x) { return !x.more; }).length;
      var extra = r.items.some(function (x) { return x.more; });
      var p = weights[r.sev] + (extra ? 3 : 0);
      penalty += Math.min(22, p);
      counts[r.sev] += n + (extra ? 12 : 0);
    });
    var score = Math.max(0, Math.min(100, 100 - Math.round(penalty)));

    return {
      rows: rows,
      score: score,
      counts: counts,
      fragment: !hasDoc,
      headingCount: heads.length,
      elementCount: all('*').length
    };
  }

  function band(score) {
    if (!state.scan || !state.scan.rows.length) { return 'good'; }
    if (score < 40) { return 'bad'; }
    if (score < 70) { return 'warn'; }
    if (score < 90) { return 'warn'; }
    return 'good';
  }

  function renderScan() {
    var t = T[lang];
    var ring = $('scoreRing'), num = $('scoreNum'), verdict = $('verdict'), sub = $('verdictSub'),
        pill = $('verdictPill'), countsEl = $('sevCounts'), found = $('findings'), live = $('live');
    if (!ring) { return; }
    var s = state.scan;
    if (!s) {
      num.textContent = '—';
      verdict.textContent = t.resEmpty;
      sub.textContent = t.resEmptySub;
      pill.hidden = true;
      countsEl.hidden = true;
      found.innerHTML = '';
      ring.style.background = 'conic-gradient(var(--line) 0deg, var(--line) 360deg)';
      ring.setAttribute('aria-label', t.resEmpty);
      return;
    }
    var b = s.score >= 90 ? 4 : (s.score >= 70 ? 3 : (s.score >= 40 ? 2 : 1));
    var label = b === 4 ? t.band4 : (b === 3 ? t.band3 : (b === 2 ? t.band2 : t.band1));
    var subLabel = b === 4 ? t.band4sub : (b === 3 ? t.band3sub : (b === 2 ? t.band2sub : t.band1sub));
    var color = b === 4 ? 'var(--mint)' : (b >= 2 ? 'var(--amber)' : 'var(--coral)');

    num.textContent = String(s.score);
    ring.style.background = 'conic-gradient(' + color + ' ' + (s.score * 3.6) + 'deg, var(--line) ' + (s.score * 3.6) + 'deg)';
    ring.setAttribute('aria-label', fmt(t.scoreAria, { n: s.score }));
    verdict.textContent = label;
    var total = s.rows.reduce(function (a, r) { return a + r.items.filter(function (x) { return !x.more; }).length + (r.items.some(function (x) { return x.more; }) ? 12 : 0); }, 0);
    sub.textContent = s.rows.length
      ? fmt(total === 1 ? t.sCount1 : t.sCount, { n: total, k: s.rows.length }) + ' · ' + subLabel
      : (t.noIssues + ' ' + subLabel);
    pill.hidden = true;

    countsEl.hidden = false;
    countsEl.innerHTML =
      '<span class="sev critical">' + t.sevCritical + ' · ' + s.counts.critical + '</span>' +
      '<span class="sev major">' + t.sevMajor + ' · ' + s.counts.major + '</span>' +
      '<span class="sev minor">' + t.sevMinor + ' · ' + s.counts.minor + '</span>' +
      (s.fragment ? '<span class="sev">' + t.fragNote + '</span>' : '');

    found.innerHTML = s.rows.map(function (r) {
      var title = t[r.id + 't'], why = t[r.id + 'w'];
      var sevLabel = r.sev === 'critical' ? t.sevCritical : (r.sev === 'major' ? t.sevMajor : t.sevMinor);
      var items = r.items.map(function (it) {
        if (it.more) {
          return '<p class="f-more">' + fmt(t.moreOf, { n: it.more }) + '</p>';
        }
        return '<div class="f-el">' + esc(it.html) + '</div>' +
          '<div class="f-fix"><div class="f-fix-h"><span>' + t.fix + '</span>' +
          '<button type="button" class="f-copy" data-fix="' + esc(it.fix) + '">' + t.copyFix + '</button></div>' +
          '<pre>' + esc(it.fix) + '</pre>' + (it.note ? '<p class="f-more">' + it.note + '</p>' : '') + '</div>';
      }).join('');
      return '<article class="finding" data-sev="' + r.sev + '">' +
        '<div class="f-head"><span class="f-num">' + r.id.slice(1) + '</span><span class="f-title">' + title + '</span>' +
        '<span class="f-badge ' + r.sev + '">' + sevLabel + '</span>' +
        '<span class="f-sc">WCAG 2.1 ' + scOf(r.id) + '</span></div>' +
        '<p class="f-why">' + why + '</p>' + items + '</article>';
    }).join('');

    if (live) {
      live.textContent = fmt(t.scoreAria, { n: s.score }) + ' — ' + label;
    }
  }

  function scOf(id) {
    return {
      c1: 'SC 3.1.1', c2: 'SC 1.1.1', c3: 'SC 2.4.4 / 4.1.2', c4: 'SC 3.3.2 / 1.3.1',
      c5: 'SC 4.1.2 / 2.4.1', c6: 'SC 1.3.1 / 2.4.6', c7: 'SC 4.1.1', c8: 'SC 1.4.4',
      c9: 'SC 2.4.2', c10: 'SC 2.4.1 / 1.3.1'
    }[id] || '';
  }

  /* ---------------- statement ---------------- */
  function stVal(id) {
    var el = $(id);
    return el ? String(el.value || '').trim() : '';
  }

  function buildStatement() {
    var s = ST[lang];
    var v = {
      company: stVal('stCompany') || '[Company name]',
      site: stVal('stSite') || '[website address]',
      email: stVal('stEmail') || '[email address]',
      phone: stVal('stPhone'),
      standard: stVal('stStandard') || 'WCAG 2.1 AA',
      level: stVal('stLevel') || 'partial',
      jur: stVal('stJur') || 'eu',
      limit: stVal('stLimit'),
      date: stVal('stDate') || new Date().toISOString().slice(0, 10)
    };
    if (/^https?:\/\//i.test(v.site)) { v.siteShort = v.site.replace(/^https?:\/\//i, ''); }
    else if (v.site !== '[website address]') { v.siteShort = v.site; }
    else { v.siteShort = v.site; }

    var blocks = s.build(v);
    var html = renderStHtml(blocks, v, s);
    var text = renderStText(blocks, s);
    state.statement = { html: html, text: text, values: v };
    showStatement();
    var warn = $('stWarn');
    if (warn) {
      warn.textContent = (v.company === '[Company name]' || v.site === '[website address]') ? T[lang].stFill : T[lang].stWarn;
    }
  }

  function renderStHtml(blocks, v, s) {
    var body = blocks.map(function (b) {
      if (b.t === 'h1') { return '<h1>' + b.v + '</h1>'; }
      if (b.t === 'h2') { return '<h2>' + b.v + '</h2>'; }
      if (b.t === 'ul') {
        return '<ul>' + b.v.map(function (li) { return '<li>' + li + '</li>'; }).join('') + '</ul>';
      }
      return '<p>' + b.v + '</p>';
    }).join('\n');
    return '<!DOCTYPE html>\n<html lang="' + esc(lang) + '">\n<head>\n<meta charset="utf-8">\n' +
      '<meta name="viewport" content="width=device-width, initial-scale=1">\n' +
      '<title>' + esc(s.pageTitle) + ' — ' + esc(v.siteShort) + '</title>\n' +
      '<style>\nbody{font-family:system-ui,-apple-system,"Segoe UI",Arial,sans-serif;max-width:760px;margin:0 auto;padding:32px 20px 64px;line-height:1.65;color:#111;background:#fff}\nh1{font-size:1.7rem;line-height:1.2}\nh2{font-size:1.15rem;margin-top:2rem}\na{color:#0b47c4}\nul{padding-left:1.2rem}\n</style>\n</head>\n<body>\n' +
      body + '\n</body>\n</html>';
  }

  function renderStText(blocks, s) {
    return blocks.map(function (b) {
      if (b.t === 'h1') { return b.v + '\n' + '='.repeat(Math.min(60, b.v.length)); }
      if (b.t === 'h2') { return '\n' + b.v + '\n' + '-'.repeat(Math.min(60, b.v.length)); }
      if (b.t === 'ul') { return b.v.map(function (li) { return '  - ' + li; }).join('\n'); }
      return b.v;
    }).join('\n\n').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\n{3,}/g, '\n\n');
  }

  function showStatement() {
    var pre = $('stPre');
    if (!pre || !state.statement) { return; }
    pre.textContent = state.out === 'html' ? state.statement.html : state.statement.text;
    pre.className = '';
    var tabs = document.querySelectorAll('[data-out]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].setAttribute('aria-pressed', tabs[i].getAttribute('data-out') === state.out ? 'true' : 'false');
    }
  }

  /* ---------------- bind ---------------- */
  function bind() {
    $('btnScan').addEventListener('click', function () {
      var raw = $('htmlInput').value;
      if (!raw.trim()) {
        $('htmlInput').focus();
        var live = $('live');
        if (live) { live.textContent = T[lang].scanEmpty; }
        return;
      }
      state.scan = scanHtml(raw);
      renderScan();
    });

    $('btnClear').addEventListener('click', function () {
      $('htmlInput').value = '';
      state.scan = null;
      renderScan();
      $('htmlInput').focus();
    });

    $('btnSampleBad').addEventListener('click', function () {
      $('htmlInput').value = SAMPLE_BAD;
      state.scan = scanHtml(SAMPLE_BAD);
      renderScan();
    });

    $('btnSampleGood').addEventListener('click', function () {
      $('htmlInput').value = SAMPLE_GOOD;
      state.scan = scanHtml(SAMPLE_GOOD);
      renderScan();
    });

    $('btnGen').addEventListener('click', function () {
      if (!$('stDate').value) { $('stDate').value = new Date().toISOString().slice(0, 10); }
      buildStatement();
    });

    $('btnStClear').addEventListener('click', function () {
      ['stCompany', 'stSite', 'stEmail', 'stPhone', 'stLimit'].forEach(function (id) { $(id).value = ''; });
      $('stDate').value = new Date().toISOString().slice(0, 10);
      state.statement = null;
      $('stPre').textContent = T[lang].stEmpty;
      $('stPre').className = 'is-empty';
      var warn = $('stWarn');
      if (warn) { warn.textContent = T[lang].stWarn; }
    });

    document.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('.f-copy') : null;
      if (b) {
        var txt = b.getAttribute('data-fix') || '';
        var done = function (ok) {
          b.textContent = ok ? T[lang].copiedFix : T[lang].copyFix;
          setTimeout(function () { b.textContent = T[lang].copyFix; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
        } else {
          var ta = document.createElement('textarea');
          ta.value = txt; document.body.appendChild(ta); ta.select();
          try { done(document.execCommand('copy')); } catch (e) { done(false); }
          document.body.removeChild(ta);
        }
      }
    });

    var tabs = document.querySelectorAll('[data-out]');
    for (var i = 0; i < tabs.length; i++) {
      tabs[i].addEventListener('click', function () {
        state.out = this.getAttribute('data-out');
        showStatement();
      });
    }

    $('btnStCopy').addEventListener('click', function () {
      if (!state.statement) { return; }
      var txt = state.out === 'html' ? state.statement.html : state.statement.text;
      var b = $('btnStCopy');
      var done = function (ok) {
        b.textContent = ok ? T[lang].stCopied : T[lang].btnStCopy;
        setTimeout(function () { b.textContent = T[lang].btnStCopy; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt; document.body.appendChild(ta); ta.select();
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
        document.body.removeChild(ta);
      }
    });

    $('btnStDownload').addEventListener('click', function () {
      if (!state.statement) { return; }
      var blob = new Blob([state.statement.html], { type: 'text/html;charset=utf-8' });
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'accessibility-statement-' + lang + '.html';
      document.body.appendChild(a); a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); document.body.removeChild(a); }, 400);
    });

    $('btnStPrint').addEventListener('click', function () {
      if (!state.statement) { return; }
      var fr = document.createElement('iframe');
      fr.style.position = 'fixed'; fr.style.right = '0'; fr.style.bottom = '0';
      fr.style.width = '0'; fr.style.height = '0'; fr.style.border = '0';
      document.body.appendChild(fr);
      fr.srcdoc = state.statement.html;
      fr.onload = function () {
        try { fr.contentWindow.focus(); fr.contentWindow.print(); } catch (e) {}
        setTimeout(function () { if (fr.parentNode) { fr.parentNode.removeChild(fr); } }, 4000);
      };
    });

    var sw = document.querySelectorAll('[data-setlang]');
    for (var j = 0; j < sw.length; j++) {
      sw[j].addEventListener('click', function () { applyLang(this.getAttribute('data-setlang')); });
    }
    var tt = document.querySelector('.theme-toggle');
    if (tt) {
      tt.addEventListener('click', function () {
        var cur = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', cur);
        try { localStorage.setItem('b2b-theme', cur); } catch (e) {}
      });
    }

    var d = $('stDate');
    if (d) { d.value = new Date().toISOString().slice(0, 10); }
    var k = $('kitLink');
    if (k) { k.href = KIT_URL; }
  }

  bind();
  applyLang(pickLang());
})();
