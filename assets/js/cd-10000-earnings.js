/* Paychecks Calculators — "How much does a $10,000 CD earn?" data page.
   value = deposit x (1 + APY)^years. Tables on the page use FDIC
   national averages (Dec 2026) vs an example 4.50% APY; the mini
   calculator lets readers run their own deposit/APY/term. */
(function (global) {
  "use strict";
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function computeEarnings(inp) {
    var P = Math.max(0, inp.deposit || 0);
    var apy = Math.max(0, inp.apy || 0);
    var months = Math.max(0, inp.months || 0);
    var years = months / 12;
    var value = P * Math.pow(1 + apy / 100, years);
    var interest = value - P;
    return { deposit: P, apy: apy, months: months,
      interest: round2(interest), value: round2(value),
      perYear: years > 0 ? round2(interest / years) : 0,
      monthlyPayout: round2(P * (Math.pow(1 + apy / 100, 1 / 12) - 1)) };
  }
  var api = { computeEarnings: computeEarnings };
  global.CdEarnings = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  function $(id) { return document.getElementById(id); }
  function money(n) {
    return "$" + n.toLocaleString("en-US",
      { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function run() {
    if (!$("earn-form")) return;
    var r = computeEarnings({
      deposit: parseFloat($("earn-deposit").value) || 0,
      apy: parseFloat($("earn-apy").value) || 0,
      months: parseFloat($("earn-months").value) || 0
    });
    $("earn-interest").textContent = money(r.interest);
    $("earn-sub").textContent = "interest earned · value at maturity " + money(r.value) +
      " · about " + money(r.perYear) + " per year of term · monthly-payout equivalent " +
      money(r.monthlyPayout) + " a month";
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("earn-form")) return;
    ["earn-deposit", "earn-apy", "earn-months"].forEach(function (id) {
      $(id).addEventListener("input", run); $(id).addEventListener("change", run);
    });
    $("earn-btn").addEventListener("click", run);
    run();
  });
})(typeof window !== "undefined" ? window : globalThis);
