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

  // Per-offer comparison: up to five real quotes the user has been
  // given. inp: { deposit, offers: [{label, apy, months, minimum,
  // penaltyMonths}, ...] }. Ranked by interest per year (fairest
  // across different terms); maturity value shown alongside. Penalty
  // estimate = interest that penaltyMonths of earnings would forfeit.
  function compareOffers(inp) {
    var deposit = Math.max(0, inp.deposit || 0);
    var rows = (inp.offers || []).filter(function (o) {
      return o && (o.apy > 0 || o.months > 0);
    }).map(function (o) {
      var months = Math.max(0, o.months || 0);
      var years = months / 12;
      var apy = Math.max(0, o.apy || 0);
      var value = deposit * Math.pow(1 + apy / 100, years);
      var interest = value - deposit;
      var penMonths = Math.max(0, o.penaltyMonths || 0);
      var penalty = deposit * (Math.pow(1 + apy / 100, penMonths / 12) - 1);
      return { label: o.label || "Offer", apy: apy, months: months,
        minimum: Math.max(0, o.minimum || 0), penaltyMonths: penMonths,
        meetsMinimum: deposit >= Math.max(0, o.minimum || 0),
        interest: round2(interest), value: round2(value),
        perYear: years > 0 ? round2(interest / years) : 0,
        penaltyCost: round2(penalty) };
    });
    rows.sort(function (a, b) { return b.perYear - a.perYear; });
    rows.forEach(function (r, i) { r.rank = i + 1; });
    return rows;
  }

  var api = { compareRates: compareRates, compareOffers: compareOffers };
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
  function esc(t) {
    return String(t).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function runOffers() {
    var body = $("offers-body");
    if (!body) return;
    var deposit = parseFloat($("rates-deposit").value) || 0;
    var offers = [];
    for (var i = 1; i <= 5; i++) {
      offers.push({
        label: $("offer-" + i + "-label").value || ("Offer " + i),
        apy: parseFloat($("offer-" + i + "-apy").value) || 0,
        months: parseFloat($("offer-" + i + "-months").value) || 0,
        minimum: parseFloat($("offer-" + i + "-min").value) || 0,
        penaltyMonths: parseFloat($("offer-" + i + "-penalty").value) || 0
      });
    }
    var rows = compareOffers({ deposit: deposit, offers: offers });
    body.innerHTML = rows.map(function (r) {
      var term = r.months % 12 === 0 ? (r.months / 12) + (r.months === 12 ? " year" : " years")
        : r.months + " months";
      var minNote = r.minimum > 0
        ? money(r.minimum) + (r.meetsMinimum ? "" : " — deposit below minimum")
        : "None";
      return "<tr><td>" + r.rank + ". " + esc(r.label) + "</td><td>" + r.apy.toFixed(2) +
        "%</td><td>" + term + "</td><td>" + minNote + "</td><td>" +
        (r.penaltyMonths > 0 ? r.penaltyMonths + " mo interest (≈" + money(r.penaltyCost) + ")" : "—") +
        "</td><td>" + money(r.interest) + "</td><td>" + money(r.value) +
        "</td><td>" + money(r.perYear) + (r.rank === 1 ? " ★" : "") + "</td></tr>";
    }).join("");
    var best = $("offers-best");
    if (best && rows.length) {
      best.textContent = "Best interest per year: " + rows[0].label + " at " +
        money(rows[0].perYear) + " a year (maturity value " + money(rows[0].value) + ").";
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("rates-form")) return;
    $("rates-deposit").addEventListener("input", run);
    TERMS.forEach(function (t) { $(t.id).addEventListener("input", run); });
    $("rates-btn").addEventListener("click", run);
    $("rates-deposit").addEventListener("input", runOffers);
    for (var i = 1; i <= 5; i++) {
      ["label", "apy", "months", "min", "penalty"].forEach(function (f) {
        var el = $("offer-" + i + "-" + f);
        if (el) el.addEventListener("input", runOffers);
      });
    }
    run();
    runOffers();
  });
})(typeof window !== "undefined" ? window : globalThis);
