/*
 * Paychecks Calculators — SALARY TO HOURLY converter UI wiring.
 * Pure gross-pay math: salary / (hours per week x 52 weeks). No taxes
 * are taken out here — the paycheck calculators do take-home pay. This
 * file is standalone (no engine dependency), and mirrors the pattern of
 * hourly-to-salary.js, which runs the same conversion in reverse.
 */
(function () {
  "use strict";
  var root = document.getElementById("salary-converter");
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
    var salary = num("sh-salary");
    var hours = num("sh-hours");
    var weeks = 52;

    var weekly = salary / weeks;
    var hourly = hours > 0 ? salary / (hours * weeks) : 0;
    var daily = weekly / 5; // weekly hours spread over 5 working days

    setText("sh-hourly", money(round2(hourly)));
    setText("sh-per-month", money(round2(salary / 12)));
    setText("sh-per-biweekly", money(round2(weekly * 2)));

    var rows = [
      ["Per hour", hourly],
      ["Per day", daily],
      ["Per week", weekly],
      ["Bi-weekly (2 weeks)", weekly * 2],
      ["Semi-monthly", salary / 24],
      ["Per month", salary / 12],
      ["Per year", salary]
    ];
    var body = $("sh-breakdown-body");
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

  ["sh-salary", "sh-hours"].forEach(function (id) {
    $(id).addEventListener("input", calculate);
    $(id).addEventListener("change", calculate);
  });
  $("sh-btn").addEventListener("click", calculate);
})();
