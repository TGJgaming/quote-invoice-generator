(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.QIGCalc = factory();
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var CURRENCIES = {
    USD: { symbol: "$", locale: "en-US", label: "USD ($)" },
    AUD: { symbol: "A$", locale: "en-AU", label: "AUD (A$)" },
    PHP: { symbol: "₱", locale: "en-PH", label: "PHP (₱)" }
  };

  function toNum(value) {
    var n = parseFloat(value);
    return Number.isFinite(n) ? n : 0;
  }

  function clamp(value, min, max) {
    var n = toNum(value);
    if (n < min) return min;
    if (n > max) return max;
    return n;
  }

  function round2(value) {
    return Math.round((toNum(value) + Number.EPSILON) * 100) / 100;
  }

  function formatMoney(amount, currencyCode) {
    var cfg = CURRENCIES[currencyCode] || CURRENCIES.USD;
    var formatted = new Intl.NumberFormat(cfg.locale, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(round2(amount));
    return cfg.symbol + formatted;
  }

  function calculateTotals(doc) {
    var items = Array.isArray(doc && doc.items) ? doc.items : [];
    var lineTotals = items.map(function (item) {
      var qty = Math.max(0, toNum(item && item.qty));
      var rate = Math.max(0, toNum(item && item.rate));
      return round2(qty * rate);
    });

    var subtotal = round2(
      lineTotals.reduce(function (sum, val) {
        return sum + val;
      }, 0)
    );

    var discountPct = clamp(doc && doc.discountPercent, 0, 100);
    var discountAmount = round2(subtotal * (discountPct / 100));
    var taxableAmount = round2(Math.max(0, subtotal - discountAmount));

    var taxPct = clamp(doc && doc.taxPercent, 0, 100);
    var taxAmount = round2(taxableAmount * (taxPct / 100));

    var grandTotal = round2(taxableAmount + taxAmount);
    var depositPaid = round2(Math.max(0, toNum(doc && doc.depositPaid)));
    var balanceDue = round2(Math.max(0, grandTotal - depositPaid));

    return {
      lineTotals: lineTotals,
      subtotal: subtotal,
      discountPercent: discountPct,
      discountAmount: discountAmount,
      taxableAmount: taxableAmount,
      taxPercent: taxPct,
      taxAmount: taxAmount,
      grandTotal: grandTotal,
      depositPaid: depositPaid,
      balanceDue: balanceDue
    };
  }

  function sanitizeFilename(raw) {
    var cleaned = String(raw || "Document")
      .trim()
      .replace(/[^a-zA-Z0-9_-]+/g, "_")
      .replace(/^_+|_+$/g, "");
    return (cleaned || "Document").slice(0, 80);
  }

  return {
    CURRENCIES: CURRENCIES,
    toNum: toNum,
    clamp: clamp,
    formatMoney: formatMoney,
    calculateTotals: calculateTotals,
    sanitizeFilename: sanitizeFilename
  };
});
