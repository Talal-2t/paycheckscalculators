/*
 * Paychecks Calculators — HOURLY TO SALARY converter UI wiring.
 * Pure gross-pay math: rate x hours per week x weeks per year. No taxes
 * are taken out here — the paycheck calculators do take-home pay. This
 * file is standalone (no engine dependency), like the overtime
 * calculator's gross math.
 */
(function () {
  "use strict";
  var root = document.getElementById("hourly-converter");
  if (!root) return;

  var $ = function (id) { return root.querySelector("#" + id); };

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
  function setText(id, text) {
    var el = $(id);
    if (el && el.textContent !== text) el.textContent = text;
  }

  function calculate() {
    var rate = num("hs-rate");
    var hours = num("hs-hours");
    var weeks = num("hs-weeks");

    var weekly = rate * hours;
    var annual = weekly * weeks;
    var daily = weekly / 5; // weekly hours spread over 5 working days

    setText("hs-annual", money(round2(annual)));
    setText("hs-per-month", money(round2(annual / 12)));
    setText("hs-per-week", money(round2(weekly)));

    var rows = [
      ["Per hour", rate],
      ["Per day", daily],
      ["Per week", weekly],
      ["Bi-weekly (2 weeks)", weekly * 2],
      ["Semi-monthly", annual / 24],
      ["Per month", annual / 12],
      ["Per year", annual]
    ];
    var body = $("hs-breakdown-body");
    var cells = body.querySelectorAll("td");
    var same = cells.length === rows.length * 2;
    if (same) {
      for (var i = 0; i < rows.length; i++) {
        if (cells[i * 2].textContent !== rows[i][0] ||
            cells[i * 2 + 1].textContent !== money(round2(rows[i][1]))) {
          same = false;
          break;
        }
      }
    }
    if (!same) {
      var html = "";
      for (var j = 0; j < rows.length; j++) {
        var cls = j === rows.length - 1 ? " class=\"total\"" : "";
        html += "<tr" + cls + "><td>" + rows[j][0] + "</td><td>" +
          money(round2(rows[j][1])) + "</td></tr>";
      }
      body.innerHTML = html;
    }
  }

  ["hs-rate", "hs-hours", "hs-weeks"].forEach(function (id) {
    $(id).addEventListener("input", calculate);
    $(id).addEventListener("change", calculate);
  });
  $("hs-btn").addEventListener("click", calculate);
})();
