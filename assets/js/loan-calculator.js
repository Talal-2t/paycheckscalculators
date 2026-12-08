/*
 * Paychecks Calculators — LOAN PAYMENT calculator.
 * Pure amortization math lives at the top (exported for tests and reused
 * by the UI wiring below). Standard fixed-rate amortization:
 *   M = P * r / (1 - (1 + r)^-n),  r = annual rate / 100 / 12.
 * The schedule is computed in integer cents: the payment is rounded to
 * the cent, each month's interest is rounded to the cent, any extra
 * payment goes straight to principal, and the final scheduled payment
 * is adjusted so the balance ends at exactly $0.00 within the term.
 * This file does not touch the paycheck engine or tax data.
 */
(function (global) {
  "use strict";

  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  // Monthly payment for principal P at annualRatePct over n months.
  function monthlyPayment(P, annualRatePct, n) {
    P = Math.max(0, P || 0);
    n = Math.max(0, Math.round(n || 0));
    if (P === 0 || n === 0) return 0;
    var r = (annualRatePct || 0) / 100 / 12;
    if (r === 0) return round2(P / n);
    return round2(P * r / (1 - Math.pow(1 + r, -n)));
  }

  // Full month-by-month schedule, computed in integer cents so every
  // displayed row sums exactly to the totals. extra is an additional
  // principal payment made every month. Returns the contractual monthly
  // payment, the rows, the number of payments, total interest and the
  // total cost of the loan.
  function buildSchedule(P, annualRatePct, n, extra) {
    var pCents = Math.round(Math.max(0, P || 0) * 100);
    var eCents = Math.round(Math.max(0, extra || 0) * 100);
    n = Math.max(0, Math.round(n || 0));
    var r = (annualRatePct || 0) / 100 / 12;
    var pmtCents = Math.round(monthlyPayment(P, annualRatePct, n) * 100);
    var rows = [];
    var balance = pCents;
    var totalInterest = 0;
    var month = 0;
    while (balance > 0 && month < n) {
      month++;
      var interest = Math.round(balance * r);
      var principal = pmtCents - interest + eCents;
      if (principal <= 0) break; // payment cannot reduce the balance
      if (principal > balance || month === n) principal = balance;
      var payment = principal + interest;
      balance -= principal;
      totalInterest += interest;
      rows.push({
        month: month,
        payment: payment / 100,
        principal: principal / 100,
        interest: interest / 100,
        balance: balance / 100
      });
    }
    return {
      payment: pmtCents / 100,
      rows: rows,
      months: rows.length,
      totalInterest: totalInterest / 100,
      totalCost: (pCents + totalInterest) / 100
    };
  }

  // Yearly roll-up of a schedule: one entry per 12 payments (the last
  // year may be shorter). Year numbers start at 1.
  function yearlySummary(rows) {
    var years = [];
    rows.forEach(function (row) {
      var idx = Math.floor((row.month - 1) / 12);
      if (!years[idx]) {
        years[idx] = { year: idx + 1, principal: 0, interest: 0, balance: row.balance };
      }
      years[idx].principal = round2(years[idx].principal + row.principal);
      years[idx].interest = round2(years[idx].interest + row.interest);
      years[idx].balance = row.balance;
    });
    return years;
  }

  var api = {
    monthlyPayment: monthlyPayment,
    buildSchedule: buildSchedule,
    yearlySummary: yearlySummary,
    round2: round2
  };
  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
  global.LoanCalculator = api;

  if (typeof document === "undefined") return;
  var root = document.getElementById("loan-calculator");
  if (!root) return;

  var $ = function (id) { return root.querySelector("#" + id); };

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) || v < 0 ? 0 : v;
  }
  function money(n) {
    return "$" + round2(n).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  var MONTH_NAMES = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];

  function durationText(months) {
    var y = Math.floor(months / 12), m = months % 12;
    var parts = [];
    if (y > 0) parts.push(y + (y === 1 ? " year" : " years"));
    if (m > 0) parts.push(m + (m === 1 ? " month" : " months"));
    return parts.length ? parts.join(" ") : "0 months";
  }

  // "2026-01" (input type=month) + offset months -> "June 2030".
  function monthLabel(startValue, offset) {
    var parts = startValue.split("-");
    var year = parseInt(parts[0], 10);
    var month = parseInt(parts[1], 10) - 1;
    if (isNaN(year) || isNaN(month)) return "";
    var total = year * 12 + month + offset;
    return MONTH_NAMES[total % 12] + " " + Math.floor(total / 12);
  }

  var scheduleBuilt = false;

  function readInputs() {
    var termValue = num("loan-term");
    var unit = $("loan-term-unit").value;
    var months = unit === "months" ? Math.round(termValue) : Math.round(termValue * 12);
    return {
      amount: num("loan-amount"),
      rate: num("loan-rate"),
      months: months,
      extra: num("loan-extra"),
      start: $("loan-start").value || ""
    };
  }

  function buildMonthlySchedule(sched, start) {
    var tbody = $("loan-schedule-body");
    tbody.innerHTML = "";
    sched.rows.forEach(function (row) {
      var tr = document.createElement("tr");
      var when = start ? monthLabel(start, row.month - 1) : "Month " + row.month;
      tr.innerHTML = "<td>" + when + "</td><td>" + money(row.payment) +
        "</td><td>" + money(row.principal) + "</td><td>" + money(row.interest) +
        "</td><td>" + money(row.balance) + "</td>";
      tbody.appendChild(tr);
    });
    scheduleBuilt = true;
  }

  function calculate() {
    var inp = readInputs();
    var sched = buildSchedule(inp.amount, inp.rate, inp.months, inp.extra);
    var base = inp.extra > 0 ? buildSchedule(inp.amount, inp.rate, inp.months, 0) : sched;
    var years = yearlySummary(sched.rows);

    var paymentText = money(sched.payment);
    var subText = sched.months + (sched.months === 1 ? " payment" : " payments") +
      " over " + durationText(sched.months);
    if (inp.start && sched.months > 0) {
      subText += " · last payment " + monthLabel(inp.start, sched.months - 1);
    }
    var summaryRows = [
      ["Monthly payment", paymentText],
      ["Number of payments", String(sched.months)],
      ["Total interest", money(sched.totalInterest)],
      ["Total cost of loan", money(sched.totalCost)]
    ];
    var yearlyRows = years.map(function (y) {
      return ["Year " + y.year, money(y.principal), money(y.interest), money(y.balance)];
    });

    // CLS rule (same as the other calculators): if the pre-rendered
    // results already match, do not touch the DOM on load.
    var same = $("loan-payment").textContent === paymentText &&
      $("loan-payoff-summary").textContent === subText;
    var sBody = $("loan-summary-body");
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
    var yBody = $("loan-yearly-body");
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
      $("loan-payment").textContent = paymentText;
      $("loan-payoff-summary").textContent = subText;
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
      if (scheduleBuilt) buildMonthlySchedule(sched, inp.start);
    }

    // Extra-payment / payoff-date notes (empty for the defaults, so the
    // pre-rendered page already matches and nothing moves on load).
    var notes = [];
    if (inp.start && sched.months > 0) {
      notes.push("Payoff date: <strong>" + monthLabel(inp.start, sched.months - 1) +
        "</strong> — the month of your last payment, counting the start month as your first payment.");
    }
    if (inp.extra > 0 && base.months > 0) {
      notes.push("With an extra " + money(inp.extra) + " a month toward principal, you save <strong>" +
        money(round2(base.totalInterest - sched.totalInterest)) + "</strong> in interest and finish <strong>" +
        durationText(base.months - sched.months) + "</strong> sooner (" + sched.months +
        " payments instead of " + base.months + "). Your monthly outlay is " +
        money(round2(sched.payment + inp.extra)) + " — the " + paymentText +
        " payment above plus the extra " + money(inp.extra) + ".");
    }
    var info = $("loan-extra-info");
    var notesHtml = notes.length ? "<p>" + notes.join("</p><p>") + "</p>" : "";
    if (info.innerHTML !== notesHtml) info.innerHTML = notesHtml;
    info.style.display = notes.length ? "" : "none";
  }

  var details = $("loan-schedule-details");
  if (details) {
    details.addEventListener("toggle", function () {
      if (details.open && !scheduleBuilt) {
        var inp = readInputs();
        buildMonthlySchedule(buildSchedule(inp.amount, inp.rate, inp.months, inp.extra), inp.start);
      }
    });
  }

  root.addEventListener("input", calculate);
  root.addEventListener("change", calculate);
  var btn = $("loan-btn");
  if (btn) btn.addEventListener("click", function (e) { e.preventDefault(); calculate(); });

  calculate();
})(typeof window !== "undefined" ? window : this);
