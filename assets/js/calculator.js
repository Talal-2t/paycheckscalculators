/*
 * Paychecks Calculators — calculator UI wiring.
 * Math lives in paycheck-engine.js; tax numbers live in tax-data.js.
 * Each page includes ONE <section class="calculator" id="paycheck-calculator"
 * data-state="TX|FL|OH|CA|IL|GA|PA|NY|WA|AZ|VA|NC|NJ|MI|OR|MD|IN|CO|UT|WI|AL|OK|MA|TN|MO|NV|MN|IA|LA|AR|ID|KS|KY|HI|NE|ME|SC|MT|NM|MS|DE|AK|RI|CT" data-lock-state="true|false"> block.
 */
(function () {
  "use strict";
  var TAX = window.TAX_DATA;
  var engine = window.PaycheckEngine;
  var root = document.getElementById("paycheck-calculator");
  if (!TAX || !engine || !root) return;

  var $ = function (id) { return root.querySelector("#" + id); };
  var stateSelect = $("calc-state");
  var pageState = root.getAttribute("data-state") || "TX";
  var lockState = root.getAttribute("data-lock-state") === "true";

  // State options are hardcoded in the HTML so the dropdown is already
  // complete at first paint; only build them if a page is missing them.
  if (stateSelect.options.length === 0) {
    Object.keys(TAX.states).forEach(function (code) {
      var opt = document.createElement("option");
      opt.value = code;
      opt.textContent = TAX.states[code].name;
      stateSelect.appendChild(opt);
    });
  }
  stateSelect.value = pageState;
  if (lockState) {
    stateSelect.disabled = true;
  }

  function num(id) {
    var v = parseFloat($(id).value);
    return isNaN(v) || v < 0 ? 0 : v;
  }
  function money(n) {
    if (Math.abs(n) < 0.005) n = 0; // avoid "$-0.00" for zero deductions
    return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  }

  function syncPayType() {
    var type = $("calc-pay-type").value;
    $("hourly-fields").style.display = type === "hourly" ? "" : "none";
    $("salary-fields").style.display = type === "salary" ? "" : "none";
  }
  function syncLocalRow() {
    var cfg = TAX.states[stateSelect.value];
    $("local-row").style.display = cfg && cfg.hasLocalTaxInput ? "" : "none";
  }
  function syncLocationRow() {
    var cfg = TAX.states[stateSelect.value];
    $("location-row").style.display = cfg && cfg.hasLocationSelect ? "" : "none";
  }
  function syncCountyRow() {
    var row = $("county-row");
    if (!row) return; // pages without a county selector have no such row
    var cfg = TAX.states[stateSelect.value];
    row.style.display = cfg && cfg.hasCountySelect ? "" : "none";
  }

  function calculate() {
    var input = {
      state: stateSelect.value,
      payType: $("calc-pay-type").value,
      hourlyRate: num("calc-hourly-rate"),
      hoursPerWeek: num("calc-hours"),
      salaryAmount: num("calc-salary"),
      salaryBasis: $("calc-salary-basis").value,
      frequency: $("calc-frequency").value,
      filingStatus: $("calc-filing").value,
      dependentsAmount: num("calc-dependents"),
      preTaxPerPeriod: num("calc-pretax"),
      extraWithholdingPerPeriod: num("calc-extra-withholding"),
      localTaxRatePct: num("calc-local-rate"),
      nyLocation: $("calc-location") ? $("calc-location").value : "outside",
      county: $("calc-county") ? $("calc-county").value : ""
    };
    var r = engine.computePaycheck(input, TAX);
    var p = r.perPeriod, a = r.annual;

    $("res-net-period").textContent = money(p.net);
    $("res-net-annual").textContent = money(a.net) + " per year";
    $("res-freq-label").textContent = TAX.payFrequencies[input.frequency].label.toLowerCase();

    var rows = [
      ["Gross pay", p.gross, a.gross, null],
      ["Pre-tax deductions (401(k) etc.)", -p.preTax, -a.preTax, "var(--pretax)"],
      ["Federal income tax", -p.federal, -a.federal, "var(--fed)"],
      ["Social Security (6.2%)", -p.socialSecurity, -a.socialSecurity, "var(--ss)"],
      ["Medicare (1.45%)", -p.medicare, -a.medicare, "var(--med)"],
      ["State income tax", -p.state, -a.state, "var(--state)"]
    ];
    if (a.sdi > 0 || (TAX.states[input.state] && TAX.states[input.state].hasSdi)) {
      rows.push(["California SDI (1.4%)", -p.sdi, -a.sdi, "var(--state)"]);
    }
    if (a.uc > 0 || (TAX.states[input.state] && TAX.states[input.state].hasUc)) {
      rows.push(["Pennsylvania UC (0.07%)", -p.uc, -a.uc, "var(--state)"]);
    }
    if (a.pfl > 0 || (TAX.states[input.state] && TAX.states[input.state].hasPfl)) {
      rows.push(["New York Paid Family Leave (0.452%)", -p.pfl, -a.pfl, "var(--state)"]);
    }
    if (a.waCares > 0 || (TAX.states[input.state] && TAX.states[input.state].hasWaCares)) {
      rows.push(["WA Cares Fund (0.58%)", -p.waCares, -a.waCares, "var(--state)"]);
    }
    if (a.waPaidLeave > 0 || (TAX.states[input.state] && TAX.states[input.state].hasPaidLeave)) {
      rows.push(["WA Paid Leave (0.8484%)", -p.waPaidLeave, -a.waPaidLeave, "var(--state)"]);
    }
    if (a.njUi > 0 || (TAX.states[input.state] && TAX.states[input.state].hasNjUi)) {
      rows.push(["NJ Unemployment & Workforce (0.425%)", -p.njUi, -a.njUi, "var(--state)"]);
    }
    if (a.njTdi > 0 || (TAX.states[input.state] && TAX.states[input.state].hasNjTdi)) {
      rows.push(["NJ Temporary Disability (0.24%)", -p.njTdi, -a.njTdi, "var(--state)"]);
    }
    if (a.njFli > 0 || (TAX.states[input.state] && TAX.states[input.state].hasNjFli)) {
      rows.push(["NJ Family Leave Insurance (0.24%)", -p.njFli, -a.njFli, "var(--state)"]);
    }
    if (a.orTransit > 0 || (TAX.states[input.state] && TAX.states[input.state].hasOrTransit)) {
      rows.push(["Oregon statewide transit tax (0.1%)", -p.orTransit, -a.orTransit, "var(--state)"]);
    }
    if (a.orPaidLeave > 0 || (TAX.states[input.state] && TAX.states[input.state].hasOrPaidLeave)) {
      rows.push(["Paid Leave Oregon (0.6%)", -p.orPaidLeave, -a.orPaidLeave, "var(--state)"]);
    }
    if (a.coFamli > 0 || (TAX.states[input.state] && TAX.states[input.state].hasFamli)) {
      rows.push([(TAX.states[input.state] && TAX.states[input.state].famliLabel) || "FAMLI", -p.coFamli, -a.coFamli, "var(--state)"]);
    }
    if (a.akUi > 0 || (TAX.states[input.state] && TAX.states[input.state].hasAkUi)) {
      rows.push(["Alaska Unemployment Insurance (0.5%)", -p.akUi, -a.akUi, "var(--state)"]);
    }
    if (a.riTdi > 0 || (TAX.states[input.state] && TAX.states[input.state].hasRiTdi)) {
      rows.push(["Rhode Island TDI (1.2%)", -p.riTdi, -a.riTdi, "var(--state)"]);
    }
    if (a.maPfml > 0 || (TAX.states[input.state] && TAX.states[input.state].hasPfml)) {
      rows.push([(TAX.states[input.state] && TAX.states[input.state].pfmlLabel) || "PFML", -p.maPfml, -a.maPfml, "var(--state)"]);
    }
    if (a.mnPaidLeave > 0 || (TAX.states[input.state] && TAX.states[input.state].hasMnPaidLeave)) {
      rows.push(["Minnesota Paid Leave (0.44%)", -p.mnPaidLeave, -a.mnPaidLeave, "var(--state)"]);
    }
    if (a.county > 0 || (TAX.states[input.state] && TAX.states[input.state].hasCountySelect)) {
      rows.push(["County income tax", -p.county, -a.county, "var(--local)"]);
    }
    if (input.nyLocation === "nyc" && TAX.states[input.state] && TAX.states[input.state].hasLocationSelect) {
      rows.push(["New York City tax", -p.city, -a.city, "var(--local)"]);
    }
    if (input.nyLocation === "yonkers" && TAX.states[input.state] && TAX.states[input.state].hasLocationSelect) {
      rows.push(["Yonkers surcharge", -p.yonkers, -a.yonkers, "var(--local)"]);
    }
    if (a.local > 0 || (TAX.states[input.state] && TAX.states[input.state].hasLocalTaxInput)) {
      rows.push(["Local income tax (your rate)", -p.local, -a.local, "var(--local)"]);
    }
    // The pages pre-render these exact rows in the HTML. If they already
    // match, leave the DOM untouched: emptying and rebuilding the table on
    // load is what shifted the layout (CLS). Rebuild only when they differ.
    var tbody = $("breakdown-body");
    var expected = rows.map(function (row) {
      return [row[0],
        row[1] < 0 ? "−" + money(-row[1]) : money(row[1]),
        row[2] < 0 ? "−" + money(-row[2]) : money(row[2])];
    });
    expected.push(["Take-home (net) pay", money(p.net), money(a.net)]);
    var rowsSame = tbody.rows.length === expected.length;
    if (rowsSame) {
      for (var ri = 0; ri < expected.length; ri++) {
        var rc = tbody.rows[ri].cells;
        if (!rc || rc.length !== 3 || rc[0].textContent !== expected[ri][0] ||
            rc[1].textContent !== expected[ri][1] || rc[2].textContent !== expected[ri][2]) {
          rowsSame = false; break;
        }
      }
    }
    if (!rowsSame) {
      tbody.innerHTML = "";
      rows.forEach(function (row) {
        var tr = document.createElement("tr");
        var label = row[3]
          ? '<td class="lbl"><span class="dot" style="background:' + row[3] + '"></span>' + row[0] + "</td>"
          : "<td>" + row[0] + "</td>";
        tr.innerHTML = label +
          "<td>" + (row[1] < 0 ? "−" + money(-row[1]) : money(row[1])) + "</td>" +
          "<td>" + (row[2] < 0 ? "−" + money(-row[2]) : money(row[2])) + "</td>";
        tbody.appendChild(tr);
      });
      var total = document.createElement("tr");
      total.className = "total";
      total.innerHTML = "<td>Take-home (net) pay</td><td>" + money(p.net) + "</td><td>" + money(a.net) + "</td>";
      tbody.appendChild(total);
    }

    // Visual breakdown bar (shares of gross, per year)
    var g = a.gross || 1;
    var segs = [
      ["bar-net", a.net, "Take-home"],
      ["bar-fed", a.federal, "Federal tax"],
      ["bar-ss", a.socialSecurity, "Social Security"],
      ["bar-med", a.medicare, "Medicare"],
      ["bar-state", a.state + a.local + (a.county || 0) + (a.sdi || 0) + (a.uc || 0) + (a.pfl || 0) + (a.city || 0) + (a.yonkers || 0) + (a.waCares || 0) + (a.waPaidLeave || 0) + (a.njUi || 0) + (a.njTdi || 0) + (a.njFli || 0) + (a.orTransit || 0) + (a.orPaidLeave || 0) + (a.coFamli || 0) + (a.maPfml || 0) + (a.mnPaidLeave || 0) + (a.akUi || 0) + (a.riTdi || 0), "State/local tax"],
      ["bar-pretax", a.preTax, "Pre-tax deductions"]
    ];
    var legend = $("bar-legend");
    var legendTexts = [];
    segs.forEach(function (s) {
      var el = $(s[0]);
      var pct = Math.max(0, (s[1] / g) * 100);
      el.style.width = pct + "%";
      el.title = s[2] + ": " + money(s[1]) + " (" + pct.toFixed(1) + "%)";
      if (s[1] > 0) legendTexts.push(s[2] + " " + pct.toFixed(1) + "%");
    });
    var legendSame = legend.children.length === legendTexts.length;
    if (legendSame) {
      for (var li = 0; li < legendTexts.length; li++) {
        if (legend.children[li].textContent !== legendTexts[li]) { legendSame = false; break; }
      }
    }
    if (!legendSame) {
      legend.innerHTML = "";
      legendTexts.forEach(function (t) {
        var span = document.createElement("span");
        span.textContent = t;
        legend.appendChild(span);
      });
    }
  }

  root.addEventListener("input", function () { syncPayType(); syncLocalRow(); syncLocationRow(); syncCountyRow(); calculate(); });
  root.addEventListener("change", function () { syncPayType(); syncLocalRow(); syncLocationRow(); syncCountyRow(); calculate(); });
  // Local-tax preset buttons (Pennsylvania page): tapping one sets the
  // local rate and recalculates. Pages without presets are unaffected.
  root.addEventListener("click", function (e) {
    var btn = e.target && e.target.closest ? e.target.closest("[data-local-preset]") : null;
    if (!btn) return;
    $("calc-local-rate").value = btn.getAttribute("data-local-preset");
    calculate();
  });
  $("calc-btn").addEventListener("click", function (e) { e.preventDefault(); calculate(); });

  syncPayType();
  syncLocalRow();
  syncLocationRow();
  syncCountyRow();
  calculate();
})();
