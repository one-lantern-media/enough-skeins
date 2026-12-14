/* Enough Skeins yarn calculator (method v3). Runs in the browser only; nothing you type is sent or saved. https://enoughskeins.com */
// Enough Skeins calculator core. Pure math, no page access. Runs in the browser
// and in tests (osascript JavaScript). Nothing a visitor types is sent anywhere.
(function (root) {
  var ES = root.ES = root.ES || {};

  // Craft Yarn Council knit gauge ranges (stitches per 4 in, stockinette), used
  // ONLY to scale our tested density figures to weight classes we have not
  // tested yet. The class number beside a maker's label is our mapping.
  ES.CYC_GAUGE_MID = { 0: 36.5, 1: 29.5, 2: 24.5, 3: 22.5, 4: 18, 5: 13.5, 6: 9, 7: 6 };

  // Filled by the build from data/method.json: yards per square inch, low and
  // high, per tested weight class and craft.
  ES.METHOD = ES.METHOD || null;

  // Density range for a weight class and craft. Tested classes use the
  // calibration figures. Untested classes take the widest range you get by
  // scaling every tested class by the ratio of CYC gauge midpoints.
  ES.density = function (cls, craft) {
    var t = ES.METHOD.tested, key = String(cls);
    if (t[key] && t[key][craft]) return { lo: t[key][craft][0], hi: t[key][craft][1], tested: true };
    var lo = Infinity, hi = 0;
    Object.keys(t).forEach(function (k) {
      if (!t[k][craft]) return;
      var r = ES.CYC_GAUGE_MID[cls] / ES.CYC_GAUGE_MID[k];
      lo = Math.min(lo, t[k][craft][0] * r);
      hi = Math.max(hi, t[k][craft][1] * r);
    });
    return { lo: lo, hi: hi, tested: false };
  };

  // Fabric area in square inches for a project. Sizes are ours (see method page).
  ES.area = function (project, w, l) {
    if (project === "hat") return w * l;              // head circumference x hat height
    if (project === "sweater") {                       // w = finished chest, l = body length
      var sleeves = 2 * (0.3 * w + 3) * 18;            // two sleeves, about 18 in long
      return w * l + sleeves;
    }
    return w * l;                                      // blankets, throws, scarves
  };

  // The estimate. yd = yards per skein from the line card or the label.
  // Returns yards and whole skeins, low and high, plus a buffer suggestion.
  ES.estimate = function (o) {
    var d = ES.density(o.cls, o.craft);
    var a = ES.area(o.project, o.w, o.l);
    var st = o.strands > 1 ? o.strands : 1;            // strands held together: yarn use multiplies
    var ydLo = a * d.lo * st, ydHi = a * d.hi * st;
    var r = { area: a, dLo: d.lo, dHi: d.hi, tested: d.tested, strands: st, ydLo: Math.round(ydLo), ydHi: Math.round(ydHi) };
    if (o.yd > 0) {
      r.skLo = Math.max(1, Math.ceil(ydLo / o.yd));
      r.skHi = Math.max(r.skLo, Math.ceil(ydHi / o.yd));
      r.buffer = Math.max(1, Math.ceil(r.skHi * 0.1));
      if (o.g > 0) { r.gLo = Math.round(r.skLo * o.g); r.gHi = Math.round(r.skHi * o.g); }
    }
    return r;
  };

  // From the knitter's own swatch: grams used per square inch, scaled to the
  // project, turned into yards with the yarn's own yards-per-gram. One figure,
  // because it is their measurement, not our range.
  ES.fromSwatch = function (o) {
    var a = ES.area(o.project, o.w, o.l), swA = o.sw * o.sh;
    if (!(swA > 0 && o.sg > 0 && o.yd > 0 && o.g > 0)) return null;
    var grams = a / swA * o.sg, yards = grams * o.yd / o.g;
    var sk = Math.max(1, Math.ceil(yards / o.yd));
    return { area: a, grams: Math.round(grams), yards: Math.round(yards), sk: sk, buffer: Math.max(1, Math.ceil(sk * 0.1)) };
  };

  // Pattern yarn swap: the pattern's total yardage in the new yarn's skeins.
  ES.swap = function (o) {
    var yards = o.balls * o.patYd;
    if (!(yards > 0 && o.yd > 0)) return null;
    var sk = Math.ceil(yards / o.yd);
    return { yards: Math.round(yards), sk: sk, buffer: Math.max(1, Math.ceil(sk * 0.1)) };
  };

  // Stripes: each color is bought in whole skeins, so split the yardage evenly
  // across k colors and round each color up on its own.
  ES.split = function (ydLo, ydHi, yd, k) {
    var lo = Math.max(1, Math.ceil(ydLo / k / yd)), hi = Math.max(lo, Math.ceil(ydHi / k / yd));
    return { per: [lo, hi], total: [lo * k, hi * k] };
  };

  ES.m = function (yards) { return Math.round(yards * 0.9144); };
})(typeof window !== "undefined" ? window : globalThis);
(function(r){var ES=r.ES=r.ES||{};ES.LINES={"bernat-blanket":{"id":"bernat-blanket","maker":"Bernat","name":"Blanket","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"150","name":"150 g ball","yd":108,"m":98,"g":150,"url":"https://www.yarnspirations.com/products/bernat-blanket-yarn"},{"id":"300","name":"300 g ball","yd":220,"m":201,"g":300,"url":"https://www.yarnspirations.com/products/bernat-blanket-yarn-300g-10-5oz"},{"id":"600","name":"600 g ball","yd":431,"m":394,"g":600,"url":"https://www.yarnspirations.com/products/bernat-blanket-yarn-600g-21-2oz"}]},"bernat-baby-blanket":{"id":"bernat-baby-blanket","maker":"Bernat","name":"Baby Blanket","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"100","name":"100 g ball (solids, ombres and twists)","yd":72,"m":65,"g":100,"url":"https://www.yarnspirations.com/products/bernat-baby-blanket-yarn"},{"id":"300","name":"300 g ball","yd":220,"m":201,"g":300,"url":"https://www.yarnspirations.com/products/bernat-baby-blanket-yarn-300g-10-5oz"}]},"caron-simply-soft":{"id":"caron-simply-soft","maker":"Caron","name":"Simply Soft","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"170","name":"170 g ball","yd":315,"m":288,"g":170,"url":"https://www.yarnspirations.com/products/caron-simply-soft-yarn"}]},"caron-cakes":{"id":"caron-cakes","maker":"Caron","name":"Cakes","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"200","name":"200 g cake","yd":383,"m":350,"g":200,"url":"https://www.yarnspirations.com/products/caron-cakes-yarn"}]},"rh-super-saver":{"id":"rh-super-saver","maker":"Red Heart","name":"Super Saver","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, 198 g","yd":364,"m":333,"g":198,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-yarn"},{"id":"prints","name":"Prints, variegated and stripes, 141 g","yd":236,"m":215,"g":141,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-yarn"},{"id":"flecks","name":"Flecks and heathers, 141 g","yd":236,"m":215,"g":141,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-yarn"},{"id":"1000","name":"1000 g ball","yd":null,"m":null,"g":1000,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-1000g-35-3oz"}]},"lb-wool-ease":{"id":"lb-wool-ease","maker":"Lion Brand","name":"Wool-Ease","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"85","name":"Solids, heathers and twists, 85 g","yd":197,"m":180,"g":85,"url":"https://www.lionbrand.com/products/wool-ease-yarn"},{"id":"70","name":"Glitter, multi, prints and frosts, 70 g","yd":162,"m":146,"g":70,"url":"https://www.lionbrand.com/products/wool-ease-yarn"}]},"lb-wool-ease-thick-quick":{"id":"lb-wool-ease-thick-quick","maker":"Lion Brand","name":"Wool-Ease Thick & Quick","label":"6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"170","name":"Most colors, 170 g","yd":106,"m":97,"g":170,"url":"https://www.lionbrand.com/products/wool-ease-thick-and-quick-yarn"},{"id":"prints","name":"Prints and stripes, 140 g","yd":87,"m":80,"g":140,"url":"https://www.lionbrand.com/products/wool-ease-thick-and-quick-yarn"},{"id":"metallic","name":"Metallic, 140 g","yd":92,"m":84,"g":140,"url":"https://www.lionbrand.com/products/wool-ease-thick-and-quick-yarn"},{"id":"instaknit","name":"InstaKnit, 225 g","yd":122,"m":112,"g":225,"url":"https://www.lionbrand.com/products/wool-ease-thick-and-quick-yarn"}]},"bernat-super-value":{"id":"bernat-super-value","maker":"Bernat","name":"Super Value","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, ragg and heathers, 197 g","yd":426,"m":389,"g":197,"url":"https://www.yarnspirations.com/products/bernat-super-value-yarn"},{"id":"ombres","name":"Ombres, 142 g","yd":275,"m":251,"g":142,"url":"https://www.yarnspirations.com/products/bernat-super-value-yarn"}]},"bernat-velvet":{"id":"bernat-velvet","maker":"Bernat","name":"Velvet","label":"#5 Bulky","cls":5,"status":"complete","variants":[{"id":"300","name":"300 g ball","yd":315,"m":288,"g":300,"url":"https://www.yarnspirations.com/products/bernat-velvet-yarn"}]},"bernat-softee-chunky":{"id":"bernat-softee-chunky","maker":"Bernat","name":"Softee Chunky","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"100","name":"100 g ball","yd":108,"m":99,"g":100,"url":"https://www.yarnspirations.com/products/bernat-softee-chunky-yarn-100g-3-5oz"}]},"bernat-softee-baby":{"id":"bernat-softee-baby","maker":"Bernat","name":"Softee Baby","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"solids","name":"Solids, 140 g","yd":362,"m":331,"g":140,"url":"https://www.yarnspirations.com/products/bernat-softee-baby-yarn"},{"id":"variegated","name":"Variegated, 120 g","yd":310,"m":283,"g":120,"url":"https://www.yarnspirations.com/products/bernat-softee-baby-yarn"}]},"caron-one-pound":{"id":"caron-one-pound","maker":"Caron","name":"One Pound","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"453","name":"453.6 g ball","yd":812,"m":742,"g":453.6,"url":"https://www.yarnspirations.com/products/caron-one-pound-yarn"}]},"rh-super-saver-jumbo":{"id":"rh-super-saver-jumbo","maker":"Red Heart","name":"Super Saver Jumbo","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, 396 g","yd":744,"m":681,"g":396,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-jumbo-yarn"},{"id":"variegated","name":"Variegated and heathers, 283 g","yd":482,"m":440,"g":283,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-jumbo-yarn"}]},"rh-soft":{"id":"rh-soft","maker":"Red Heart","name":"Soft","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, 141 g","yd":256,"m":234,"g":141,"url":"https://www.yarnspirations.com/products/red-heart-soft-yarn"},{"id":"prints","name":"Prints, 113 g","yd":204,"m":187,"g":113,"url":"https://www.yarnspirations.com/products/red-heart-soft-yarn"},{"id":"heathers","name":"Heathers, 113 g","yd":212,"m":194,"g":113,"url":"https://www.yarnspirations.com/products/red-heart-soft-yarn"}]},"rh-with-love":{"id":"rh-with-love","maker":"Red Heart","name":"With Love","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, 198 g","yd":370,"m":338,"g":198,"url":"https://www.yarnspirations.com/products/red-heart-with-love-yarn"},{"id":"variegated","name":"Variegated, 141 g","yd":230,"m":211,"g":141,"url":"https://www.yarnspirations.com/products/red-heart-with-love-yarn"},{"id":"stripes","name":"Stripes, 141 g","yd":223,"m":204,"g":141,"url":"https://www.yarnspirations.com/products/red-heart-with-love-yarn"}]},"patons-classic-wool":{"id":"patons-classic-wool","maker":"Patons","name":"Classic Wool Worsted","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"100","name":"100 g ball","yd":194,"m":177,"g":100,"url":"https://www.yarnspirations.com/products/patons-classic-wool-worsted-yarn"}]},"patons-kroy-socks":{"id":"patons-kroy-socks","maker":"Patons","name":"Kroy Socks","label":"#1 Super Fine (Fingering)","cls":1,"status":"complete","variants":[{"id":"50","name":"50 g ball","yd":166,"m":152,"g":50,"url":"https://www.yarnspirations.com/products/patons-kroy-socks-yarn"}]},"peaches-creme":{"id":"peaches-creme","maker":"Peaches & Cr\u00e8me","name":"Solids","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"70","name":"70.9 g ball","yd":120,"m":109,"g":70.9,"url":"https://www.yarnspirations.com/products/peaches-creme-solids-yarn"}]},"lb-vannas-choice":{"id":"lb-vannas-choice","maker":"Lion Brand","name":"Vanna's Choice","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, 100 g","yd":170,"m":156,"g":100,"url":"https://www.lionbrand.com/products/vannas-choice-yarn"},{"id":"prints","name":"Prints, mist and heathers, 85 g","yd":145,"m":133,"g":85,"url":"https://www.lionbrand.com/products/vannas-choice-yarn"},{"id":"twists","name":"Twists, 70 g","yd":121,"m":111,"g":70,"url":"https://www.lionbrand.com/products/vannas-choice-yarn"}]},"lb-pound-of-love":{"id":"lb-pound-of-love","maker":"Lion Brand","name":"Pound of Love","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"454","name":"454 g ball","yd":1020,"m":932,"g":454,"url":"https://www.lionbrand.com/products/pound-of-love-yarn"}]},"lb-hometown":{"id":"lb-hometown","maker":"Lion Brand","name":"Hometown","label":"6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"solids","name":"142 g","yd":81,"m":74,"g":142,"url":"https://www.lionbrand.com/products/hometown-yarn"},{"id":"prints","name":"Prints, 113 g","yd":64,"m":59,"g":113,"url":"https://www.lionbrand.com/products/hometown-yarn"}]},"lb-24-7-cotton":{"id":"lb-24-7-cotton","maker":"Lion Brand","name":"24/7 Cotton","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"100","name":"100 g","yd":185,"m":170,"g":100,"url":"https://www.lionbrand.com/products/24-7-cotton"},{"id":"prints","name":"Prints, 90 g","yd":167,"m":153,"g":90,"url":"https://www.lionbrand.com/products/24-7-cotton"}]},"lb-basic-stitch":{"id":"lb-basic-stitch","maker":"Lion Brand","name":"Basic Stitch Anti-Pilling","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"100","name":"Solids, 100 g","yd":185,"m":170,"g":100,"url":"https://www.lionbrand.com/products/basic-stitch-anti-pilling-yarn"},{"id":"prints","name":"Prints, 85 g","yd":153,"m":140,"g":85,"url":"https://www.lionbrand.com/products/basic-stitch-anti-pilling-yarn"},{"id":"moulines","name":"Moulines, 85 g","yd":157,"m":144,"g":85,"url":"https://www.lionbrand.com/products/basic-stitch-anti-pilling-yarn"},{"id":"tweed","name":"Tweed, 85 g","yd":159,"m":145,"g":85,"url":"https://www.lionbrand.com/products/basic-stitch-anti-pilling-yarn"},{"id":"reflective","name":"Reflective, 70 g","yd":115,"m":105,"g":70,"url":"https://www.lionbrand.com/products/basic-stitch-anti-pilling-yarn"}]},"lb-mandala":{"id":"lb-mandala","maker":"Lion Brand","name":"Mandala","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"150","name":"150 g","yd":590,"m":540,"g":150,"url":"https://www.lionbrand.com/products/mandala-yarn"}]},"lb-hue-me":{"id":"lb-hue-me","maker":"Lion Brand","name":"Hue + Me","label":"5 Bulky / Chunky","cls":5,"status":"complete","variants":[{"id":"125","name":"125 g","yd":137,"m":125,"g":125,"url":"https://www.lionbrand.com/products/hue-me-yarn"}]},"lb-heartland":{"id":"lb-heartland","maker":"Lion Brand","name":"Heartland","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"solids","name":"Solids, 142 g","yd":251,"m":230,"g":142,"url":"https://www.lionbrand.com/products/heartland-yarn"},{"id":"tweeds","name":"Tweeds, 113 g","yd":200,"m":183,"g":113,"url":"https://www.lionbrand.com/products/heartland-yarn"}]},"kp-wool-of-the-andes":{"id":"kp-wool-of-the-andes","maker":"Knit Picks","name":"Wool of the Andes Worsted","label":"Worsted","cls":4,"status":"complete","variants":[{"id":"50","name":"50 g skein","yd":110,"m":null,"g":50,"url":"https://www.knitpicks.com/coal/p/23420"}]},"premier-everyday":{"id":"premier-everyday","maker":"Premier","name":"Anti-Pilling Everyday Worsted","label":"#4 Medium","cls":4,"status":"complete","variants":[{"id":"100","name":"100 g","yd":180,"m":165,"g":100,"url":"https://www.premieryarns.com/products/dneswsp"}]},"premier-basix":{"id":"premier-basix","maker":"Premier","name":"Basix Worsted Solids","label":"#4 Medium","cls":4,"status":"complete","variants":[{"id":"200","name":"200 g","yd":359,"m":328,"g":200,"url":"https://www.premieryarns.com/products/pbasix"}]},"bernat-blanket-extra-thick":{"id":"bernat-blanket-extra-thick","maker":"Bernat","name":"Blanket Extra Thick","label":"#7 Jumbo","cls":7,"status":"complete","variants":[{"id":"600-g-ball","name":"600 g ball","yd":72,"m":66,"g":600,"url":"https://www.yarnspirations.com/products/bernat-blanket-extra-thick-yarn-600g-21-2oz"}]},"bernat-blanket-extra":{"id":"bernat-blanket-extra","maker":"Bernat","name":"Blanket Extra","label":"#7 Jumbo","cls":7,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":97,"m":87,"g":300,"url":"https://www.yarnspirations.com/products/bernat-blanket-extra-yarn-300g-10-5oz"}]},"bernat-blanket-big":{"id":"bernat-blanket-big","maker":"Bernat","name":"Blanket Big","label":"#7 Jumbo","cls":7,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":32,"m":29,"g":300,"url":"https://www.yarnspirations.com/products/bernat-blanket-big-yarn-300g-10-5oz"}]},"bernat-blanket-brights":{"id":"bernat-blanket-brights","maker":"Bernat","name":"Blanket Brights","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":220,"m":201,"g":300,"url":"https://www.yarnspirations.com/products/bernat-blanket-brights-yarn-300g-10-5oz"}]},"bernat-blanket-twist":{"id":"bernat-blanket-twist","maker":"Bernat","name":"Blanket Twist","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":220,"m":201,"g":300,"url":"https://www.yarnspirations.com/products/bernat-blanket-twist-yarn-300g-10-5oz"}]},"bernat-blanket-stripes":{"id":"bernat-blanket-stripes","maker":"Bernat","name":"Blanket Stripes","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":220,"m":201,"g":300,"url":"https://www.yarnspirations.com/products/bernat-blanket-stripes-yarn-300g-10-5oz"}]},"bernat-velvet-plus":{"id":"bernat-velvet-plus","maker":"Bernat","name":"Velvet Plus","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":78,"m":71,"g":300,"url":"https://www.yarnspirations.com/products/bernat-velvet-plus-yarn"}]},"bernat-forever-fleece":{"id":"bernat-forever-fleece","maker":"Bernat","name":"Forever Fleece","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"280-g-ball","name":"280 g ball","yd":194,"m":177,"g":280,"url":"https://www.yarnspirations.com/products/bernat-forever-fleece-yarn"}]},"bernat-handicrafter-cotton":{"id":"bernat-handicrafter-cotton","maker":"Bernat","name":"Handicrafter Cotton","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"50-g-ball","name":"50 g ball","yd":80,"m":73,"g":50,"url":"https://www.yarnspirations.com/products/bernat-handicrafter-cotton-yarn"},{"id":"400-g-ball","name":"400 g ball","yd":674,"m":616,"g":400,"url":"https://www.yarnspirations.com/products/bernat-handicrafter-cotton-yarn-400g-14oz"}]},"bernat-softee-cotton":{"id":"bernat-softee-cotton","maker":"Bernat","name":"Softee Cotton","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"120-g-ball","name":"120 g ball","yd":254,"m":232,"g":120,"url":"https://www.yarnspirations.com/products/bernat-softee-cotton-yarn"}]},"bernat-softee-baby-cotton":{"id":"bernat-softee-baby-cotton","maker":"Bernat","name":"Softee Baby Cotton","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"120-g-ball","name":"120 g ball","yd":254,"m":232,"g":120,"url":"https://www.yarnspirations.com/products/bernat-softee-baby-cotton-yarn"}]},"bernat-baby-sport":{"id":"bernat-baby-sport","maker":"Bernat","name":"Baby Sport","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"solids-marls-350-g","name":"Solids/Marls, 350 g","yd":1256,"m":1148,"g":350,"url":"https://www.yarnspirations.com/products/bernat-baby-sport-yarn"},{"id":"ombres-280-g","name":"Ombres, 280 g","yd":838,"m":766,"g":280,"url":"https://www.yarnspirations.com/products/bernat-baby-sport-yarn"},{"id":"white-sparkle-300-g","name":"White Sparkle, 300 g","yd":1046,"m":956,"g":300,"url":"https://www.yarnspirations.com/products/bernat-baby-sport-yarn"}]},"caron-chunky-cakes":{"id":"caron-chunky-cakes","maker":"Caron","name":"Chunky Cakes","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"280-g-ball","name":"280 g ball","yd":297,"m":271,"g":280,"url":"https://www.yarnspirations.com/products/caron-chunky-cakes-yarn"}]},"caron-jumbo":{"id":"caron-jumbo","maker":"Caron","name":"Jumbo","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"340-g-ball","name":"340 g ball","yd":595,"m":544,"g":340,"url":"https://www.yarnspirations.com/products/caron-jumbo-yarn"}]},"caron-all-day-cotton":{"id":"caron-all-day-cotton","maker":"Caron","name":"All Day Cotton","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":173,"m":158,"g":100,"url":"https://www.yarnspirations.com/products/caron-all-day-cotton-yarn-100g-3-5oz"}]},"rh-hygge":{"id":"rh-hygge","maker":"Red Heart","name":"Hygge","label":"#5 Bulky","cls":5,"status":"complete","variants":[{"id":"227-g-ball","name":"227 g ball","yd":212,"m":194,"g":227,"url":"https://www.yarnspirations.com/products/red-heart-hygge-yarn-227g-8oz"}]},"rh-comfort":{"id":"rh-comfort","maker":"Red Heart","name":"Comfort","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids-454-g","name":"Solids, 454 g","yd":867,"m":792,"g":454,"url":"https://www.yarnspirations.com/products/red-heart-comfort-yarn"},{"id":"variegated-heathers-and-flecks-340-g","name":"Variegated, Heathers and Flecks, 340 g","yd":649,"m":593,"g":340,"url":"https://www.yarnspirations.com/products/red-heart-comfort-yarn"}]},"rh-soft-baby-steps":{"id":"rh-soft-baby-steps","maker":"Red Heart","name":"Soft Baby Steps","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids-141-g","name":"Solids, 141 g","yd":256,"m":234,"g":141,"url":"https://www.yarnspirations.com/products/red-heart-soft-baby-steps-yarn"},{"id":"prints-113-g","name":"Prints, 113 g","yd":204,"m":187,"g":113,"url":"https://www.yarnspirations.com/products/red-heart-soft-baby-steps-yarn"}]},"rh-super-saver-dk":{"id":"rh-super-saver-dk","maker":"Red Heart","name":"Super Saver DK","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"150-g-ball","name":"150 g ball","yd":461,"m":422,"g":150,"url":"https://www.yarnspirations.com/products/red-heart-super-saver-dk-yarn-150g-5-3oz"}]},"lily-sugarn-cream":{"id":"lily-sugarn-cream","maker":"Lily Sugar'n Cream","name":"The Original","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids-71-g","name":"Solids, 71 g","yd":120,"m":109,"g":71,"url":"https://www.yarnspirations.com/products/lily-sugarn-cream-the-original-yarn"},{"id":"ombres-57-g","name":"Ombres, 57 g","yd":95,"m":86,"g":57,"url":"https://www.yarnspirations.com/products/lily-sugarn-cream-the-original-yarn"}]},"patons-canadiana":{"id":"patons-canadiana","maker":"Patons","name":"Canadiana","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"solids-100-g","name":"Solids, 100 g","yd":205,"m":187,"g":100,"url":"https://www.yarnspirations.com/products/patons-canadiana-yarn"},{"id":"variegated-100-g","name":"Variegated, 100 g","yd":192,"m":176,"g":100,"url":"https://www.yarnspirations.com/products/patons-canadiana-yarn"}]},"lb-re-spun-thick-quick":{"id":"lb-re-spun-thick-quick","maker":"Lion Brand","name":"Re-Spun Thick & Quick","label":"6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"solids-340-g","name":"Solids, 340 g","yd":223,"m":204,"g":340,"url":"https://www.lionbrand.com/products/re-spun-thick-quick-yarn"},{"id":"prints-255-g","name":"Prints, 255 g","yd":167,"m":153,"g":255,"url":"https://www.lionbrand.com/products/re-spun-thick-quick-yarn"}]},"lb-cover-story-thick-quick":{"id":"lb-cover-story-thick-quick","maker":"Lion Brand","name":"Cover Story Thick & Quick","label":"7 Jumbo","cls":7,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":39,"m":36,"g":300,"url":"https://www.lionbrand.com/products/cover-story-thick-quick-yarn"}]},"lb-wool-ease-aire":{"id":"lb-wool-ease-aire","maker":"Lion Brand","name":"Wool-Ease Aire","label":"6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":218,"m":200,"g":100,"url":"https://www.lionbrand.com/products/wool-ease-aire-yarn"}]},"lb-feels-like-butta-thick-quick":{"id":"lb-feels-like-butta-thick-quick","maker":"Lion Brand","name":"Feels Like Butta Thick & Quick","label":"6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":55,"m":50,"g":100,"url":"https://www.lionbrand.com/products/feels-like-butta-thick-quick-yarn"}]},"lb-homespun":{"id":"lb-homespun","maker":"Lion Brand","name":"Homespun","label":"5 Bulky / Chunky","cls":5,"status":"complete","variants":[{"id":"170-g-ball","name":"170 g ball","yd":185,"m":169,"g":170,"url":"https://www.lionbrand.com/products/homespun-yarn"}]},"lb-feels-like-butta":{"id":"lb-feels-like-butta","maker":"Lion Brand","name":"Feels Like Butta","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":218,"m":199,"g":100,"url":"https://www.lionbrand.com/products/feels-like-butta"}]},"lb-coboo":{"id":"lb-coboo","maker":"Lion Brand","name":"Coboo","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":232,"m":212,"g":100,"url":"https://www.lionbrand.com/products/coboo-yarn"}]},"lb-fishermens-wool":{"id":"lb-fishermens-wool","maker":"Lion Brand","name":"Fishermen's Wool","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"most-colors-227-g","name":"Most colors, 227 g","yd":465,"m":425,"g":227,"url":"https://www.lionbrand.com/products/fishermens-wool-yarn"},{"id":"prints-170-g","name":"Prints, 170 g","yd":348,"m":318,"g":170,"url":"https://www.lionbrand.com/products/fishermens-wool-yarn"}]},"lb-color-theory":{"id":"lb-color-theory","maker":"Lion Brand","name":"Color Theory","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":246,"m":225,"g":100,"url":"https://www.lionbrand.com/products/color-theory-yarn"}]},"lb-go-for-faux":{"id":"lb-go-for-faux","maker":"Lion Brand","name":"Go For Faux","label":"6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"solids-and-prints-100-g","name":"Solids and prints, 100 g","yd":65,"m":60,"g":100,"url":"https://www.lionbrand.com/products/go-for-faux-yarn"},{"id":"sparkle-85-g","name":"Sparkle, 85 g","yd":56,"m":51,"g":85,"url":"https://www.lionbrand.com/products/go-for-faux-yarn"}]},"lb-feels-like-bliss":{"id":"lb-feels-like-bliss","maker":"Lion Brand","name":"Feels Like Bliss","label":"5 Bulky / Chunky","cls":5,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":109,"m":100,"g":100,"url":"https://www.lionbrand.com/products/feels-like-bliss-yarn"}]},"lb-truboo":{"id":"lb-truboo","maker":"Lion Brand","name":"Truboo","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":241,"m":220,"g":100,"url":"https://www.lionbrand.com/products/truboo-yarn"}]},"lb-ice-cream":{"id":"lb-ice-cream","maker":"Lion Brand","name":"Ice Cream","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":394,"m":360,"g":100,"url":"https://www.lionbrand.com/products/ice-cream-yarn"}]},"lb-jeans":{"id":"lb-jeans","maker":"Lion Brand","name":"Jeans","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":246,"m":225,"g":100,"url":"https://www.lionbrand.com/products/jeans-yarn"}]},"lb-mandala-baby":{"id":"lb-mandala-baby","maker":"Lion Brand","name":"Mandala Baby","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"150-g-ball","name":"150 g ball","yd":590,"m":540,"g":150,"url":"https://www.lionbrand.com/products/mandala-baby"}]},"lb-landscapes":{"id":"lb-landscapes","maker":"Lion Brand","name":"Landscapes","label":"4 Medium / Worsted","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":147,"m":134,"g":100,"url":"https://www.lionbrand.com/products/landscapes-yarn"}]},"lb-collection-superwash-merino":{"id":"lb-collection-superwash-merino","maker":"Lion Brand","name":"LB Collection Superwash Merino","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":306,"m":280,"g":100,"url":"https://www.lionbrand.com/products/lb-collection-superwash-merino-yarn"}]},"lb-scarfie":{"id":"lb-scarfie","maker":"Lion Brand","name":"Scarfie","label":"5 Bulky / Chunky","cls":5,"status":"complete","variants":[{"id":"150-g-ball","name":"150 g ball","yd":312,"m":285,"g":150,"url":"https://www.lionbrand.com/products/scarfie-yarn"}]},"lb-24-7-cotton-dk":{"id":"lb-24-7-cotton-dk","maker":"Lion Brand","name":"24/7 Cotton DK","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"solids-100-g","name":"Solids, 100 g","yd":273,"m":250,"g":100,"url":"https://www.lionbrand.com/products/24-7-cotton-dk-yarn"},{"id":"prints-and-sparkle-80-g","name":"Prints and sparkle, 80 g","yd":219,"m":200,"g":80,"url":"https://www.lionbrand.com/products/24-7-cotton-dk-yarn"}]},"lb-wool-ease-dk":{"id":"lb-wool-ease-dk","maker":"Lion Brand","name":"Wool-Ease DK","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"85-g-ball","name":"85 g ball","yd":232,"m":212,"g":85,"url":"https://www.lionbrand.com/products/wool-ease-dk-yarn"}]},"lb-babysoft":{"id":"lb-babysoft","maker":"Lion Brand","name":"Baby Soft","label":"3 Light / DK","cls":3,"status":"complete","variants":[{"id":"solids-140-g","name":"Solids, 140 g","yd":459,"m":420,"g":140,"url":"https://www.lionbrand.com/products/babysoft-yarn"},{"id":"prints-and-pomp-113-g","name":"Prints and pomp, 113 g","yd":367,"m":335,"g":113,"url":"https://www.lionbrand.com/products/babysoft-yarn"}]},"caron-cotton-cakes":{"id":"caron-cotton-cakes","maker":"Caron","name":"Cotton Cakes","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"250-g-ball","name":"250 g ball","yd":530,"m":485,"g":250,"url":"https://www.yarnspirations.com/products/caron-cotton-cakes-yarn-250g-8-8oz"}]},"caron-simply-me":{"id":"caron-simply-me","maker":"Caron","name":"Simply Me","label":"#5 Bulky","cls":5,"status":"complete","variants":[{"id":"200-g-ball","name":"200 g ball","yd":246,"m":225,"g":200,"url":"https://www.yarnspirations.com/products/caron-simply-me-yarn-200g-7oz"}]},"caron-colorama-halo":{"id":"caron-colorama-halo","maker":"Caron","name":"Colorama Halo","label":"#5 Bulky","cls":5,"status":"complete","variants":[{"id":"227-g-ball","name":"227 g ball","yd":481,"m":440,"g":227,"url":"https://www.yarnspirations.com/products/caron-colorama-halo-yarn-220g-8oz"}]},"caron-baby-cakes":{"id":"caron-baby-cakes","maker":"Caron","name":"Baby Cakes","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":231,"m":211,"g":100,"url":"https://www.yarnspirations.com/products/caron-baby-cakes-yarn"}]},"caron-all-day-wool":{"id":"caron-all-day-wool","maker":"Caron","name":"All Day Wool","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"solids-aran-berry-red-170-g","name":"Solids (Aran & Berry Red), 170 g","yd":108,"m":99,"g":170,"url":"https://www.yarnspirations.com/products/caron-all-day-wool-yarn-170g-6oz"},{"id":"solids-other-shades-140-g","name":"Solids (Other Shades), 140 g","yd":80,"m":73,"g":140,"url":"https://www.yarnspirations.com/products/caron-all-day-wool-yarn-170g-6oz"},{"id":"variegated-tweed-140-g","name":"Variegated/Tweed, 140 g","yd":80,"m":73,"g":140,"url":"https://www.yarnspirations.com/products/caron-all-day-wool-yarn-170g-6oz"}]},"rh-all-in-one-granny-square":{"id":"rh-all-in-one-granny-square","maker":"Red Heart","name":"All In One Granny Square","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"250-g-ball","name":"250 g ball","yd":440,"m":402,"g":250,"url":"https://www.yarnspirations.com/products/red-heart-all-in-one-granny-square-yarn-250g-8-8oz"}]},"rh-roll-with-it-melange":{"id":"rh-roll-with-it-melange","maker":"Red Heart","name":"Roll With It Melange","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"150-g-ball","name":"150 g ball","yd":389,"m":356,"g":150,"url":"https://www.yarnspirations.com/products/red-heart-roll-with-it-melange-yarn"}]},"rh-super-easy":{"id":"rh-super-easy","maker":"Red Heart","name":"Super Easy","label":"#6 Super Bulky","cls":6,"status":"complete","variants":[{"id":"250-g-ball","name":"250 g ball","yd":238,"m":218,"g":250,"url":"https://www.yarnspirations.com/products/red-heart-super-easy-yarn-250g-8-8oz"}]},"rh-unforgettable":{"id":"rh-unforgettable","maker":"Red Heart","name":"Unforgettable","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":270,"m":247,"g":100,"url":"https://www.yarnspirations.com/products/red-heart-unforgettable-yarn"}]},"rh-cotton-breeze":{"id":"rh-cotton-breeze","maker":"Red Heart","name":"Cotton Breeze","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"155-g-ball","name":"155 g ball","yd":481,"m":440,"g":155,"url":"https://www.yarnspirations.com/products/red-heart-cotton-breeze-yarn-155g-5-5oz"}]},"bernat-premium":{"id":"bernat-premium","maker":"Bernat","name":"Premium","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"198-g-ball","name":"198 g ball","yd":360,"m":329,"g":198,"url":"https://www.yarnspirations.com/products/bernat-premium-yarn"}]},"bernat-pipsqueak":{"id":"bernat-pipsqueak","maker":"Bernat","name":"Pipsqueak","label":"#5 Bulky","cls":5,"status":"complete","variants":[{"id":"100-g-ball","name":"100 g ball","yd":101,"m":92,"g":100,"url":"https://www.yarnspirations.com/products/bernat-pipsqueak-yarn"}]},"bernat-baby-velvet":{"id":"bernat-baby-velvet","maker":"Bernat","name":"Baby Velvet","label":"#4 Worsted (Medium)","cls":4,"status":"complete","variants":[{"id":"300-g-ball","name":"300 g ball","yd":492,"m":450,"g":300,"url":"https://www.yarnspirations.com/products/bernat-baby-velvet-yarn-300g-10-5oz"}]},"bernat-cottage":{"id":"bernat-cottage","maker":"Bernat","name":"Cottage","label":"#5 Bulky","cls":5,"status":"complete","variants":[{"id":"200-g-ball","name":"200 g ball","yd":234,"m":214,"g":200,"url":"https://www.yarnspirations.com/products/bernat-cottage-yarn-200g-7oz"}]},"patons-astra":{"id":"patons-astra","maker":"Patons","name":"Astra","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"50-g-ball","name":"50 g ball","yd":161,"m":147,"g":50,"url":"https://www.yarnspirations.com/products/patons-astra-yarn"}]},"patons-grace":{"id":"patons-grace","maker":"Patons","name":"Grace","label":"#3 DK (Light)","cls":3,"status":"complete","variants":[{"id":"50-g-ball","name":"50 g ball","yd":136,"m":125,"g":50,"url":"https://www.yarnspirations.com/products/patons-grace-yarn"}]}};ES.METHOD={"version":"v3","made":"2026-12-07","tested":{"4":{"knit":[0.472,1.068]},"6":{"crochet":[0.276,0.524],"knit":[0.217,0.466]}},"tested_projects":["blanket","baby","throw"],"note":"Cells with patterns from at least 2 makers only (BD3). Density per strand. From scripts/calibrate_v3.py; rows in data/method-v3.json."};ES.SPANS={"6-knit":[1155,3360],"6-crochet":[1824,3276],"4-knit":[1600,3060]};})(window);
// Enough Skeins yarn calculator UI. Draws itself into [data-tool="yarn-calculator"].
// Optional attributes (set by the footer loader from classes): data-preset="blanket|baby|throw|scarf|hat|sweater",
// data-line="<line id>". Reads ?craft=knit|crochet, ?project=<preset> and ?line=<id> from the page URL, and presets the line on /yarn/<id>. Browser only;
// nothing typed here is sent or saved.
(function () {
  var ES = window.ES, LINES = ES.LINES, M = ES.METHOD;
  var hosts = document.querySelectorAll('[data-tool="yarn-calculator"]');
  var CHECKED = "Dec 7, 2026";
  var MAXST = 4;
  var SIZES = {
    blanket: { label: "Blanket", opts: [["Throw, 50 x 60 in", 50, 60], ["Twin, 66 x 90 in", 66, 90], ["Twin XL, 66 x 95 in", 66, 95], ["Full, 80 x 90 in", 80, 90], ["Queen, 90 x 90 in", 90, 90], ["King, 108 x 90 in", 108, 90], ["California king, 104 x 96 in", 104, 96]] },
    baby: { label: "Baby blanket", opts: [["Lovey, 12 x 12 in", 12, 12], ["Receiving, 30 x 30 in", 30, 30], ["Stroller, 30 x 36 in", 30, 36], ["Crib, 36 x 45 in", 36, 45]] },
    throw: { label: "Throw", opts: [["Lap, 36 x 48 in", 36, 48], ["Throw, 50 x 60 in", 50, 60], ["Large throw, 60 x 70 in", 60, 70]] },
    scarf: { label: "Scarf", opts: [["Narrow, 6 x 60 in", 6, 60], ["Classic, 8 x 60 in", 8, 60], ["Long and wide, 10 x 72 in", 10, 72]] },
    hat: { label: "Hat", opts: [["Child, 18 in around x 7.5 in tall", 18, 7.5], ["Adult, 20 in around x 8.5 in tall", 20, 8.5], ["Adult large, 22 in around x 9 in tall", 22, 9]] },
    sweater: { label: "Sweater", opts: [["32 in finished chest", 32, 24], ["36 in finished chest", 36, 24], ["40 in finished chest", 40, 25], ["44 in finished chest", 44, 25], ["48 in finished chest", 48, 26], ["52 in finished chest", 52, 26]] },
    custom: { label: "Something flat (my own size)", opts: [["Your width and length", 40, 50]] }
  };
  var FLAT = { blanket: 1, baby: 1, throw: 1, scarf: 1, custom: 1 };
  var CLS = [[0, "#0 Lace"], [1, "#1 Super Fine"], [2, "#2 Fine"], [3, "#3 Light / DK"], [4, "#4 Medium / Worsted"], [5, "#5 Bulky"], [6, "#6 Super Bulky"], [7, "#7 Jumbo"]];
  var NPAL = 8; // stripe colors come from --es-c1 ... --es-c8, set by the page theme
  // v3 gate (BD3 rulings of 7 Dec 2026; Reviewer, 8 Dec 2026). "From a size" gives a number only for a weight x craft
  // cell that passed a held-out test (3+ unseen patterns from 2+ makers, all inside). Blanket, throw and baby blanket
  // are one flat shape, so a passing cell opens all three. Everything else points to swatch and swap.
  // ES.SPANS (computed by scripts/build.py from the test 3 and 4 rows): sizes outside a cell's tested span get a "rough guide" line.
  // Anchors: wide ranges are shown with named maker patterns, as the makers state them (BD3).
  var GATE = {
    "6-knit": { projects: { blanket: 1, throw: 1, baby: 1 },
      note: "Figures set from Bernat and Lion Brand patterns, from the balls each maker says to buy. Then checked against 7 #6 knit patterns from Bernat and Lion Brand that we had not used to set them, from 33 &times; 35 to 56 &times; 60 in; all 7 were inside.",
      anchors: ["Maker patterns of about the same size in the same yarn weight differ by about double. Two we checked:",
        '<a href="https://www.lionbrand.com/products/waffle-stitch-afghan-knit" rel="noopener">Lion Brand Waffle Stitch Afghan</a>: 42 &times; 60 in, waffle stitch, 7 sts = 4 in. Lion Brand says 4 balls of Cover Story Dreamland (148 yd each).',
        '<a href="https://www.lionbrand.com/products/ripple-afghan-knit" rel="noopener">Lion Brand Ripple Afghan</a>: 38 &times; 52 in, ripple pattern, 1 ripple = 4 in from peak to peak. Lion Brand says 8 balls of Cover Story Lazy Days Thick &amp; Quick (125 yd each), 2 in each of 4 colors.'] },
    "4-knit": { projects: { blanket: 1, throw: 1, baby: 1 },
      note: "Figures set from Caron and Lion Brand patterns, from the balls or yards each maker states. Then checked against 5 #4 knit patterns from Caron and Lion Brand that we had not used to set them, from 40 &times; 40 to 51 &times; 60 in; all 5 were inside.",
      anchors: ["Maker patterns of the same size in the same yarn weight differ by about double. Two we checked:",
        '<a href="https://www.lionbrand.com/products/penny-lane-afghan-knit" rel="noopener">Lion Brand Penny Lane Afghan</a>: 48 &times; 60 in, seed stitch, 15 sts and 24 rows = 4 in. Lion Brand says 9 balls of Vanna\u2019s Choice (8 main, 1 contrast).',
        '<a href="https://www.yarnspirations.com/products/caron-knit-fall-foliage-blanket" rel="noopener">Caron Knit Fall Foliage Blanket</a>: 45 &times; 60 in, garter stitch, 17 sts and 32 rows = 4 in. Caron says 2,884 yd of Simply Soft, 12 balls in 5 colors.'] }
  };
  // Cells whose figures were tested on unseen maker patterns and missed. They stay off until a new method version passes.
  var MISSED = { "6-crochet": "Our size-based figures for #6 weight, crochet, missed on a maker pattern we tested them against, so we don't show them." };
  var MODES = [["size", "From a size"], ["swatch", "From my swatch"], ["swap", "Swap a pattern's yarn"]];
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function n(v) { var x = parseFloat(String(v).replace(/[^0-9.]/g, "")); return isFinite(x) ? x : 0; }
  function fmt(x) { return Math.round(x).toLocaleString("en-US"); }
  function cv(i) { return "var(--es-c" + (i % NPAL + 1) + ")"; }
  function range(a, b) { return a + (b > a ? "&ndash;" + b : ""); }
  var uid = 0;

  hosts.forEach(function (host) {
    if (host.getAttribute("data-es-ready")) return;
    host.setAttribute("data-es-ready", "1");
    host.classList.add("es-tool");
    var id = "es" + (uid++), P = host.getAttribute("data-preset") || "blanket", LN = host.getAttribute("data-line") || "";
    if (!SIZES[P]) P = "blanket";
    var q = {}; try { q = Object.fromEntries(new URLSearchParams(location.search)); } catch (e) {}
    if (SIZES[q.project]) P = q.project;
    // Line cards live at /yarn/<line id>: preset the calculator to that line. ?line=<id> does the same on any page.
    if (!LN) { var pm = location.pathname.match(/^\/yarn\/([a-z0-9-]+)\/?$/); LN = (q.line && LINES[q.line]) ? q.line : (pm && LINES[pm[1]] ? pm[1] : ""); }
    var lineOpts = '<option value="">Choose a yarn line</option>' + groupLines() + '<option value="own">My own yarn (from the label)</option>';
    var inp = function (s, label, ph) { return '<div><label for="' + id + s + '">' + label + '</label><input id="' + id + s + '" inputmode="decimal"' + (ph ? ' placeholder="' + ph + '"' : "") + "></div>"; };
    host.innerHTML =
      '<div class="es-modes" role="group" aria-label="How do you want to work it out?">' + MODES.map(function (m, i) { return '<button type="button" data-mode="' + m[0] + '" aria-pressed="' + (i === 0) + '">' + m[1] + "</button>"; }).join("") + "</div>" +
      '<form class="es-form" novalidate onsubmit="return false">' +
      '<fieldset class="es-step" data-for="size swatch"><legend><span class="es-n"></span> What are you making?</legend>' +
      '<div class="es-row"><label for="' + id + 'p">Project</label><select id="' + id + 'p">' + Object.keys(SIZES).map(function (k) { return '<option value="' + k + '"' + (k === P ? " selected" : "") + ">" + SIZES[k].label + "</option>"; }).join("") + "</select></div>" +
      '<div class="es-row"><label for="' + id + 's">Size</label><select id="' + id + 's"></select></div>' +
      '<div class="es-row es-2"><div><label for="' + id + 'w" id="' + id + 'wl">Width (in)</label><input id="' + id + 'w" inputmode="decimal"></div><div><label for="' + id + 'l" id="' + id + 'll">Length (in)</label><input id="' + id + 'l" inputmode="decimal"></div></div>' +
      "</fieldset>" +
      '<fieldset class="es-step" data-for="size"><legend><span class="es-n"></span> Knit or crochet?</legend><div class="es-seg" role="group" aria-label="Knit or crochet">' +
      '<button type="button" data-craft="knit" aria-pressed="true">Knit</button><button type="button" data-craft="crochet" aria-pressed="false">Crochet</button></div></fieldset>' +
      '<fieldset class="es-step" data-for="swatch"><legend><span class="es-n"></span> Your swatch</legend>' +
      '<p class="es-hint">Work a swatch in the stitch you\'ll use, with the same yarn and hook or needles. Block it, measure it, then weigh it on a kitchen scale.</p>' +
      '<div class="es-row es-3">' + inp("sw", "Width (in)") + inp("sh", "Height (in)") + inp("sg", "Weight (g)") + "</div></fieldset>" +
      '<fieldset class="es-step" data-for="swap"><legend><span class="es-n"></span> What the pattern calls for</legend>' +
      '<div class="es-row es-2">' + inp("pb", "Balls or skeins") + inp("py", "Yards in each") + "</div>" +
      '<p class="es-hint">Both are on the pattern, or on the label of the yarn it names. For more than one color, run each color on its own.</p></fieldset>' +
      '<fieldset class="es-step" data-for="size swatch swap"><legend><span class="es-n"></span> <span id="' + id + 'yt">Which yarn?</span></legend>' +
      '<div class="es-row"><label for="' + id + 'y">Yarn line</label><select id="' + id + 'y">' + lineOpts + "</select></div>" +
      '<div class="es-row" id="' + id + 'vr" hidden><label for="' + id + 'v">Size or colorway <span class="es-req">required</span></label><select id="' + id + 'v"></select><p class="es-hint">This line comes in more than one ball size or colorway type, and each has its own yardage.</p></div>' +
      '<div id="' + id + 'own" hidden><div class="es-row es-2">' + inp("oy", "Yards per skein", "from the label") + inp("og", "Grams per skein", "from the label") + "</div>" +
      '<div class="es-row" id="' + id + 'ocr"><label for="' + id + 'oc">Yarn weight</label><select id="' + id + 'oc">' + CLS.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === 4 ? " selected" : "") + ">" + c[1] + "</option>"; }).join("") + "</select></div></div>" +
      '<div class="es-row" id="' + id + 'kr"><span class="es-lab" id="' + id + 'kl">Colors (stripes)</span><div class="es-colors"><div class="es-steps" role="group" aria-labelledby="' + id + 'kl"><button type="button" data-k="-1" aria-label="Fewer colors">&minus;</button><output id="' + id + 'k">1</output><button type="button" data-k="1" aria-label="More colors">+</button></div><div class="es-chips" id="' + id + 'ch"></div></div><p class="es-hint">Each color is bought in whole skeins, so more colors can mean more skeins in total. Tap a color to change it.</p></div>' +
      '<div class="es-row" id="' + id + 'tr"><span class="es-lab" id="' + id + 'tl">Strands held together</span><div class="es-steps" role="group" aria-labelledby="' + id + 'tl"><button type="button" data-t="-1" aria-label="Fewer strands">&minus;</button><output id="' + id + 't">1</output><button type="button" data-t="1" aria-label="More strands">+</button></div><p class="es-hint" id="' + id + 'th"></p></div>' +
      "</fieldset></form>" +
      '<section class="es-result" aria-live="polite"><div class="es-tag"><span>Your estimate</span><button type="button" class="es-unit" aria-label="Switch yards and meters">yd / m</button></div><div id="' + id + 'out"></div>' +
      '<p class="es-lot">Before you buy, check the yardage your pattern states and the yarn\u2019s label, and buy all your skeins from the same dye lot so the color matches.</p>' +
      '<div class="es-actions"><button type="button" class="es-btn" id="' + id + 'pr">Print shopping list</button><a class="es-link" href="/how-we-estimate">How we estimate</a></div></section>';

    var $ = function (s) { return host.querySelector("#" + id + s); };
    var craft = q.craft === "crochet" ? "crochet" : "knit", metric = false, mode = "size", k = 1, st = 1, cols = [0, 1, 2, 3, 4, 5];
    if (LN && LINES[LN]) $("y").value = LN;
    host.querySelectorAll("[data-craft]").forEach(function (x) { x.setAttribute("aria-pressed", String(x.getAttribute("data-craft") === craft)); });

    function setMode(m) {
      mode = m;
      host.querySelectorAll("[data-mode]").forEach(function (b) { b.setAttribute("aria-pressed", String(b.getAttribute("data-mode") === m)); });
      host.querySelectorAll("[data-for]").forEach(function (f) { f.hidden = f.getAttribute("data-for").split(" ").indexOf(m) < 0; });
      $("yt").textContent = m === "swap" ? "Your yarn" : "Which yarn?";
      $("kr").hidden = m === "swap";
      $("ocr").hidden = m !== "size";
      $("th").textContent = m === "swap" ? "If you'll hold more strands of your yarn than the pattern does, for example two strands of a thinner yarn, set it here." :
        m === "swatch" ? "Your swatch already includes every strand you held, so there's nothing to add here." :
        "If your pattern holds two or more strands together, set it here. Each strand uses its own yarn.";
      out();
    }
    function chips() {
      $("k").textContent = k;
      $("ch").innerHTML = cols.slice(0, k).map(function (c, i) { return '<button type="button" class="es-chip" data-chip="' + i + '" style="background:' + cv(c) + '" aria-label="Color ' + (i + 1) + ', tap to change"></button>'; }).join("");
    }
    function fillSizes() {
      var p = $("p").value, o = SIZES[p].opts;
      $("s").innerHTML = o.map(function (x, i) { return '<option value="' + i + '"' + (p === "throw" && i === 1 ? " selected" : "") + ">" + x[0] + "</option>"; }).join("");
      $("wl").textContent = p === "hat" ? "Around the head (in)" : p === "sweater" ? "Finished chest (in)" : "Width (in)";
      $("ll").textContent = p === "hat" ? "Hat height (in)" : p === "sweater" ? "Body length (in)" : "Length (in)";
      $("s").parentNode.hidden = p === "custom";
      setWL();
    }
    function setWL() { var o = SIZES[$("p").value].opts[+$("s").value || 0]; $("w").value = o[1]; $("l").value = o[2]; }
    function fillVariants() {
      var v = $("y").value, L = LINES[v];
      $("own").hidden = v !== "own";
      if (!L) { $("vr").hidden = true; return; }
      var many = L.variants.length > 1;
      $("vr").hidden = !many;
      $("v").innerHTML = (many ? '<option value="">Choose one</option>' : "") + L.variants.map(function (x) {
        return '<option value="' + x.id + '"' + (x.yd ? "" : " disabled") + ">" + esc(x.name) + (x.yd ? ", " + x.yd + " yd" : " (yardage not stated by maker)") + "</option>";
      }).join("");
    }
    // The yarn the knitter will buy: line card or label.
    function yarn() {
      var v = $("y").value, L = LINES[v];
      if (v === "own") return { cls: +$("oc").value, yd: n($("oy").value), g: n($("og").value), name: "your yarn", picked: true, src: "Yardage from your label." };
      if (!L) return null;
      var vr = L.variants.length > 1 ? L.variants.filter(function (x) { return x.id === $("v").value; })[0] : L.variants[0];
      return { cls: L.cls, yd: vr ? vr.yd || 0 : 0, g: vr ? vr.g || 0 : 0, name: L.maker + " " + L.name + (vr && L.variants.length > 1 ? " (" + vr.name + ")" : ""), picked: !!vr,
        src: "Yardage from " + esc(L.maker) + "'s own page for this size, last checked " + CHECKED + "." };
    }
    // Skein row: solid = low end, faded = up to the high end, dashed = buffer.
    function balls(groups, buffer) {
      var total = buffer; groups.forEach(function (g) { total += g.hi; });
      if (total > 48) return "";
      var h = groups.map(function (g) {
        var s = "";
        for (var i = 0; i < g.hi; i++) s += '<i class="es-ball' + (i >= g.lo ? " es-maybe" : "") + '" style="--b:' + cv(g.k ? cols[i % g.k] : g.c) + '"></i>';
        return s;
      }).join("");
      for (var j = 0; j < buffer; j++) h += '<i class="es-ball es-spare"></i>';
      return '<div class="es-balls" aria-hidden="true">' + h + '</div><p class="es-key" aria-hidden="true"><i class="es-ball"></i> needed <i class="es-ball es-maybe"></i> may need <i class="es-ball es-spare"></i> spare</p>';
    }
    function preview(p, w, l) {
      if (!FLAT[p]) return "";
      var s = Math.min(150 / w, 110 / l), W = Math.max(10, Math.round(w * s)), H = Math.max(10, Math.round(l * s));
      var reps = k === 1 ? 1 : Math.max(1, Math.min(4, Math.round(H / (k * 9)))), band = H / (reps * k), g = [];
      for (var r = 0, at = 0; r < reps; r++) for (var c = 0; c < k; c++, at += band) g.push(cv(cols[c]) + " " + at.toFixed(1) + "px " + (at + band).toFixed(1) + "px");
      return '<figure class="es-prev"><div class="es-blk" style="width:' + W + "px;height:" + H + "px;background:linear-gradient(180deg," + g.join(",") + ')"></div><figcaption>' + fmt(w) + " &times; " + fmt(l) + " in, drawn to scale</figcaption></figure>";
    }
    function waitMsg(y) { return y && !y.picked ? "Choose the size or colorway above." : 'Choose your yarn, or pick "My own yarn".'; }
    function out() {
      var box = $("out"), Y = function (x) { return fmt(metric ? ES.m(x) : x); }, u = metric ? "m" : "yd", y = yarn(), h = "";
      var p = $("p").value, w = n($("w").value), l = n($("l").value);
      if (mode === "swap") {
        var b = n($("pb").value), py = n($("py").value);
        if (!(b > 0 && py > 0)) { box.innerHTML = '<p class="es-wait">Enter what the pattern calls for.</p>'; return; }
        if (!y || !y.yd) { box.innerHTML = '<p class="es-wait">' + ($("y").value === "own" ? "Add yards per skein from your label." : waitMsg(y)) + "</p>"; return; }
        var s = ES.swap({ balls: b, patYd: py * st, yd: y.yd });
        h += '<p class="es-big">Estimate: about <strong>' + s.sk + "</strong> skein" + (s.sk > 1 ? "s" : "") + "</p>";
        h += '<p class="es-sub">of ' + esc(y.name) + (st > 1 ? ". With " + st + " strands held together, you'll use " + Y(s.yards) + " " + u + " in all, " + st + " times the pattern's " + Y(b * py) + " " + u + "." : ". The pattern uses " + Y(s.yards) + " " + u + " in all.") + "</p>" + balls([{ lo: s.sk, hi: s.sk, c: cols[0] }], s.buffer);
        h += '<p class="es-buf">Buffer: add ' + s.buffer + " more skein" + (s.buffer > 1 ? "s" : "") + " if you want spare yarn for swatching or a longer border.</p>";
        h += '<details class="es-how"><summary>How this was worked out</summary><p>' + fmt(b) + " &times; " + fmt(py) + " yd" + (st > 1 ? " &times; " + st + " strands" : "") + " = " + fmt(s.yards) + " yd, divided by " + fmt(y.yd) + " yd per skein and rounded up. " + y.src + " This assumes your yarn is the same weight as the pattern's and you work to the pattern's gauge.</p></details>";
        box.innerHTML = h; return;
      }
      if (!(w > 0 && l > 0)) { box.innerHTML = '<p class="es-wait">Enter a size to see an estimate.</p>'; return; }
      if (!y) { box.innerHTML = preview(p, w, l) + '<p class="es-wait">' + waitMsg(y) + "</p>"; return; }
      var ydLo, ydHi, note, flag = "", span = "";
      if (mode === "swatch") {
        var r2 = ES.fromSwatch({ project: p, w: w, l: l, sw: n($("sw").value), sh: n($("sh").value), sg: n($("sg").value), yd: y.yd, g: y.g });
        if (!r2) { box.innerHTML = preview(p, w, l) + '<p class="es-wait">' + (!y.picked ? waitMsg(y) : !(n($("sw").value) && n($("sh").value) && n($("sg").value)) ? "Enter your swatch's size and weight." : "Add yards and grams per skein from the label.") + "</p>"; return; }
        ydLo = ydHi = r2.yards;
        note = "From your swatch: " + fmt(r2.area) + " sq in of fabric &divide; " + fmt(n($("sw").value) * n($("sh").value)) + " sq in of swatch &times; " + n($("sg").value) + " g = " + fmt(r2.grams) + " g, at " + fmt(y.yd) + " yd per " + fmt(y.g) + " g. " + y.src + " It uses your own yarn, stitch and tension.";
      } else {
        var cell = y.cls + "-" + craft;
        var G = GATE[cell];
        if (!G || !G.projects[p]) {
          box.innerHTML = preview(p, w, l) + '<p class="es-big">No tested estimate yet</p><p class="es-sub">' +
            (G ? "We have not yet checked size-based estimates for this project against enough maker patterns."
              : MISSED[cell] ? MISSED[cell]
              : "We have not yet checked size-based estimates for #" + y.cls + " weight, " + craft + ", against enough maker patterns.") +
            ' Rather than guess, use one of these. Both work from real numbers:</p><p class="es-alt"><button type="button" data-mode="swatch">From my swatch</button> <button type="button" data-mode="swap">Swap a pattern\'s yarn</button></p>' +
            '<p class="es-buf">Our test results, including the misses, are on <a href="/how-we-estimate">how we estimate</a>.</p>';
          return;
        }
        var r = ES.estimate({ cls: y.cls, craft: craft, project: p, w: w, l: l, yd: y.yd, g: y.g, strands: st });
        ydLo = r.ydLo; ydHi = r.ydHi;
        note = fmt(r.area) + " sq in of fabric &times; " + r.dLo.toFixed(2) + "&ndash;" + r.dHi.toFixed(2) + " yd per sq in per strand for #" + y.cls + " weight, " + craft + (st > 1 ? ", &times; " + st + " strands" : "") + ". " + G.note + " " + y.src;
        var SP = (ES.SPANS || {})[cell];
        if (SP && (r.area > SP[1] || r.area < SP[0])) span = '<p class="es-per">This size is ' + (r.area > SP[1] ? "bigger" : "smaller") + " than any maker pattern we tested this yarn weight against, so treat the range as a rough guide.</p>";
        if (G.anchors) flag = '<div class="es-anchors"><p>' + G.anchors[0] + "</p><ul>" + G.anchors.slice(1).map(function (a) { return "<li>" + a + "</li>"; }).join("") + "</ul></div>";
      }
      h += preview(p, w, l);
      if (!y.yd) {
        h += '<p class="es-big">About <strong>' + Y(ydLo) + (ydHi > ydLo ? "&ndash;" + Y(ydHi) : "") + "</strong> " + u + "</p>";
        h += '<p class="es-wait">' + ($("y").value === "own" ? "Add yards per skein from your label to count skeins." : waitMsg(y)) + "</p>";
      } else {
        // Total = single-color range, plus up to one extra skein per added color (each color is bought in whole skeins).
        var sp = ES.split(ydLo, ydHi, y.yd, k), lo = Math.max(1, Math.ceil(ydLo / y.yd)), hi = Math.max(lo, Math.ceil(ydHi / y.yd)) + (k - 1), buffer = Math.max(1, Math.ceil(hi * 0.1));
        h += '<p class="es-big">Estimate: about <strong>' + range(lo, hi) + "</strong> skein" + (hi > 1 ? "s" : "") + "</p>";
        h += '<p class="es-sub">' + Y(ydLo) + (ydHi > ydLo ? "&ndash;" + Y(ydHi) : "") + " " + u + (y.g ? " &middot; " + fmt(lo * y.g) + (hi > lo ? "&ndash;" + fmt(hi * y.g) : "") + " g of yarn" : "") + "</p>";
        h += balls([{ lo: lo, hi: hi, c: cols[0], k: k }], buffer);
        if (k > 1) h += '<p class="es-per">The top of the range includes up to ' + (k - 1) + " extra skein" + (k > 2 ? "s" : "") + " for " + k + " colors, because each color is bought in whole skeins. If the stripes share the yarn evenly, that's about <b>" + range(sp.per[0], sp.per[1]) + "</b> of each.</p>";
        h += '<p class="es-buf">Buffer: add ' + buffer + " more skein" + (buffer > 1 ? "s" : "") + " if you want spare yarn for swatching or a longer border.</p>";
      }
      h += span;
      h += '<details class="es-how"><summary>How this was worked out</summary><p>' + note + (k > 1 && y.yd ? " Up to " + (k - 1) + " more skein" + (k > 2 ? "s" : "") + " added at the top for " + k + " colors." : "") + "</p></details>" + flag;
      box.innerHTML = h;
    }
    host.addEventListener("input", function (e) { if (e.target.tagName === "INPUT") out(); });
    host.addEventListener("change", function (e) {
      if (e.target === $("p")) fillSizes(); else if (e.target === $("s")) setWL(); else if (e.target === $("y")) fillVariants();
      out();
    });
    host.addEventListener("click", function (e) {
      var t = e.target.closest("button"); if (!t || !host.contains(t)) return;
      if (t.hasAttribute("data-mode")) setMode(t.getAttribute("data-mode"));
      else if (t.hasAttribute("data-craft")) { craft = t.getAttribute("data-craft"); host.querySelectorAll("[data-craft]").forEach(function (x) { x.setAttribute("aria-pressed", String(x === t)); }); out(); }
      else if (t.hasAttribute("data-t")) { st = Math.max(1, Math.min(MAXST, st + +t.getAttribute("data-t"))); $("t").textContent = st; out(); }
      else if (t.hasAttribute("data-k")) { k = Math.max(1, Math.min(6, k + +t.getAttribute("data-k"))); chips(); out(); }
      else if (t.hasAttribute("data-chip")) { var i = +t.getAttribute("data-chip"); cols[i] = (cols[i] + 1) % NPAL; chips(); out(); }
      else if (t.classList.contains("es-unit")) { metric = !metric; out(); }
      else if (t === $("pr")) { document.body.classList.add("es-printing"); window.print(); setTimeout(function () { document.body.classList.remove("es-printing"); }, 500); }
    });
    chips(); fillSizes(); fillVariants(); setMode("size");
    // Homepage "Ways to work it out" cards (14 Dec 2026) link to #es-size, #es-swatch, #es-swap and #es-stripes:
    // open that tab (stripes: 2 colors, in the size tab unless the swatch tab is open), then scroll to the calculator.
    // Also runs on arrival from another page. Only the first calculator on a page answers.
    if (!document.querySelector("[data-es-hash]")) {
      host.setAttribute("data-es-hash", "1");
      var goHash = function () {
        var h = (location.hash.match(/^#es-(size|swatch|swap|stripes)$/) || [])[1]; if (!h) return;
        if (h === "stripes") { if (mode === "swap") setMode("size"); if (k < 2) { k = 2; chips(); out(); } }
        else setMode(h);
        host.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });
        var b = host.querySelector(h === "stripes" ? '[data-k="1"]' : '[data-mode="' + h + '"]');
        if (b) setTimeout(function () { b.focus({ preventScroll: true }); }, 400);
      };
      goHash();
      window.addEventListener("hashchange", goHash);
      document.addEventListener("click", function (e) {   // a second click on the same card: the hash doesn't change
        var a = e.target.closest && e.target.closest('a[href^="#es-"]');
        if (a && a.getAttribute("href") === location.hash) goHash();
      });
    }
  });

  function groupLines() {
    var by = {};
    Object.keys(LINES).forEach(function (k) { var L = LINES[k]; if (L.status !== "complete") return; (by[L.maker] = by[L.maker] || []).push(L); });
    return Object.keys(by).sort().map(function (m) { return '<optgroup label="' + esc(m) + '">' + by[m].map(function (L) { return '<option value="' + L.id + '">' + esc(L.maker + " " + L.name) + "</option>"; }).join("") + "</optgroup>"; }).join("");
  }
})();
