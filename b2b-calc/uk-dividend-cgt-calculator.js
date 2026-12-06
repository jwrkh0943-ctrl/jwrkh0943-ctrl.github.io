/*!
 * UK dividend tax & capital gains tax engine — tax year 2026/27
 * (6 April 2026 to 5 April 2027, England / Wales / Northern Ireland rates)
 *
 * Browser only, no network. Also exports module.exports for offline testing.
 *
 * Rates and allowances checked 6 December 2026:
 *   Personal Allowance £12,570, tapered £1 for every £2 of adjusted net income
 *   over £100,000 (nil at £125,140)
 *   Main rates 20% / 40% / 45% on taxable income £37,700 / £125,140
 *   Dividend allowance £500; 10.75% / 35.75% / 39.35% (Finance Act 2026 s.4)
 *   Personal Savings Allowance £1,000 / £500 / £0; savings starting rate £5,000
 *   CGT annual exempt amount £3,000; 18% within the basic rate band, 24% above
 *   (Business Asset Disposal Relief gains are not modelled — see the page notes)
 */
(function (root, factory) {
  'use strict';
  var api = factory();
  if (typeof module === 'object' && module.exports) { module.exports = api; }
  if (root) { root.UKD = api; }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : null), function () {
  'use strict';

  var Y = {
    key: '2026/27',
    start: '6 April 2026',
    end: '5 April 2027',
    pa: 12570,
    taperFrom: 100000,
    basic: 37700,
    higher: 125140,
    main: [0.20, 0.40, 0.45],
    sav: [0.20, 0.40, 0.45],
    psa: [1000, 500, 0],
    savStart: 5000,
    divAllow: 500,
    div: [0.1075, 0.3575, 0.3935],
    aea: 3000,
    cgt: [0.18, 0.24],
    isa: 20000
  };

  function n(v) {
    if (v === null || v === undefined || v === '') return 0;
    var x = Number(v);
    return isFinite(x) && x > 0 ? x : 0;
  }

  /* Tax an amount that starts at position `pos` on the taxable-income ladder.
     Returns the tax and the ladder position after the slice. */
  function walk(amount, pos, bLim, hLim, rates, parts) {
    var left = amount, tax = 0;
    while (left > 1e-9) {
      var cap = pos < bLim ? bLim : (pos < hLim ? hLim : Infinity);
      var rate = pos < bLim ? rates[0] : (pos < hLim ? rates[1] : rates[2]);
      var slice = Math.min(left, cap - pos);
      if (!isFinite(slice) || slice <= 0) slice = left;
      tax += slice * rate;
      if (parts) parts.push({ rate: rate, amount: slice, from: pos, to: pos + slice });
      left -= slice;
      pos += slice;
    }
    return { tax: tax, pos: pos };
  }

  function compute(input) {
    input = input || {};
    var nsi = n(input.nsi), si = n(input.si), di = n(input.di);
    var ga = n(input.ga), pen = n(input.pen);
    var gp = n(input.gainProp), go = n(input.gainOther);

    var gaGross = ga * 1.25;
    var penGross = pen * 1.25;
    var reliefs = gaGross + penGross;

    var totalIncome = nsi + si + di;
    var ani = Math.max(0, totalIncome - reliefs);

    var paLost = Math.max(0, ani - Y.taperFrom) / 2;
    var pa = Math.max(0, Y.pa - paLost);
    if (pa > totalIncome) pa = totalIncome;

    var bLim = Y.basic + reliefs;
    var hLim = Y.higher + reliefs;

    var paN = Math.min(pa, nsi);
    var paS = Math.min(pa - paN, si);
    var paD = Math.min(pa - paN - paS, di);
    var tN = nsi - paN, tS = si - paS, tD = di - paD;
    var taxable = tN + tS + tD;

    // 1) non-savings income
    var wN = walk(tN, 0, bLim, hLim, Y.main, null);
    var pos = wN.pos;

    // 2) savings: starting rate for savings, then the personal savings allowance
    var startAllow = Math.min(tS, Math.max(0, Y.savStart - tN));
    pos += startAllow;
    var psaCap = taxable > hLim ? Y.psa[2] : (taxable > bLim ? Y.psa[1] : Y.psa[0]);
    var psa = Math.min(tS - startAllow, psaCap);
    pos += psa;
    var wS = walk(tS - startAllow - psa, pos, bLim, hLim, Y.sav, null);
    var savTax = wS.tax;
    pos = wS.pos;

    // 3) dividends: £500 nil-rate band, then ordinary / upper / additional
    var allow = Math.min(tD, Y.divAllow);
    var divParts = [];
    if (allow > 0) divParts.push({ rate: 0, amount: allow, from: pos, to: pos + allow });
    pos += allow;
    var wD = walk(tD - allow, pos, bLim, hLim, Y.div, divParts);
    var divTax = wD.tax;

    var incomeTax = wN.tax + savTax + divTax;

    // 4) capital gains tax on top of taxable income
    var gains = gp + go;
    var aeaUsed = Math.min(gains, Y.aea);
    var chargeable = gains - aeaUsed;
    var bandLeft = Math.max(0, bLim - taxable);
    var at18 = Math.min(chargeable, bandLeft);
    var at24 = chargeable - at18;
    var cgt = at18 * Y.cgt[0] + at24 * Y.cgt[1];

    var totalTax = incomeTax + cgt;
    var gross = totalIncome + gains;

    return {
      year: Y.key,
      reliefs: reliefs,
      gaGross: gaGross,
      penGross: penGross,
      ani: ani,
      pa: pa,
      paLost: paLost,
      basicLimit: bLim,
      higherLimit: hLim,
      totalIncome: totalIncome,
      taxable: taxable,
      paN: paN, paS: paS, paD: paD,
      tN: tN, tS: tS, tD: tD,
      nsiTax: wN.tax,
      savTax: savTax,
      divTax: divTax,
      incomeTax: incomeTax,
      savStartUsed: startAllow,
      psaUsed: psa,
      divAllowUsed: allow,
      divParts: divParts,
      gains: gains,
      aeaUsed: aeaUsed,
      chargeable: chargeable,
      bandLeft: bandLeft,
      at18: at18,
      at24: at24,
      cgt: cgt,
      totalTax: totalTax,
      gross: gross,
      net: gross - totalTax,
      effective: gross > 0 ? totalTax / gross : 0
    };
  }

  /* Marginal rate on the next £100 of each kind of income, in percent. */
  function marginal(input) {
    var base = compute(input);
    var out = {};
    [['nsi', 'salary'], ['di', 'dividend'], ['si', 'savings'], ['gainOther', 'gain']].forEach(function (p) {
      var args = {};
      for (var k in input) if (Object.prototype.hasOwnProperty.call(input, k)) args[k] = input[k];
      args[p[0]] = n(input[p[0]]) + 100;
      out[p[1]] = (compute(args).totalTax - base.totalTax) / 100 * 100;
    });
    return out;
  }

  /* Tax avoided by holding the dividends and/or the gains inside an ISA. */
  function isaSaving(input) {
    function withChange(ch) {
      var a = {};
      for (var k in input) if (Object.prototype.hasOwnProperty.call(input, k)) a[k] = input[k];
      for (var c in ch) a[c] = ch[c];
      return compute(a);
    }
    var base = compute(input);
    var divIsa = withChange({ di: 0 });
    var gainIsa = withChange({ gainProp: 0, gainOther: 0 });
    var both = withChange({ di: 0, gainProp: 0, gainOther: 0 });
    return {
      dividends: base.incomeTax - divIsa.incomeTax,
      cgt: base.cgt - gainIsa.cgt,
      both: base.totalTax - both.totalTax
    };
  }

  return { RATES: Y, compute: compute, marginal: marginal, isaSaving: isaSaving };
});
