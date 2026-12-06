#!/usr/bin/env python3
"""Usage-counter + B-group navigation rollout (runs inside a repository checkout).

    python3 patch.py .

Called by the temporary workflow each repository gets; it patches the pages in place
and the workflow commits the result. Idempotent.
"""
import os
import re
import subprocess
import sys

SLUGS = {"ae-calc": {"ar.html": "ae-ar", "index.html": "ae-index", "small-business-relief-calculator-ar.html": "ae-small-business-relief-calculator-ar", "small-business-relief-calculator.html": "ae-small-business-relief"}, "aicalc": {"ai-api-token-cost-calculator.html": "aicalc-ai-api-token-cost", "ai-shorts-clipper-calculator.html": "aicalc-ai-shorts-clipper", "ai-video-gen-calculator.html": "aicalc-ai-video-gen", "ai-voice-cost-calculator.html": "aicalc-ai-voice-cost", "b2b-automation-roi.html": "aicalc-b2b-automation-roi", "de/index.html": "aicalc-de", "elevenlabs-character-cost-calculator.html": "aicalc-elevenlabs-character-cost", "es/index.html": "aicalc-es", "heygen-vs-did-cost-calculator.html": "aicalc-heygen-vs-did-cost", "index.html": "aicalc-index", "ja/index.html": "aicalc-ja", "llm-api-token-calculator.html": "aicalc-llm-api-token", "llms-txt-generator.html": "aicalc-llms-txt"}, "at-calc": {"index.html": "at-calc-index"}, "au-calc": {"index.html": "au-index", "payday-super-calculator.html": "au-payday-super"}, "b2b-calc": {"affiliate-db.html": "b2b-b2b-calc-affiliate-db", "amazon-fba-vs-fbm-margin-calculator.html": "b2b-b2b-calc-amazon-fba-vs-fbm-margin", "california-overtime-calculator.html": "b2b-b2b-calc-california-overtime", "contractor-vs-employee-cost-calculator.html": "b2b-b2b-calc-contractor-vs-employee-cost", "crypto-1099da-calculator.html": "b2b-b2b-calc-crypto-1099da", "eaa-ada-accessibility-checker.html": "b2b-b2b-calc-eaa-ada-accessibility", "eu-ai-act-checker.html": "b2b-b2b-calc-eu-ai-act", "fba-carrier-claim-calculator.html": "b2b-b2b-calc-fba-carrier-claim", "field-service-margin-calculator.html": "b2b-b2b-calc-field-service-margin", "global-hire-cost-calculator.html": "b2b-b2b-calc-global-hire-cost", "index.html": "b2b-b2b-calc", "no-tax-tips-overtime-calculator.html": "b2b-b2b-calc-no-tax-tips-overtime", "payment-fee-calculator.html": "b2b-b2b-calc-payment-fee", "payment-processor-comparison-2026.html": "b2b-processor-2026", "payroll-overtime-calculator.html": "b2b-b2b-calc-payroll-overtime", "property-tax-appeal-calculator.html": "b2b-b2b-calc-property-tax-appeal", "quarterly-estimated-tax-calculator.html": "b2b-b2b-calc-quarterly-estimated-tax", "s-corp-tax-savings-calculator.html": "b2b-b2b-calc-s-corp-tax-savings", "security-deposit-damages-calculator.html": "b2b-b2b-calc-security-deposit-damages", "snowflake-cost-calculator.html": "b2b-b2b-calc-snowflake-cost", "social-security-break-even-calculator.html": "b2b-b2b-calc-social-security-break-even", "uk-mtd-2027-checker.html": "b2b-b2b-calc-uk-mtd-2027", "us-overtime-pay-calculator.html": "b2b-b2b-calc-us-overtime-pay"}, "be-calc": {"fr.html": "be-fr", "index.html": "be-index"}, "br-calc": {"index.html": "br-index"}, "ca-calc": {"fr.html": "ca-fr", "index.html": "ca-index"}, "de-rechner": {"index.html": "de-index", "kleinunternehmer-rechner.html": "de-kleinunternehmer", "minijob-603-rechner.html": "de-minijob-603", "mwst-honorar-rechner.html": "de-mwst-honorar", "saeule-3a-nachzahlung-ch.html": "de-saeule-3a-nachzahlung-ch", "xrechnung-checker.html": "de-xrechnung"}, "dk-calc": {"index.html": "dk-index"}, "es-calc": {"aguinaldo-finiquito-mexico.html": "es-aguinaldo-finiquito-mexico", "autonomo-cuota-real-2026.html": "es-autonomo-cuota-real-2026", "boleta-honorarios-chile.html": "es-boleta-honorarios-chile", "calculadora-autonomo.html": "es-calculadora-autonomo", "calculadora-iva-margen.html": "es-calculadora-iva-margen", "index.html": "es-index", "prima-servicios-2026-colombia.html": "es-prima-servicios-2026-colombia", "verifactu-checker.html": "es-verifactu"}, "eu-trade-calc": {"battery-dpp-generator.html": "eu-battery-dpp", "cbam-calculator.html": "eu-cbam", "cra-sbom-generator.html": "eu-cra-sbom", "eudr-geojson-validator.html": "eu-eudr-geojson", "index.html": "eu-index", "ppwr-packaging-checker.html": "eu-ppwr-packaging"}, "fi-calc": {"index.html": "fi-index"}, "finds": {"index.html": "finds-finds"}, "finds-en": {"desk-setup-guide.html": "finds-en-finds-en-desk-setup", "humidity-guide.html": "finds-en-finds-en-humidity", "index.html": "finds-en-finds-en"}, "fr-calc": {"calculateur-auto-entrepreneur.html": "fr-calculateur-auto-entrepreneur", "calculateur-plus-value-lmnp.html": "fr-calculateur-plus-value-lmnp", "calculateur-tjm-freelance.html": "fr-calculateur-tjm-freelance", "dpe-renovation-roi.html": "fr-dpe-renovation-roi", "factur-x-checker.html": "fr-factur-x", "index.html": "fr-index"}, "id-calc": {"biaya-admin-shopee-2026.html": "id-biaya-admin-shopee-2026", "biaya-komisi-tiktok-2026.html": "id-biaya-komisi-tiktok-2026", "harga-jual-bep.html": "id-harga-jual-bep", "index.html": "id-index", "kalkulator-shopee.html": "id-kalkulator-shopee", "kalkulator-tiktok-shop.html": "id-kalkulator-tiktok-shop"}, "ie-calc": {"index.html": "ie-index"}, "in-calc": {"index.html": "in-index"}, "it-calc": {"index.html": "it-index"}, "jp-calc": {"freelance-tax-invoice-calculator.html": "jp-freelance-tax-invoice", "furusato-nozei-calculator.html": "jp-furusato-nozei", "index.html": "jp-index", "invoice-3wari-tokurei.html": "jp-invoice-3wari-tokurei", "mercari-profit-calculator.html": "jp-mercari-profit", "nenshu-no-kabe-calculator.html": "jp-nenshu-no-kabe", "shin-nisa-simulator.html": "jp-shin-nisa", "souzoku-touki-checker.html": "jp-souzoku-touki"}, "microcalc": {"etsy-fee-calculator.html": "microcalc-etsy-fee", "index.html": "microcalc-index", "pod-margin-calculator.html": "microcalc-pod-margin", "tiktok-coins-to-usd.html": "microcalc-tiktok-coins-to-usd", "twitch-bits-to-usd.html": "microcalc-twitch-bits-to-usd", "youtube-rpm-calculator.html": "microcalc-youtube-rpm", "youtube-shorts-payout-calculator.html": "microcalc-youtube-shorts-payout"}, "my-calc": {"index.html": "my-index"}, "nl-calc": {"index.html": "nl-index"}, "no-calc": {"index.html": "no-index"}, "nz-calc": {"index.html": "nz-index"}, "ph-calc": {"index.html": "ph-index"}, "pl-ksef": {"index.html": "pl-ksef-index"}, "pt-calc": {"index.html": "pt-index"}, "quickcalc": {"index.html": "quick-quickcalc"}, "ro-calc": {"index.html": "ro-index"}, "jwrkh0943-ctrl.github.io": {"2026-freelance-tax-index.html": "root-2026-freelance-tax", "index.html": "root-index"}, "sa-calc": {"index.html": "sa-index"}, "se-calc": {"index.html": "se-index"}, "sg-calc": {"index.html": "sg-index"}, "shortsafe": {"capcut-safe-zone.html": "shortsafe-capcut-safe-zone", "index.html": "shortsafe-index", "instagram-reels-safe-zone.html": "shortsafe-instagram-reels-safe-zone", "tiktok-safe-zone.html": "shortsafe-tiktok-safe-zone", "youtube-shorts-safe-zone.html": "shortsafe-youtube-shorts-safe-zone"}, "taxcheck-kr": {"33-percent-refund-calculator.html": "taxcheck-33-percent-refund", "about.html": "taxcheck-about", "annual-salary-net-pay-calculator.html": "taxcheck-annual-salary-net-pay", "creator.html": "taxcheck-creator", "freelancer-bookkeeping-vs-expense-rate.html": "taxcheck-freelancer-bookkeeping-vs", "index.html": "taxcheck-index", "inheritance-gift-tax-calculator.html": "taxcheck-inheritance-gift-tax", "margin.html": "taxcheck-margin", "real-estate-tax-calculator.html": "taxcheck-real-estate-tax", "severance-unemployment-calculator.html": "taxcheck-severance-unemployment", "side-job.html": "taxcheck-side-job", "yearend-card-golden-ratio.html": "taxcheck-yearend-card-golden-ratio", "yearend-tax-credit-guide.html": "taxcheck-yearend-tax-credit"}, "thumbcheck": {"index.html": "thumb-thumbcheck"}, "tw-calc": {"bonus-calculator.html": "tw-bonus", "index.html": "tw-index", "nhi-4x-threshold.html": "tw-nhi-4x-threshold", "split-bonus-calculator.html": "tw-split-bonus"}, "voiceready": {"about.html": "voice-about", "ai-voiceover-script.html": "voice-ai-voiceover-script", "elevenlabs-pauses.html": "voice-elevenlabs-pauses", "index.html": "voice-index", "pronunciation-dictionary.html": "voice-pronunciation-dictionary", "script-length.html": "voice-script-length", "ssml-break-generator.html": "voice-ssml-break", "tts-sound-human.html": "voice-tts-sound-human"}}

