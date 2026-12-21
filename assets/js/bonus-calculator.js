/*
 * Paychecks Calculators — BONUS TAX calculator UI wiring.
 * Federal: IRS Publication 15 supplemental-wage withholding — flat 22%,
 * with 37% on the portion of supplemental wages above $1,000,000 in the
 * calendar year (this calculator treats the entered bonus as the year's
 * supplemental wages; earlier supplemental pay is not entered).
 * FICA: Social Security 6.2% only on the part of the bonus still under
 * the 2026 wage base of $184,500; Medicare 1.45% on the whole bonus,
 * plus 0.9% Additional Medicare Tax withholding on the part that takes
 * year-to-date wages over $200,000. Year-to-date wages are optional:
 * left blank, the calculator assumes the bonus is fully under the Social
 * Security wage base and does not cross $200,000.
 * State: California uses the official 10.23% bonus supplemental rate
 * plus 1.3% SDI (no cap). New York uses the official 11.70% supplemental
 * rate plus Paid Family Leave at 0.432%, capped at $411.91 for 2026;
 * New York City residents add the 4.25% city supplemental rate. New
 * York DBL (at most $0.60 a week) is not modelled. Every other state is
 * an ESTIMATE: the marginal state income tax (plus employee payroll
 * premiums our engine models, e.g. WA Cares) on the bonus, worked out
 * with the same 2026 engine as the paycheck calculators, single filer,
 * no pre-tax deductions, from year-to-date wages when entered or from
 * a $65,000 salary when not. County and city taxes (other than NYC)
 * are not included. States with no income tax show $0 state income
 * tax; employee premiums still show where they apply.
 */
