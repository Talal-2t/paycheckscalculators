/*
 * Paychecks Calculators — OVERTIME calculator UI wiring.
 * Gross overtime math is done here (rate x hours x multiplier). The
 * optional take-home estimate reuses paycheck-engine.js on the annualized
 * gross, exactly like the paycheck calculators: bi-weekly paychecks, no
 * deductions or credits. Math for taxes lives in paycheck-engine.js; tax
 * numbers live in tax-data.js. This file does not touch calculator.js.
 */
(function () {
  "use strict";
  var TAX = window.TAX_DATA;
  var engine = window.PaycheckEngine;
  var root = document.getElementById("overtime-calculator");
  if (!TAX || !engine || !root) return;

  var $ = function (id) { return root.querySelector("#" + id); };
  var stateSelect = $("ot-state");

  // Build the take-home state dropdown from the same config as the
  // paycheck calculators, so new states appear automatically.
  if (stateSelect.options.length === 0) {
    Object.keys(TAX.states).forEach(function (code) {
      var opt = document.createElement("option");
      opt.value = code;
      opt.textContent = TAX.states[code].name;
      stateSelect.appendChild(opt);
    });
  }
  stateSelect.value = "TX";

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) || v < 0 ? 0 : v;
  }
  function money(n) {
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }
  function round2(n) {
    return Math.round((n + Number.EPSILON) * 100) / 100;
  }

  function calculate() {
    var rate = num("ot-rate");
    var regHours = num("ot-regular-hours");
    var otHours = num("ot-hours");
    var mult = parseFloat($("ot-multiplier").value) || 1.5;

    var regWeek = rate * regHours;
    var otWeek = rate * mult * otHours;
    var grossWeek = regWeek + otWeek;

    $("ot-gross-week").textContent = money(round2(grossWeek));
    $("ot-gross-annual").textContent = money(round2(grossWeek * 52)) + " per year";

    var rows = [
      ["Regular pay (" + regHours + " hrs × " + money(rate) + ")", regWeek],
      ["Overtime pay (" + otHours + " hrs × " + money(rate * mult) + ")", otWeek],
      ["Total gross pay", grossWeek]
    ];
    // Same in-place rule as the paycheck calculators: if the pre-rendered
    // rows already match, do not touch the DOM on load.
    var tbody = $("ot-breakdown-body");
    var otExpected = rows.map(function (row) {
      return [row[0], money(round2(row[1])), money(round2(row[1] * 2)), money(round2(row[1] * 52))];
    });
    var otSame = tbody.rows.length === otExpected.length;
    if (otSame) {
      for (var oi = 0; oi < otExpected.length; oi++) {
        var oc = tbody.rows[oi].cells;
        if (!oc || oc.length !== 4 || oc[0].textContent !== otExpected[oi][0] ||
            oc[1].textContent !== otExpected[oi][1] || oc[2].textContent !== otExpected[oi][2] ||
            oc[3].textContent !== otExpected[oi][3]) { otSame = false; break; }
      }
    }
    if (!otSame) {
      tbody.innerHTML = "";
      rows.forEach(function (row, i) {
        var tr = document.createElement("tr");
        if (i === rows.length - 1) tr.className = "total";
        tr.innerHTML = "<td>" + row[0] + "</td><td>" + money(round2(row[1])) +
          "</td><td>" + money(round2(row[1] * 2)) + "</td><td>" +
          money(round2(row[1] * 52)) + "</td>";
        tbody.appendChild(tr);
      });
    }

    // Optional take-home estimate on the annualized gross (bi-weekly).
    var takeHome = $("ot-takehome-toggle").checked;
    $("ot-takehome-fields").style.display = takeHome ? "" : "none";
    $("ot-net-results").style.display = takeHome ? "" : "none";
    if (takeHome) {
      var r = engine.computePaycheck({
        state: stateSelect.value,
        payType: "salary",
        salaryAmount: grossWeek * 52,
        salaryBasis: "annual",
        frequency: "biweekly",
        filingStatus: $("ot-filing").value,
        dependentsAmount: 0,
        preTaxPerPeriod: 0,
        extraWithholdingPerPeriod: 0,
        localTaxRatePct: 0
      }, TAX);
      var p = r.perPeriod, a = r.annual;
      var taxRows = [
        ["Gross pay", p.gross, a.gross, null],
        ["Federal income tax", -p.federal, -a.federal, "var(--fed)"],
        ["Social Security (6.2%)", -p.socialSecurity, -a.socialSecurity, "var(--ss)"],
        ["Medicare (1.45%)", -p.medicare, -a.medicare, "var(--med)"],
        ["State income tax", -p.state, -a.state, "var(--state)"]
      ];
      if (a.sdi > 0) {
        taxRows.push(["California SDI (1.3%)", -p.sdi, -a.sdi, "var(--state)"]);
      }
      if (a.uc > 0) {
        taxRows.push(["Pennsylvania UC (0.07%)", -p.uc, -a.uc, "var(--state)"]);
      }
      if (a.pfl > 0) {
        taxRows.push(["New York Paid Family Leave (0.432%)", -p.pfl, -a.pfl, "var(--state)"]);
      }
      if (a.waCares > 0) {
        taxRows.push(["WA Cares Fund (0.58%)", -p.waCares, -a.waCares, "var(--state)"]);
      }
      if (a.waPaidLeave > 0) {
        taxRows.push(["WA Paid Leave (0.8072%)", -p.waPaidLeave, -a.waPaidLeave, "var(--state)"]);
      }
      var tBody = $("ot-tax-body");
      tBody.innerHTML = "";
      taxRows.forEach(function (row) {
        var tr = document.createElement("tr");
        var label = row[3]
          ? '<td class="lbl"><span class="dot" style="background:' + row[3] + '"></span>' + row[0] + "</td>"
          : "<td>" + row[0] + "</td>";
        tr.innerHTML = label +
          "<td>" + (row[1] < 0 ? "−" + money(-row[1]) : money(row[1])) + "</td>" +
          "<td>" + (row[2] < 0 ? "−" + money(-row[2]) : money(row[2])) + "</td>";
        tBody.appendChild(tr);
      });
      var total = document.createElement("tr");
      total.className = "total";
      total.innerHTML = "<td>Estimated take-home (net) pay</td><td>" + money(p.net) + "</td><td>" + money(a.net) + "</td>";
      tBody.appendChild(total);
    }
  }

  root.addEventListener("input", calculate);
  root.addEventListener("change", calculate);
  var btn = $("ot-btn");
  if (btn) btn.addEventListener("click", function (e) { e.preventDefault(); calculate(); });

  calculate();
})();