# ---------------------------------------------------------------- navigation --
ES_ITEMS = [
    ('index.html', 'Inicio', None),
    ('calculadora-autonomo.html', 'Autónomo', 'Autón.'),
    ('autonomo-cuota-real-2026.html', 'Cuota real', 'Cuota'),
    ('calculadora-iva-margen.html', 'IVA y margen', 'IVA'),
    ('verifactu-checker.html', 'Verifactu', 'Verif.'),
    ('aguinaldo-finiquito-mexico.html', 'Aguinaldo', 'Aguin.'),
    ('prima-servicios-2026-colombia.html', 'Prima 42 h', 'Prima'),
    ('boleta-honorarios-chile.html', 'Boleta Chile', 'Boleta'),
    ('https://jwrkh0943-ctrl.github.io/', 'Más herramientas', None),
]
FR_ITEMS = [
    ('index.html', 'Accueil', None),
    ('calculateur-auto-entrepreneur.html', 'Micro-entreprise', None),
    ('calculateur-tjm-freelance.html', 'TJM', None),
    ('calculateur-plus-value-lmnp.html', 'LMNP', None),
    ('dpe-renovation-roi.html', 'DPE', None),
    ('factur-x-checker.html', 'Factur-X', None),
    ('https://jwrkh0943-ctrl.github.io/', 'Autres outils', None),
]
JP_ITEMS = [
    ('index.html', 'ホーム'),
    ('mercari-profit-calculator.html', 'メルカリ利益'),
    ('freelance-tax-invoice-calculator.html', '報酬・消費税'),
    ('souzoku-touki-checker.html', '相続登記'),
    ('nenshu-no-kabe-calculator.html', '年収の壁'),
    ('furusato-nozei-calculator.html', 'ふるさと納税'),
    ('shin-nisa-simulator.html', '新NISA'),
    ('invoice-3wari-tokurei.html', 'インボイス4方式'),
]
JP_FOOTER = [
    ('index.html', 'ホーム'),
    ('mercari-profit-calculator.html', 'メルカリ利益・手数料 計算機'),
    ('freelance-tax-invoice-calculator.html', 'フリーランス報酬・消費税 計算機'),
    ('souzoku-touki-checker.html', '相続登記 期限・登録免許税チェッカー'),
    ('nenshu-no-kabe-calculator.html', '年収の壁 2026 手取りシミュレーター'),
    ('furusato-nozei-calculator.html', 'ふるさと納税 2026 控除上限額シミュレーター'),
    ('shin-nisa-simulator.html', '新NISA 積立・複利シミュレーター'),
    ('invoice-3wari-tokurei.html', 'インボイス 2割→3割特例・簡易・本則比較'),
    ('https://jwrkh0943-ctrl.github.io/', 'ほかの無料ツール（Tools Lab）'),
    ('https://jwrkh0943-ctrl.github.io/de-rechner/', 'ドイツ語・フリーランス税金計算機'),
    ('https://jwrkh0943-ctrl.github.io/es-calc/', 'スペイン語・自営業者の手取り計算機'),
    ('https://jwrkh0943-ctrl.github.io/fr-calc/', 'フランス語・フリーランスの日額単価計算機'),
    ('https://jwrkh0943-ctrl.github.io/eu-trade-calc/', 'EU CBAM・EUDR チェッカー（英語）'),
]
MICRO_ITEMS = [
    ('etsy-fee-calculator.html', 'Etsy'),
    ('pod-margin-calculator.html', 'Print on demand'),
    ('twitch-bits-to-usd.html', 'Twitch'),
    ('tiktok-coins-to-usd.html', 'TikTok'),
    ('youtube-rpm-calculator.html', 'YouTube RPM'),
    ('youtube-shorts-payout-calculator.html', 'Shorts payout'),
]

