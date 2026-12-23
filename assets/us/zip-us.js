/* rulecalc.io ZIP → state, 100% in the browser. No network calls, no geolocation.
   Phase 2: the 10 launch states only (3-digit prefix ranges). Anything else returns null. */
(function () {
  'use strict';
  var CODES = ['TX', 'CA', 'FL', 'NY', 'WA', 'IL', 'PA', 'OH', 'GA', 'NC'];
  var RANGES = [
    [900, 961, 'CA'], [750, 799, 'TX'], [885, 885, 'TX'], [320, 349, 'FL'],
    [100, 149, 'NY'], [5, 5, 'NY'], [980, 994, 'WA'], [600, 629, 'IL'],
    [150, 196, 'PA'], [430, 459, 'OH'], [300, 319, 'GA'], [398, 399, 'GA'], [270, 289, 'NC']
  ];
  var TABLE = new Uint8Array(1000);
  var i, r, p;
  for (i = 0; i < RANGES.length; i++) {
    r = RANGES[i];
    var idx = CODES.indexOf(r[2]) + 1;
    for (p = r[0]; p <= r[1]; p++) TABLE[p] = idx;
  }
  function normalize(zip) {
    if (zip == null) return '';
    var z = String(zip).replace(/[^0-9]/g, '');
    if (z.length > 5) z = z.slice(0, 5);
    return z;
  }
  function lookup(zip) {
    var z = normalize(zip);
    if (z.length < 3) return null;
    var idx = TABLE[parseInt(z.slice(0, 3), 10)];
    return idx ? CODES[idx - 1] : null;
  }
  function valid(zip) { return normalize(zip).length === 5; }
  window.RCZIP = { lookup: lookup, valid: valid, normalize: normalize, codes: CODES };
})();
