/* EU AI Act Article 50 checker — self-assessment + notice preview.
   Runs entirely in the browser; no input leaves the page. */
(function () {
  'use strict';

  var KIT_URL = 'https://7118239603124.gumroad.com/l/eu-ai-act-article-50-kit';

  var T = {
    en: {
      title: 'EU AI Act Article 50 Checker — 3-minute AI disclosure self-assessment | B2B Calc Lab',
      desc: 'A three-minute self-check: which EU AI Act transparency duties apply to your chatbot or AI content, what the 2 December 2026 deadline changed, and a free disclosure notice in EN/DE/FR/ES.',
      skip: 'Skip to the self-assessment', navCalc: 'B2B calculators', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'All tools',
      eyebrow: 'EU AI Act · Article 50 transparency · Article 4 AI literacy',
      h1a: 'The marking grace is over.', h1b: 'Is your AI disclosure in place?',
      sub: 'A three-minute self-check. See which transparency duties apply to your chatbot, voice agent or AI-generated content, what the 2 December 2026 deadline changed, and get one ready-to-paste disclosure notice free — in English, German, French or Spanish.',
      meta1: 'Runs in your browser · nothing is uploaded', meta2: 'Article 50(1)–(5) · Article 4 · Digital Omnibus 2026/1744', meta3: 'Free · no sign-up',
      quizTitle: 'Your AI setup', quizSub: 'Change any answer and the result updates. Nothing is sent anywhere.',
      q1: '1. Are you established in the EU, or is your product used in the EU?', q1a: 'Yes — EU customers or users', q1b: 'Not yet, but planned within 12 months', q1c: 'No — no EU users', q1n: 'Article 2 applies to providers outside the EU whose AI output is used in the EU.',
      q2: '2. What is your role?', q2a: 'Both — we build our own and use third-party AI', q2b: 'Provider — we build or white-label the AI system', q2c: 'Deployer — we only use third-party AI tools',
      q3: '3. What do you use AI for?', q3n: 'Pick all that apply.',
      uChat: 'Customer-facing chatbot or voice agent', uContent: 'AI-generated images, video, audio or text we publish', uDeepfake: 'Deepfakes or synthetic people/voices', uEmotion: 'Emotion recognition or biometric categorisation', uPubtext: 'AI-assisted articles on public-interest topics', uInternal: 'Internal staff use only (ChatGPT, Copilot)',
      q4: '4. When was the generative system placed on the market?', q4a: 'Before 2 August 2026', q4b: 'After 2 August 2026, or not launched yet', q4c: 'No generative system', q4n: 'This decides whether the Article 50(2) grace to 2 December 2026 applied to you.',
      q5: '5. Does a user know, before the first message or word, that it is AI?', q5a: 'Yes — a notice is shown or spoken at the start', q5b: 'Not shown, but it is obvious', q5c: 'No, or only in the footer / terms',
      q6: '6. Is your AI content labelled and machine-marked?', q6a: 'Yes — visible label and machine-readable mark', q6b: 'Visible label only (caption or watermark)', q6c: 'No label, or marks get stripped on export', q6d: 'Not applicable — we publish no AI content',
      q7: '7. Any high-risk use? (recruitment, credit, education, essential services, biometrics)', q7a: 'No', q7b: 'Not sure', q7c: 'Yes — Annex III area', q7n: 'High-risk Annex III rules now apply from 2 December 2027.',
      q8: '8. Do staff get AI literacy training, with a record?', q8a: 'Yes — trained and recorded', q8b: 'Planned, not done yet', q8c: 'No',
      q9: '9. For AI-assisted public-interest articles: does a named person hold editorial responsibility and review each text before publication?', q9a: 'Yes — a named editor reviews the text and is responsible for it', q9b: 'No — the AI text goes out without human editorial review', q9n: 'Article 50(4) does not apply where an AI output has undergone human review or editorial control and a natural or legal person holds editorial responsibility for the publication.',
      btnReset: 'Reset', btnPrint: 'Print / save result',
      resLabel: 'Your result', penTitle: 'Fine exposure', snipTitle: 'Your free disclosure notice', copy: 'Copy', copied: 'Copied',
      ctaTitle: 'The full kit: 32 notices, records and an inventory', ctaBody: 'All four languages, every notice type (chat, voice, image, video, deepfake, emotion recognition, public-interest text), the Article 4 training record, a 24-column inventory and a 22-point checklist.', ctaBtn: 'Get the $19 kit', ctaNote: 'Instant download · 30-day money-back guarantee',
      disclaimer: 'This is a preparation self-assessment and drafting aid, not legal advice. Article 50 is enforced by national market surveillance authorities and its interpretation is still developing. Have your own counsel review any notice before you publish it.',
      p1h: 'What changed on 2 December 2026',
      p1a: 'Article 50 of the AI Act has applied since 2 August 2026. The Commission gave one last transition: providers of generative AI systems <em>already on the market before 2 August 2026</em> had until 2 December 2026 to make their outputs machine-readable and detectable. Regulation (EU) 2026/1744, the Digital Omnibus on AI, inserted that date as Article 111(4). It has now passed.',
      p1b: 'That transition never covered a system placed on the market on or after 2 August 2026: for those, Article 50(2) applied from 2 August 2026, or from the day the system was placed on the market. So from today there is no remaining transition for AI content marking, and chatbot disclosure has been enforceable for four months. Enforcement sits with national market surveillance authorities, with a limited role for the AI Office. The ceiling for transparency breaches is <strong>€15 million or 3 % of worldwide annual turnover</strong>, whichever is higher (Article 99(4)(g)); SMEs and start-ups pay the lower of the two (Article 99(6)).',
      p2h: 'Who is caught by Article 50',
      p2a: 'Two roles carry different duties. A <strong>provider</strong> develops an AI system, or has it developed, and places it on the market or puts it into service under its own name — that includes a company that white-labels a vendor’s model as its own assistant. A <strong>deployer</strong> uses an AI system under its own authority.',
      p2b: 'The trap is Article 25: put your name or trademark on a third-party system, substantially modify it, or change its intended purpose, and you become the provider — with the provider’s transparency duties. A “Company Assistant” built on an API is the usual example.',
      tArt: 'Article', tWho: 'Who owes it', tReq: 'What it requires', tSince: 'Applies since', tProvider: 'Provider', tDeployer: 'Deployer', tBoth: 'Both',
      r501: 'Tell people they are interacting with an AI system, unless it is obvious.', r502: 'Mark AI-generated audio, image, video and text in a machine-readable format and make it detectable.', r503: 'Inform people exposed to emotion recognition or biometric categorisation.', r504: 'Disclose deepfakes, and AI text on public-interest matters without human editorial control.', r505: 'Present it clearly and distinguishably, at the latest at the first interaction or exposure.', r4: 'Ensure a sufficient level of AI literacy among staff who deal with AI.',
      d802: '2 Aug 2026', d802b: '2 Aug 2026 · 2 Dec 2026 only for systems placed on the market before 2 Aug 2026', d202: '2 Feb 2025',
      p3h: 'What “marked and detectable” actually means',
      p3a: 'Two elements, both required. The output must carry a machine-readable mark, and a detection tool must be available to the people exposed to the content. A watermark nobody can check, or a visible caption with no mark behind it, is not compliance. The Commission accepts C2PA-style provenance metadata, watermarking, fingerprints, logging or a combination — provided the result is effective, interoperable, robust and reliable to the state of the art.',
      p3b: 'If you buy the tool, marking is the vendor’s duty — but you must not strip it. CMS plugins, video encoders and thumbnail pipelines are where metadata usually disappears. Test one file end to end, keep the before/after comparison, and ask the vendor for a written statement you can keep.',
      p4h: 'Article 4 in one paragraph',
      p4a: 'Providers and deployers must take measures so that staff dealing with AI on their behalf have a sufficient level of AI literacy. There is no prescribed curriculum and no certificate: what an authority asks for is evidence — who was trained, on what, by whom, and when. A 45-minute recorded session per role, repeated when a tool changes, with a dated attendance record, is a defensible programme for a small company.',
      p5h: 'How to use the result',
      p5a: '<strong>List every AI system</strong> you use or ship, with the date it was placed on the market.',
      p5b: '<strong>Paste the matching notice</strong> where the person actually sees it: first screen of the chat, image caption, first line of the article.',
      p5c: '<strong>Screenshot it on the day it goes live</strong> and keep the screenshot with the date. That is the evidence.',
      p5d: '<strong>Train once and log it.</strong> One row per person per session is enough.',
      p5e: '<strong>Review when a model changes</strong> — not only once a year.',
      p5f: 'The paid kit adds the German, French and Spanish notices for every surface, the training record, the 24-column inventory and the 22-point checklist. The free checker and the kit use the same duty mapping.',
      faqh: 'Questions people ask',
      f1q: 'Is a “This chat is automated” line in the footer enough?', f1a: 'No. Article 50(5) requires the information to be clear and distinguishable, at the latest at the time of the first interaction: the person has to see it before or when they start, not after scrolling to the footer or opening the terms.',
      f2q: 'We only use ChatGPT internally. Are we in scope?', f2a: 'As a deployer, yes — for Article 4 AI literacy, for deepfakes and public-interest text under Article 50(4), and for emotion recognition under 50(3) if you use it. Article 50(1) sits with the provider of the tool, unless you put your own brand on it.',
      f3q: 'Our images come from a tool that adds metadata. Are we done?', f3a: 'Only if the metadata survives your publishing pipeline and a detection tool is available to viewers. Test it: download the image from your live page and check the metadata and the detector. If the CMS strips it, the output is unmarked in practice.',
      f4q: 'Does an AI-written article always need a label?', f4a: 'Article 50(4) covers text published to inform the public on matters of public interest. It does not apply where a human holds editorial responsibility and reviewed the text, nor to standard editing that does not substantially alter the input. Keep the review record either way.',
      f5q: 'What about high-risk systems?', f5a: 'Annex III high-risk rules now apply from 2 December 2027 and Annex I embedded systems from 2 August 2028, after the Digital Omnibus. Transparency duties under Article 50 are separate and already apply.',
      f6q: 'We only provide the model. Do we owe the deepfake label?', f6a: 'No — Article 50(4) puts that disclosure on the deployer who generates or publishes the deepfake, and Article 50(3) puts the emotion-recognition notice there too. A provider owes Article 50(1) and 50(2). The line moves if you also run the system or publish its output: then you are a deployer as well.',
      f7q: 'We only deploy a vendor’s chatbot. Do we owe the Article 50(1) or 50(5) notice?', f7a: 'No. Article 50(1) sits with the provider of the chatbot — your vendor — and Article 50(5) applies to that same disclosure. Ask the vendor for written confirmation that users are told they are talking to AI at the start. The answer changes if you put your own brand on the bot or substantially modify it (Article 25); you still owe Article 4 AI literacy and any Article 50(3) or 50(4) duties for what you use.',
      srch: 'Official sources', relTitle: 'Related free tools',
      rel1: 'B2B cost calculators', rel2: 'Payroll & overtime', rel3: 'Global hiring cost', rel4: 'German calculators', rel5: 'French calculators', rel6: 'Spanish calculators',
      footAbout: 'Free browser tools for the boring, expensive parts of running a business. No upload, no sign-up, no tracking beyond page views.',
      footTools: 'Tools', footPrivacy: 'Privacy', footLegal: 'Legal',
      footDisclaimer: 'Preparation and drafting aid only. Not legal advice. Article 50 is enforced by national authorities and interpretation is still developing.',
      footRights: 'Information only, no liability for decisions taken on it.',

      st: { ok: 'Ready', gap: 'Gap', warn: 'Check', prep: 'Prepare', na: 'Out of scope', info: 'Deployer duty' },
      dead: { since: 'In force since', past: 'Deadline passed', prep: 'Prepare by', now: 'Now', nottrans: 'no transition for systems placed on the market on or after that date', atmarket: 'Due from the day you place it on the market' },
      dates: { a826: '2 Aug 2026', d226: '2 Dec 2026', d227: '2 Dec 2027' },
      ob: {
        lit: { t: 'AI literacy for staff', r: 'Take measures so staff who use AI have a sufficient level of AI literacy, and keep a record.', n: 'A 45-minute session per role, repeated when a tool changes, is enough to start.' },
        chat: { t: 'Tell users they are talking to an AI', r: 'Article 50(1): a person must know, at the latest at the first message, that the assistant is AI — unless it is genuinely obvious.', n: 'A human name and a friendly avatar do not make it obvious.' },
        vendorFollow: { t: 'Follow up with your vendor on the chatbot notice', r: 'The chatbot notice is the provider’s duty: your vendor owes Article 50(1) and, with it, the Article 50(5) timing. Ask them for written confirmation that users are told they are talking to AI at the start — unless your own brand or a substantial modification makes you the provider (Article 25).', n: 'White-label the bot or put your name on it and the notice becomes yours. Keep the vendor’s written answer with your AI inventory.' },
        present: { t: 'Present the notice where it is seen', r: 'Article 50(5): clear, distinguishable and accessible, at the latest at the first interaction or exposure.', n: 'Footer and terms links do not satisfy this.' },
        mark: { t: 'Mark AI content as AI', r: 'Article 50(2): outputs must be marked in a machine-readable format and detectable as AI-generated.', n: 'A visible caption alone is not enough.' },
        markDep: { t: 'Keep your vendor’s marking intact', r: 'Marking is the provider’s duty. Do not strip metadata, and ask for a written statement.', n: 'Test one export path this week.' },
        deep: { t: 'Label deepfakes', r: 'Article 50(4): disclose that the image, audio or video is AI-manipulated.', n: 'Label on the content itself, not only in a description.' },
        pub: { t: 'Disclose AI-assisted public-interest text', r: 'Article 50(4): disclose AI-generated text on matters of public interest unless a human holds editorial responsibility.', n: 'Keep the review record.' },
        emo: { t: 'Inform people exposed to emotion recognition', r: 'Article 50(3): inform every person exposed, at the latest at first exposure.', n: 'On-site sign and on-screen notice; offer an alternative.' },
        high: { t: 'Screen for high-risk use', r: 'Annex III high-risk rules apply from 2 Dec 2027 — recruitment, credit, education, essential services, biometrics.', n: 'Transparency duties still apply today.' },
        inv: { t: 'Keep an AI system inventory', r: 'You cannot evidence a notice for a system you have not listed.', n: 'One row per system is enough to start.' },
        scope: { t: 'Outside EU scope today', r: 'Article 2 applies once your AI output is used in the EU, or you offer services to people in the EU.', n: 'Re-run this when you launch in the EU.' },
        pubExc: { t: 'Public-interest text — editorial-responsibility exception', r: 'Article 50(4) does not apply to this text: a person holds editorial responsibility for the publication and reviewed it.', n: 'Keep the dated review record — that record is how you show the exception applied.' },
        roleDep: { t: 'These notices sit with the deployer, not with you', r: 'As a provider you owe Article 50(1) and 50(2). The Article 50(3) emotion-recognition notice and the Article 50(4) deepfake and public-interest disclosures are owed by the deployer who runs the system.', n: 'If you also operate the system or publish its output yourself, you are a deployer too — answer “Both”.' }
      },
      vd: { gap1: '{n} gap to close', gaps: '{n} gaps to close', check1: '{n} item to check', checks: '{n} items to check', ready: 'No gaps reported', out: 'Outside EU scope today', subGap: '{ok} of {total} duties ready · the rest need action now', subReady: 'You report a notice for every duty that applies. Keep the evidence.', subOut: 'Nothing applies yet — revisit before your first EU user.' },
      pen: { gap: '<strong>Up to €15 million or 3 % of worldwide turnover</strong>Whichever is higher, for a breach of the transparency duties.', ok: '<strong>Up to €15 million or 3 % of worldwide turnover</strong>Whichever is higher, if a duty is breached. You report no gaps — keep the evidence.', out: '<strong>Up to €15 million or 3 % of worldwide turnover</strong>Once EU users are in scope, whichever is higher.', tailPast: ' The Article 50(2) transition for systems placed on the market before 2 August 2026 ended on 2 December 2026.', tailNoTrans: ' No Article 50(2) transition applies to a system placed on the market on or after 2 August 2026: marking was due from 2 August 2026, or from the day you placed it on the market.' },
      exHeading: 'Worked examples', exLead: 'Four answer sets that show both market dates, a provider-only case and a deployer with a third-party chatbot. Each link opens the checker with those answers already filled in.', exAt: 'Placed on the market before 2 Aug 2026', exA: 'Chatbot and AI images live since March 2026. The Article 111(4) transition ran to 2 December 2026 and has passed, so unmarked content is a gap now, not a future one.', exBt: 'Placed on the market after 2 Aug 2026', exB: 'The same company launching the same assistant in September 2026 never had a transition: Article 50(2) applied from 2 August 2026, and the result quotes that date instead of December.', exCt: 'Provider only', exC: 'A team shipping a white-labelled image model. Article 50(1) and 50(2) are theirs; the deepfake disclosure belongs to the customers who deploy it, shown as a deployer duty rather than a gap.', exDt: 'Deployer — third-party chatbot only', exD: 'A company that only deploys its vendor’s customer-facing chatbot and shows no notice yet: Article 50(1) is the provider’s duty, so the result shows a vendor follow-up instead of counting the 50(5) timing as a gap for the deployer.', exOpen: 'Open example',
      snipLabel: { chat: 'Chatbot notice — paste into the first message', content: 'AI image notice — paste into the caption', deep: 'Deepfake notice — on the content', pub: 'Article footer — public-interest text', policy: 'AI use policy — one paragraph', vendor: 'Vendor follow-up — ask for written confirmation' },
      snip: {
        chat: 'You are chatting with an AI assistant, not a human. Replies are generated automatically and may be incomplete or wrong. To reach a person, contact [email / phone].',
        content: 'AI-generated image. Created with [tool] on [date]. Not a photograph of a real event.',
        deep: 'This video has been altered with AI. The face and voice of [person] are synthetic and do not show what they actually said or did.',
        pub: 'This article was drafted with the help of AI and reviewed and edited by [name], [role], who is responsible for its content.',
        policy: 'We use AI systems to [purposes]. Staff who use them receive AI literacy training before first use and whenever a tool changes materially. We tell people when they are interacting with an AI system and label AI-generated content. [Name/role] owns this policy and reviews it annually.',
        vendor: 'Hello, we use [product] as a customer-facing chatbot. Under Article 50(1) of the EU AI Act (Regulation 2024/1689), as the provider you must ensure users are told they are interacting with an AI system, and Article 50(5) requires that information to be clear and distinguishable at the latest at the time of the first interaction. Please confirm in writing that your chatbot displays this notice before the first message, and let us know if that changes.'
      },
      snipMore: 'Deutsch, français and español versions of every notice are in the kit.'
    },

    de: {
      title: 'EU-KI-Verordnung Artikel 50 Check — Selbsttest zur KI-Kennzeichnung in 3 Minuten | B2B Calc Lab',
      desc: 'Ein Selbsttest in drei Minuten: Welche Transparenzpflichten der KI-Verordnung für Chatbot oder KI-Inhalte gelten, was die Frist vom 2. Dezember 2026 geändert hat — und ein kostenloser Hinweistext in EN/DE/FR/ES.',
      skip: 'Zum Selbsttest springen', navCalc: 'B2B-Rechner', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'Alle Tools',
      eyebrow: 'KI-Verordnung · Artikel 50 Transparenz · Artikel 4 KI-Kompetenz',
      h1a: 'Die Kennzeichnungsfrist ist abgelaufen.', h1b: 'Ist Ihr KI-Hinweis schon live?',
      sub: 'Ein Selbsttest in drei Minuten. Sehen Sie, welche Transparenzpflichten für Ihren Chatbot, Sprachassistenten oder Ihre KI-Inhalte gelten, was der 2. Dezember 2026 geändert hat — und erhalten Sie einen fertigen Hinweistext kostenlos, auf Deutsch, Englisch, Französisch oder Spanisch.',
      meta1: 'Läuft im Browser · nichts wird hochgeladen', meta2: 'Artikel 50(1)–(5) · Artikel 4 · Digital Omnibus 2026/1744', meta3: 'Kostenlos · ohne Anmeldung',
      quizTitle: 'Ihr KI-Einsatz', quizSub: 'Jede Änderung aktualisiert das Ergebnis. Nichts wird gesendet.',
      q1: '1. Sind Sie in der EU niedergelassen, oder wird Ihr Produkt in der EU genutzt?', q1a: 'Ja — EU-Kunden oder -Nutzer', q1b: 'Noch nicht, aber in 12 Monaten geplant', q1c: 'Nein — keine EU-Nutzer', q1n: 'Artikel 2 gilt auch für Anbieter außerhalb der EU, wenn die KI-Ausgabe in der EU genutzt wird.',
      q2: '2. Welche Rolle haben Sie?', q2a: 'Beides — eigene Systeme und fremde KI', q2b: 'Anbieter — wir bauen oder labeln das KI-System', q2c: 'Betreiber — wir nutzen nur fremde KI-Tools',
      q3: '3. Wofür nutzen Sie KI?', q3n: 'Mehrfachauswahl möglich.',
      uChat: 'Kunden-Chatbot oder Sprachassistent', uContent: 'KI-Bilder, -Videos, -Audio oder -Texte, die wir veröffentlichen', uDeepfake: 'Deepfakes oder synthetische Personen/Stimmen', uEmotion: 'Emotionserkennung oder biometrische Kategorisierung', uPubtext: 'KI-gestützte Artikel zu Themen von öffentlichem Interesse', uInternal: 'Nur intern (ChatGPT, Copilot)',
      q4: '4. Wann wurde das generative System in Verkehr gebracht?', q4a: 'Vor dem 2. August 2026', q4b: 'Nach dem 2. August 2026 oder noch nicht gestartet', q4c: 'Kein generatives System', q4n: 'Davon hängt ab, ob für Sie die Übergangsfrist nach Artikel 50(2) bis 2. Dezember 2026 galt.',
      q5: '5. Weiß eine Person vor der ersten Nachricht, dass es KI ist?', q5a: 'Ja — ein Hinweis wird am Anfang gezeigt oder gesprochen', q5b: 'Nicht gezeigt, aber offensichtlich', q5c: 'Nein, oder nur im Footer / in den AGB',
      q6: '6. Sind Ihre KI-Inhalte gekennzeichnet und maschinenlesbar markiert?', q6a: 'Ja — sichtbarer Hinweis und maschinenlesbare Markierung', q6b: 'Nur sichtbarer Hinweis (Bildunterschrift oder Wasserzeichen)', q6c: 'Kein Hinweis, oder Markierungen gehen beim Export verloren', q6d: 'Nicht zutreffend — wir veröffentlichen keine KI-Inhalte',
      q7: '7. Hochrisiko-Einsatz? (Personal, Kredit, Bildung, Grundversorgung, Biometrie)', q7a: 'Nein', q7b: 'Nicht sicher', q7c: 'Ja — Anhang-III-Bereich', q7n: 'Die Hochrisiko-Regeln nach Anhang III gelten ab 2. Dezember 2027.',
      q8: '8. Gibt es KI-Kompetenz-Schulungen mit Nachweis?', q8a: 'Ja — geschult und dokumentiert', q8b: 'Geplant, noch nicht erfolgt', q8c: 'Nein',
      q9: '9. Bei KI-gestützten Artikeln zu öffentlichen Themen: Trägt eine namentlich benannte Person die redaktionelle Verantwortung und prüft jeden Text vor der Veröffentlichung?', q9a: 'Ja — eine benannte Redaktion prüft den Text und verantwortet ihn', q9b: 'Nein — der KI-Text geht ohne menschliche redaktionelle Prüfung raus', q9n: 'Artikel 50(4) gilt nicht, wenn eine KI-Ausgabe menschlich geprüft oder redaktionell kontrolliert wurde und eine natürliche oder juristische Person die redaktionelle Verantwortung für die Veröffentlichung trägt.',
      btnReset: 'Zurücksetzen', btnPrint: 'Ergebnis drucken / speichern',
      resLabel: 'Ihr Ergebnis', penTitle: 'Bußgeldrahmen', snipTitle: 'Ihr kostenloser Hinweistext', copy: 'Kopieren', copied: 'Kopiert',
      ctaTitle: 'Das komplette Kit: 32 Hinweise, Nachweise und Inventar', ctaBody: 'Alle vier Sprachen, jeder Hinweistyp (Chat, Sprache, Bild, Video, Deepfake, Emotionserkennung, öffentlicher Text), der Artikel-4-Schulungsnachweis, ein Inventar mit 24 Spalten und eine 22-Punkte-Checkliste.', ctaBtn: 'Kit für 19 $ holen', ctaNote: 'Sofortiger Download · 30 Tage Geld-zurück',
      disclaimer: 'Dies ist ein Vorbereitungs- und Formulierungshilfe-Selbsttest, keine Rechtsberatung. Artikel 50 wird von den nationalen Marktüberwachungsbehörden durchgesetzt; die Auslegung entwickelt sich noch. Lassen Sie jeden Hinweis vor der Veröffentlichung anwaltlich prüfen.',
      p1h: 'Was sich am 2. Dezember 2026 geändert hat',
      p1a: 'Artikel 50 der KI-Verordnung gilt seit dem 2. August 2026. Die Kommission räumte eine letzte Übergangsfrist ein: Anbieter generativer KI-Systeme, die <em>bereits vor dem 2. August 2026 in Verkehr waren</em>, hatten bis zum 2. Dezember 2026 Zeit, ihre Ausgaben maschinenlesbar und erkennbar zu machen. Die Verordnung (EU) 2026/1744 (Digital Omnibus on AI) hat dieses Datum als Artikel 111(4) eingefügt. Es ist nun vorbei.',
      p1b: 'Diese Übergangsfrist galt nie für ein System, das am oder nach dem 2. August 2026 in Verkehr gebracht wurde: Dort galt Artikel 50(2) ab dem 2. August 2026 oder ab dem Tag des Inverkehrbringens. Seit heute gibt es also keine Übergangsfrist mehr für die Kennzeichnung von KI-Inhalten, und die Chatbot-Pflicht ist seit vier Monaten durchsetzbar. Zuständig sind die nationalen Marktüberwachungsbehörden, mit begrenzter Rolle des AI Office. Der Rahmen für Transparenzverstöße liegt bei <strong>15 Mio. € oder 3 % des weltweiten Jahresumsatzes</strong>, je nachdem, was höher ist (Artikel 99(4)(g)); KMU und Start-ups zahlen den niedrigeren Wert (Artikel 99(6)).',
      p2h: 'Wen Artikel 50 trifft',
      p2a: 'Zwei Rollen mit unterschiedlichen Pflichten. Ein <strong>Anbieter</strong> entwickelt ein KI-System oder lässt es entwickeln und bringt es unter eigenem Namen in Verkehr oder in Betrieb — auch ein Unternehmen, das das Modell eines Anbieters als eigenen Assistenten labelt. Ein <strong>Betreiber</strong> nutzt ein KI-System in eigener Verantwortung.',
      p2b: 'Die Falle ist Artikel 25: Wer seinen Namen oder seine Marke auf ein fremdes System setzt, es wesentlich ändert oder den Zweck ändert, wird Anbieter — mit den Transparenzpflichten des Anbieters. Ein „Company Assistant“ auf API-Basis ist das übliche Beispiel.',
      tArt: 'Artikel', tWho: 'Wer schuldet es', tReq: 'Was verlangt wird', tSince: 'Gilt seit', tProvider: 'Anbieter', tDeployer: 'Betreiber', tBoth: 'Beide',
      r501: 'Personen informieren, dass sie mit einem KI-System interagieren, außer es ist offensichtlich.', r502: 'KI-erzeugtes Audio, Bild, Video und Text maschinenlesbar markieren und erkennbar machen.', r503: 'Personen informieren, die Emotionserkennung oder biometrischer Kategorisierung ausgesetzt sind.', r504: 'Deepfakes offenlegen und KI-Text zu öffentlichen Themen ohne menschliche redaktionelle Kontrolle.', r505: 'Klar und unterscheidbar bereitstellen, spätestens bei der ersten Interaktion.', r4: 'Ausreichende KI-Kompetenz der Beschäftigten sicherstellen, die mit KI umgehen.',
      d802: '2.8.2026', d802b: '2.8.2026 · 2.12.2026 nur für Systeme, die vor dem 2.8.2026 in Verkehr waren', d202: '2.2.2025',
      p3h: 'Was „markiert und erkennbar“ konkret bedeutet',
      p3a: 'Zwei Elemente, beide erforderlich. Die Ausgabe muss eine maschinenlesbare Markierung tragen, und ein Erkennungswerkzeug muss für die exponierten Personen verfügbar sein. Ein Wasserzeichen, das niemand prüfen kann, oder eine sichtbare Bildunterschrift ohne Markierung genügt nicht. Die Kommission akzeptiert C2PA-Metadaten, Wasserzeichen, Fingerabdrücke, Protokollierung oder eine Kombination — sofern wirksam, interoperabel, robust und zuverlässig nach dem Stand der Technik.',
      p3b: 'Kaufen Sie das Tool, ist die Markierung Pflicht des Anbieters — Sie dürfen sie aber nicht entfernen. CMS-Plugins, Video-Encoder und Thumbnail-Pipelines sind die Stellen, an denen Metadaten verschwinden. Testen Sie eine Datei von Anfang bis Ende, behalten Sie den Vorher-Nachher-Vergleich und verlangen Sie eine schriftliche Erklärung.',
      p4h: 'Artikel 4 in einem Absatz',
      p4a: 'Anbieter und Betreiber müssen Maßnahmen ergreifen, damit Beschäftigte, die mit KI umgehen, ausreichende KI-Kompetenz haben. Es gibt keinen vorgeschriebenen Lehrplan und kein Zertifikat: Verlangt wird ein Nachweis — wer wann von wem zu was geschult wurde. Eine 45-minütige aufgezeichnete Sitzung je Rolle, wiederholt bei Toolwechsel, mit datierter Teilnehmerliste, ist für ein kleines Unternehmen verteidigungsfähig.',
      p5h: 'So nutzen Sie das Ergebnis',
      p5a: '<strong>Jedes KI-System erfassen</strong>, das Sie nutzen oder ausliefern, mit dem Datum des Inverkehrbringens.',
      p5b: '<strong>Den passenden Hinweis einfügen</strong>, wo die Person ihn tatsächlich sieht: erster Chat-Bildschirm, Bildunterschrift, erste Zeile des Artikels.',
      p5c: '<strong>Am Tag der Veröffentlichung einen Screenshot machen</strong> und mit Datum ablegen. Das ist der Nachweis.',
      p5d: '<strong>Einmal schulen und protokollieren.</strong> Eine Zeile pro Person und Sitzung genügt.',
      p5e: '<strong>Bei Modellwechsel prüfen</strong> — nicht nur einmal im Jahr.',
      p5f: 'Das kostenpflichtige Kit enthält die deutschen, französischen und spanischen Hinweise für jede Oberfläche, den Schulungsnachweis, das Inventar mit 24 Spalten und die 22-Punkte-Checkliste. Kostenloser Check und Kit nutzen dieselbe Zuordnung.',
      faqh: 'Häufige Fragen',
      f1q: 'Reicht eine Zeile „Dieser Chat ist automatisiert“ im Footer?', f1a: 'Nein. Artikel 50(5) verlangt klare und unterscheidbare Information spätestens bei der ersten Interaktion: Die Person muss sie sehen, bevor oder während sie beginnt — nicht erst nach dem Scrollen zum Footer.',
      f2q: 'Wir nutzen ChatGPT nur intern. Sind wir betroffen?', f2a: 'Als Betreiber ja — für Artikel 4 KI-Kompetenz, für Deepfakes und öffentlichen Text nach Artikel 50(4) und für Emotionserkennung nach 50(3), wenn Sie sie einsetzen. Artikel 50(1) liegt beim Anbieter des Tools, es sei denn, Sie setzen Ihre eigene Marke darauf.',
      f3q: 'Unsere Bilder kommen aus einem Tool mit Metadaten. Sind wir fertig?', f3a: 'Nur wenn die Metadaten Ihre Veröffentlichungskette überstehen und ein Erkennungswerkzeug für Betrachter verfügbar ist. Test: Laden Sie das Bild von Ihrer Live-Seite herunter und prüfen Sie Metadaten und Detektor. Entfernt das CMS sie, ist die Ausgabe praktisch unmarkiert.',
      f4q: 'Braucht ein KI-geschriebener Artikel immer einen Hinweis?', f4a: 'Artikel 50(4) betrifft Texte, die zur Information der Öffentlichkeit über Fragen von öffentlichem Interesse veröffentlicht werden. Er gilt nicht, wenn ein Mensch die redaktionelle Verantwortung trägt und den Text geprüft hat, und nicht für Standardbearbeitung ohne wesentliche Änderung. Dokumentieren Sie die Prüfung in jedem Fall.',
      f5q: 'Und Hochrisiko-Systeme?', f5a: 'Die Hochrisiko-Regeln nach Anhang III gelten nach dem Digital Omnibus ab 2. Dezember 2027, eingebettete Systeme nach Anhang I ab 2. August 2028. Die Transparenzpflichten nach Artikel 50 sind davon getrennt und gelten bereits.',
      f6q: 'Wir liefern nur das Modell. Schulden wir den Deepfake-Hinweis?', f6a: 'Nein — Artikel 50(4) legt diese Offenlegung dem Betreiber auf, der den Deepfake erzeugt oder veröffentlicht; auch der Hinweis nach Artikel 50(3) liegt dort. Der Anbieter schuldet Artikel 50(1) und 50(2). Die Grenze verschiebt sich, wenn Sie das System selbst betreiben oder die Ausgabe veröffentlichen: Dann sind Sie auch Betreiber.',
      f7q: 'Wir setzen nur den Chatbot eines Anbieters ein. Schulden wir den Hinweis nach Artikel 50(1) oder 50(5)?', f7a: 'Nein. Artikel 50(1) liegt beim Anbieter des Chatbots — Ihrem Anbieter — und Artikel 50(5) gilt für dieselbe Offenlegung. Lassen Sie sich vom Anbieter schriftlich bestätigen, dass Nutzer am Anfang erfahren, dass sie mit KI sprechen. Anders wird es, wenn Sie Ihre eigene Marke auf den Chatbot setzen oder ihn wesentlich ändern (Artikel 25); Artikel 4 KI-Kompetenz und etwaige Pflichten nach Artikel 50(3) oder 50(4) für Ihre Nutzung bleiben bei Ihnen.',
      srch: 'Offizielle Quellen', relTitle: 'Verwandte Gratis-Tools',
      rel1: 'B2B-Kostenrechner', rel2: 'Lohn & Überstunden', rel3: 'Globale Einstellungskosten', rel4: 'Deutsche Rechner', rel5: 'Französische Rechner', rel6: 'Spanische Rechner',
      footAbout: 'Kostenlose Browser-Tools für die lästigen, teuren Teile eines Unternehmens. Kein Upload, keine Anmeldung, kein Tracking über Seitenaufrufe hinaus.',
      footTools: 'Tools', footPrivacy: 'Datenschutz', footLegal: 'Rechtliches',
      footDisclaimer: 'Nur Vorbereitungs- und Formulierungshilfe. Keine Rechtsberatung. Artikel 50 wird von nationalen Behörden durchgesetzt; die Auslegung entwickelt sich noch.',
      footRights: 'Nur Information, keine Haftung für darauf gestützte Entscheidungen.',

      st: { ok: 'Bereit', gap: 'Lücke', warn: 'Prüfen', prep: 'Vorbereiten', na: 'Nicht im Geltungsbereich', info: 'Betreiberpflicht' },
      dead: { since: 'Gilt seit', past: 'Frist abgelaufen', prep: 'Vorbereiten bis', now: 'Jetzt', nottrans: 'keine Übergangsfrist für Systeme, die ab diesem Datum in Verkehr gebracht werden', atmarket: 'Fällig ab dem Tag des Inverkehrbringens' },
      dates: { a826: '2.8.2026', d226: '2.12.2026', d227: '2.12.2027' },
      ob: {
        lit: { t: 'KI-Kompetenz der Beschäftigten', r: 'Maßnahmen ergreifen, damit Beschäftigte, die KI nutzen, ausreichende KI-Kompetenz haben — und dies dokumentieren.', n: '45 Minuten je Rolle, bei Toolwechsel wiederholt, reichen für den Anfang.' },
        chat: { t: 'Nutzer darüber informieren, dass sie mit KI sprechen', r: 'Artikel 50(1): Spätestens bei der ersten Nachricht muss klar sein, dass der Assistent KI ist — außer es ist wirklich offensichtlich.', n: 'Ein menschlicher Name und ein freundliches Avatar machen es nicht offensichtlich.' },
        vendorFollow: { t: 'Beim Chatbot-Hinweis dem Anbieter nachfassen', r: 'Der Chatbot-Hinweis ist Pflicht des Anbieters: Ihr Anbieter schuldet Artikel 50(1) und damit auch die Platzierung nach Artikel 50(5). Lassen Sie sich schriftlich bestätigen, dass Nutzer am Anfang erfahren, dass sie mit KI sprechen — es sei denn, Ihre eigene Marke oder eine wesentliche Änderung macht Sie zum Anbieter (Artikel 25).', n: 'Bei White-Label oder eigener Marke wird der Hinweis Ihre Pflicht. Bewahren Sie die schriftliche Antwort des Anbieters mit Ihrem KI-Inventar auf.' },
        present: { t: 'Den Hinweis dort zeigen, wo er gesehen wird', r: 'Artikel 50(5): klar, unterscheidbar und barrierefrei, spätestens bei der ersten Interaktion.', n: 'Footer- und AGB-Links genügen nicht.' },
        mark: { t: 'KI-Inhalte als KI markieren', r: 'Artikel 50(2): Ausgaben müssen maschinenlesbar markiert und als KI-erzeugt erkennbar sein.', n: 'Eine sichtbare Bildunterschrift allein genügt nicht.' },
        markDep: { t: 'Die Markierung des Anbieters erhalten', r: 'Die Markierung ist Pflicht des Anbieters. Entfernen Sie keine Metadaten und verlangen Sie eine schriftliche Erklärung.', n: 'Testen Sie diese Woche einen Exportweg.' },
        deep: { t: 'Deepfakes kennzeichnen', r: 'Artikel 50(4): Offenlegen, dass Bild, Audio oder Video KI-manipuliert ist.', n: 'Am Inhalt selbst kennzeichnen, nicht nur in der Beschreibung.' },
        pub: { t: 'KI-gestützten öffentlichen Text offenlegen', r: 'Artikel 50(4): KI-Text zu öffentlichen Themen offenlegen, außer ein Mensch trägt die redaktionelle Verantwortung.', n: 'Prüfnachweis aufbewahren.' },
        emo: { t: 'Personen bei Emotionserkennung informieren', r: 'Artikel 50(3): Jede exponierte Person informieren, spätestens bei der ersten Exposition.', n: 'Schild vor Ort und Hinweis am Bildschirm; Alternative anbieten.' },
        high: { t: 'Auf Hochrisiko-Einsatz prüfen', r: 'Hochrisiko-Regeln nach Anhang III gelten ab 2.12.2027 — Personal, Kredit, Bildung, Grundversorgung, Biometrie.', n: 'Die Transparenzpflichten gelten schon heute.' },
        inv: { t: 'KI-System-Inventar führen', r: 'Für ein System, das nicht erfasst ist, lässt sich kein Hinweis nachweisen.', n: 'Eine Zeile pro System reicht für den Anfang.' },
        scope: { t: 'Heute außerhalb des EU-Geltungsbereichs', r: 'Artikel 2 gilt, sobald Ihre KI-Ausgabe in der EU genutzt wird oder Sie Leistungen für Personen in der EU anbieten.', n: 'Beim EU-Start erneut prüfen.' },
        pubExc: { t: 'Öffentlicher Text — Ausnahme redaktionelle Verantwortung', r: 'Artikel 50(4) gilt für diesen Text nicht: Eine Person trägt die redaktionelle Verantwortung für die Veröffentlichung und hat ihn geprüft.', n: 'Prüfnachweis mit Datum aufbewahren — damit belegen Sie die Ausnahme.' },
        roleDep: { t: 'Diese Hinweise schuldet der Betreiber, nicht Sie', r: 'Als Anbieter schulden Sie Artikel 50(1) und 50(2). Der Hinweis nach Artikel 50(3) bei Emotionserkennung und die Offenlegung nach Artikel 50(4) bei Deepfakes und öffentlichem Text schuldet der Betreiber, der das System einsetzt.', n: 'Wenn Sie das System selbst betreiben oder die Ausgabe veröffentlichen, sind Sie auch Betreiber — antworten Sie „Beides“.' }
      },
      vd: { gap1: '{n} Lücke schließen', gaps: '{n} Lücken schließen', check1: '{n} Punkt prüfen', checks: '{n} Punkte prüfen', ready: 'Keine Lücken gemeldet', out: 'Heute außerhalb des EU-Geltungsbereichs', subGap: '{ok} von {total} Pflichten bereit · der Rest braucht jetzt eine Maßnahme', subReady: 'Für jede geltende Pflicht melden Sie einen Hinweis. Bewahren Sie die Nachweise auf.', subOut: 'Noch gilt nichts — vor dem ersten EU-Nutzer erneut prüfen.' },
      pen: { gap: '<strong>Bis zu 15 Mio. € oder 3 % des weltweiten Jahresumsatzes</strong>Je nachdem, was höher ist, bei einem Verstoß gegen die Transparenzpflichten.', ok: '<strong>Bis zu 15 Mio. € oder 3 % des weltweiten Jahresumsatzes</strong>Je nachdem, was höher ist, bei einem Verstoß. Sie melden keine Lücken — bewahren Sie die Nachweise auf.', out: '<strong>Bis zu 15 Mio. € oder 3 % des weltweiten Jahresumsatzes</strong>Sobald EU-Nutzer betroffen sind, je nachdem, was höher ist.', tailPast: ' Die Übergangsfrist nach Artikel 50(2) für Systeme, die vor dem 2. August 2026 in Verkehr waren, endete am 2. Dezember 2026.', tailNoTrans: ' Für ein System, das am oder nach dem 2. August 2026 in Verkehr gebracht wurde, gilt keine Übergangsfrist nach Artikel 50(2): Die Kennzeichnung war ab dem 2. August 2026 fällig, oder ab dem Tag des Inverkehrbringens.' },
      exHeading: 'Beispiele', exLead: 'Vier Antwortkombinationen, die beide Marktdaten, den reinen Anbieterfall und einen Betreiber mit dem Chatbot eines Drittanbieters zeigen. Jeder Link öffnet den Check mit diesen Antworten.', exAt: 'Vor dem 2.8.2026 in Verkehr', exA: 'Chatbot und KI-Bilder seit März 2026 im Einsatz. Die Übergangsfrist nach Artikel 111(4) lief bis zum 2. Dezember 2026 und ist vorbei — unmarkierte Inhalte sind jetzt eine Lücke, nicht später.', exBt: 'Nach dem 2.8.2026 in Verkehr', exB: 'Dasselbe Unternehmen mit demselben Assistenten im September 2026 hatte nie eine Übergangsfrist: Artikel 50(2) galt ab 2. August 2026, und das Ergebnis nennt dieses Datum statt Dezember.', exCt: 'Nur Anbieter', exC: 'Ein Team, das ein gelabeltes Bildmodell ausliefert. Artikel 50(1) und 50(2) liegen bei ihm; die Deepfake-Offenlegung schulden die Kunden, die es einsetzen — als Betreiberpflicht gezeigt, nicht als Lücke.', exDt: 'Betreiber — nur Chatbot eines Drittanbieters', exD: 'Ein Unternehmen, das nur den Kunden-Chatbot seines Anbieters einsetzt und noch keinen Hinweis zeigt: Artikel 50(1) ist Pflicht des Anbieters, deshalb zeigt das Ergebnis ein Nachfassen beim Anbieter, statt die Frist nach 50(5) dem Betreiber als Lücke anzulasten.', exOpen: 'Beispiel öffnen',
      snipLabel: { chat: 'Chatbot-Hinweis — in die erste Nachricht einfügen', content: 'Bildhinweis — in die Bildunterschrift einfügen', deep: 'Deepfake-Hinweis — am Inhalt', pub: 'Artikelfuß — öffentlicher Text', policy: 'KI-Richtlinie — ein Absatz', vendor: 'Nachfassen beim Anbieter — schriftliche Bestätigung anfordern' },
      snip: {
        chat: 'Sie chatten mit einem KI-Assistenten, nicht mit einem Menschen. Die Antworten werden automatisch erzeugt und können unvollständig oder falsch sein. Wenn Sie eine Person sprechen möchten, wenden Sie sich an [E-Mail / Telefon].',
        content: 'KI-generiertes Bild. Erstellt mit [Tool] am [Datum]. Keine Fotografie eines realen Ereignisses.',
        deep: 'Dieses Video wurde mit KI bearbeitet. Gesicht und Stimme von [Person] sind synthetisch und zeigen nicht, was die Person tatsächlich gesagt oder getan hat.',
        pub: 'Dieser Artikel wurde mit Unterstützung von KI erstellt und von [Name], [Funktion], geprüft und bearbeitet; diese Person ist für den Inhalt verantwortlich.',
        policy: 'Wir nutzen KI-Systeme für [Zwecke]. Beschäftigte werden vor der ersten Nutzung und bei wesentlichen Toolwechseln geschult. Wir informieren Personen, wenn sie mit einem KI-System interagieren, und kennzeichnen KI-generierte Inhalte. [Name/Funktion] verantwortet diese Richtlinie und prüft sie jährlich.',
        vendor: 'Guten Tag, wir setzen [Produkt] als kundenorientierten Chatbot ein. Nach Artikel 50(1) der EU-KI-Verordnung (Verordnung 2024/1689) müssen Sie als Anbieter sicherstellen, dass Nutzer erfahren, dass sie mit einem KI-System interagieren; Artikel 50(5) verlangt diese Information klar und unterscheidbar spätestens bei der ersten Interaktion. Bitte bestätigen Sie uns schriftlich, dass Ihr Chatbot diesen Hinweis vor der ersten Nachricht anzeigt, und informieren Sie uns, falls sich das ändert.'
      },
      snipMore: 'Deutsche, französische und spanische Fassungen aller Hinweise sind im Kit.'
    },

    fr: {
      title: 'Vérificateur article 50 du règlement IA — autodiagnostic en 3 minutes | B2B Calc Lab',
      desc: 'Un auto-test de trois minutes : quelles obligations de transparence de l’AI Act s’appliquent à votre chatbot ou vos contenus IA, ce que la date du 2 décembre 2026 a changé, et une mention prête à coller en EN/DE/FR/ES.',
      skip: 'Aller à l’autodiagnostic', navCalc: 'Calculs B2B', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'Tous les outils',
      eyebrow: 'Règlement IA · Transparence article 50 · Littératie IA article 4',
      h1a: 'Le délai de marquage est écoulé.', h1b: 'Votre mention IA est-elle en place ?',
      sub: 'Un auto-test de trois minutes. Voyez quelles obligations de transparence s’appliquent à votre chatbot, agent vocal ou contenus générés par IA, ce que la date du 2 décembre 2026 a changé, et obtenez gratuitement une mention prête à coller — en anglais, allemand, français ou espagnol.',
      meta1: 'Fonctionne dans le navigateur · rien n’est envoyé', meta2: 'Article 50(1)–(5) · Article 4 · Digital Omnibus 2026/1744', meta3: 'Gratuit · sans inscription',
      quizTitle: 'Votre usage de l’IA', quizSub: 'Chaque réponse met à jour le résultat. Rien n’est transmis.',
      q1: '1. Êtes-vous établi dans l’UE, ou votre produit y est-il utilisé ?', q1a: 'Oui — clients ou utilisateurs dans l’UE', q1b: 'Pas encore, mais prévu sous 12 mois', q1c: 'Non — aucun utilisateur dans l’UE', q1n: 'L’article 2 s’applique aussi aux fournisseurs hors UE dont les résultats sont utilisés dans l’UE.',
      q2: '2. Quel est votre rôle ?', q2a: 'Les deux — nous développons et utilisons de l’IA tierce', q2b: 'Fournisseur — nous développons ou marquons le système', q2c: 'Déployeur — nous utilisons seulement des outils tiers',
      q3: '3. À quoi sert votre IA ?', q3n: 'Plusieurs réponses possibles.',
      uChat: 'Chatbot ou agent vocal destiné aux clients', uContent: 'Images, vidéos, audios ou textes IA que nous publions', uDeepfake: 'Deepfakes ou personnes/voix synthétiques', uEmotion: 'Reconnaissance des émotions ou catégorisation biométrique', uPubtext: 'Articles assistés par IA sur des sujets d’intérêt public', uInternal: 'Usage interne uniquement (ChatGPT, Copilot)',
      q4: '4. Quand le système génératif a-t-il été mis sur le marché ?', q4a: 'Avant le 2 août 2026', q4b: 'Après le 2 août 2026, ou pas encore lancé', q4c: 'Aucun système génératif', q4n: 'Cela détermine si le délai de l’article 50(2) jusqu’au 2 décembre 2026 vous concernait.',
      q5: '5. L’utilisateur sait-il, avant le premier message, qu’il s’agit d’une IA ?', q5a: 'Oui — une mention est affichée ou annoncée au début', q5b: 'Pas affichée, mais c’est évident', q5c: 'Non, ou seulement en pied de page / CGU',
      q6: '6. Vos contenus IA sont-ils étiquetés et marqués lisiblement par machine ?', q6a: 'Oui — étiquette visible et marque lisible par machine', q6b: 'Étiquette visible seulement (légende ou filigrane)', q6c: 'Aucune étiquette, ou marques supprimées à l’export', q6d: 'Non applicable — nous ne publions pas de contenu IA',
      q7: '7. Usage à haut risque ? (recrutement, crédit, éducation, services essentiels, biométrie)', q7a: 'Non', q7b: 'Pas certain', q7c: 'Oui — domaine de l’annexe III', q7n: 'Les règles haut risque de l’annexe III s’appliquent depuis le 2 décembre 2027.',
      q8: '8. Le personnel est-il formé à la littératie IA, avec un justificatif ?', q8a: 'Oui — formé et documenté', q8b: 'Prévu, pas encore fait', q8c: 'Non',
      q9: '9. Pour les articles assistés par IA sur des sujets d’intérêt public : une personne nommée porte-t-elle la responsabilité éditoriale et relit-elle chaque texte avant publication ?', q9a: 'Oui — un éditeur nommé relit le texte et en assume la responsabilité', q9b: 'Non — le texte IA est publié sans relecture éditoriale humaine', q9n: 'L’article 50(4) ne s’applique pas lorsque le résultat de l’IA a fait l’objet d’une relecture humaine ou d’un contrôle éditorial et qu’une personne physique ou morale porte la responsabilité éditoriale de la publication.',
      btnReset: 'Réinitialiser', btnPrint: 'Imprimer / enregistrer',
      resLabel: 'Votre résultat', penTitle: 'Exposition aux sanctions', snipTitle: 'Votre mention gratuite', copy: 'Copier', copied: 'Copié',
      ctaTitle: 'Le kit complet : 32 mentions, justificatifs et inventaire', ctaBody: 'Les quatre langues, tous les types de mention (chat, voix, image, vidéo, deepfake, reconnaissance des émotions, texte d’intérêt public), le registre de formation article 4, un inventaire de 24 colonnes et une liste de 22 points.', ctaBtn: 'Obtenir le kit à 19 $', ctaNote: 'Téléchargement immédiat · satisfait ou remboursé 30 jours',
      disclaimer: 'Il s’agit d’un autodiagnostic et d’une aide à la rédaction, pas d’un conseil juridique. L’article 50 est appliqué par les autorités nationales de surveillance et son interprétation évolue. Faites relire toute mention par votre conseil avant publication.',
      p1h: 'Ce qui a changé le 2 décembre 2026',
      p1a: 'L’article 50 du règlement IA s’applique depuis le 2 août 2026. La Commission a accordé une dernière transition : les fournisseurs de systèmes génératifs <em>déjà sur le marché avant le 2 août 2026</em> avaient jusqu’au 2 décembre 2026 pour rendre leurs résultats lisibles par machine et détectables. Le règlement (UE) 2026/1744 (Digital Omnibus on AI) a inscrit cette date à l’article 111(4). Elle est désormais passée.',
      p1b: 'Cette transition n’a jamais couvert un système mis sur le marché le 2 août 2026 ou après : pour ceux-là, l’article 50(2) s’appliquait dès le 2 août 2026, ou dès la mise sur le marché. Il ne reste donc plus de transition pour le marquage des contenus IA, et l’obligation de mention du chatbot est applicable depuis quatre mois. Le contrôle revient aux autorités nationales de surveillance, avec un rôle limité du Bureau de l’IA. Le plafond pour les manquements à la transparence est de <strong>15 millions d’euros ou 3 % du chiffre d’affaires mondial</strong>, le plus élevé des deux (article 99(4)(g)) ; les PME et start-up paient le plus faible (article 99(6)).',
      p2h: 'Qui est concerné par l’article 50',
      p2a: 'Deux rôles, deux régimes. Un <strong>fournisseur</strong> développe un système d’IA, ou le fait développer, et le met sur le marché ou en service sous son propre nom — y compris une entreprise qui appose sa marque sur le modèle d’un tiers pour en faire son assistant. Un <strong>déployeur</strong> utilise un système d’IA sous sa propre autorité.',
      p2b: 'Le piège est l’article 25 : apposer son nom ou sa marque sur un système tiers, le modifier substantiellement ou changer sa finalité fait de vous le fournisseur — avec ses obligations de transparence. L’« assistant maison » construit sur une API est l’exemple classique.',
      tArt: 'Article', tWho: 'Qui la doit', tReq: 'Ce qu’elle exige', tSince: 'Applicable depuis', tProvider: 'Fournisseur', tDeployer: 'Déployeur', tBoth: 'Les deux',
      r501: 'Informer les personnes qu’elles interagissent avec une IA, sauf si cela est évident.', r502: 'Marquer les audios, images, vidéos et textes générés par IA de façon lisible par machine et les rendre détectables.', r503: 'Informer les personnes exposées à la reconnaissance des émotions ou à la catégorisation biométrique.', r504: 'Divulguer les deepfakes et les textes IA d’intérêt public sans contrôle éditorial humain.', r505: 'Présenter l’information clairement et distinctement, au plus tard à la première interaction.', r4: 'Assurer un niveau suffisant de littératie IA du personnel qui traite de l’IA.',
      d802: '2 août 2026', d802b: '2 août 2026 · 2 déc. 2026 pour les seuls systèmes mis sur le marché avant le 2 août 2026', d202: '2 févr. 2025',
      p3h: 'Ce que « marqué et détectable » veut dire',
      p3a: 'Deux éléments, tous deux obligatoires. Le résultat doit porter une marque lisible par machine, et un outil de détection doit être accessible aux personnes exposées. Un filigrane que personne ne peut vérifier, ou une légende visible sans marque derrière, ne suffit pas. La Commission accepte les métadonnées de provenance de type C2PA, le filigrane, les empreintes, la journalisation ou une combinaison — si le résultat est efficace, interopérable, robuste et fiable au regard de l’état de la technique.',
      p3b: 'Si vous achetez l’outil, le marquage incombe au fournisseur — mais vous ne devez pas l’effacer. Les plugins CMS, les encodeurs vidéo et les chaînes de miniatures sont là où les métadonnées disparaissent. Testez un fichier de bout en bout, gardez la comparaison avant/après et demandez une déclaration écrite.',
      p4h: 'L’article 4 en un paragraphe',
      p4a: 'Les fournisseurs et déployeurs doivent prendre des mesures pour que le personnel traitant de l’IA ait un niveau suffisant de littératie IA. Aucun programme ni certificat n’est imposé : ce qui est demandé, c’est une preuve — qui a été formé, sur quoi, par qui et quand. Une session de 45 minutes par rôle, enregistrée, répétée à chaque changement d’outil, avec une feuille de présence datée, est défendable pour une petite entreprise.',
      p5h: 'Comment utiliser le résultat',
      p5a: '<strong>Listez chaque système d’IA</strong> utilisé ou livré, avec sa date de mise sur le marché.',
      p5b: '<strong>Collez la mention correspondante</strong> là où la personne la voit vraiment : premier écran du chat, légende de l’image, première ligne de l’article.',
      p5c: '<strong>Faites une capture le jour de la mise en ligne</strong> et conservez-la avec la date. C’est la preuve.',
      p5d: '<strong>Formez une fois et consignez.</strong> Une ligne par personne et par session suffit.',
      p5e: '<strong>Révisez à chaque changement de modèle</strong> — pas seulement une fois par an.',
      p5f: 'Le kit payant ajoute les mentions allemandes, françaises et espagnoles pour chaque support, le registre de formation, l’inventaire de 24 colonnes et la liste de 22 points. Le vérificateur gratuit et le kit utilisent la même correspondance.',
      faqh: 'Questions fréquentes',
      f1q: 'Une ligne « ce chat est automatisé » en pied de page suffit-elle ?', f1a: 'Non. L’article 50(5) exige une information claire et distincte, au plus tard lors de la première interaction : la personne doit la voir avant ou au moment où elle commence, pas après avoir fait défiler la page.',
      f2q: 'Nous n’utilisons ChatGPT qu’en interne. Sommes-nous concernés ?', f2a: 'Comme déployeur, oui — pour la littératie IA (article 4), pour les deepfakes et les textes d’intérêt public (article 50(4)) et pour la reconnaissance des émotions (50(3)) si vous l’utilisez. L’article 50(1) incombe au fournisseur de l’outil, sauf si vous y apposez votre marque.',
      f3q: 'Nos images viennent d’un outil qui ajoute des métadonnées. Avons-nous terminé ?', f3a: 'Seulement si les métadonnées survivent à votre chaîne de publication et si un détecteur est accessible au public. Testez : téléchargez l’image depuis votre page en ligne et vérifiez les métadonnées et le détecteur. Si le CMS les supprime, le résultat n’est pas marqué en pratique.',
      f4q: 'Un article écrit par IA doit-il toujours porter une mention ?', f4a: 'L’article 50(4) vise les textes publiés pour informer le public sur des questions d’intérêt public. Il ne s’applique pas lorsque la responsabilité éditoriale est humaine et que le texte a été relu, ni à la correction standard qui ne modifie pas substantiellement le contenu. Conservez la trace de la relecture.',
      f5q: 'Et les systèmes à haut risque ?', f5a: 'Les règles de l’annexe III s’appliquent depuis le 2 décembre 2027 et celles de l’annexe I depuis le 2 août 2028, après le Digital Omnibus. Les obligations de transparence de l’article 50 sont distinctes et déjà applicables.',
      f6q: 'Nous ne fournissons que le modèle. Devons-nous la mention deepfake ?', f6a: 'Non — l’article 50(4) met cette divulgation à la charge du déployeur qui génère ou publie le deepfake, et l’article 50(3) place aussi là la mention de reconnaissance des émotions. Le fournisseur doit l’article 50(1) et le 50(2). La frontière bouge si vous exploitez le système ou publiez son résultat : vous êtes alors aussi déployeur.',
      f7q: 'Nous déployons seulement le chatbot d’un fournisseur. Devons-nous la mention des articles 50(1) ou 50(5) ?', f7a: 'Non. L’article 50(1) incombe au fournisseur du chatbot — le vôtre — et l’article 50(5) s’applique à cette même divulgation. Demandez-lui une confirmation écrite que les utilisateurs sont informés qu’ils parlent à une IA dès le début. La réponse change si vous apposez votre marque sur le chatbot ou le modifiez substantiellement (article 25) ; la littératie IA (article 4) et vos éventuelles obligations des articles 50(3) ou 50(4) restent les vôtres.',
      srch: 'Sources officielles', relTitle: 'Outils gratuits associés',
      rel1: 'Calculateurs de coûts B2B', rel2: 'Paie et heures sup.', rel3: 'Coût d’embauche international', rel4: 'Calculateurs allemands', rel5: 'Calculateurs français', rel6: 'Calculateurs espagnols',
      footAbout: 'Des outils gratuits dans le navigateur pour les tâches ingrates et coûteuses de l’entreprise. Sans envoi de fichiers, sans inscription.',
      footTools: 'Outils', footPrivacy: 'Confidentialité', footLegal: 'Mentions légales',
      footDisclaimer: 'Aide à la préparation et à la rédaction uniquement. Pas un conseil juridique. L’article 50 est appliqué par les autorités nationales et son interprétation évolue.',
      footRights: 'Information seulement, aucune responsabilité pour les décisions prises sur cette base.',

      st: { ok: 'Prêt', gap: 'Écart', warn: 'À vérifier', prep: 'À préparer', na: 'Hors champ', info: 'Obligation du déployeur' },
      dead: { since: 'En vigueur depuis', past: 'Délai expiré', prep: 'À préparer avant', now: 'Maintenant', nottrans: 'aucune transition pour les systèmes mis sur le marché à partir de cette date', atmarket: 'Exigible dès la mise sur le marché' },
      dates: { a826: '2 août 2026', d226: '2 déc. 2026', d227: '2 déc. 2027' },
      ob: {
        lit: { t: 'Littératie IA du personnel', r: 'Prendre des mesures pour que le personnel utilisant l’IA ait un niveau suffisant de littératie IA, et le documenter.', n: '45 minutes par rôle, répétées à chaque changement d’outil, suffisent pour démarrer.' },
        chat: { t: 'Dire aux utilisateurs qu’ils parlent à une IA', r: 'Article 50(1) : la personne doit savoir, au plus tard au premier message, que l’assistant est une IA — sauf évidence réelle.', n: 'Un prénom humain et un avatar souriant ne rendent pas cela évident.' },
        vendorFollow: { t: 'Faites le suivi auprès de votre fournisseur pour la mention du chatbot', r: 'La mention du chatbot incombe au fournisseur : votre fournisseur doit l’article 50(1) et, avec lui, l’exigence de moment de l’article 50(5). Demandez-lui une confirmation écrite que les utilisateurs sont informés qu’ils parlent à une IA dès le début — sauf si votre marque ou une modification substantielle fait de vous le fournisseur (article 25).', n: 'En marque blanche ou sous votre propre nom, la mention devient la vôtre. Conservez la réponse écrite du fournisseur avec votre inventaire IA.' },
        present: { t: 'Présenter la mention là où elle est vue', r: 'Article 50(5) : claire, distincte et accessible, au plus tard à la première interaction.', n: 'Un lien en pied de page ou dans les CGU ne suffit pas.' },
        mark: { t: 'Marquer les contenus IA comme IA', r: 'Article 50(2) : les résultats doivent être marqués de façon lisible par machine et détectables comme générés par IA.', n: 'Une légende visible seule ne suffit pas.' },
        markDep: { t: 'Préserver le marquage du fournisseur', r: 'Le marquage incombe au fournisseur. N’effacez pas les métadonnées et demandez une déclaration écrite.', n: 'Testez un chemin d’export cette semaine.' },
        deep: { t: 'Étiqueter les deepfakes', r: 'Article 50(4) : divulguer que l’image, l’audio ou la vidéo est manipulée par IA.', n: 'Sur le contenu lui-même, pas seulement en description.' },
        pub: { t: 'Divulguer les textes IA d’intérêt public', r: 'Article 50(4) : divulguer les textes générés par IA sur des sujets d’intérêt public, sauf responsabilité éditoriale humaine.', n: 'Conservez la trace de la relecture.' },
        emo: { t: 'Informer les personnes exposées à la reconnaissance des émotions', r: 'Article 50(3) : informer chaque personne exposée, au plus tard à la première exposition.', n: 'Panneau sur place et mention à l’écran ; proposer une alternative.' },
        high: { t: 'Vérifier l’usage à haut risque', r: 'Les règles de l’annexe III s’appliquent depuis le 2 déc. 2027 — recrutement, crédit, éducation, services essentiels, biométrie.', n: 'Les obligations de transparence s’appliquent déjà.' },
        inv: { t: 'Tenir un inventaire des systèmes d’IA', r: 'Impossible de prouver une mention pour un système non répertorié.', n: 'Une ligne par système suffit pour démarrer.' },
        scope: { t: 'Hors champ UE aujourd’hui', r: 'L’article 2 s’applique dès que votre résultat IA est utilisé dans l’UE ou que vous y proposez des services.', n: 'Relancez le test avant votre lancement dans l’UE.' },
        pubExc: { t: 'Texte d’intérêt public — exception de responsabilité éditoriale', r: 'L’article 50(4) ne s’applique pas à ce texte : une personne porte la responsabilité éditoriale de la publication et l’a relu.', n: 'Conservez la trace datée de la relecture — c’est elle qui prouve l’exception.' },
        roleDep: { t: 'Ces mentions incombent au déployeur, pas à vous', r: 'En tant que fournisseur, vous devez l’article 50(1) et le 50(2). La mention de l’article 50(3) pour la reconnaissance des émotions et les divulgations de l’article 50(4) (deepfakes, textes d’intérêt public) incombent au déployeur qui exploite le système.', n: 'Si vous exploitez aussi le système ou publiez son résultat, vous êtes également déployeur — répondez « Les deux ».' }
      },
      vd: { gap1: '{n} écart à combler', gaps: '{n} écarts à combler', check1: '{n} point à vérifier', checks: '{n} points à vérifier', ready: 'Aucun écart signalé', out: 'Hors champ UE aujourd’hui', subGap: '{ok} sur {total} obligations prêtes · les autres demandent une action immédiate', subReady: 'Vous déclarez une mention pour chaque obligation applicable. Conservez les preuves.', subOut: 'Rien ne s’applique encore — à revoir avant le premier utilisateur dans l’UE.' },
      pen: { gap: '<strong>Jusqu’à 15 millions d’euros ou 3 % du chiffre d’affaires mondial</strong>Le plus élevé des deux, en cas de manquement aux obligations de transparence.', ok: '<strong>Jusqu’à 15 millions d’euros ou 3 % du chiffre d’affaires mondial</strong>Le plus élevé des deux, en cas de manquement. Vous ne signalez aucun écart — conservez les preuves.', out: '<strong>Jusqu’à 15 millions d’euros ou 3 % du chiffre d’affaires mondial</strong>Dès que des utilisateurs de l’UE sont concernés.', tailPast: ' La transition de l’article 50(2) pour les systèmes mis sur le marché avant le 2 août 2026 a pris fin le 2 décembre 2026.', tailNoTrans: ' Aucune transition de l’article 50(2) ne s’applique à un système mis sur le marché à compter du 2 août 2026 : le marquage était exigible dès le 2 août 2026, ou dès la mise sur le marché.' },
      exHeading: 'Exemples', exLead: 'Quatre jeux de réponses qui montrent les deux dates de mise sur le marché, le cas du fournisseur seul et un déployeur qui utilise le chatbot d’un tiers. Chaque lien ouvre le vérificateur avec ces réponses.', exAt: 'Mis sur le marché avant le 2 août 2026', exA: 'Chatbot et images IA en ligne depuis mars 2026. La transition de l’article 111(4) courait jusqu’au 2 décembre 2026 et est passée : un contenu non marqué est un écart aujourd’hui, pas plus tard.', exBt: 'Mis sur le marché après le 2 août 2026', exB: 'La même entreprise lançant le même assistant en septembre 2026 n’a jamais eu de transition : l’article 50(2) s’appliquait dès le 2 août 2026, et le résultat cite cette date et non décembre.', exCt: 'Fournisseur uniquement', exC: 'Une équipe qui livre un modèle d’image sous sa marque. L’article 50(1) et le 50(2) lui incombent ; la divulgation des deepfakes incombe aux clients qui le déploient — affiché comme obligation du déployeur, pas comme un écart.', exDt: 'Déployeur — chatbot tiers uniquement', exD: 'Une entreprise qui ne déploie que le chatbot client de son fournisseur et n’affiche encore aucune mention : l’article 50(1) incombe au fournisseur, le résultat affiche donc un suivi auprès du fournisseur au lieu d’imputer le délai du 50(5) au déployeur.', exOpen: 'Ouvrir l’exemple',
      snipLabel: { chat: 'Mention chatbot — à coller dans le premier message', content: 'Mention image IA — à coller dans la légende', deep: 'Mention deepfake — sur le contenu', pub: 'Pied d’article — texte d’intérêt public', policy: 'Politique IA — un paragraphe', vendor: 'Suivi fournisseur — demander une confirmation écrite' },
      snip: {
        chat: 'Vous dialoguez avec un assistant IA, et non avec une personne. Les réponses sont générées automatiquement et peuvent être incomplètes ou erronées. Pour joindre une personne, écrivez à [e-mail / téléphone].',
        content: 'Image générée par IA. Créée avec [outil] le [date]. Il ne s’agit pas d’une photographie d’un événement réel.',
        deep: 'Cette vidéo a été modifiée par IA. Le visage et la voix de [personne] sont synthétiques et ne montrent pas ce que cette personne a réellement dit ou fait.',
        pub: 'Cet article a été rédigé avec l’aide d’une IA, puis relu et édité par [nom], [fonction], responsable de son contenu.',
        policy: 'Nous utilisons des systèmes d’IA pour [finalités]. Le personnel est formé à la littératie IA avant la première utilisation et à chaque changement important d’outil. Nous informons les personnes lorsqu’elles interagissent avec une IA et étiquetons les contenus générés par IA. [Nom/fonction] est responsable de cette politique et la révise chaque année.',
        vendor: 'Bonjour, nous utilisons [produit] comme chatbot destiné à nos clients. Au titre de l’article 50(1) du règlement européen sur l’IA (2024/1689), vous devez, en tant que fournisseur, faire en sorte que les utilisateurs sachent qu’ils interagissent avec un système d’IA, et l’article 50(5) exige que cette information soit claire et distincte au plus tard lors de la première interaction. Merci de nous confirmer par écrit que votre chatbot affiche cette mention avant le premier message, et de nous prévenir si cela change.'
      },
      snipMore: 'Les versions allemande, française et espagnole de chaque mention sont dans le kit.'
    },

    es: {
      title: 'Comprobador del artículo 50 del Reglamento de IA — autodiagnóstico en 3 minutos | B2B Calc Lab',
      desc: 'Un auto-chequeo de tres minutos: qué obligaciones de transparencia del Reglamento de IA se aplican a su chatbot o contenido IA, qué cambió el 2 de diciembre de 2026 y un aviso listo para pegar en EN/DE/FR/ES.',
      skip: 'Ir al autodiagnóstico', navCalc: 'Calculadoras B2B', navDe: 'DE-Rechner', navFr: 'Calculs FR', navEs: 'Calculadoras ES', navAll: 'Todas las herramientas',
      eyebrow: 'Reglamento de IA · Transparencia artículo 50 · Alfabetización IA artículo 4',
      h1a: 'El plazo de marcado ha terminado.', h1b: '¿Está ya su aviso de IA?',
      sub: 'Un auto-chequeo de tres minutos. Vea qué obligaciones de transparencia se aplican a su chatbot, agente de voz o contenido generado por IA, qué cambió el 2 de diciembre de 2026 y obtenga gratis un aviso listo para pegar, en inglés, alemán, francés o español.',
      meta1: 'Funciona en su navegador · no se sube nada', meta2: 'Artículo 50(1)–(5) · Artículo 4 · Digital Omnibus 2026/1744', meta3: 'Gratis · sin registro',
      quizTitle: 'Su uso de la IA', quizSub: 'Cada respuesta actualiza el resultado. No se envía nada.',
      q1: '1. ¿Está establecido en la UE o su producto se usa en la UE?', q1a: 'Sí — clientes o usuarios en la UE', q1b: 'Todavía no, pero previsto en 12 meses', q1c: 'No — sin usuarios en la UE', q1n: 'El artículo 2 se aplica también a proveedores fuera de la UE cuyo resultado se use en la UE.',
      q2: '2. ¿Cuál es su papel?', q2a: 'Ambos — desarrollamos y usamos IA de terceros', q2b: 'Proveedor — desarrollamos o ponemos nuestra marca al sistema', q2c: 'Responsable del despliegue — solo usamos herramientas de terceros',
      q3: '3. ¿Para qué usa la IA?', q3n: 'Puede elegir varias.',
      uChat: 'Chatbot o agente de voz para clientes', uContent: 'Imágenes, vídeos, audios o textos IA que publicamos', uDeepfake: 'Deepfakes o personas/voces sintéticas', uEmotion: 'Reconocimiento de emociones o categorización biométrica', uPubtext: 'Artículos asistidos por IA sobre temas de interés público', uInternal: 'Solo uso interno (ChatGPT, Copilot)',
      q4: '4. ¿Cuándo se introdujo el sistema generativo en el mercado?', q4a: 'Antes del 2 de agosto de 2026', q4b: 'Después del 2 de agosto de 2026, o aún no lanzado', q4c: 'Ningún sistema generativo', q4n: 'Esto determina si le aplicó el plazo del artículo 50(2) hasta el 2 de diciembre de 2026.',
      q5: '5. ¿Sabe el usuario, antes del primer mensaje, que es una IA?', q5a: 'Sí — se muestra o se dice un aviso al inicio', q5b: 'No se muestra, pero es obvio', q5c: 'No, o solo en el pie de página / condiciones',
      q6: '6. ¿Su contenido IA está etiquetado y marcado de forma legible por máquina?', q6a: 'Sí — etiqueta visible y marca legible por máquina', q6b: 'Solo etiqueta visible (pie de foto o marca de agua)', q6c: 'Sin etiqueta, o las marcas se pierden al exportar', q6d: 'No aplica — no publicamos contenido IA',
      q7: '7. ¿Algún uso de alto riesgo? (empleo, crédito, educación, servicios esenciales, biometría)', q7a: 'No', q7b: 'No estoy seguro', q7c: 'Sí — ámbito del anexo III', q7n: 'Las reglas de alto riesgo del anexo III se aplican desde el 2 de diciembre de 2027.',
      q8: '8. ¿El personal recibe formación en alfabetización IA, con registro?', q8a: 'Sí — formado y registrado', q8b: 'Previsto, aún no hecho', q8c: 'No',
      q9: '9. En artículos asistidos por IA sobre temas de interés público: ¿una persona identificada asume la responsabilidad editorial y revisa cada texto antes de publicarlo?', q9a: 'Sí — un editor identificado revisa el texto y responde de él', q9b: 'No — el texto IA se publica sin revisión editorial humana', q9n: 'El artículo 50(4) no se aplica cuando el resultado de la IA ha sido revisado por una persona o sometido a control editorial y una persona física o jurídica asume la responsabilidad editorial de la publicación.',
      btnReset: 'Reiniciar', btnPrint: 'Imprimir / guardar',
      resLabel: 'Su resultado', penTitle: 'Exposición a multas', snipTitle: 'Su aviso gratuito', copy: 'Copiar', copied: 'Copiado',
      ctaTitle: 'El kit completo: 32 avisos, registros y un inventario', ctaBody: 'Los cuatro idiomas, todos los tipos de aviso (chat, voz, imagen, vídeo, deepfake, reconocimiento de emociones, texto de interés público), el registro de formación del artículo 4, un inventario de 24 columnas y una lista de 22 puntos.', ctaBtn: 'Obtener el kit por 19 $', ctaNote: 'Descarga inmediata · devolución en 30 días',
      disclaimer: 'Es un autodiagnóstico y una ayuda de redacción, no asesoramiento jurídico. El artículo 50 lo aplican las autoridades nacionales de vigilancia y su interpretación sigue evolucionando. Haga revisar cualquier aviso por su abogado antes de publicarlo.',
      p1h: 'Qué cambió el 2 de diciembre de 2026',
      p1a: 'El artículo 50 del Reglamento de IA se aplica desde el 2 de agosto de 2026. La Comisión concedió una última transición: los proveedores de sistemas generativos <em>ya en el mercado antes del 2 de agosto de 2026</em> tenían hasta el 2 de diciembre de 2026 para hacer sus resultados legibles por máquina y detectables. El Reglamento (UE) 2026/1744 (Digital Omnibus on AI) introdujo esa fecha como artículo 111(4). Ya ha pasado.',
      p1b: 'Esa transición nunca cubrió un sistema introducido en el mercado el 2 de agosto de 2026 o después: en esos casos el artículo 50(2) se aplicaba desde el 2 de agosto de 2026 o desde la introducción en el mercado. Por tanto, ya no queda transición para el marcado de contenido IA, y la obligación de aviso del chatbot es exigible desde hace cuatro meses. La supervisión corresponde a las autoridades nacionales de vigilancia del mercado, con un papel limitado de la Oficina de IA. El techo por incumplir la transparencia es de <strong>15 millones de euros o el 3 % de la facturación mundial anual</strong>, el mayor de los dos (artículo 99(4)(g)); las pymes y start-ups pagan el menor (artículo 99(6)).',
      p2h: 'A quién afecta el artículo 50',
      p2a: 'Dos papeles con obligaciones distintas. Un <strong>proveedor</strong> desarrolla un sistema de IA, o lo encarga, y lo introduce en el mercado o lo pone en servicio con su propio nombre — incluida la empresa que pone su marca al modelo de un tercero como asistente propio. Un <strong>responsable del despliegue</strong> usa un sistema de IA bajo su autoridad.',
      p2b: 'La trampa es el artículo 25: poner su nombre o marca en un sistema de terceros, modificarlo sustancialmente o cambiar su finalidad le convierte en proveedor — con sus obligaciones de transparencia. El «asistente de empresa» construido sobre una API es el ejemplo habitual.',
      tArt: 'Artículo', tWho: 'Quién lo debe', tReq: 'Qué exige', tSince: 'Aplicable desde', tProvider: 'Proveedor', tDeployer: 'Responsable', tBoth: 'Ambos',
      r501: 'Informar de que se interactúa con un sistema de IA, salvo que sea obvio.', r502: 'Marcar audio, imagen, vídeo y texto generados por IA de forma legible por máquina y hacerlos detectables.', r503: 'Informar a las personas expuestas a reconocimiento de emociones o categorización biométrica.', r504: 'Divulgar los deepfakes y los textos IA de interés público sin control editorial humano.', r505: 'Presentar la información de forma clara y distinguible, a más tardar en la primera interacción.', r4: 'Garantizar un nivel suficiente de alfabetización IA del personal que trata con IA.',
      d802: '2 ago 2026', d802b: '2 ago 2026 · 2 dic 2026 solo para sistemas introducidos en el mercado antes del 2 ago 2026', d202: '2 feb 2025',
      p3h: 'Qué significa «marcado y detectable»',
      p3a: 'Dos elementos, ambos obligatorios. El resultado debe llevar una marca legible por máquina y debe haber una herramienta de detección disponible para las personas expuestas. Una marca de agua que nadie puede comprobar, o un pie de foto sin marca detrás, no cumple. La Comisión acepta metadatos de procedencia tipo C2PA, marcas de agua, huellas, registros o una combinación, siempre que el resultado sea eficaz, interoperable, robusto y fiable según el estado de la técnica.',
      p3b: 'Si compra la herramienta, el marcado es obligación del proveedor, pero usted no debe eliminarlo. Los plugins de CMS, los codificadores de vídeo y las cadenas de miniaturas son donde desaparecen los metadatos. Pruebe un archivo de principio a fin, guarde la comparación antes/después y pida una declaración escrita.',
      p4h: 'El artículo 4 en un párrafo',
      p4a: 'Proveedores y responsables del despliegue deben adoptar medidas para que el personal que trata con IA tenga un nivel suficiente de alfabetización IA. No hay programa ni certificado obligatorio: lo que se pide es evidencia — quién se formó, en qué, por quién y cuándo. Una sesión grabada de 45 minutos por rol, repetida cuando cambia una herramienta, con registro de asistencia fechado, es defendible para una pequeña empresa.',
      p5h: 'Cómo usar el resultado',
      p5a: '<strong>Enumere cada sistema de IA</strong> que use o entregue, con la fecha de introducción en el mercado.',
      p5b: '<strong>Pegue el aviso correspondiente</strong> donde la persona lo ve de verdad: primera pantalla del chat, pie de la imagen, primera línea del artículo.',
      p5c: '<strong>Haga una captura el día que se publica</strong> y guárdela con la fecha. Esa es la prueba.',
      p5d: '<strong>Forme una vez y regístrelo.</strong> Una fila por persona y sesión basta.',
      p5e: '<strong>Revise cuando cambie el modelo</strong>, no solo una vez al año.',
      p5f: 'El kit de pago añade los avisos en alemán, francés y español para cada superficie, el registro de formación, el inventario de 24 columnas y la lista de 22 puntos. El comprobador gratuito y el kit usan la misma correspondencia.',
      faqh: 'Preguntas frecuentes',
      f1q: '¿Basta una línea «este chat es automático» en el pie de página?', f1a: 'No. El artículo 50(5) exige información clara y distinguible, a más tardar en la primera interacción: la persona debe verla antes o al empezar, no tras bajar hasta el pie de página.',
      f2q: 'Solo usamos ChatGPT internamente. ¿Nos afecta?', f2a: 'Como responsable del despliegue, sí: por el artículo 4 (alfabetización IA), por los deepfakes y textos de interés público del artículo 50(4) y por el reconocimiento de emociones del 50(3) si lo usa. El artículo 50(1) corresponde al proveedor de la herramienta, salvo que ponga su propia marca.',
      f3q: 'Nuestras imágenes vienen de una herramienta que añade metadatos. ¿Ya está?', f3a: 'Solo si los metadatos sobreviven a su cadena de publicación y hay un detector disponible para el público. Pruébelo: descargue la imagen de su página publicada y compruebe metadatos y detector. Si el CMS los elimina, el resultado no está marcado en la práctica.',
      f4q: '¿Un artículo escrito por IA necesita siempre etiqueta?', f4a: 'El artículo 50(4) cubre textos publicados para informar al público sobre asuntos de interés público. No se aplica cuando una persona tiene la responsabilidad editorial y revisó el texto, ni a la edición estándar que no altera sustancialmente el contenido. Guarde el registro de la revisión.',
      f5q: '¿Y los sistemas de alto riesgo?', f5a: 'Las reglas del anexo III se aplican desde el 2 de diciembre de 2027 y las del anexo I desde el 2 de agosto de 2028, tras el Digital Omnibus. Las obligaciones de transparencia del artículo 50 son distintas y ya se aplican.',
      f6q: 'Solo entregamos el modelo. ¿Debemos el aviso de deepfake?', f6a: 'No — el artículo 50(4) pone esa divulgación en el responsable del despliegue que genera o publica el deepfake, y el artículo 50(3) sitúa ahí también el aviso de reconocimiento de emociones. El proveedor debe el artículo 50(1) y el 50(2). La línea cambia si además opera el sistema o publica su resultado: entonces también es responsable del despliegue.',
      f7q: 'Solo desplegamos el chatbot de un proveedor. ¿Debemos el aviso de los artículos 50(1) o 50(5)?', f7a: 'No. El artículo 50(1) corresponde al proveedor del chatbot — el suyo — y el artículo 50(5) se aplica a esa misma divulgación. Pida al proveedor confirmación escrita de que se informa a los usuarios de que hablan con una IA desde el inicio. La respuesta cambia si pone su propia marca en el chatbot o lo modifica sustancialmente (artículo 25); la alfabetización IA (artículo 4) y sus posibles obligaciones de los artículos 50(3) o 50(4) siguen siendo suyas.',
      srch: 'Fuentes oficiales', relTitle: 'Herramientas gratuitas relacionadas',
      rel1: 'Calculadoras de costes B2B', rel2: 'Nómina y horas extra', rel3: 'Coste de contratación global', rel4: 'Calculadoras alemanas', rel5: 'Calculadoras francesas', rel6: 'Calculadoras españolas',
      footAbout: 'Herramientas gratuitas en el navegador para las partes aburridas y caras de llevar un negocio. Sin subir archivos, sin registro.',
      footTools: 'Herramientas', footPrivacy: 'Privacidad', footLegal: 'Aviso legal',
      footDisclaimer: 'Solo ayuda de preparación y redacción. No es asesoramiento jurídico. El artículo 50 lo aplican las autoridades nacionales y su interpretación sigue evolucionando.',
      footRights: 'Solo información, sin responsabilidad por decisiones tomadas a partir de ella.',

      st: { ok: 'Listo', gap: 'Falta', warn: 'Revisar', prep: 'Preparar', na: 'Fuera de ámbito', info: 'Obligación del responsable' },
      dead: { since: 'En vigor desde', past: 'Plazo vencido', prep: 'Preparar antes de', now: 'Ahora', nottrans: 'sin transición para los sistemas introducidos en el mercado a partir de esa fecha', atmarket: 'Exigible desde que lo introduce en el mercado' },
      dates: { a826: '2 ago 2026', d226: '2 dic 2026', d227: '2 dic 2027' },
      ob: {
        lit: { t: 'Alfabetización IA del personal', r: 'Adoptar medidas para que el personal que usa IA tenga un nivel suficiente de alfabetización IA, y registrarlo.', n: '45 minutos por rol, repetidos al cambiar de herramienta, bastan para empezar.' },
        chat: { t: 'Decir a los usuarios que hablan con una IA', r: 'Artículo 50(1): la persona debe saberlo, a más tardar en el primer mensaje, salvo que sea realmente obvio.', n: 'Un nombre humano y un avatar amable no lo hacen obvio.' },
        vendorFollow: { t: 'Haga seguimiento con su proveedor sobre el aviso del chatbot', r: 'El aviso del chatbot es obligación del proveedor: su proveedor debe el artículo 50(1) y, con él, el momento exigido por el artículo 50(5). Pídale confirmación escrita de que se informa a los usuarios de que hablan con una IA desde el inicio, salvo que su propia marca o una modificación sustancial le conviertan en proveedor (artículo 25).', n: 'Si lo comercializa con su marca o lo modifica, el aviso pasa a ser suyo. Guarde la respuesta escrita del proveedor con su inventario de IA.' },
        present: { t: 'Mostrar el aviso donde se ve', r: 'Artículo 50(5): claro, distinguible y accesible, a más tardar en la primera interacción.', n: 'Los enlaces del pie de página o las condiciones no bastan.' },
        mark: { t: 'Marcar el contenido IA como IA', r: 'Artículo 50(2): los resultados deben estar marcados de forma legible por máquina y ser detectables como generados por IA.', n: 'Una etiqueta visible por sí sola no basta.' },
        markDep: { t: 'Conservar el marcado del proveedor', r: 'El marcado es obligación del proveedor. No elimine metadatos y pida una declaración escrita.', n: 'Pruebe una ruta de exportación esta semana.' },
        deep: { t: 'Etiquetar los deepfakes', r: 'Artículo 50(4): divulgar que la imagen, el audio o el vídeo está manipulado por IA.', n: 'En el propio contenido, no solo en la descripción.' },
        pub: { t: 'Divulgar textos IA de interés público', r: 'Artículo 50(4): divulgar textos generados por IA sobre temas de interés público, salvo responsabilidad editorial humana.', n: 'Guarde el registro de revisión.' },
        emo: { t: 'Informar a las personas expuestas a reconocimiento de emociones', r: 'Artículo 50(3): informar a cada persona expuesta, a más tardar en la primera exposición.', n: 'Cartel en el lugar y aviso en pantalla; ofrezca una alternativa.' },
        high: { t: 'Comprobar el uso de alto riesgo', r: 'Las reglas del anexo III se aplican desde el 2 dic 2027 — empleo, crédito, educación, servicios esenciales, biometría.', n: 'Las obligaciones de transparencia ya se aplican.' },
        inv: { t: 'Mantener un inventario de sistemas de IA', r: 'No se puede probar un aviso de un sistema que no está en la lista.', n: 'Una fila por sistema basta para empezar.' },
        scope: { t: 'Hoy fuera del ámbito de la UE', r: 'El artículo 2 se aplica cuando su resultado de IA se usa en la UE o cuando ofrece servicios a personas en la UE.', n: 'Vuelva a comprobarlo antes de lanzar en la UE.' },
        pubExc: { t: 'Texto de interés público — excepción de responsabilidad editorial', r: 'El artículo 50(4) no se aplica a este texto: una persona asume la responsabilidad editorial de la publicación y lo revisó.', n: 'Guarde el registro fechado de la revisión: es lo que prueba la excepción.' },
        roleDep: { t: 'Estos avisos corresponden al responsable del despliegue, no a usted', r: 'Como proveedor debe el artículo 50(1) y el 50(2). El aviso del artículo 50(3) para reconocimiento de emociones y las divulgaciones del artículo 50(4) (deepfakes y textos de interés público) los debe el responsable del despliegue que opera el sistema.', n: 'Si además opera el sistema o publica su resultado, también es responsable del despliegue — responda «Ambos».' }
      },
      vd: { gap1: '{n} carencia por cerrar', gaps: '{n} carencias por cerrar', check1: '{n} punto por revisar', checks: '{n} puntos por revisar', ready: 'Sin carencias declaradas', out: 'Hoy fuera del ámbito de la UE', subGap: '{ok} de {total} obligaciones listas · el resto exige acción ahora', subReady: 'Declara un aviso para cada obligación aplicable. Guarde las pruebas.', subOut: 'Aún no se aplica nada; revíselo antes de su primer usuario en la UE.' },
      pen: { gap: '<strong>Hasta 15 millones de euros o el 3 % de la facturación mundial</strong>El mayor de los dos, por incumplir las obligaciones de transparencia.', ok: '<strong>Hasta 15 millones de euros o el 3 % de la facturación mundial</strong>El mayor de los dos, si se incumple. No declara carencias: guarde las pruebas.', out: '<strong>Hasta 15 millones de euros o el 3 % de la facturación mundial</strong>Cuando haya usuarios en la UE.', tailPast: ' La transición del artículo 50(2) para los sistemas introducidos en el mercado antes del 2 de agosto de 2026 terminó el 2 de diciembre de 2026.', tailNoTrans: ' Ninguna transición del artículo 50(2) se aplica a un sistema introducido en el mercado el 2 de agosto de 2026 o después: el marcado era exigible desde el 2 de agosto de 2026 o desde su introducción en el mercado.' },
      exHeading: 'Ejemplos', exLead: 'Cuatro conjuntos de respuestas que muestran ambas fechas de mercado, el caso de solo proveedor y un responsable del despliegue con el chatbot de un tercero. Cada enlace abre el comprobador con esas respuestas.', exAt: 'Introducido antes del 2 ago 2026', exA: 'Chatbot e imágenes IA en línea desde marzo de 2026. La transición del artículo 111(4) corría hasta el 2 de diciembre de 2026 y ya pasó: un contenido sin marcar es una carencia hoy, no más adelante.', exBt: 'Introducido después del 2 ago 2026', exB: 'La misma empresa lanzando el mismo asistente en septiembre de 2026 nunca tuvo transición: el artículo 50(2) se aplicaba desde el 2 de agosto de 2026, y el resultado cita esa fecha en lugar de diciembre.', exCt: 'Solo proveedor', exC: 'Un equipo que entrega un modelo de imagen con su propia marca. El artículo 50(1) y el 50(2) son suyos; la divulgación de deepfakes corresponde a los clientes que lo despliegan — se muestra como obligación del responsable, no como carencia.', exDt: 'Responsable — solo chatbot de terceros', exD: 'Una empresa que solo despliega el chatbot de atención al cliente de su proveedor y aún no muestra ningún aviso: el artículo 50(1) es obligación del proveedor, así que el resultado muestra un seguimiento con el proveedor en lugar de atribuir el plazo del 50(5) al responsable.', exOpen: 'Abrir el ejemplo',
      snipLabel: { chat: 'Aviso de chatbot — pegar en el primer mensaje', content: 'Aviso de imagen IA — en el pie de foto', deep: 'Aviso de deepfake — en el contenido', pub: 'Pie de artículo — texto de interés público', policy: 'Política de IA — un párrafo', vendor: 'Seguimiento al proveedor — pedir confirmación escrita' },
      snip: {
        chat: 'Está hablando con un asistente de IA, no con una persona. Las respuestas se generan automáticamente y pueden ser incompletas o incorrectas. Para hablar con una persona, escriba a [correo / teléfono].',
        content: 'Imagen generada por IA. Creada con [herramienta] el [fecha]. No es la fotografía de un suceso real.',
        deep: 'Este vídeo se ha modificado con IA. El rostro y la voz de [persona] son sintéticos y no muestran lo que esa persona dijo o hizo realmente.',
        pub: 'Este artículo se redactó con ayuda de IA y fue revisado y editado por [nombre], [cargo], responsable de su contenido.',
        policy: 'Usamos sistemas de IA para [finalidades]. El personal recibe formación en alfabetización IA antes del primer uso y cuando cambia una herramienta de forma sustancial. Avisamos cuando alguien interactúa con una IA y etiquetamos el contenido generado por IA. [Nombre/cargo] es responsable de esta política y la revisa cada año.',
        vendor: 'Hola: utilizamos [producto] como chatbot de atención al cliente. Según el artículo 50(1) del Reglamento europeo de IA (2024/1689), usted, como proveedor, debe asegurarse de que los usuarios sepan que interactúan con un sistema de IA, y el artículo 50(5) exige que esa información sea clara y distinguible a más tardar en la primera interacción. Le rogamos que nos confirme por escrito que su chatbot muestra este aviso antes del primer mensaje y que nos avise si cambia.'
      },
      snipMore: 'Las versiones en alemán, francés y español de cada aviso están en el kit.'
    }
  };

  var LANGS = ['en', 'de', 'fr', 'es'];
  var DEFAULT = { q1: 'yes', q2: 'both', uses: { chat: true, content: true, deepfake: false, emotion: false, publictext: false, internal: false }, q4: 'before', q5: 'no', q6: 'visible', q7: 'no', q8: 'no', q9: 'no' };
  var state = JSON.parse(JSON.stringify(DEFAULT));
  /* Four documented paths: both market dates, a provider-only case and a deployer with a third-party chatbot. ?ex=a|b|c|d loads one. */
  var EXAMPLES = {
    a: { q1: 'yes', q2: 'both', uses: { chat: true, content: true, deepfake: false, emotion: false, publictext: false, internal: false }, q4: 'before', q5: 'no', q6: 'visible', q7: 'no', q8: 'no', q9: 'no' },
    b: { q1: 'yes', q2: 'both', uses: { chat: true, content: true, deepfake: false, emotion: false, publictext: false, internal: false }, q4: 'after', q5: 'yes', q6: 'visible', q7: 'no', q8: 'planned', q9: 'no' },
    c: { q1: 'yes', q2: 'provider', uses: { chat: true, content: true, deepfake: true, emotion: false, publictext: false, internal: false }, q4: 'before', q5: 'no', q6: 'visible', q7: 'no', q8: 'no', q9: 'no' },
    d: { q1: 'yes', q2: 'deployer', uses: { chat: true, content: false, deepfake: false, emotion: false, publictext: false, internal: false }, q4: 'na', q5: 'no', q6: 'na', q7: 'no', q8: 'no', q9: 'no' }
  };
  var lang = 'en';

  function $(id) { return document.getElementById(id); }

  function pickLang() {
    try {
      var q = (location.search.match(/[?&]lang=(en|de|fr|es)/i) || [])[1];
      if (q) { return q.toLowerCase(); }
      var saved = localStorage.getItem('euaiact-lang');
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
    var link = $('kitLink');
    if (link) { link.href = KIT_URL; }
    try { localStorage.setItem('euaiact-lang', lang); } catch (e) {}
    render();
  }

  function statusPill(s) {
    return { ok: 'good', gap: 'bad', warn: 'warn', prep: 'prep', na: 'warn', info: 'prep' }[s] || '';
  }

  function compute() {
    var F = [], uses = state.uses;
    if (state.q1 === 'no') {
      F.push({ art: 'Art. 2', k: 'scope', s: 'na' });
      return F;
    }
    F.push({ art: 'Art. 4', k: 'lit', s: state.q8 === 'yes' ? 'ok' : (state.q8 === 'planned' ? 'warn' : 'gap'), dead: 'since' });

    var isProvider = state.q2 === 'provider' || state.q2 === 'both';
    var isDeployer = state.q2 === 'deployer' || state.q2 === 'both';
    var deployerOnly = state.q2 === 'deployer';
    /* Article 111(4): the 2 Dec 2026 transition covered systems already on the
       market before 2 Aug 2026 only. A system placed on the market on or after
       that date was subject to Article 50(2) from 2 August 2026 (or from market day). */
    var markDead = state.q4 === 'before' ? 'past' : (state.q4 === 'after' ? 'nottrans' : 'atmarket');
    var depOwed = [];

    if (uses.chat) {
      if (isProvider) { F.push({ art: 'Art. 50(1)', k: 'chat', s: state.q5 === 'yes' ? 'ok' : (state.q5 === 'obvious' ? 'warn' : 'gap'), dead: 'since' }); }
      /* A deployer of a third-party chatbot does not owe the 50(1) notice — the vendor does —
         so show a vendor follow-up instead of counting the notice against this organisation. */
      if (deployerOnly) { F.push({ art: 'Art. 50(1) · 50(5)', k: 'vendorFollow', s: state.q5 === 'yes' ? 'ok' : 'warn', dead: 'since' }); }
    }
    if (uses.content) {
      if (isProvider) { F.push({ art: 'Art. 50(2)', k: 'mark', s: state.q6 === 'both' ? 'ok' : 'gap', dead: markDead }); }
      if (deployerOnly) { F.push({ art: 'Art. 50(2)', k: 'markDep', s: state.q6 === 'both' ? 'ok' : 'warn', dead: 'since' }); }
    }
    if (uses.deepfake) {
      if (isDeployer) { F.push({ art: 'Art. 50(4)', k: 'deep', s: (state.q6 === 'both' || state.q6 === 'visible') ? 'ok' : 'gap', dead: 'since' }); }
      else { depOwed.push('50(4)'); }
    }
    if (uses.publictext) {
      if (isDeployer) {
        /* Article 50(4) second subparagraph: no disclosure where a human holds
           editorial responsibility for the publication and reviewed the text. */
        if (state.q9 === 'yes') { F.push({ art: 'Art. 50(4)', k: 'pubExc', s: 'ok', dead: 'since' }); }
        else { F.push({ art: 'Art. 50(4)', k: 'pub', s: (state.q6 === 'both' || state.q6 === 'visible') ? 'ok' : 'gap', dead: 'since' }); }
      } else { depOwed.push('50(4)'); }
    }
    if (uses.emotion) {
      if (isDeployer) { F.push({ art: 'Art. 50(3)', k: 'emo', s: 'warn', dead: 'since' }); }
      else { depOwed.push('50(3)'); }
    }
    /* Article 50(5) only attaches to a disclosure the selected role itself owes under Article 50:
       the provider's 50(1) chatbot notice, or the deployer's 50(3) and 50(4) notices.
       A deployer of a third-party chatbot owes neither of those — the vendor does. */
    var providerNotice = isProvider && uses.chat;
    var deployerNotice = isDeployer && (uses.deepfake || uses.emotion || (uses.publictext && state.q9 !== 'yes'));
    var noticeDuty = providerNotice || deployerNotice;
    if (noticeDuty && state.q5 === 'no') {
      F.push({ art: 'Art. 50(5)', k: 'present', s: 'gap', dead: 'since' });
    }
    if (depOwed.length) {
      /* provider only: the deployer duties were selected, but this role does not owe them */
      F.push({ art: 'Art. 50(3)–(4)', k: 'roleDep', s: 'info' });
    }
    if (state.q7 !== 'no') { F.push({ art: 'Art. 6 + III', k: 'high', s: 'prep', dead: 'prep' }); }
    return F;
  }

  function deadText(d) {
    var t = T[lang], D = t.dates;
    if (!d) { return ''; }
    if (d === 'past') { return t.dead.past + ' · ' + D.d226; }
    if (d === 'since') { return t.dead.since + ' ' + D.a826; }
    if (d === 'nottrans') { return t.dead.since + ' ' + D.a826 + ' · ' + t.dead.nottrans; }
    if (d === 'atmarket') { return t.dead.atmarket; }
    if (d === 'prep') { return t.dead.prep + ' ' + D.d227; }
    if (d === 'now') { return t.dead.now; }
    return '';
  }

  function snippetKey() {
    var u = state.uses;
    /* Deployer of a third-party chatbot only: the notice is the vendor's, so offer a written follow-up. */
    if (state.q2 === 'deployer' && u.chat && !u.content && !u.deepfake && !u.publictext && !u.emotion) { return 'vendor'; }
    if (u.chat) { return 'chat'; }
    if (u.deepfake) { return 'deep'; }
    if (u.content) { return 'content'; }
    if (u.publictext) { return 'pub'; }
    return 'policy';
  }

  function render() {
    var t = T[lang];
    syncQ9();
    var F = compute();
    var gaps = 0, warns = 0, preps = 0, oks = 0;
    for (var i = 0; i < F.length; i++) {
      if (F[i].s === 'gap') { gaps++; }
      else if (F[i].s === 'warn') { warns++; }
      else if (F[i].s === 'prep') { preps++; }
      else if (F[i].s === 'ok') { oks++; }
    }
    /* rows that are neither ready nor pressing (out of scope, deployer duty) do not count as duties */
    var total = gaps + warns + preps + oks;
    var out = state.q1 === 'no';

    var head, sub, pill, tone;
    if (out) { head = t.vd.out; sub = t.vd.subOut; pill = t.st.na; tone = 'warn'; }
    else if (gaps > 0) { head = (gaps === 1 ? t.vd.gap1 : t.vd.gaps).replace('{n}', gaps); sub = t.vd.subGap.replace('{ok}', oks).replace('{total}', total); pill = t.st.gap; tone = 'bad'; }
    else if (warns > 0 || preps > 0) { var nn = warns + preps; head = (nn === 1 ? t.vd.check1 : t.vd.checks).replace('{n}', nn); sub = t.vd.subGap.replace('{ok}', oks).replace('{total}', total); pill = t.st.warn; tone = 'warn'; }
    else { head = t.vd.ready; sub = t.vd.subReady; pill = t.st.ok; tone = 'good'; }

    $('verdict').textContent = head;
    $('verdictSub').textContent = sub;
    var vp = $('verdictPill');
    vp.textContent = pill;
    vp.className = 'pill ' + tone;

    var html = '';
    for (var j = 0; j < F.length; j++) {
      var f = F[j], o = t.ob[f.k];
      html += '<div class="finding" data-status="' + f.s + '">'
        + '<span class="fdot" aria-hidden="true"></span>'
        + '<div><div class="f-head"><span class="f-art">' + f.art + '</span>'
        + '<span class="f-title">' + o.t + '</span>'
        + '<span class="pill ' + statusPill(f.s) + '">' + t.st[f.s] + '</span></div>'
        + '<p class="f-req">' + o.r + '</p>'
        + (o.n ? '<p class="f-note">' + o.n + '</p>' : '')
        + (deadText(f.dead) ? '<p class="f-dead">' + deadText(f.dead) + '</p>' : '') + '</div></div>';
    }
    $('findings').innerHTML = html;

    $('penBody').innerHTML = out ? t.pen.out : (gaps > 0 ? t.pen.gap : t.pen.ok)
      + (out ? '' : (state.uses.content ? (state.q4 === 'after' ? t.pen.tailNoTrans : (state.q4 === 'before' ? t.pen.tailPast : '')) : ''));

    var sk = snippetKey();
    var labelEl = document.querySelector('.snippet-head h3');
    if (labelEl) { labelEl.textContent = t.snipLabel[sk]; }
    $('snippet').textContent = t.snip[sk] + (sk === 'vendor' ? '' : '\n\n' + t.snipMore);

    var live = $('live');
    if (live) { live.textContent = head + '. ' + sub; }
  }

  function syncQ9() {
    var box = $('f-q9');
    if (box) { box.hidden = !state.uses.publictext; }
  }

  function applyState(next) {
    state = JSON.parse(JSON.stringify(next));
    ['q1', 'q2', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9'].forEach(function (id) {
      var el = $(id);
      if (el) { el.value = state[id]; }
    });
    var c = document.querySelectorAll('#q3 [data-use]');
    for (var k = 0; k < c.length; k++) {
      var u = c[k].getAttribute('data-use');
      c[k].setAttribute('aria-pressed', state.uses[u] ? 'true' : 'false');
    }
    syncQ9();
    render();
  }

  function bind() {
    ['q1', 'q2', 'q4', 'q5', 'q6', 'q7', 'q8', 'q9'].forEach(function (id) {
      var el = $(id);
      if (el) { el.addEventListener('change', function () { state[id] = el.value; render(); }); }
    });
    var chips = document.querySelectorAll('#q3 [data-use]');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        var u = this.getAttribute('data-use');
        state.uses[u] = !state.uses[u];
        this.setAttribute('aria-pressed', state.uses[u] ? 'true' : 'false');
        render();
      });
    }
    $('btnReset').addEventListener('click', function () { applyState(DEFAULT); });
    $('btnPrint').addEventListener('click', function () { window.print(); });
    $('btnCopy').addEventListener('click', function () {
      var el = $('btnCopy'), txt = $('snippet').textContent, t = T[lang];
      function done(ok) {
        el.textContent = ok ? t.copied : t.copy;
        setTimeout(function () { el.textContent = t.copy; }, 1800);
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(function () { done(true); }, function () { done(false); });
      } else {
        var ta = document.createElement('textarea');
        ta.value = txt; document.body.appendChild(ta); ta.select();
        try { done(document.execCommand('copy')); } catch (e) { done(false); }
        document.body.removeChild(ta);
      }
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
  }

  bind();
  applyLang(pickLang());
  (function exampleFromUrl() {
    var m = (location.search.match(/[?&]ex=([abcd])(?:$|[&#])/i) || [])[1];
    if (m) { applyState(EXAMPLES[m.toLowerCase()]); }
  })();
})();