NAV_CSS = """/* Canonical site navigation - 2026-12-06.
   One identical menu on every page of this site: the current page stays in the list
   (aria-current) so the menu never loses an item. No horizontal scrolling; narrow
   screens put the menu on its own full-width row that wraps, and the header stops
   sticking so the extra rows scroll away. Touch targets are at least 40px tall. */
header.site-header .head-inner,
header.site-header .header-inner,
header.site .site-inner{display:flex;align-items:center;gap:14px;flex-wrap:nowrap;min-height:0}

header.site-header nav.nav,
header.site nav.top,
header.site-header .header-inner nav.nav{
  display:flex;flex-wrap:wrap;align-items:center;justify-content:flex-end;
  gap:2px 8px;margin-left:auto;padding:0;overflow:visible;min-width:0;
  font-size:13px;position:static;height:auto;max-height:none}

header.site-header nav.nav a,
header.site nav.top a,
header.site-header .header-inner nav.nav a{
  display:inline-flex;align-items:center;min-height:40px;padding:0 8px;
  border-radius:8px;white-space:nowrap;flex:0 0 auto;font-size:13px;line-height:1.2}

header.site-header nav.nav a[aria-current="page"],
header.site nav.top a[aria-current="page"],
header.site-header .header-inner nav.nav a[aria-current="page"]{
  background-color:rgba(128,128,128,.16);font-weight:700}

header.site-header nav.nav a.opt,
header.site nav.top a.opt{display:inline-flex}

@media (max-width:860px){
  header.site-header,
  header.site{position:static;top:auto}
  header.site-header .head-inner,
  header.site-header .header-inner,
  header.site .site-inner{flex-wrap:wrap;row-gap:0}
  header.site-header nav.nav,
  header.site nav.top,
  header.site-header .header-inner nav.nav{
    order:3;flex:1 0 100%;justify-content:flex-start;margin-left:0;
    gap:0 2px;padding-bottom:2px;font-size:12.5px}
  header.site-header nav.nav a,
  header.site nav.top a,
  header.site-header .header-inner nav.nav a{
    min-height:42px;padding:0 7px;font-size:12.5px}
}

@media (max-width:420px){
  header.site-header .brand .brand-mark,
  header.site-header .brand .mark{display:inline-flex}
}

@media print{
  header.site-header nav.nav,
  header.site nav.top{display:none!important}
}
"""