(function () {
  "use strict";
  var TAX = window.TAX_DATA;
  var engine = window.PaycheckEngine;
  var root = document.getElementById("bonus-calculator");
  if (!TAX || !engine || !root) return;

  var $ = function (id) { return root.querySelector("#" + id); };
  var stateSelect = $("bonus-state");

  // Build the state dropdown from the same config as the paycheck
  // calculators (all 50 states), plus New York City, so new states
  // would appear automatically. The pre-rendered options already
  // match, so this only runs if the select is empty.
  if (stateSelect.options.length === 0) {
    Object.keys(TAX.states).sort(function (a, b) {
      return TAX.states[a].name < TAX.states[b].name ? -1 : 1;
    }).forEach(function (code) {
      var opt = document.createElement("option");
      opt.value = code;
      opt.textContent = TAX.states[code].name;
      stateSelect.appendChild(opt);
      if (code === "NY") {
        var nyc = document.createElement("option");
        nyc.value = "NYC";
        nyc.textContent = "New York City";
        stateSelect.appendChild(nyc);
      }
    });
    stateSelect.value = "TX";
  }

  var PREMIUM_KEYS = ["sdi", "uc", "pfl", "waCares", "waPaidLeave",
    "njUi", "njTdi", "njFli", "orTransit", "orPaidLeave", "coFamli",
    "maPfml", "mnPaidLeave", "akUi", "riTdi"];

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
  function pct(n) {
    return (Math.round(n * 1000) / 10).toString().replace(/\.0$/, "") + "%";
  }

  // Marginal state estimate from the paycheck engine: state income tax
  // plus modelled employee premiums at (base + bonus) minus at base.
  function stateEstimate(code, base, bonus) {
    function annual(gross) {
      return engine.computePaycheck({
        state: code,
        payType: "salary",
        salaryAmount: gross,
        salaryBasis: "annual",
        frequency: "biweekly",
        filingStatus: "single",
        dependentsAmount: 0,
        preTaxPerPeriod: 0,
        extraWithholdingPerPeriod: 0,
        localTaxRatePct: 0
      }, TAX).annual;
    }
    var a = annual(base), b = annual(base + bonus);
    var state = Math.max(0, b.state - a.state);
    var premium = 0;
    PREMIUM_KEYS.forEach(function (k) {
      premium += Math.max(0, (b[k] || 0) - (a[k] || 0));
    });
    return { state: state, premium: premium };
  }

  function calculate() {
    var bonus = num("bonus-amount");
    var code = stateSelect.value;
    var ytdRaw = $("bonus-ytd").value.trim();
    var hasYtd = ytdRaw !== "" && !isNaN(parseFloat(ytdRaw));
    var ytd = hasYtd ? Math.max(0, parseFloat(ytdRaw)) : 0;

    // Federal supplemental withholding: 22%, 37% above $1,000,000.
    var over1m = Math.max(0, bonus - 1000000);
    var federal = (bonus - over1m) * 0.22 + over1m * 0.37;

    // FICA, using year-to-date wages when entered.
    var ssTaxable = hasYtd
      ? Math.max(0, Math.min(bonus, 184500 - ytd))
      : bonus;
    var socialSecurity = ssTaxable * 0.062;
    var medicare = bonus * 0.0145;
    var addlTaxable = hasYtd
      ? Math.max(0, Math.min(bonus, ytd + bonus - 200000))
      : 0;
    var addlMedicare = addlTaxable * 0.009;

    // State withholding / estimate.
    var state = 0, premium = 0, stateLabel = "", premiumLabel = "";
    var note = "";
    if (code === "CA") {
      state = bonus * 0.1023;
      premium = bonus * 0.013;
      stateLabel = "California bonus withholding (10.23%)";
      premiumLabel = "California SDI (1.3%, no cap)";
      note = "California withholds 10.23% on bonuses — its official supplemental rate — plus 1.3% SDI on the whole bonus, with no wage cap.";
    } else if (code === "NY" || code === "NYC") {
      state = bonus * 0.117;
      stateLabel = "New York bonus withholding (11.70%)";
      var pflRoom = hasYtd
        ? Math.max(0, 411.91 - ytd * 0.00432)
        : 411.91;
      premium = Math.min(bonus * 0.00432, pflRoom);
      premiumLabel = "NY Paid Family Leave (0.432%, capped at $411.91/yr)";
      note = "New York withholds 11.70% on supplemental wages, plus Paid Family Leave at 0.432% up to the $411.91 yearly cap. New York DBL (at most $0.60 a week) is not included.";
      if (code === "NYC") {
        var city = bonus * 0.0425;
        state += city;
        stateLabel = "NY State (11.70%) + NYC (4.25%) bonus withholding";
        note = "New York State withholds 11.70% on supplemental wages and New York City adds 4.25% for residents, plus Paid Family Leave at 0.432% up to the $411.91 yearly cap. New York DBL (at most $0.60 a week) is not included.";
      }
    } else {
      var base = hasYtd ? ytd : 65000;
      var est = stateEstimate(code, base, bonus);
      state = est.state;
      premium = est.premium;
      var name = TAX.states[code] ? TAX.states[code].name : code;
      stateLabel = name + " income tax (estimate)";
      premiumLabel = name + " employee payroll premiums (estimate)";
      note = hasYtd
        ? "The " + name + " line is an estimate: the extra state tax (and employee payroll premiums) our 2026 engine puts on this bonus on top of your year-to-date wages, single filer. Your employer's actual state withholding may use a flat supplemental rate instead, and county or city taxes are not included."
        : "The " + name + " line is an estimate: the extra state tax (and employee payroll premiums) our 2026 engine puts on this bonus on top of a $65,000 salary, single filer. Enter your year-to-date wages for a closer figure. Your employer's actual state withholding may use a flat supplemental rate instead, and county or city taxes are not included.";
      if (state === 0 && premium === 0) {
        note = name + " has no state income tax on wages, so the state line is $0. " + note;
      } else if (state === 0) {
        note = name + " has no state income tax on wages, so state income tax is $0 — the premium line is the employee payroll premium that still applies. " + note;
      }
    }

    if (!hasYtd) {
      note += " Year-to-date wages were left blank, so Social Security is charged on the whole bonus (assumed under the $184,500 wage base) and no Additional Medicare Tax is added.";
    } else if (ssTaxable === 0 && bonus > 0) {
      note += " Your year-to-date wages are already past the $184,500 Social Security wage base, so no Social Security tax is taken from this bonus.";
    } else if (ssTaxable < bonus) {
      note += " Only " + money(round2(ssTaxable)) + " of this bonus is under the $184,500 Social Security wage base, so Social Security tax applies to that part only.";
    }
    if (addlMedicare > 0) {
      note += " The part of the bonus above $200,000 of year-to-date wages also carries the 0.9% Additional Medicare Tax withholding.";
    }
    if (over1m > 0) {
      note += " Federal withholding is 22% on the first $1,000,000 of supplemental wages and 37% on the " + money(round2(over1m)) + " above it.";
    }

    var totalTax = federal + socialSecurity + medicare + addlMedicare + state + premium;
    var net = bonus - totalTax;

    $("bonus-net").textContent = money(round2(net));
    $("bonus-net-sub").textContent = bonus > 0
      ? "kept from a " + money(round2(bonus)) + " bonus · " + pct(net / bonus) + " of the bonus"
      : "kept from your bonus";

    var rows = [
      ["Bonus (gross)", bonus],
      ["Federal withholding (22% supplemental rate" + (over1m > 0 ? ", 37% above $1,000,000" : "") + ")", -federal],
      ["Social Security (6.2%" + (hasYtd && ssTaxable < bonus ? " on " + money(round2(ssTaxable)) : "") + ")", -socialSecurity],
      ["Medicare (1.45%)", -medicare]
    ];
    if (addlMedicare > 0) {
      rows.push(["Additional Medicare Tax (0.9% above $200,000)", -addlMedicare]);
    }
    rows.push([stateLabel, -state]);
    if (premium > 0 || code === "CA" || code === "NY" || code === "NYC") {
      rows.push([premiumLabel, -premium]);
    }
    rows.push(["Total withheld", -totalTax]);
    rows.push(["You keep (net bonus)", net]);

    var tbody = $("bonus-breakdown-body");
    var expected = rows.map(function (row) {
      return [row[0], (row[1] < 0 ? "−" : "") + money(round2(Math.abs(row[1])))];
    });
    // Same in-place rule as the other calculators: if the pre-rendered
    // rows already match, do not touch the DOM on load.
    var same = tbody.rows.length === expected.length;
    if (same) {
      for (var i = 0; i < expected.length; i++) {
        var c = tbody.rows[i].cells;
        if (!c || c.length !== 2 || c[0].textContent !== expected[i][0] ||
            c[1].textContent !== expected[i][1]) { same = false; break; }
      }
    }
    if (!same) {
      tbody.innerHTML = "";
      rows.forEach(function (row, i) {
        var tr = document.createElement("tr");
        if (i >= rows.length - 2) tr.className = "total";
        var td1 = document.createElement("td");
        td1.textContent = row[0];
        var td2 = document.createElement("td");
        td2.textContent = expected[i][1];
        tr.appendChild(td1);
        tr.appendChild(td2);
        tbody.appendChild(tr);
      });
    }
    $("bonus-note").textContent = note;
  }

  root.addEventListener("input", calculate);
  root.addEventListener("change", calculate);
  var btn = $("bonus-btn");
  if (btn) btn.addEventListener("click", function (e) { e.preventDefault(); calculate(); });

  calculate();
})();
