/*
 * Paychecks Calculators — CD (certificate of deposit) calculator.
 * Pure compound-interest math lives at the top (exported for tests and
 * reused by the UI wiring below). Rate semantics follow the
 * calculator.net model:
 *   - Compounding "annually": the rate you enter is the APY, and the
 *     balance grows as A = P(1 + APY)^t.
 *   - Any other frequency: the rate you enter is the APR (nominal
 *     annual rate), the balance grows as A = P(1 + r/n)^(n*t), and the
 *     equivalent APY = (1 + r/n)^n - 1 is computed and displayed.
 *   - Continuous compounding: A = P * e^(r*t), APY = e^r - 1.
 * Interest = A - P. An optional marginal tax rate is applied to the
 * interest earned to show after-tax figures. Balances are computed in
 * full precision and rounded to the cent only for display, so every
 * schedule row is consistent with the totals. This file does not touch
 * the paycheck engine or tax data.
 */
(function (global) {
  "use strict";

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  var PERIODS = {
    annually: 1,
    semiannually: 2,
    quarterly: 4,
    monthly: 12,
    daily: 365,
    continuously: Infinity
  };

  function periodsPerYear(compounding) {
    return Object.prototype.hasOwnProperty.call(PERIODS, compounding)
      ? PERIODS[compounding]
      : 12;
  }

  // Equivalent APY (in percent) for the entered rate under the chosen
  // compounding. With annual compounding the entered rate IS the APY.
  function apyFor(ratePct, compounding) {
    var r = (ratePct || 0) / 100;
    if (r === 0) return 0;
    if (compounding === "annually") return ratePct || 0;
    var n = periodsPerYear(compounding);
    if (!isFinite(n)) return (Math.exp(r) - 1) * 100;
    return (Math.pow(1 + r / n, n) - 1) * 100;
  }

  // Balance of deposit P after tYears under the chosen compounding.
  function balanceAt(P, ratePct, compounding, tYears) {
    P = Math.max(0, P || 0);
    var r = (ratePct || 0) / 100;
    var t = Math.max(0, tYears || 0);
    if (P === 0 || t === 0 || r === 0) return P;
    if (compounding === "annually") return P * Math.pow(1 + r, t);
    var n = periodsPerYear(compounding);
    if (!isFinite(n)) return P * Math.exp(r * t);
    return P * Math.pow(1 + r / n, n * t);
  }

  // Effective APY for the chosen rate type. "apy": the entered figure
  // IS the APY (compounding choice does not change growth). "nominal":
  // entered figure is the nominal rate, APY depends on compounding.
  function effectiveApy(inp) {
    if (inp.rateType === "apy") return Math.max(0, inp.ratePct || 0);
    return apyFor(inp.ratePct, inp.compounding);
  }

  // Monthly payout when interest is paid out instead of compounding:
  // nominal mode pays deposit x nominal rate / 12; APY mode converts
  // the APY to its monthly equivalent.
  function monthlyPayout(inp) {
    var P = Math.max(0, inp.deposit || 0);
    if (inp.rateType === "apy") {
      return P * (Math.pow(1 + Math.max(0, inp.ratePct || 0) / 100, 1 / 12) - 1);
    }
    return P * Math.max(0, inp.ratePct || 0) / 100 / 12;
  }

  function balanceFor(inp, tYears) {
    var P = Math.max(0, inp.deposit || 0);
    if (inp.payout === "monthly") {
      return P + monthlyPayout(inp) * Math.round(tYears * 12);
    }
    if (inp.rateType === "apy") {
      return P * Math.pow(1 + Math.max(0, inp.ratePct || 0) / 100, Math.max(0, tYears));
    }
    return balanceAt(P, inp.ratePct, inp.compounding, tYears);
  }

  // Full result for one set of inputs. months is the total term.
  // years: one accumulation entry per year of term (the last entry is
  // partial when the term is not a whole number of years).
  function computeCd(inp) {
    var P = Math.max(0, inp.deposit || 0);
    var months = Math.max(0, Math.round(inp.months || 0));
    var t = months / 12;
    var endBalance = round2(balanceFor(inp, t));
    var interest = round2(endBalance - P);
    var taxRate = Math.max(0, inp.taxRatePct || 0);
    var tax = round2(interest * taxRate / 100);
    var afterTaxInterest = round2(interest - tax);
    var years = [];
    var prev = P;
    var wholeYears = Math.ceil(t);
    for (var y = 1; y <= wholeYears; y++) {
      var tt = Math.min(y, t);
      var bal = round2(balanceFor(inp, tt));
      years.push({
        year: y,
        months: Math.round(tt * 12) - (y - 1) * 12,
        partial: tt < y,
        interest: round2(bal - prev),
        totalInterest: round2(bal - P),
        balance: bal
      });
      prev = bal;
    }
    return {
      deposit: P,
      months: months,
      endBalance: endBalance,
      interest: interest,
      apy: effectiveApy(inp),
      rateType: inp.rateType === "apy" ? "apy" : "nominal",
      payout: inp.payout === "monthly" ? "monthly" : "reinvest",
      monthlyPayout: round2(monthlyPayout(inp)),
      taxRate: taxRate,
      tax: tax,
      afterTaxInterest: afterTaxInterest,
      afterTaxEndBalance: round2(P + afterTaxInterest),
      years: years
    };
  }

  // Month-by-month accumulation: interest earned in each month and the
  // balance at the end of it. Built lazily by the UI.
  function monthlySchedule(inp) {
    var P = Math.max(0, inp.deposit || 0);
    var months = Math.max(0, Math.round(inp.months || 0));
    var rows = [];
    var prev = P;
    for (var m = 1; m <= months; m++) {
      var bal = round2(balanceFor(inp, m / 12));
      rows.push({ month: m, interest: round2(bal - prev), balance: bal });
      prev = bal;
    }
    return rows;
  }

  var api = {
    PERIODS: PERIODS,
    periodsPerYear: periodsPerYear,
    apyFor: apyFor,
    balanceAt: balanceAt,
    computeCd: computeCd,
    monthlySchedule: monthlySchedule,
    effectiveApy: effectiveApy,
    monthlyPayout: monthlyPayout,
    round2: round2
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.CdCalculator = api;

  if (typeof document === "undefined") return;
  var root = document.getElementById("cd-calculator");
  if (!root) return;

  var $ = function (id) { return root.querySelector("#" + id); };

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) || v < 0 ? 0 : v;
  }
  function money(n) {
    return "$" + round2(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function negMoney(n) {
    // U+2212 minus sign, matching the paycheck pages' breakdown style.
    return "−" + money(n);
  }
  function pct(n) {
    return n.toFixed(2) + "%";
  }

  function durationText(months) {
    var y = Math.floor(months / 12), m = months % 12;
    var parts = [];
    if (y > 0) parts.push(y + (y === 1 ? " year" : " years"));
    if (m > 0) parts.push(m + (m === 1 ? " month" : " months"));
    return parts.length ? parts.join(" ") : "0 months";
  }

  var scheduleBuilt = false;

  function readInputs() {
    var months = Math.round(num("cd-years")) * 12 + Math.round(num("cd-months"));
    return {
      deposit: num("cd-deposit"),
      ratePct: num("cd-rate"),
      compounding: $("cd-compounding").value,
      rateType: $("cd-rate-type") ? $("cd-rate-type").value : "nominal",
      payout: $("cd-payout") ? $("cd-payout").value : "reinvest",
      months: months,
      taxRatePct: num("cd-tax")
    };
  }

  function buildMonthlySchedule(inp) {
    var tbody = $("cd-schedule-body");
    tbody.innerHTML = "";
    monthlySchedule(inp).forEach(function (row) {
      var tr = document.createElement("tr");
      tr.innerHTML = "<td>Month " + row.month + "</td><td>" + money(row.interest) +
        "</td><td>" + money(row.balance) + "</td>";
      tbody.appendChild(tr);
    });
    scheduleBuilt = true;
  }

  function calculate() {
    var inp = readInputs();
    var res = computeCd(inp);

    var endText = money(res.endBalance);
    var subText = "after " + durationText(res.months) + " · APY " + pct(res.apy);
    var summaryRows = [
      ["Initial deposit", money(res.deposit)],
      ["Interest earned", money(res.interest)],
      ["Rate entered as", res.rateType === "apy" ? "APY" : "Nominal rate (APR)"],
      ["Interest handling", res.payout === "monthly"
        ? "Paid out monthly (" + money(res.monthlyPayout) + " a month)"
        : "Left in CD to compound"]
    ];
    if (res.taxRate > 0) {
      summaryRows.push(["Tax on interest (" + res.taxRate + "% marginal rate)", negMoney(res.tax)]);
      summaryRows.push(["Interest after tax", money(res.afterTaxInterest)]);
    }
    summaryRows.push(["APY", pct(res.apy)]);
    summaryRows.push([res.payout === "monthly" ? "Total received (deposit + payouts)" : "End balance", endText]);
    var yearlyRows = res.years.map(function (y) {
      var label = y.partial ? "Year " + y.year + " (" + y.months + (y.months === 1 ? " month" : " months") + ")"
        : "Year " + y.year;
      return [label, money(y.interest), money(y.totalInterest), money(y.balance)];
    });

    // CLS rule (same as the other calculators): if the pre-rendered
    // results already match, do not touch the DOM on load.
    var same = $("cd-end-balance").textContent === endText &&
      $("cd-term-summary").textContent === subText;
    var sBody = $("cd-summary-body");
    if (same) {
      if (sBody.rows.length !== summaryRows.length) {
        same = false;
      } else {
        for (var i = 0; i < summaryRows.length; i++) {
          var c = sBody.rows[i].cells;
          if (!c || c.length !== 2 || c[0].textContent !== summaryRows[i][0] ||
              c[1].textContent !== summaryRows[i][1]) { same = false; break; }
        }
      }
    }
    var yBody = $("cd-yearly-body");
    if (same) {
      if (yBody.rows.length !== yearlyRows.length) {
        same = false;
      } else {
        for (var j = 0; j < yearlyRows.length; j++) {
          var yc = yBody.rows[j].cells;
          if (!yc || yc.length !== 4 || yc[0].textContent !== yearlyRows[j][0] ||
              yc[1].textContent !== yearlyRows[j][1] || yc[2].textContent !== yearlyRows[j][2] ||
              yc[3].textContent !== yearlyRows[j][3]) { same = false; break; }
        }
      }
    }

    if (!same) {
      $("cd-end-balance").textContent = endText;
      $("cd-term-summary").textContent = subText;
      sBody.innerHTML = "";
      summaryRows.forEach(function (row, i) {
        var tr = document.createElement("tr");
        if (i === summaryRows.length - 1) tr.className = "total";
        tr.innerHTML = "<td>" + row[0] + "</td><td>" + row[1] + "</td>";
        sBody.appendChild(tr);
      });
      yBody.innerHTML = "";
      yearlyRows.forEach(function (row) {
        var tr = document.createElement("tr");
        tr.innerHTML = "<td>" + row[0] + "</td><td>" + row[1] + "</td><td>" +
          row[2] + "</td><td>" + row[3] + "</td>";
        yBody.appendChild(tr);
      });
      if (scheduleBuilt) buildMonthlySchedule(inp);
    }

    // After-tax note (empty for the defaults, so the pre-rendered page
    // already matches and nothing moves on load).
    var info = $("cd-tax-info");
    var noteHtml = "";
    if (res.taxRate > 0 && res.interest > 0) {
      noteHtml = "<p>At a " + res.taxRate + "% marginal tax rate, the estimated tax on " +
        money(res.interest) + " of interest is <strong>" + money(res.tax) +
        "</strong>, leaving <strong>" + money(res.afterTaxInterest) +
        "</strong> of interest and an after-tax end balance of <strong>" +
        money(res.afterTaxEndBalance) + "</strong>. CD interest is taxed in the year it is " +
        "earned, even if it is not paid out until maturity.</p>";
    }
    if (info.innerHTML !== noteHtml) info.innerHTML = noteHtml;
    info.style.display = noteHtml ? "" : "none";
  }

  var details = $("cd-schedule-details");
  if (details) {
    details.addEventListener("toggle", function () {
      if (details.open && !scheduleBuilt) {
        buildMonthlySchedule(readInputs());
      }
    });
  }

  var csvBtn = $("cd-csv-btn");
  if (csvBtn) csvBtn.addEventListener("click", function () {
    var rows = monthlySchedule(readInputs());
    var csv = "Month,Interest earned,Balance\n" + rows.map(function (r) {
      return r.month + "," + r.interest.toFixed(2) + "," + r.balance.toFixed(2);
    }).join("\n");
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    a.download = "cd-schedule.csv";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
  });
  var printBtn = $("cd-print-btn");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });
  root.querySelectorAll("[data-cd-term-months]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var total = parseInt(btn.getAttribute("data-cd-term-months"), 10) || 0;
      $("cd-years").value = Math.floor(total / 12);
      $("cd-months").value = total % 12;
      calculate();
    });
  });

  root.addEventListener("input", calculate);
  root.addEventListener("change", calculate);
  var btn = $("cd-btn");
  if (btn) btn.addEventListener("click", function (e) { e.preventDefault(); calculate(); });

  calculate();
})(typeof window !== "undefined" ? window : this);