def es_nav(page):
    out = ['<nav class="nav" aria-label="Menú principal">']
    for href, label, tiny in ES_ITEMS:
        cur = ' aria-current="page"' if href == page else ''
        if tiny:
            out.append('      <a href="%s"%s><span class="nav-long">%s</span><span class="nav-tiny">%s</span></a>'
                       % (href, cur, label, tiny))
        elif href.endswith('.html'):
            out.append('      <a href="%s"%s>%s</a>' % (href, cur, label))
        else:
            out.append('      <a class="opt" href="%s">%s</a>' % (href, label))
    out.append('    </nav>')
    return '\n'.join(out)


def fr_nav(page):
    out = ['<nav class="nav" aria-label="Menu principal">']
    for href, label, _ in FR_ITEMS:
        cur = ' aria-current="page"' if href == page else ''
        if href.endswith('.html'):
            out.append('      <a href="%s"%s>%s</a>' % (href, cur, label))
        else:
            out.append('      <a class="opt" href="%s">%s</a>' % (href, label))
    out.append('    </nav>')
    return '\n'.join(out)


def jp_nav(page):
    out = ['<nav class="top" aria-label="メインメニュー">']
    for href, label in JP_ITEMS:
        cur = ' aria-current="page"' if href == page else ''
        out.append('      <a href="%s"%s>%s</a>' % (href, cur, label))
    out.append('    </nav>')
    return '\n'.join(out)


