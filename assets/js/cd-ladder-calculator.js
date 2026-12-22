/* Paychecks Calculators — CD ladder calculator.
   Splits a total deposit into equal rungs maturing at regular intervals.
   Each rung grows at its own APY: value = deposit x (1 + APY)^years.
   APY already includes compounding, so no compounding choice is needed.
   Pure math exported for tests; UI wiring below. */
(function (global) {
  "use strict";
  function round2(n) { return Math.round((n + Number.EPSILON) * 100) / 100; }

  // inp: { total, rungs, intervalMonths, apys: [pct,...], startDate: Date }
  function computeLadder(inp) {
    var total = Math.max(0, inp.total || 0);
    var rungs = Math.min(10, Math.max(1, Math.round(inp.rungs || 5)));
    var interval = Math.max(1, Math.round(inp.intervalMonths || 12));
    var per = total / rungs;
    var rows = [], totalInterest = 0, totalValue = 0;
    for (var i = 0; i < rungs; i++) {
      var months = interval * (i + 1);
      var years = months / 12;
      var apy = Math.max(0, (inp.apys && inp.apys[i]) || 0);
      var value = per * Math.pow(1 + apy / 100, years);
      var interest = value - per;
      var maturity = null;
      if (inp.startDate) {
        maturity = new Date(inp.startDate.getTime());
        maturity.setMonth(maturity.getMonth() + months);
      }
      rows.push({ rung: i + 1, months: months, years: years, apy: apy,
        deposit: round2(per), interest: round2(interest),
        value: round2(value), maturity: maturity });
      totalInterest += interest; totalValue += value;
    }
    var blended = rungs ? rows.reduce(function(a,r){return a+r.apy;},0)/rungs : 0;
    // Comparison at the longest rung's horizon. Ladder proceeds are
    // swept into a savings account at savingsApy as each rung matures
    // (so early cash is not assumed idle); single-CD and savings put
    // the whole total to work for the full horizon.
    var longest = rows.length ? rows[rows.length - 1] : { months: 0, apy: 0 };
    var horizonYears = longest.months / 12;
    var savingsApy = Math.max(0, inp.savingsApy || 0);
    var ladderSwept = rows.reduce(function (a, r) {
      return a + r.value * Math.pow(1 + savingsApy / 100, horizonYears - r.years);
    }, 0);
    var singleValue = total * Math.pow(1 + longest.apy / 100, horizonYears);
    var savingsValue = total * Math.pow(1 + savingsApy / 100, horizonYears);
    // Reinvestment projection: every matured rung rolls into a new
    // longest-term CD at the longest rung's APY, repeated, valued at
    // twice the longest term (partial accrual for unmatured cycles).
    // Assumes that APY is still available at each reinvestment.
    var reinvestHorizonMonths = longest.months * 2;
    var reinvestValue = rows.reduce(function (a, r) {
      var bal = r.value, remaining = reinvestHorizonMonths - r.months;
      while (longest.months > 0 && remaining >= longest.months) {
        bal *= Math.pow(1 + longest.apy / 100, horizonYears);
        remaining -= longest.months;
      }
      return a + bal * Math.pow(1 + longest.apy / 100, remaining / 12);
    }, 0);
    return { perRung: round2(per), rows: rows, blendedApy: round2(blended),
      totalInterest: round2(totalInterest), totalValue: round2(totalValue),
      longestMonths: longest.months, longestApy: longest.apy,
      savingsApy: savingsApy,
      compare: {
        ladderValue: round2(ladderSwept), ladderInterest: round2(ladderSwept - total),
        singleValue: round2(singleValue), singleInterest: round2(singleValue - total),
        savingsValue: round2(savingsValue), savingsInterest: round2(savingsValue - total)
      },
      reinvest: { horizonMonths: reinvestHorizonMonths,
        value: round2(reinvestValue), interest: round2(reinvestValue - total) } };
  }

  var api = { computeLadder: computeLadder };
  global.CdLadder = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;

  if (typeof document === "undefined") return;
  function $(id) { return document.getElementById(id); }
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function fmtDate(d) {
    return d ? d.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—";
  }
  function termLabel(months) {
    if (months % 12 === 0) { var y = months / 12; return y + (y === 1 ? " year" : " years"); }
    return months + " months";
  }
  function run() {
    var rungs = parseInt($("ladder-rungs").value, 10) || 5;
    var apys = [];
    for (var i = 1; i <= 10; i++) {
      var el = $("ladder-apy-" + i);
      apys.push(el ? parseFloat(el.value) || 0 : 0);
      var wrap = $("ladder-apy-wrap-" + i);
      if (wrap) wrap.style.display = i <= rungs ? "" : "none";
    }
    var startVal = $("ladder-start").value;
    var start = startVal ? new Date(startVal + "T12:00:00") : new Date();
    var res = computeLadder({
      total: parseFloat($("ladder-total").value) || 0,
      rungs: rungs,
      intervalMonths: parseInt($("ladder-interval").value, 10) || 12,
      apys: apys, startDate: start,
      savingsApy: $("ladder-savings-apy") ? parseFloat($("ladder-savings-apy").value) || 0 : 0
    });
    $("ladder-interest").textContent = money(res.totalInterest);
    $("ladder-sub").textContent = "total interest if every rung is held to maturity · " +
      money(res.perRung) + " in each of " + rungs + " rungs · blended APY " + res.blendedApy.toFixed(2) + "%";
    var html = "";
    res.rows.forEach(function (r) {
      html += "<tr><td>Rung " + r.rung + "</td><td>" + money(r.deposit) + "</td><td>" +
        termLabel(r.months) + "</td><td>" + fmtDate(r.maturity) + "</td><td>" +
        r.apy.toFixed(2) + "%</td><td>" + money(r.interest) + "</td><td>" + money(r.value) + "</td></tr>";
    });
    html += '<tr class="total"><td>Whole ladder</td><td>' + money(res.perRung * rungs) +
      "</td><td></td><td></td><td></td><td>" + money(res.totalInterest) +
      "</td><td>" + money(res.totalValue) + "</td></tr>";
    $("ladder-body").innerHTML = html;
    var cmp = $("ladder-compare-body");
    if (cmp) {
      var horizon = termLabel(res.longestMonths);
      cmp.innerHTML =
        "<tr><td>CD ladder (matured rungs swept to savings at " + res.savingsApy.toFixed(2) + "% APY)</td><td>" +
          money(res.compare.ladderInterest) + "</td><td>" + money(res.compare.ladderValue) + "</td></tr>" +
        "<tr><td>One " + horizon + " CD at " + res.longestApy.toFixed(2) + "% APY</td><td>" +
          money(res.compare.singleInterest) + "</td><td>" + money(res.compare.singleValue) + "</td></tr>" +
        "<tr><td>Savings account at " + res.savingsApy.toFixed(2) + "% APY</td><td>" +
          money(res.compare.savingsInterest) + "</td><td>" + money(res.compare.savingsValue) + "</td></tr>";
    }
    var rein = $("ladder-reinvest");
    if (rein) {
      rein.textContent = "If every matured rung is reinvested into a new " +
        termLabel(res.longestMonths) + " CD at " + res.longestApy.toFixed(2) +
        "% APY, the ladder would be worth about " + money(res.reinvest.value) +
        " after " + termLabel(res.reinvest.horizonMonths) + " — " +
        money(res.reinvest.interest) + " of interest on the original deposit. " +
        "This assumes that APY is still available at each reinvestment, which is not guaranteed.";
    }
  }
  document.addEventListener("DOMContentLoaded", function () {
    if (!$("ladder-form")) return;
    var today = new Date();
    var iso = today.toISOString().slice(0, 10);
    if (!$("ladder-start").value) $("ladder-start").value = iso;
    ["ladder-total", "ladder-rungs", "ladder-interval", "ladder-start", "ladder-savings-apy"].forEach(function (id) {
      if (!$(id)) return;
      $(id).addEventListener("input", run); $(id).addEventListener("change", run);
    });
    for (var i = 1; i <= 10; i++) {
      var el = $("ladder-apy-" + i);
      if (el) el.addEventListener("input", run);
    }
    $("ladder-btn").addEventListener("click", run);
    document.querySelectorAll("[data-ladder-preset]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var parts = btn.getAttribute("data-ladder-preset").split(",");
        $("ladder-rungs").value = parts[0];
        $("ladder-interval").value = parts[1];
        run();
      });
    });
    run();
  });
})(typeof window !== "undefined" ? window : globalThis);
