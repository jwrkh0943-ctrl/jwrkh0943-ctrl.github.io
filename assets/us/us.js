/* rulecalc.io — US state tax engine + shared UI (2027). No dependencies, no network. */
(function () {
  'use strict';
  var D = window.RC_US || {};
  var F = D.federal || {};
  var R26 = D.rules2026 || null;               /* tax year 2026 rules for the "vs. 2026 rules" line */
  var F26 = (R26 && R26.federal) || null;
  var K401_LIMIT = (F.limits && F.limits.k401_2027) || 25500;   /* IRS deferral limit, 2027 */
  var K401_LIMIT_2026 = (F26 && F26.limits && F26.limits.k401) || (F.limits && F.limits.k401_2026) || 24500;
  var LOCAL_MAX = 5;                                            /* local tax input is capped at 5% */
  var STATES = D.states || [];
  var BY = {};
  STATES.forEach(function (s) { BY[s.code] = s; });

  var STATUS_LABEL = { single: 'Single', mfj: 'Married filing jointly', hoh: 'Head of household' };
  var SLUG_TO_CODE = {};
  STATES.forEach(function (s) { SLUG_TO_CODE[s.slug] = s.code; });

  /* ---------- formatting ---------- */
  var usd0 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
  var usd2 = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function money(n) { return usd0.format(Math.round(n || 0)); }
  function money2(n) {
    var v = round2(n || 0);
    if (Math.abs(v - Math.round(v)) < 0.005) return usd0.format(Math.round(v));
    return usd2.format(v);
  }
  function pct(n) { return (n === null || n === undefined || !isFinite(n)) ? '—' : (n * 100).toFixed(2) + '%'; }
  function round2(x) { return Math.round((x + Number.EPSILON) * 100) / 100; }
  function num(v, d) {
    var def = (d === undefined) ? 0 : d;
    if (typeof v === 'number') return isFinite(v) ? v : def;
    var s = String(v === null || v === undefined ? '' : v).trim();
    if (!s) return def;
    var x = Number(s);                      /* "1e5" -> 100000, "-500" -> -500, "12.5" -> 12.5 */
    if (isFinite(x)) return x;
    x = parseFloat(s.replace(/[^0-9.\-]/g, ''));  /* "$85,000" -> 85000 */
    return isFinite(x) ? x : def;
  }
  function usdSigned(d) {
    var v = round2(d || 0);
    var sign = v > 0.004 ? '+' : v < -0.004 ? '−' : '';
    return sign + '$' + Math.abs(v).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  /* ---------- federal ---------- */
  function bracketTax(t, table) {
    if (!(t > 0)) return 0;
    var tax = 0, prev = 0, i, u, r, amt;
    for (i = 0; i < table.length; i++) {
      u = table[i][0]; r = table[i][1];
      if (t > prev) { amt = Math.min(t, u) - prev; if (amt > 0) tax += amt * r; }
      if (t <= u) break;
      prev = u;
    }
    return tax;
  }

  function calcFederalWith(FR, lim, gross, status, k401, age65) {
    status = STATUS_LABEL[status] ? status : 'single';
    var g = Math.max(0, gross || 0);
    var k = Math.max(0, Math.min(k401 || 0, g, lim));      /* 401(k) clamped to the IRS deferral limit */
    var agi = g - k;
    var sd = FR.stdDed[status] + (age65 ? FR.addl65[status] : 0);
    var taxable = Math.max(0, agi - sd);
    var tax = round2(bracketTax(taxable, FR.brackets[status]));
    var ssBase = Math.min(g, FR.ssWageBase);
    var ss = round2(ssBase * FR.ssRate);
    var med = round2(g * FR.medicareRate);
    var addl = round2(Math.max(0, g - FR.addlMedicare[status]) * FR.addlMedicare.rate);
    return { gross: g, k401: k, agi: agi, stdDed: sd, taxable: taxable, tax: tax, ss: ss, medicare: med, addlMedicare: addl, fica: round2(ss + med + addl) };
  }
  function calcFederal(gross, status, k401, age65) { return calcFederalWith(F, K401_LIMIT, gross, status, k401, age65); }

  /* ---------- state ---------- */
  /* opts: { income, wages, k401, status, local } — R = incomeTax rules, payroll = state payroll programs, lim = 401(k) cap */
  function stateCore(R, payroll, opts, lim) {
    var st = opts.status || 'single';
    var income = Math.max(0, opts.income || 0);
    var wages = Math.max(0, (opts.wages === undefined ? income : opts.wages) || 0);
    var k = Math.max(0, Math.min(opts.k401 || 0, income, lim));
    var it = R || {};
    var taxable = 0, tax = 0, extras = [], extraTotal = 0;
    var sd = it.stdDed ? (it.stdDed[st] || it.stdDed.single || 0) : 0;

    if (it.type === 'progressive') {
      taxable = Math.max(0, income - k - sd);
      tax = bracketTax(taxable, it.brackets[st] || it.brackets.single);
      if (it.surtax && taxable > it.surtax.threshold) tax += (taxable - it.surtax.threshold) * it.surtax.rate;
    } else if (it.type === 'flat') {
      var ex = it.exemption ? (it.exemption[st] || 0) : 0;
      taxable = Math.max(0, income - (it.deduct401k === false ? 0 : k) - sd - ex);
      tax = taxable * (it.topRate / 100);
    } else if (it.type === 'flat-oh') {
      taxable = Math.max(0, income - k);
      tax = taxable <= it.zeroUpTo ? 0 : (it.base + (it.topRate / 100) * (taxable - it.zeroUpTo));
    } else if (it.type === 'none') {
      taxable = 0; tax = 0;
    }
    tax = round2(tax);

    if (payroll) {
      var p = payroll;
      if (p.sdi && p.sdi.rate && wages > 0) {
        var sdiCap = p.sdi.cap ? Math.min(wages, p.sdi.cap) : wages;
        var sdi = round2(sdiCap * p.sdi.rate);
        if (sdi > 0) { extras.push({ key: 'sdi', label: 'CA SDI (' + (p.sdi.rate * 100).toFixed(1) + '%)', amount: sdi }); extraTotal += sdi; }
      }
      if (p.waCares && p.waCares.rate && wages > 0) {
        var wc = round2(Math.min(wages, p.waCares.wageCap || wages) * p.waCares.rate);
        if (wc > 0) { extras.push({ key: 'wacares', label: 'WA Cares (' + (p.waCares.rate * 100).toFixed(2) + '%)', amount: wc }); extraTotal += wc; }
      }
      if (p.paidLeave && p.paidLeave.rate && wages > 0) {
        var pl = round2(Math.min(wages, p.paidLeave.cap || wages) * p.paidLeave.rate);
        if (pl > 0) { extras.push({ key: 'paidleave', label: 'WA Paid Leave (' + (p.paidLeave.rate * 100).toFixed(3) + '%)', amount: pl }); extraTotal += pl; }
      }
    }
    var localPct = Math.min(LOCAL_MAX, Math.max(0, num(opts.local, 0)));   /* 0–5% clamp */
    if (it.localInput && localPct > 0) {
      var lc = round2(income * localPct / 100);
      extras.push({ key: 'local', label: 'Local income tax (' + localPct + '%)', amount: lc });
      extraTotal += lc;
    }
    extraTotal = round2(extraTotal);
    return { taxable: round2(taxable), tax: tax, extras: extras, extraTotal: extraTotal, payrollTotal: round2(tax + extraTotal) };
  }
  function calcState(code, opts) {
    var s = BY[code]; if (!s) return null;
    var r = stateCore(s.incomeTax || {}, s.payroll || {}, opts, K401_LIMIT);
    return { code: s.code, taxable: r.taxable, tax: r.tax, extras: r.extras, extraTotal: r.extraTotal, payrollTotal: r.payrollTotal };
  }

  /* ---------- take-home ----------
     takeHome = gross − pre-tax 401(k) − total tax  (money that actually reaches the bank account) */
  function calcForYear(code, opts, year) {
    opts = opts || {};
    var s = BY[code]; if (!s) return null;
    var gross = Math.max(0, opts.gross || 0);
    var status = STATUS_LABEL[opts.status] ? opts.status : 'single';
    var use26 = (year === 2026 || year === '2026') && !!(R26 && F26 && R26.states && R26.states[code]);
    var FR = use26 ? F26 : F;
    var lim = K401_LIMIT;   /* the 401(k) you entered is held constant across years; only the tax rules change */
    var kRaw = Math.max(0, opts.k401 || 0);
    var k = Math.max(0, Math.min(kRaw, gross, lim));
    var fed = calcFederalWith(FR, lim, gross, status, k, !!opts.age65);
    var sr = use26 ? R26.states[code] : s.incomeTax;
    var sp = use26 ? (R26.states[code].payroll || {}) : (s.payroll || {});
    var st = stateCore(sr, sp, { income: gross, wages: gross, k401: k, status: status, local: opts.local }, lim);
    var totalTax = round2(fed.tax + fed.fica + st.payrollTotal);
    var takeHome = round2(gross - k - totalTax);
    var localRaw = num(opts.local, 0);
    var localPct = Math.min(LOCAL_MAX, Math.max(0, localRaw));
    return {
      code: code, state: s, year: use26 ? 2026 : 2027, gross: gross, status: status,
      k401: k, k401Raw: kRaw, k401Limit: lim, k401Clamped: kRaw > lim,
      age65: !!opts.age65, local: localPct, localRaw: localRaw, localClamped: localRaw > LOCAL_MAX || localRaw < 0,
      fed: fed, stateTax: st.tax, stateTaxable: st.taxable, extras: st.extras, extraTotal: st.extraTotal,
      fica: fed.fica, totalTax: totalTax, takeHome: takeHome, monthly: takeHome / 12,
      effTotal: gross > 0 ? totalTax / gross : 0, effFed: gross > 0 ? fed.tax / gross : 0,
      effState: gross > 0 ? st.tax / gross : 0, effFica: gross > 0 ? fed.fica / gross : 0
    };
  }
  function calcFor(code, opts) { return calcForYear(code, opts, 2027); }

  /* ---------- S-Corp / 1099 ---------- */
  function calc1099(code, opts) {
    var profit = Math.max(0, opts.profit || 0), status = opts.status || 'single';
    var seBase = profit * 0.9235;
    var ssSE = 0.124 * Math.min(seBase, F.ssWageBase);
    var medSE = 0.029 * seBase;
    var addlSE = 0.009 * Math.max(0, seBase - F.addlMedicare[status]);
    var seTax = round2(ssSE + medSE + addlSE);
    var halfSE = round2(seTax / 2);
    var taxable = Math.max(0, profit - halfSE - F.stdDed[status]);
    var fedTax = round2(bracketTax(taxable, F.brackets[status]));
    var st = calcState(code, { income: profit, wages: 0, k401: 0, status: status, local: opts.local });
    var totalTax = round2(seTax + fedTax + st.tax);
    return { profit: profit, seTax: seTax, halfSE: halfSE, fedTaxable: taxable, fedTax: fedTax, stateTax: st.tax, stateTaxable: st.taxable, totalTax: totalTax, takeHome: round2(profit - totalTax) };
  }
  function calcScorp(code, opts) {
    var profit = Math.max(0, opts.profit || 0), status = opts.status || 'single';
    var salary = Math.round(profit * (opts.salaryPct || 40) / 100);
    var empTax = round2(0.062 * Math.min(salary, F.ssWageBase) + 0.0145 * salary);
    var erTax = empTax;
    var distributions = Math.max(0, profit - salary - erTax);
    var totalIncome = round2(salary + distributions);
    var taxable = Math.max(0, totalIncome - F.stdDed[status]);
    var fedTax = round2(bracketTax(taxable, F.brackets[status]));
    var eeFica = round2(0.062 * Math.min(salary, F.ssWageBase) + 0.0145 * salary + 0.009 * Math.max(0, salary - F.addlMedicare[status]));
    var st = calcState(code, { income: totalIncome, wages: salary, k401: 0, status: status, local: opts.local });
    var totalTax = round2(fedTax + eeFica + st.tax + st.extraTotal);
    return { profit: profit, salary: salary, employerFica: erTax, distributions: distributions, totalIncome: totalIncome, fedTaxable: taxable, fedTax: fedTax, employeeFica: eeFica, stateTax: st.tax, stateExtras: st.extraTotal, extras: st.extras, totalTax: totalTax, takeHome: round2(totalIncome - totalTax) };
  }
  function calcComp(code, opts) {
    var w2 = calcFor(code, { gross: opts.profit, status: opts.status, k401: opts.k401 || 0, local: opts.local });
    var p1099 = calc1099(code, opts);
    var sc = calcScorp(code, opts);
    return { w2: w2, p1099: p1099, scorp: sc };
  }

  /* ---------- Social Security 62/67/70 ---------- */
  function ssBenefitAt(PIA, claimAge, fra) {
    fra = fra || 67;
    var diff = Math.round((claimAge - fra) * 12);
    if (diff === 0) return PIA;
    if (diff < 0) {
      var early = -diff, first = Math.min(early, 36), rest = Math.max(0, early - 36);
      var red = first * (5 / 9) / 100 + rest * (5 / 12) / 100;
      return PIA * (1 - red);
    }
    return PIA * (1 + diff * (2 / 3) / 100);
  }
  function ssCumulative(monthly, claimAge, toAge) {
    var months = Math.max(0, Math.round((toAge - claimAge) * 12));
    return monthly * months;
  }
  function ssBreakEven(mA, aA, mB, aB, fra) {
    for (var age = aB; age <= 115; age += 1 / 12) {
      if (ssCumulative(mA, aA, age) <= ssCumulative(mB, aB, age)) return age;
    }
    return null;
  }
  function calcSS(opts) {
    var pia = Math.max(0, opts.pia || 0), fra = opts.fra || 67, life = opts.life || 85;
    var ages = [62, fra, 70];
    if (fra !== 67) ages = [62, 67, 70];
    var out = ages.map(function (a) {
      var m = ssBenefitAt(pia, a, fra);
      return { age: a, monthly: m, annual: m * 12, cumLife: ssCumulative(m, a, Math.max(life, a)), cum80: ssCumulative(m, a, Math.max(80, a)), cum90: ssCumulative(m, a, Math.max(90, a)) };
    });
    var be6267 = ssBreakEven(ssBenefitAt(pia, 62, fra), 62, ssBenefitAt(pia, 67, fra), 67, fra);
    var be6267to70 = 0;
    var be6270 = ssBreakEven(ssBenefitAt(pia, 62, fra), 62, ssBenefitAt(pia, 70, fra), 70, fra);
    var be6770 = ssBreakEven(ssBenefitAt(pia, 67, fra), 67, ssBenefitAt(pia, 70, fra), 70, fra);
    return { pia: pia, fra: fra, life: life, rows: out, be62_67: be6267, be62_70: be6270, be67_70: be6770 };
  }

  window.RCUS = {
    data: D, states: STATES, byCode: BY, slugToCode: SLUG_TO_CODE, statusLabel: STATUS_LABEL,
    money: money, money2: money2, pct: pct, num: num, round2: round2, usdSigned: usdSigned,
    K401_LIMIT: K401_LIMIT, K401_LIMIT_2026: K401_LIMIT_2026, LOCAL_MAX: LOCAL_MAX,
    bracketTax: bracketTax, calcFederal: calcFederal, calcFederalWith: calcFederalWith, calcState: calcState,
    calcFor: calcFor, calcForYear: calcForYear,
    calc1099: calc1099, calcScorp: calcScorp, calcComp: calcComp,
    ssBenefitAt: ssBenefitAt, ssCumulative: ssCumulative, ssBreakEven: ssBreakEven, calcSS: calcSS
  };

  /* =========================================================
     UI layer
     ========================================================= */
  if (typeof document === 'undefined') return;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function setText(id, txt) { var el = document.getElementById(id); if (el) el.textContent = txt; }
  function toast(msg) {
    var t = document.getElementById('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('show'); }, 2600);
  }
  function getQuery() {
    var out = {}, q = location.search.replace(/^\?/, '');
    if (!q) return out;
    q.split('&').forEach(function (kv) { var p = kv.split('='); out[decodeURIComponent(p[0])] = decodeURIComponent((p[1] || '').replace(/\+/g, ' ')); });
    return out;
  }
  function buildQuery(params) {
    var parts = [];
    Object.keys(params).forEach(function (k) { var v = params[k]; if (v !== '' && v !== undefined && v !== null) parts.push(encodeURIComponent(k) + '=' + encodeURIComponent(v)); });
    return parts.length ? '?' + parts.join('&') : '';
  }
  function replaceUrl(params) {
    try { history.replaceState(null, '', location.pathname + buildQuery(params)); } catch (e) { /* file: */ }
  }

  /* ---------- localStorage: inputs stay on this device only (never sent anywhere) ---------- */
  var LS_KEY = 'rc_us_inputs_v1';
  function loadLS() { try { return JSON.parse(localStorage.getItem(LS_KEY) || '{}') || {}; } catch (e) { return {}; } }
  function saveLS(patch) {
    try {
      var o = loadLS();
      Object.keys(patch).forEach(function (k) { if (patch[k] !== undefined && patch[k] !== null && patch[k] !== '') o[k] = patch[k]; else delete o[k]; });
      localStorage.setItem(LS_KEY, JSON.stringify(o));
    } catch (e) { /* private mode */ }
  }

  /* modal sheet (Active State Bar) */
  function initSheet() {
    var sheet = $('.asb-sheet') || document.getElementById('asb-sheet');
    if (!sheet) return;
    function open(e) { if (e) e.preventDefault(); sheet.setAttribute('open', ''); var f = $('a,a,button', sheet); }
    function close() { sheet.removeAttribute('open'); }
    $$('[data-open-sheet]').forEach(function (b) { b.addEventListener('click', open); });
    $$('[data-close-sheet]', sheet).forEach(function (b) { b.addEventListener('click', close); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    // switching: remember the current calculator inputs
    $$('a[data-switch]', sheet).forEach(function (a) {
      a.addEventListener('click', function () {
        var inp = readInputs();
        var page = document.body.getAttribute('data-page');
        if (page === 'takehome' && inp) { try { sessionStorage.setItem('rc_inputs', JSON.stringify(inp)); sessionStorage.setItem('rc_switch_from', document.body.getAttribute('data-state') || 'hub'); } catch (e) {} }
        if (page === 'hub' && $('#hub-gross')) {
          var p = { g: Math.max(0, parseFloat(String($('#hub-gross').value).replace(/[^0-9.]/g, '')) || 0), s: $('#hub-status') ? $('#hub-status').value : '', zip: $('#hub-zip') ? $('#hub-zip').value : '' };
          a.href = a.getAttribute('data-href') + buildQuery(p);
        }
      });
    });
    $$('[data-save-first]').forEach(function (a) { a.addEventListener('click', function () { initSheet._save && initSheet._save(); }); });
  }
  function readInputs() {
    var page = document.body.getAttribute('data-page');
    if (page !== 'takehome') return null;
    var o = {};
    if ($('#in-gross')) o.g = $('#in-gross').value;
    if ($('#in-status')) o.s = $('#in-status').value;
    if ($('#in-zip')) o.zip = $('#in-zip').value;
    if ($('#in-k401')) o.k = $('#in-k401').value;
    if ($('#in-age65')) o.age65 = $('#in-age65').checked ? '1' : '';
    if ($('#in-local')) o.local = $('#in-local').value;
    return o;
  }
  function applyInputs(o) {
    if (!o) return;
    if ($('#in-gross') && o.g !== undefined) $('#in-gross').value = o.g;
    if ($('#in-status') && o.s) $('#in-status').value = o.s;
    if ($('#in-zip') && o.zip !== undefined) $('#in-zip').value = o.zip;
    if ($('#in-k401') && o.k !== undefined) $('#in-k401').value = o.k;
    if ($('#in-age65') && o.age65 !== undefined) $('#in-age65').checked = o.age65 === '1' || o.age65 === true;
    if ($('#in-local') && o.local !== undefined) $('#in-local').value = o.local;
  }

  /* =========================================================
     take-home page
     ========================================================= */
  function initTakeHome() {
    var code = document.body.getAttribute('data-state');
    var S = BY[code]; if (!S) return;
    var q = getQuery();
    var savedLS = loadLS();
    if (savedLS.g !== undefined && $('#in-gross')) $('#in-gross').value = savedLS.g;
    if (savedLS.s && STATUS_LABEL[savedLS.s]) $('#in-status').value = savedLS.s;
    if (savedLS.k !== undefined && $('#in-k401')) $('#in-k401').value = savedLS.k;
    if (savedLS.zip !== undefined && $('#in-zip')) $('#in-zip').value = savedLS.zip;
    if (savedLS.age65 && $('#in-age65')) $('#in-age65').checked = true;
    if (savedLS.local !== undefined && $('#in-local')) $('#in-local').value = savedLS.local;
    var switching = false;
    try {
      var from = sessionStorage.getItem('rc_switch_from');
      if (from && from !== code) {
        var saved = sessionStorage.getItem('rc_inputs');
        if (saved) { try { applyInputs(JSON.parse(saved)); } catch (e) {} }
        switching = true;
        sessionStorage.removeItem('rc_switch_from'); sessionStorage.removeItem('rc_inputs');
      }
    } catch (e) {}
    // URL params win over defaults — only valid values are applied (bad share links fall back to defaults)
    var qg = num(q.g, NaN); if (q.g !== undefined && isFinite(qg) && qg >= 0) $('#in-gross').value = qg;
    if (q.s && STATUS_LABEL[q.s]) $('#in-status').value = q.s;
    if (q.zip !== undefined) { var zq = String(q.zip).replace(/[^0-9]/g, '').slice(0, 5); if (zq) $('#in-zip').value = zq; }
    var qk = num(q.k, NaN); if (q.k !== undefined && isFinite(qk) && qk >= 0 && $('#in-k401')) $('#in-k401').value = qk;
    if (q.age65 === '1' && $('#in-age65')) $('#in-age65').checked = true;
    var ql = num(q.local, NaN); if (q.local !== undefined && isFinite(ql) && ql >= 0 && $('#in-local')) $('#in-local').value = ql;

    var otherCodes = STATES.map(function (s) { return s.code; }).filter(function (c) { return c !== code; });
    var cmpB = $('#cmp-b'), cmpC = $('#cmp-c');
    if (cmpB && cmpC) {
      otherCodes.forEach(function (c) {
        var o1 = document.createElement('option'); o1.value = c; o1.textContent = BY[c].name + ' (' + c + ')'; cmpB.appendChild(o1);
        var o2 = document.createElement('option'); o2.value = c; o2.textContent = BY[c].name + ' (' + c + ')'; cmpC.appendChild(o2);
      });
      cmpB.value = q.b && BY[q.b] && q.b !== code ? q.b : otherCodes[0];
      cmpC.value = q.c && BY[q.c] && q.c !== code && q.c !== cmpB.value ? q.c : otherCodes[1];
    }

    function currentOpts() {
      return {
        gross: Math.max(0, num($('#in-gross').value, 0)),
        status: $('#in-status').value,
        k401: Math.max(0, num($('#in-k401').value, 0)),
        age65: $('#in-age65') ? $('#in-age65').checked : false,
        local: $('#in-local') ? num($('#in-local').value, 0) : 0
      };
    }

    function zipCheck() {
      var line = $('#zip-line'); if (!line) return;
      var z = $('#in-zip').value;
      var Z = window.RCZIP;
      line.className = 'zip-line';
      if (!z) { line.textContent = 'ZIP is checked inside your browser and never sent to a server.'; return; }
      if (Z && !Z.valid(z)) { line.textContent = 'Enter 5 digits — checked inside your browser only.'; return; }
      var st = Z ? Z.lookup(z) : null;
      if (!st) { line.textContent = 'ZIP ' + z + ' — not found. Staying on ' + S.name.toUpperCase() + '.'; return; }
      if (st === code) {
        line.className = 'zip-line ok';
        line.textContent = '✓ ' + z + ' — ' + S.name + '. You\u2019re in the right place.';
      } else {
        var O = BY[st];
        var stayKey = 'rc_zip_stay_' + z;
        var stayed = false;
        try { stayed = sessionStorage.getItem(stayKey) === '1'; } catch (e) {}
        if (stayed) { line.textContent = 'ZIP ' + z + ' — ' + O.name + ' (' + st + '). Staying on ' + S.name.toUpperCase() + '.'; return; }
        line.className = 'zip-line warn';
        line.innerHTML = 'That looks like ' + O.name + ' (' + st + '). <button type="button" class="btn-mini" id="zip-switch">Switch to ' + st + '</button> <button type="button" class="btn-mini" id="zip-stay">Stay on ' + code + '</button>';
        $('#zip-switch').addEventListener('click', function () {
          var inp = readInputs();
          try { sessionStorage.setItem('rc_inputs', JSON.stringify(inp)); sessionStorage.setItem('rc_switch_from', code); } catch (e) {}
          location.href = '/us/states/' + O.slug + '/take-home-pay/';
        });
        $('#zip-stay').addEventListener('click', function () {
          try { sessionStorage.setItem(stayKey, '1'); } catch (e) {}
          line.className = 'zip-line'; line.textContent = 'ZIP ' + z + ' — ' + O.name + ' (' + st + '). Staying on ' + S.name.toUpperCase() + '.';
        });
      }
    }

    function render() {
      var o = currentOpts();
      var r = calcFor(code, o);
      // clamp notices — 401(k) limit and local tax 0–5% cap
      var kNote = $('#k401-note');
      if (kNote) {
        if (r.k401Clamped) { kNote.textContent = '$' + r.k401Limit.toLocaleString('en-US') + ' is the ' + r.year + ' 401(k) employee deferral limit — the calculator uses $' + r.k401Limit.toLocaleString('en-US') + '.'; kNote.hidden = false; }
        else { kNote.textContent = ''; kNote.hidden = true; }
      }
      var lNote = $('#local-note');
      if (lNote) {
        if (r.localClamped) { lNote.textContent = r.localRaw < 0 ? 'Local tax cannot be negative — using 0%.' : 'Local tax is capped at ' + LOCAL_MAX + '% in this calculator — using ' + LOCAL_MAX + '%.'; lNote.hidden = false; }
        else { lNote.textContent = ''; lNote.hidden = true; }
      }
      // big number (after taxes & 401(k))
      setText('out-big', money(r.takeHome));
      setText('out-mo', money(r.monthly) + ' / month');
      setText('out-units', '≈ ' + money(r.monthly) + ' / month · ' + money(r.takeHome / 26) + ' biweekly · ' + money2(r.takeHome / 2080) + ' / hr after tax & 401(k)');
      saveLS({ g: o.gross, s: o.status, k: o.k401 || '', zip: ($('#in-zip').value || '').replace(/[^0-9]/g, ''), age65: o.age65 ? '1' : '', local: o.local || '', state: code });
      setText('out-state', money2(r.stateTax));
      setText('out-state-eff', '(' + pct(r.effState) + ' eff.)');
      setText('out-fed', money2(r.fed.tax));
      setText('out-fica', money2(r.fica));
      setText('out-total', money2(r.totalTax));
      setText('out-eff', pct(r.effTotal) + ' of gross');
      setText('out-sub', 'Gross ' + money(r.gross) + ' · ' + STATUS_LABEL[r.status] + ' → 2027 take-home pay');
      // extras row(s) — pre-tax 401(k) first so the card adds up: gross − 401(k) − tax = take-home
      var exWrap = $('#out-extras');
      if (exWrap) {
        var html = '';
        if (r.k401 > 0) html += '<li><span>Pre-tax 401(k) contribution</span><span>−' + money2(r.k401) + '</span></li>';
        r.extras.forEach(function (e) { html += '<li><span>' + e.label + '</span><span>' + money2(e.amount) + '</span></li>'; });
        exWrap.innerHTML = html;
      }
      var note = 'Calculated for a ' + S.name + ' (' + code + ') resident in tax year 2027. ' + (S.incomeTax.type === 'none' ? S.name + ' has no state income tax on wages.' : S.incomeTax.rate2027 + ' state rate.');
      if (r.k401 > 0) note += ' Take-home is after taxes & 401(k): your $' + r.k401.toLocaleString('en-US') + ' pre-tax 401(k) contribution is not part of take-home pay.';
      setText('out-note', note);
      // vs. 2026 rules — same inputs run through the 2026 federal and state schedules
      var vs = $('#out-vs2026');
      if (vs) {
        if (R26 && F26 && R26.states && R26.states[code]) {
          var r26 = calcForYear(code, o, 2026);
          var d26 = round2(r.takeHome - r26.takeHome);
          vs.textContent = 'vs. 2026 rules: ' + usdSigned(d26) + '/yr take-home';
          vs.setAttribute('data-delta', d26.toFixed(2));
          vs.setAttribute('title', 'Same pay, filing status, 401(k) and local tax under 2026 federal (IRS Rev. Proc. 2025-32) and 2026 state rules: 2026 take-home ' + money2(r26.takeHome) + '.');
        } else { vs.hidden = true; }
      }
      // compare table
      renderCompare(r, o);
      // print sheet
      renderPrint(r, o);
      // URL state
      replaceUrl({ g: o.gross, s: o.status, k: o.k401 || '', zip: ($('#in-zip').value || '').replace(/[^0-9]/g, ''), age65: o.age65 ? '1' : '', local: o.local || '', b: cmpB ? cmpB.value : '', c: cmpC ? cmpC.value : '' });
    }

    function renderCompare(r, o) {
      var tb = $('#cmp-tbody'); if (!tb) return;
      var b = cmpB.value, c = cmpC.value;
      var rb = calcFor(b, o), rc = calcFor(c, o);
      var cols = [r, rb, rc], codes = [code, b, c];
      setText('cmp-th-a', S.name); setText('cmp-th-b', BY[b].name); setText('cmp-th-c', BY[c].name);
      function row(label, fn, cls) {
        return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '</td>' + cols.map(function (x) { return '<td class="num">' + fn(x) + '</td>'; }).join('') + '</tr>';
      }
      var html = '';
      html += row('State income tax', function (x) { return money2(x.stateTax) + ' <span class="small">(' + pct(x.effState) + ')</span>'; });
      html += row('State payroll (SDI / WA programs)', function (x) { return money2(x.extraTotal); });
      html += row('Federal income tax', function (x) { return money2(x.fed.tax); });
      html += row('FICA (Social Security + Medicare)', function (x) { return money2(x.fica); });
      if (o.k401 > 0) html += row('Pre-tax 401(k) contribution', function (x) { return '−' + money2(x.k401); });
      html += row('Total tax', function (x) { return money2(x.totalTax); }, 'tot');
      html += row('Take-home pay (year) <span class="small">after taxes &amp; 401(k)</span>', function (x) { return '<strong>' + money(x.takeHome) + '</strong>'; });
      html += row('Take-home pay (month)', function (x) { return money(x.monthly); });
      html += row('Difference vs ' + S.name + ' (year)', function (x, i) { var d = x.takeHome - r.takeHome; return (d > 0 ? '+' : d < 0 ? '−' : '') + money(Math.abs(d)); }, 'diff');
      tb.innerHTML = html;
      // mark current column header
      $$('.cmp-col').forEach(function (el) { el.classList.remove('curh'); });
      // go links row
      var links = $('#cmp-links');
      if (links) links.innerHTML = codes.map(function (cd, i) {
        var x = cols[i];
        return '<a class="btn' + (i === 0 ? ' primary' : '') + '" href="/us/states/' + BY[cd].slug + '/take-home-pay/' + buildQuery({ g: o.gross, s: o.status, k: o.k401 || '', zip: ($('#in-zip').value || '').replace(/[^0-9]/g, ''), age65: o.age65 ? '1' : '', local: o.local || '' }) + '">Open ' + BY[cd].name + ' →</a>';
      }).join('');
    }

    function renderPrint(r, o) {
      var ps = $('#print-sheet'); if (!ps) return;
      var today = new Date().toISOString().slice(0, 10);
      var rows = '';
      rows += '<tr><td>Gross annual pay</td><td class="num">' + money2(r.gross) + '</td></tr>';
      if (r.k401 > 0) rows += '<tr><td>Pre-tax 401(k) contribution</td><td class="num">−' + money2(r.k401) + '</td></tr>';
      rows += '<tr><td>Federal taxable income</td><td class="num">' + money2(r.fed.taxable) + '</td></tr>';
      rows += '<tr><td>Federal income tax</td><td class="num">−' + money2(r.fed.tax) + '</td></tr>';
      rows += '<tr><td>' + S.name + ' (' + code + ') state income tax</td><td class="num">−' + money2(r.stateTax) + '</td></tr>';
      r.extras.forEach(function (e) { rows += '<tr><td>' + e.label + '</td><td class="num">−' + money2(e.amount) + '</td></tr>'; });
      rows += '<tr><td>FICA (Social Security ' + money2(r.fed.ss) + ' + Medicare ' + money2(r.fed.medicare + r.fed.addlMedicare) + ')</td><td class="num">−' + money2(r.fica) + '</td></tr>';
      rows += '<tr class="ps-total"><td>Take-home pay — ' + S.name + ' (' + code + '), 2027 · after taxes &amp; 401(k)</td><td class="num">' + money2(r.takeHome) + ' / yr · ' + money2(r.monthly) + ' / mo</td></tr>';
      var emEl = document.querySelector('.state-emblem svg'), silEl = document.querySelector('.state-sil svg');
      var emSvg = emEl ? emEl.outerHTML : '', silSvg = silEl ? silEl.outerHTML : '';
      var symCap = document.body.getAttribute('data-state-symbol') || '';
      ps.innerHTML =
        '<div class="print-head"><div class="ph-id">' +
        (emSvg ? '<span class="ph-emblem">' + emSvg + '</span>' : '') +
        (silSvg ? '<span class="ph-sil">' + silSvg + '</span>' : '') +
        '<div><div class="ph-left">● 2027 ' + S.name.toUpperCase() + ' (' + code + ') Take-Home Summary</div>' +
        (symCap ? '<div class="ph-symbols">' + symCap + '</div>' : '') + '</div></div>' +
        '<div class="ph-right">rulecalc.io · Generated ' + today + '</div></div>' +
        '<h1>' + S.name + ' Take-Home Pay — ' + STATUS_LABEL[r.status] + ' · ' + money(r.gross) + ' gross</h1>' +
        '<p style="margin:0 0 6px">Take-home ' + money(r.takeHome) + ' / yr (' + money(r.monthly) + '/mo, after taxes & 401(k)) · Total tax ' + money(r.totalTax) + ' (' + pct(r.effTotal) + ') · Verified with IRS Rev. Proc. 2026-35</p>' +
        '<table><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:6px 0 0;font-size:10px;color:#444">Assumptions: ' + (r.age65 ? 'age 65+ standard deduction; ' : '') + (r.k401 > 0 ? '401(k) treated as pre-tax; ' : '') + '2027 federal brackets and standard deduction (IRS Rev. Proc. 2026-35); FICA 6.2% Social Security up to ' + money(F.ssWageBase) + ' + 1.45% Medicare' + (r.fed.addlMedicare > 0 ? ' + 0.9% additional Medicare' : '') + '; state rules per ' + S.name + ' 2027 schedule' + (S.incomeTax.status === 'provisional' ? ' (provisional)' : '') + '. Excludes credits, itemized deductions and local taxes unless entered.</p>' +
        '<div class="print-foot">Educational estimate only — not tax advice. Verify with the ' + S.taxAuthority + ' / IRS. Sources: ' + S.sources.map(function (x) { return x.label; }).join('; ') + '. rulecalc.io — no sign-up, numbers stay in your browser.</div>';
    }

    function update() { zipCheck(); render(); }
    ['in-gross', 'in-status', 'in-k401', 'in-age65', 'in-local', 'cmp-b', 'cmp-c'].forEach(function (id) {
      var el = document.getElementById(id); if (!el) return;
      el.addEventListener('input', function () { if (id === 'in-gross' || id === 'in-k401' || id === 'in-local') { /* keep digits only */ } update(); });
      el.addEventListener('change', update);
    });
    $('#in-zip').addEventListener('input', function () { this.value = this.value.replace(/[^0-9]/g, '').slice(0, 5); update(); });
    $('#btn-print').addEventListener('click', function () { render(currentOpts()); window.print(); });
    $('#btn-share').addEventListener('click', function () {
      var url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }, function () { toast(url); }); } else { toast(url); }
    });
    $('#btn-save-pdf').addEventListener('click', function () { render(currentOpts()); window.print(); });
    $$('.amt-chip').forEach(function (b) {
      b.addEventListener('click', function () {
        if ($('#in-gross')) { $('#in-gross').value = b.getAttribute('data-amt'); update(); }
      });
    });
    if (switching) { toast('Switched to ' + S.name + ' (' + code + ') · your inputs were kept'); }
    update();
  }

  /* =========================================================
     hub quick calculator
     ========================================================= */
  function initHub() {
    var gEl = $('#hub-gross'), stEl = $('#hub-state'), zipEl = $('#hub-zip'), subEl = $('#hub-status');
    if (!gEl || !stEl) return;
    var q = getQuery();
    var sv = loadLS();
    if (sv.g !== undefined) gEl.value = sv.g;
    if (sv.state && BY[sv.state]) stEl.value = sv.state;
    if (sv.s && subEl && STATUS_LABEL[sv.s]) subEl.value = sv.s;
    if (sv.zip !== undefined && zipEl) zipEl.value = sv.zip;
    var qhg = num(q.g, NaN); if (q.g !== undefined && isFinite(qhg) && qhg >= 0) gEl.value = qhg;
    if (q.st && BY[q.st]) stEl.value = q.st;
    if (q.s && subEl && STATUS_LABEL[q.s]) subEl.value = q.s;
    if (q.zip && zipEl) { var qhz = String(q.zip).replace(/[^0-9]/g, '').slice(0, 5); if (qhz) zipEl.value = qhz; }

    function render() {
      var code = stEl.value, S = BY[code];
      var r = calcFor(code, { gross: Math.max(0, num(gEl.value, 0)), status: subEl ? subEl.value : 'single' });
      setText('hub-big', money(r.takeHome));
      setText('hub-mo', money(r.monthly) + ' / month take-home');
      setText('hub-meta', S.name + ' (' + code + ') · state tax ' + money(r.stateTax) + ' (' + pct(r.effState) + ') · federal ' + money(r.fed.tax) + ' · FICA ' + money(r.fica));
      setText('hub-state-hint', S.taxLine);
      var go = $('#hub-go'); if (go) { go.href = '/us/states/' + S.slug + '/take-home-pay/' + buildQuery({ g: Math.max(0, num(gEl.value, 0)), s: subEl ? subEl.value : 'single', zip: zipEl ? zipEl.value : '' }); go.textContent = 'Open ' + S.name + ' calculator →'; }
      var line = $('#hub-zip-line');
      if (line) {
        var z = zipEl ? zipEl.value.replace(/[^0-9]/g, '').slice(0, 5) : '';
        var Z = window.RCZIP; line.className = 'zip-line';
        if (!z) line.textContent = 'ZIP is checked inside your browser and never sent to a server.';
        else if (!Z.valid(z)) line.textContent = 'Enter 5 digits.';
        else {
          var zc = Z.lookup(z);
          if (!zc) line.textContent = 'ZIP ' + z + ' — not found.';
          else if (zc === code) { line.className = 'zip-line ok'; line.textContent = '✓ ' + z + ' — ' + BY[zc].name + '. Right state.'; }
          else { line.className = 'zip-line warn'; line.innerHTML = 'That looks like ' + BY[zc].name + ' (' + zc + '). <button type="button" class="btn-mini" id="hub-zip-switch">Switch to ' + zc + '</button>'; var b = $('#hub-zip-switch'); if (b) b.addEventListener('click', function () { stEl.value = zc; render(); }); }
        }
      }
      replaceUrl({ g: Math.max(0, num(gEl.value, 0)), st: code, s: subEl ? subEl.value : '', zip: zipEl ? zipEl.value.replace(/[^0-9]/g, '').slice(0, 5) : '' });
      saveLS({ g: Math.max(0, num(gEl.value, 0)), state: code, s: subEl ? subEl.value : '', zip: zipEl ? zipEl.value.replace(/[^0-9]/g, '').slice(0, 5) : '' });
    }
    gEl.addEventListener('input', render);
    stEl.addEventListener('change', render);
    $$('.amt-chip').forEach(function (b) { b.addEventListener('click', function () { gEl.value = b.getAttribute('data-amt'); render(); }); });
    if (subEl) subEl.addEventListener('change', render);
    if (zipEl) zipEl.addEventListener('input', function () { this.value = this.value.replace(/[^0-9]/g, '').slice(0, 5); render(); });

    // Compare two states widget
    var cf = $('#c-from'), ct = $('#c-to'), cgo = $('#c-go'), cprev = $('#c-preview');
    if (cf && ct) {
      var qq = getQuery();
      if (qq.from && BY[qq.from]) cf.value = qq.from;
      if (qq.to && BY[qq.to]) ct.value = qq.to;
      function upd() {
        var gross = Math.max(0, num(gEl.value, 0));
        var a = calcFor(cf.value, { gross: gross, status: 'single' });
        var b = calcFor(ct.value, { gross: gross, status: 'single' });
        var diff = b.takeHome - a.takeHome;
        if (cprev) cprev.textContent = money(gross) + ' single: ' + BY[cf.value].name + ' ' + money(a.takeHome) + ' vs ' + BY[ct.value].name + ' ' + money(b.takeHome) + ' → ' + (diff >= 0 ? '+' : '−') + money(Math.abs(diff)) + '/yr (' + (diff >= 0 ? 'more' : 'less') + ' in ' + BY[ct.value].name + ')';
        if (cgo) cgo.href = '/us/compare/?' + buildQuery({ from: cf.value, to: ct.value, g: gross, s: 'single' }).slice(1);
      }
      cf.addEventListener('change', upd); ct.addEventListener('change', upd); gEl.addEventListener('input', upd);
      upd();
    }
    render();
  }

  /* =========================================================
     compare page
     ========================================================= */
  function initCompare() {
    var gf = $('#c-gross'), sf = $('#c-status'), fromEl = $('#c-from'), toEl = $('#c-to'), thirdEl = $('#c-third');
    if (!gf || !fromEl) return;
    var q = getQuery();
    var sv = loadLS();
    if (sv.g !== undefined) gf.value = sv.g;
    if (sv.s && STATUS_LABEL[sv.s]) sf.value = sv.s;
    if (sv.state && BY[sv.state]) fromEl.value = sv.state;
    var qcg = num(q.g, NaN); if (q.g !== undefined && isFinite(qcg) && qcg >= 0) gf.value = qcg;
    if (q.s && STATUS_LABEL[q.s]) sf.value = q.s;
    if (q.from && BY[q.from]) fromEl.value = q.from;
    if (q.to && BY[q.to]) toEl.value = q.to;
    if (q.third && BY[q.third]) thirdEl.value = q.third; else thirdEl.value = '';
    function render() {
      var gross = Math.max(0, num(gf.value, 0)), status = sf.value;
      var codes = [fromEl.value, toEl.value]; if (thirdEl.value && thirdEl.value !== codes[0] && thirdEl.value !== codes[1]) codes.push(thirdEl.value);
      var cols = codes.map(function (c) { return calcFor(c, { gross: gross, status: status }); });
      var base = cols[0];
      var head = '<tr><th>Line</th>' + cols.map(function (r) { return '<th class="num">' + r.state.name + ' (' + r.code + ')</th>'; }).join('') + '</tr>';
      function row(label, fn, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '</td>' + cols.map(function (r, i) { return '<td class="num">' + fn(r, i) + '</td>'; }).join('') + '</tr>'; }
      var html = head;
      html += row('Top state rate <span class="small">' + (cols[0].state.incomeTax.status === 'provisional' ? 'provisional 2027' : '2027') + '</span>', function (r) { return r.state.incomeTax.type === 'none' ? 'No income tax' : (r.state.incomeTax.topRate + '%'); });
      html += row('State taxable income', function (r) { return money2(r.stateTaxable); });
      html += row('State income tax', function (r) { return money2(r.stateTax) + ' <span class="small">(' + pct(r.effState) + ')</span>'; });
      html += row('State payroll (SDI / WA programs)', function (r) { return money2(r.extraTotal); });
      html += row('Federal income tax', function (r) { return money2(r.fed.tax); });
      html += row('FICA', function (r) { return money2(r.fica); });
      html += row('Total tax', function (r) { return money2(r.totalTax); }, 'tot');
      html += row('Take-home (year)', function (r) { return '<strong>' + money(r.takeHome) + '</strong>'; });
      html += row('Take-home (month)', function (r) { return money(r.monthly); });
      html += row('Difference vs ' + base.state.name + ' (year)', function (r) { var d = r.takeHome - base.takeHome; return (d > 0 ? '+' : d < 0 ? '−' : '') + money(Math.abs(d)); }, 'diff');
      $('#c-table').innerHTML = html;
      $('#c-links').innerHTML = cols.map(function (r) { return '<a class="btn" href="/us/states/' + r.state.slug + '/take-home-pay/' + buildQuery({ g: gross, s: status }) + '">Open ' + r.state.name + ' calculator →</a>'; }).join('');
      replaceUrl({ from: fromEl.value, to: toEl.value, g: gross, s: status, third: thirdEl.value });
      saveLS({ g: gross, s: status, state: fromEl.value });
    }
    [gf, sf, fromEl, toEl, thirdEl].forEach(function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
    $('#c-share').addEventListener('click', function () { var u = location.href; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(u).then(function () { toast('Link copied'); }, function () { toast(u); }); else toast(u); });
    render();
  }

  /* =========================================================
     1099 vs W-2 vs S-Corp
     ========================================================= */
  function initComp() {
    var pf = $('#s-profit'), sf = $('#s-status'), stf = $('#s-state'), pctf = $('#s-salarypct');
    if (!pf || !stf) return;
    var q = getQuery();
    var sv = loadLS();
    if (sv.g !== undefined) pf.value = sv.g;
    if (sv.s && STATUS_LABEL[sv.s]) sf.value = sv.s;
    if (sv.state && BY[sv.state]) stf.value = sv.state;
    if (sv.pct !== undefined) pctf.value = sv.pct;
    var qcp = num(q.p, NaN); if (q.p !== undefined && isFinite(qcp) && qcp >= 0) pf.value = qcp;
    if (q.s && STATUS_LABEL[q.s]) sf.value = q.s; if (q.st && BY[q.st]) stf.value = q.st;
    var qcpct = num(q.pct, NaN); if (q.pct !== undefined && isFinite(qcpct)) pctf.value = qcpct;
    function render() {
      var profit = Math.max(0, num(pf.value, 0)), status = sf.value, code = stf.value, p = Math.max(10, Math.min(90, num(pctf.value, 40)));
      pctf.value = p;
      var r = calcComp(code, { profit: profit, status: status, salaryPct: p });
      var cols = [r.w2, r.p1099, r.scorp];
      setText('s-big-w2', money(r.w2.takeHome)); setText('s-big-1099', money(r.p1099.takeHome)); setText('s-big-sc', money(r.scorp.takeHome));
      setText('s-diff-1099', (r.p1099.takeHome - r.w2.takeHome >= 0 ? '+' : '−') + money(Math.abs(r.p1099.takeHome - r.w2.takeHome)) + ' vs W-2');
      setText('s-diff-sc', (r.scorp.takeHome - r.w2.takeHome >= 0 ? '+' : '−') + money(Math.abs(r.scorp.takeHome - r.w2.takeHome)) + ' vs W-2');
      var tb = $('#s-tbody');
      function row(label, fn, cls) { return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '</td>' + cols.map(function (c, i) { return '<td class="num">' + fn(c, i) + '</td>'; }).join('') + '</tr>'; }
      var html = '';
      html += row('Business profit (before tax)', function () { return money2(profit); });
      html += row('Salary / W-2 wages', function (c, i) { return i === 0 ? money2(profit) : (i === 2 ? money2(c.salary) : '$0'); });
      html += row('S-Corp distributions', function (c, i) { return i === 2 ? money2(c.distributions) : '—'; });
      html += row('Employer payroll tax (S-Corp only)', function (c, i) { return i === 2 ? money2(c.employerFica) : '—'; });
      html += row('Federal income tax', function (c, i) { return money2(i === 0 ? c.fed.tax : c.fedTax); });
      html += row('State income tax', function (c, i) { return money2(c.stateTax); });
      html += row('State payroll programs', function (c, i) { return i === 0 ? money2(c.extraTotal) : (i === 2 ? money2(c.stateExtras) : '$0'); });
      html += row('Social Security + Medicare (SE tax)', function (c, i) { return money2(i === 0 ? c.fica : (i === 1 ? c.seTax : c.employeeFica)); });
      html += row('Total tax', function (c, i) { return money2(i === 0 ? (c.totalTax) : (c.totalTax)); }, 'tot');
      html += row('Take-home (year)', function (c) { return '<strong>' + money(c.takeHome) + '</strong>'; });
      html += row('Take-home (month)', function (c) { return money(c.takeHome / 12); });
      tb.innerHTML = html;
      replaceUrl({ p: profit, s: status, st: code, pct: p });
      saveLS({ g: profit, s: status, state: code, pct: p });
      renderCompPrint(r, profit, status, code, p);
    }
    function renderCompPrint(r, profit, status, code, p) {
      var ps = $('#print-sheet'); if (!ps) return;
      var today = new Date().toISOString().slice(0, 10), S = BY[code];
      function tr(label, vals, cls) {
        return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + label + '</td>' + vals.map(function (v) { return '<td class="num">' + v + '</td>'; }).join('') + '</tr>';
      }
      var rows = '';
      rows += tr('Business profit (before tax)', [money2(profit), money2(profit), money2(profit)]);
      rows += tr('Salary / W-2 wages', [money2(profit), '$0', money2(r.scorp.salary)]);
      rows += tr('S-Corp distributions', ['—', '—', money2(r.scorp.distributions)]);
      rows += tr('Employer payroll tax (S-Corp only)', ['—', '—', money2(r.scorp.employerFica)]);
      rows += tr('Federal income tax', [money2(r.w2.fed.tax), money2(r.p1099.fedTax), money2(r.scorp.fedTax)]);
      rows += tr('State income tax', [money2(r.w2.stateTax), money2(r.p1099.stateTax), money2(r.scorp.stateTax)]);
      rows += tr('State payroll programs', [money2(r.w2.extraTotal), '$0', money2(r.scorp.stateExtras)]);
      rows += tr('Social Security + Medicare (SE tax)', [money2(r.w2.fica), money2(r.p1099.seTax), money2(r.scorp.employeeFica)]);
      rows += tr('Total tax', [money2(r.w2.totalTax), money2(r.p1099.totalTax), money2(r.scorp.totalTax)], 'ps-total');
      rows += tr('<b>Take-home (year)</b>', ['<b>' + money(r.w2.takeHome) + '</b>', '<b>' + money(r.p1099.takeHome) + '</b>', '<b>' + money(r.scorp.takeHome) + '</b>']);
      rows += tr('Take-home (month)', [money(r.w2.takeHome / 12), money(r.p1099.takeHome / 12), money(r.scorp.takeHome / 12)]);
      ps.innerHTML = '<div class="print-head"><div class="ph-id"><div><div class="ph-left">● 2027 1099 vs W-2 vs S-CORP — ' + S.name.toUpperCase() + ' (' + code + ')</div></div></div><div class="ph-right">rulecalc.io · Generated ' + today + '</div></div>' +
        '<h1>1099 vs W-2 vs S-Corp — ' + STATUS_LABEL[status] + ' · ' + money(profit) + ' profit · S-Corp salary ' + p + '%</h1>' +
        '<table><thead><tr><th>Line</th><th class="num">W-2</th><th class="num">1099</th><th class="num">S-Corp</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:6px 0 0;font-size:10px;color:#444">Assumptions: 2027 federal brackets and standard deduction (IRS Rev. Proc. 2026-35); FICA 6.2% Social Security up to ' + money(F.ssWageBase) + ' + 1.45% Medicare; 1099 self-employment tax 15.3% on 92.35% of profit; S-Corp employer FICA 7.65% of salary; state rules per ' + S.name + ' 2027 schedule. Excludes the 20% QBI deduction, health insurance, retirement contributions and S-Corp administration costs.</p>' +
        '<div class="print-foot">Educational estimate only — not tax advice. Verify with the IRS and the ' + (S.taxAuthority || 'state tax authority') + '. rulecalc.io — no sign-up, numbers stay in your browser.</div>';
    }
    [pf, sf, stf, pctf].forEach(function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
    bindShare();
    render();
  }

  /* =========================================================
     Social Security 62 / 67 / 70
     ========================================================= */
  function bindShare() {
    var pr = $('#btn-print'), pdf = $('#btn-save-pdf'), sh = $('#btn-share');
    if (pdf) pdf.addEventListener('click', function () { window.print(); });
    if (pr) pr.addEventListener('click', function () { window.print(); });
    if (sh) sh.addEventListener('click', function () {
      var url = location.href;
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(url).then(function () { toast('Link copied'); }, function () { toast(url); }); } else { toast(url); }
    });
  }
  function initSS() {
    var pf = $('#ss-pia'), ff = $('#ss-fra'), lf = $('#ss-life');
    if (!pf) return;
    var q = getQuery();
    var sv = loadLS();
    if (sv.pia !== undefined) pf.value = sv.pia; if (sv.fra !== undefined) ff.value = sv.fra; if (sv.life !== undefined) lf.value = sv.life;
    if (q.pia) pf.value = q.pia; if (q.fra) ff.value = q.fra; if (q.life) lf.value = q.life;
    function render() {
      var pia = Math.max(0, num(pf.value, 2170)), fra = num(ff.value, 67), life = Math.max(62, num(lf.value, 85));
      var r = calcSS({ pia: pia, fra: fra, life: life });
      var r62 = r.rows[0], r67 = r.rows[1], r70 = r.rows[2];
      setText('ss-m62', money2(r62.monthly)); setText('ss-m67', money2(r67.monthly)); setText('ss-m70', money2(r70.monthly));
      setText('ss-a62', money(r62.annual)); setText('ss-a67', money(r67.annual)); setText('ss-a70', money(r70.annual));
      setText('ss-c62', money(r62.cumLife)); setText('ss-c67', money(r67.cumLife)); setText('ss-c70', money(r70.cumLife));
      setText('ss-c80-62', money(r62.cum80)); setText('ss-c80-67', money(r67.cum80)); setText('ss-c80-70', money(r70.cum80));
      setText('ss-c90-62', money(r62.cum90)); setText('ss-c90-67', money(r67.cum90)); setText('ss-c90-70', money(r70.cum90));
      setText('ss-be-6267', r.be62_67 ? 'age ' + r.be62_67.toFixed(1) : 'not in range');
      setText('ss-be-6770', r.be67_70 ? 'age ' + r.be67_70.toFixed(1) : 'not in range');
      setText('ss-be-6270', r.be62_70 ? 'age ' + r.be62_70.toFixed(1) : 'not in range');
      setText('ss-life-label', String(Math.round(life)));
      replaceUrl({ pia: pia, fra: fra, life: life });
      saveLS({ pia: pia, fra: fra, life: life });
      renderSSPrint(r, pia, fra, life);
    }
    function renderSSPrint(r, pia, fra, life) {
      var ps = $('#print-sheet'); if (!ps) return;
      var today = new Date().toISOString().slice(0, 10);
      var r62 = r.rows[0], r67 = r.rows[1], r70 = r.rows[2];
      function be(v) { return v ? 'age ' + v.toFixed(1) : 'not in range'; }
      var rows = '';
      rows += '<tr><td>Claim at 62</td><td class="num">' + money2(r62.monthly) + '</td><td class="num">' + money(r62.annual) + ' / yr</td><td class="num">' + money(r62.cum80) + '</td><td class="num">' + money(r62.cum90) + '</td></tr>';
      rows += '<tr><td>Claim at 67</td><td class="num">' + money2(r67.monthly) + '</td><td class="num">' + money(r67.annual) + ' / yr</td><td class="num">' + money(r67.cum80) + '</td><td class="num">' + money(r67.cum90) + '</td></tr>';
      rows += '<tr><td>Claim at 70</td><td class="num">' + money2(r70.monthly) + '</td><td class="num">' + money(r70.annual) + ' / yr</td><td class="num">' + money(r70.cum80) + '</td><td class="num">' + money(r70.cum90) + '</td></tr>';
      rows += '<tr class="ps-total"><td>Cumulative by life expectancy (age ' + Math.round(life) + ')</td><td class="num">' + money(r62.cumLife) + '</td><td class="num">' + money(r67.cumLife) + '</td><td class="num">' + money(r70.cumLife) + '</td><td class="num"></td></tr>';
      ps.innerHTML = '<div class="print-head"><div class="ph-id"><div><div class="ph-left">● 2027 SOCIAL SECURITY 62 / 67 / 70 — CLAIMING SUMMARY</div></div></div><div class="ph-right">rulecalc.io · Generated ' + today + '</div></div>' +
        '<h1>Social Security 62 vs 67 vs 70 — FRA benefit ' + money(pia) + ' · FRA ' + fra + '</h1>' +
        '<p style="margin:0 0 6px">Monthly check: 62 ' + money2(r62.monthly) + ' · 67 ' + money2(r67.monthly) + ' · 70 ' + money2(r70.monthly) + '</p>' +
        '<table><thead><tr><th>Claim age</th><th class="num">Monthly</th><th class="num">Per year</th><th class="num">By age 80</th><th class="num">By age 90</th></tr></thead><tbody>' + rows + '</tbody></table>' +
        '<p style="margin:6px 0 0;font-size:10px;color:#444">Break-even ages: 62 vs 67 ' + be(r.be62_67) + ' · 67 vs 70 ' + be(r.be67_70) + ' · 62 vs 70 ' + be(r.be62_70) + '. In today\u2019s dollars; 2027 COLA 3.6% (SSA); no COLA compounding, taxes or investment return assumed.</p>' +
        '<div class="print-foot">Educational estimate only — not financial advice. Verify with the SSA. rulecalc.io — no sign-up, numbers stay in your browser.</div>';
    }
    [pf, ff, lf].forEach(function (el) { el.addEventListener('input', render); el.addEventListener('change', render); });
    bindShare();
    render();
  }

  /* =========================================================
     boot
     ========================================================= */
  document.addEventListener('DOMContentLoaded', function () {
    initSheet();
    var page = document.body.getAttribute('data-page');
    if (page === 'takehome') initTakeHome();
    else if (page === 'hub') initHub();
    else if (page === 'compare') initCompare();
    else if (page === 'comp') initComp();
    else if (page === 'ss') initSS();
  });
})();