def jp_footer_nav(page):
    out = ['<nav aria-label="フッターメニュー">']
    for href, label in JP_FOOTER:
        if href.startswith('http'):
            out.append('      <a href="%s" target="_blank" rel="noopener">%s</a>' % (href, label))
        else:
            out.append('      <a href="%s">%s</a>' % (href, label))
    out.append('    </nav>')
    return '\n'.join(out)


def micro_nav(page):
    out = ['<nav class="nav" aria-label="Calculators">']
    for href, label in MICRO_ITEMS:
        cur = ' aria-current="page"' if href == page else ''
        out.append('      <a href="%s"%s>%s</a>' % (href, cur, label))
    out.append('    </nav>')
    return '\n'.join(out)


SITE_CSS = {
    'es-calc': ('styles.css', """
/* 2026-12-06: 360px 가로 넘침 제거 (segmented control, 긴 코드 토큰) */
.seg2{max-width:100%}
@media (max-width:420px){
  .seg2{display:flex;flex-wrap:wrap;width:100%}
  .seg2>*{flex:1 1 100%;justify-content:center;text-align:center}
}
code{overflow-wrap:anywhere}
"""),
}


NAV_SITES = {
    'es-calc': (es_nav, r'<nav class="nav" aria-label="Men[^"]*">.*?</nav>'),
    'fr-calc': (fr_nav, r'<nav class="nav" aria-label="Menu principal">.*?</nav>'),
    'microcalc': (micro_nav, r'<nav class="nav" aria-label="Calculators">.*?</nav>'),
}


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def write(p, s):
    with open(p, 'w', encoding='utf-8') as f:
        f.write(s)


