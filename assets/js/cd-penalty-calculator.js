/* Paychecks Calculators — CD early withdrawal penalty calculator.
   Penalty modelled as N months of interest on the deposit at the
   CD's APY: penalty = P x ((1+APY)^(penaltyMonths/12) - 1), the
   common bank structure. Also compares holding to maturity vs
   breaking and reinvesting the cash at a new APY for the remaining
   term, and solves the break-even new APY. Pure math exported. */
(function (global) {
  "use strict";
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }
  function grow(p, apy, months) { return p * Math.pow(1 + apy / 100, months / 12); }

  // inp: { deposit, apy, termMonths, heldMonths, penaltyMonths, newApy }
  function computePenalty(inp) {
    var P = Math.max(0, inp.deposit || 0);
    var apy = Math.max(0, inp.apy || 0);
    var term = Math.max(0, inp.termMonths || 0);
    var held = Math.min(term || Infinity, Math.max(0, inp.heldMonths || 0));
    var penMonths = Math.max(0, inp.penaltyMonths || 0);
    var newApy = Math.max(0, inp.newApy || 0);
    var earned = grow(P, apy, held) - P;
    var penalty = grow(P, apy, penMonths) - P;
    var cash = P + earned - penalty;
    var remaining = Math.max(0, term - held);
    var holdValue = grow(P, apy, term);
    var switchValue = grow(cash, newApy, remaining);
    var breakEvenApy = remaining > 0 && cash > 0
      ? (Math.pow(holdValue / cash, 12 / remaining) - 1) * 100 : null;
    var scenarios = [1, 3, 6, 12, 18].filter(function (h) { return h < term; })
      .map(function (h) {
        var e = grow(P, apy, h) - P;
        return { heldMonths: h, earned: round2(e), penalty: round2(penalty),
          net: round2(e - penalty), cash: round2(P + e - penalty) };
      });
    return { deposit: P, apy: apy, termMonths: term, heldMonths: held,
      penaltyMonths: penMonths, newApy: newApy,
      earned: round2(earned), penalty: round2(penalty),
      netInterest: round2(earned - penalty), cashBack: round2(cash),
      eatsPrincipal: penalty > earned,
      holdValue: round2(holdValue), switchValue: round2(switchValue),
      switchGain: round2(switchValue - holdValue),
      breakEvenApy: breakEvenApy === null ? null : round2(breakEvenApy),
      scenarios: scenarios };
  }

  var api = { computePenalty: computePenalty };
  global.CdPenalty = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  if (typeof document === "undefined") return;
  function $(id) { return document.getElementById(id); }
  function money(n) {
    var sign = n < 0 ? "−" : "";
    return sign + "$" + Math.abs(n).toLocaleString("en-US",
      { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function run() {
    if (!$("penalty-form")) return;
    var r = computePenalty({
      deposit: parseFloat($("pen-deposit").value) || 0,
      apy: parseFloat($("pen-apy").value) || 0,
      termMonths: parseFloat($("pen-term").value) || 0,
      heldMonths: parseFloat($("pen-held").value) || 0,
      penaltyMonths: parseFloat($("pen-months").value) || 0,
      newApy: parseFloat($("pen-new-apy").value) || 0
    });
    $("pen-cash").textContent = money(r.cashBack);
    $("pen-sub").textContent = "cash back if you break it now · interest earned " +
      money(r.earned) + " − penalty " + money(r.penalty) +
      " = net interest " + money(r.netInterest) +
      (r.eatsPrincipal ? " — the penalty eats into your principal" : "");
    $("pen-compare-body").innerHTML =
      "<tr><td>Hold to maturity at " + r.apy.toFixed(2) + "% APY</td><td>" + money(r.holdValue) + "</td></tr>" +
      "<tr><td>Break now, reinvest cash at " + r.newApy.toFixed(2) + "% APY for the remaining term</td><td>" + money(r.switchValue) + "</td></tr>" +
      "<tr class=\"total\"><td>Switching gain (negative means holding wins)</td><td>" + money(r.switchGain) + "</td></tr>";
    $("pen-breakeven").textContent = r.breakEvenApy === null ? "" :
      "Break-even: the new CD would need an APY of about " + r.breakEvenApy.toFixed(2) +
      "% for breaking and switching to match simply holding this CD to maturity.";
    $("pen-scenarios-body").innerHTML = r.scenarios.map(function (s) {
      return "<tr><td>" + s.heldMonths + (s.heldMonths === 1 ? " month" : " months") +
        "</td><td>" + money(s.earned) + "</td><td>" + money(s.penalty) +
        "</td><td>" + money(s.net) + "</td><td>" + money(s.cash) + "</td></tr>";
    }).join("");
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("penalty-form")) return;
    ["pen-deposit", "pen-apy", "pen-term", "pen-held", "pen-months", "pen-new-apy"]
      .forEach(function (id) { $(id).addEventListener("input", run); });
    $("pen-btn").addEventListener("click", run);
    run();
  });
})(typeof window !== "undefined" ? window : globalThis);
