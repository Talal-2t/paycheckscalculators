/* Paychecks Calculators — CD rates comparison.
   Compares example APYs across terms for one deposit:
   value = deposit x (1 + APY)^years. The APYs are editable examples,
   NOT live bank rates. Pure math exported for tests; UI below. */
(function (global) {
  "use strict";
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  // inp: { deposit, terms: [{months, apy}, ...] }
  function compareRates(inp) {
    var deposit = Math.max(0, inp.deposit || 0);
    return (inp.terms || []).map(function (t) {
      var years = Math.max(0, t.months || 0) / 12;
      var apy = Math.max(0, t.apy || 0);
      var value = deposit * Math.pow(1 + apy / 100, years);
      var interest = value - deposit;
      return { months: t.months, years: years, apy: apy,
        interest: round2(interest), value: round2(value),
        perYear: years > 0 ? round2(interest / years) : 0 };
    });
  }

  var api = { compareRates: compareRates };
  global.CdRates = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (typeof document === "undefined") return;
  function $(id) { return document.getElementById(id); }
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  var TERMS = [
    { months: 6, label: "6 months", id: "rates-apy-6m" },
    { months: 12, label: "1 year", id: "rates-apy-1y" },
    { months: 24, label: "2 years", id: "rates-apy-2y" },
    { months: 36, label: "3 years", id: "rates-apy-3y" },
    { months: 60, label: "5 years", id: "rates-apy-5y" }
  ];
  function run() {
    var deposit = parseFloat($("rates-deposit").value) || 0;
    var rows = compareRates({ deposit: deposit, terms: TERMS.map(function (t) {
      return { months: t.months, apy: parseFloat($(t.id).value) || 0 };
    })});
    var bestPerYear = Math.max.apply(null, rows.map(function (r) { return r.perYear; }));
    var html = "";
    rows.forEach(function (r, i) {
      var star = r.perYear === bestPerYear && bestPerYear > 0 ? " ★" : "";
      html += "<tr><td>" + TERMS[i].label + "</td><td>" + r.apy.toFixed(2) +
        "%</td><td>" + money(r.interest) + "</td><td>" + money(r.value) +
        "</td><td>" + money(r.perYear) + star + "</td></tr>";
    });
    $("rates-body").innerHTML = html;
    var best = rows.filter(function (r) { return r.perYear === bestPerYear; })[0];
    if (best) {
      $("rates-best").textContent = "Highest interest per year in this example: " +
        money(best.perYear) + " a year";
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("rates-form")) return;
    $("rates-deposit").addEventListener("input", run);
    TERMS.forEach(function (t) { $(t.id).addEventListener("input", run); });
    $("rates-btn").addEventListener("click", run);
    run();
  });
})(typeof window !== "undefined" ? window : globalThis);