def add_usage(path, slug):
    doc = read(path)
    if 'usage.js' in doc:
        return False
    tag = '<script defer src="/usage.js" data-slug="%s"></script>' % slug
    i = doc.lower().rfind('</body>')
    doc = (doc.rstrip() + '\n' + tag + '\n') if i == -1 else (doc[:i] + tag + '\n' + doc[i:])
    write(path, doc)
    return True


def ensure_head_bits(path):
    doc = read(path)
    new = doc
    if 'name="viewport"' not in new:
        new = re.sub(r'(<head[^>]*>)', r'\1\n<meta name="viewport" content="width=device-width, initial-scale=1">',
                     new, count=1)
    if 'nav.css' not in new:
        new = new.replace('</head>', '  <link rel="stylesheet" href="nav.css?v=1">\n</head>', 1)
    if new != doc:
        write(path, new)
        return True
    return False


def replace_nav(doc, page):
    site = repo_name('.')
    if site in NAV_SITES:
        build, pat = NAV_SITES[site]
        return re.sub(pat, lambda m: build(page), doc, count=1, flags=re.S)
    if site == 'jp-calc':
        doc = re.sub(r'<nav class="top" aria-label="[^"]*">.*?</nav>',
                     lambda m: jp_nav(page), doc, count=1, flags=re.S)
        m = re.search(r'<footer class="site">.*?(<nav[^>]*>.*?</nav>)', doc, flags=re.S)
        if m:
            doc = doc[:m.start(1)] + jp_footer_nav(page) + doc[m.end(1):]
        return doc
    return doc


def repo_name(root='.'):
    try:
        url = subprocess.check_output(['git', 'config', '--get', 'remote.origin.url'], cwd=root).decode().strip()
        name = url.rstrip('/').split('/')[-1]
        return name[:-4] if name.endswith('.git') else name
    except Exception:
        return os.path.basename(os.path.abspath(root))


def main():
    root = sys.argv[1] if len(sys.argv) > 1 else '.'
    repo = repo_name(root)
    pages = SLUGS.get(repo, {})
    site = repo if repo in ('es-calc', 'fr-calc', 'jp-calc', 'microcalc') else None
    counted = navcount = 0
    touched = []

    targets = set(pages)
    if site:
        for name in os.listdir(root):
            if name.endswith('.html') and name != 'googlef5ff5dbea676c314.html':
                targets.add(name)

    for rel in sorted(targets):
        path = os.path.join(root, rel)
        if not os.path.isfile(path):
            print('missing:', rel)
            continue
        if rel in pages:
            if add_usage(path, pages[rel]):
                counted += 1
                touched.append(rel)
        if site and '/' not in rel:
            doc = read(path)
            new = replace_nav(doc, rel)
            if new != doc:
                write(path, new)
                navcount += 1
                if rel not in touched:
                    touched.append(rel)
            if ensure_head_bits(path) and rel not in touched:
                touched.append(rel)

    if site in SITE_CSS:
        fname, css_text = SITE_CSS[site]
        css_path = os.path.join(root, fname)
        if os.path.isfile(css_path):
            body = read(css_path)
            if '2026-12-06: 360px' not in body:
                write(css_path, body.rstrip() + '\n' + css_text)
                touched.append(fname)

    if site:
        css = os.path.join(root, 'nav.css')
        if (not os.path.isfile(css)) or read(css) != NAV_CSS:
            write(css, NAV_CSS)
            touched.append('nav.css')

    print('repo=%s usage_pages=%d nav_pages=%d files=%d' % (repo, counted, navcount, len(touched)))
    if touched:
        print('changed:', ' '.join(sorted(set(touched))))


if __name__ == '__main__':
    main()
