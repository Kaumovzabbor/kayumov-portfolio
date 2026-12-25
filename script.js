/*
 * Progressive enhancement for the portfolio page.
 * All text lives in index.html, so the page stays readable without this file.
 */
(function () {
  "use strict";

  document.documentElement.classList.add("js");

  /* Section navigation: mark the section currently in view. */

  function setUpNavigation() {
    var links = Array.from(document.querySelectorAll(".nav-list a"));
    var sections = links.map(function (link) {
      return document.querySelector(link.getAttribute("href"));
    });
    var queued = false;

    function update() {
      queued = false;
      var line = window.innerHeight * 0.35;
      var atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      var current = -1;

      sections.forEach(function (section, index) {
        if (section.getBoundingClientRect().top <= line) current = index;
      });
      if (atEnd) current = sections.length - 1;

      links.forEach(function (link, index) {
        if (index === current) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    }

    function queue() {
      if (queued) return;
      queued = true;
      window.requestAnimationFrame(update);
    }

    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    update();
  }

  /* Copying text, with a readable message if the browser blocks it. */

  function copyText(text, statusElement, successMessage, failureMessage) {
    var attempt = navigator.clipboard
      ? navigator.clipboard.writeText(text)
      : Promise.reject(new Error("Clipboard is not available"));

    attempt.then(
      function () { statusElement.textContent = successMessage; },
      function () { statusElement.textContent = failureMessage; }
    );
  }

  function setUpEmailCopy() {
    var address = document.querySelector(".contact-mail a").textContent.trim();
    var status = document.getElementById("email-status");

    document.getElementById("copy-email-row").hidden = false;
    document.getElementById("copy-email").addEventListener("click", function () {
      copyText(address, status, "Address copied.", "Copying is blocked in this browser. Please select the address above.");
    });
  }

  /*
   * PC Repair Helper demonstration.
   * Matching uses the plain word lists below. No data leaves the page.
   */

  var AREA_PATTERNS = {
    power: /\b(power(s|ed)?|charg(e|es|er|ing)|batter(y|ies)|plug(ged)?|adapter|socket|dead|(turn|switch)(s|es|ed|ing)? (it )?(on|off)|shut(s|ting)? (down|off)|(won't|wont|will not|doesn't|does not) (start|boot))\b/i,
    heat: /\b(hot|heat(s|ing)?|overheat(s|ed|ing)?|warm|burn(s|ing)?|smell(s)?|fans?|nois(e|es|y)|loud|sounds?|buzz(es|ing)?|hum(s|ming)?|rattl(e|es|ing)|grind(s|ing)?|click(s|ing)?|whin(e|es|ing))\b/i,
    storage: /\b(storage|disks?|drives?|ssd|hdd|memory|ram|files?|folders?|full|space|corrupt(ed)?|blue screen|crash(es|ed|ing)?|freez(e|es|ing)|frozen|beep(s|ing)?|clicking)\b/i,
    network: /\b(wi-?fi|internet|network|router|connect(s|ed|ion|ing)?|disconnect(s|ed|ing)?|offline|online|websites?|browser|downloads?|slow(s|er|ly)?|lag(s|gy|ging)?|performance|takes (ages|forever|long|a long time))\b/i
  };

  function setUpHelper() {
    var form = document.getElementById("helper-form");
    var symptoms = document.getElementById("symptoms");
    var status = document.getElementById("helper-status");
    var formStatus = document.getElementById("form-status");
    var exportStatus = document.getElementById("export-status");
    var actions = document.getElementById("sheet-actions");
    var choices = Array.from(form.querySelectorAll('input[name="area"]'));
    var areas = Array.from(document.querySelectorAll(".area"));

    function addCheckbox(item) {
      var label = document.createElement("label");
      var box = document.createElement("input");
      var text = document.createElement("span");
      box.type = "checkbox";
      text.textContent = item.textContent.trim();
      label.className = "check";
      label.append(box, text);
      item.classList.add("is-interactive");
      item.replaceChildren(label);
    }

    function addAnswerField(item) {
      var label = document.createElement("label");
      var text = document.createElement("span");
      var input = document.createElement("input");
      text.className = "question";
      text.textContent = item.textContent.trim();
      input.type = "text";
      input.className = "answer";
      input.maxLength = 200;
      input.autocomplete = "off";
      label.append(text, input);
      item.classList.add("is-interactive");
      item.replaceChildren(label);
    }

    function activeAreas() {
      return areas.filter(function (area) { return area.classList.contains("is-active"); });
    }

    function areaTitle(area) {
      return area.querySelector("h5").textContent.trim();
    }

    function showChosenAreas() {
      var chosen = choices
        .filter(function (choice) { return choice.checked; })
        .map(function (choice) { return choice.value; });
      var first = true;

      areas.forEach(function (area) {
        var active = chosen.includes(area.dataset.area);
        area.classList.toggle("is-active", active);
        area.classList.toggle("is-first", active && first);
        if (active) first = false;
      });

      actions.hidden = chosen.length === 0;
      formStatus.textContent = "";
      exportStatus.textContent = "";
      status.textContent = chosen.length
        ? "Showing example checks for: " + activeAreas().map(areaTitle).join("; ") + "."
        : "Choose at least one area to see its checks and questions.";
    }

    function showFormMessage(message) {
      formStatus.textContent = message;
      formStatus.scrollIntoView({ block: "nearest" });
    }

    /* Bring the start of the results into view if it is off screen or low on it. */
    function showSheetTop() {
      var sheet = document.getElementById("sheet");
      var top = sheet.getBoundingClientRect().top;
      var headerHeight = document.querySelector(".site-header").offsetHeight;
      if (top < headerHeight || top > window.innerHeight * 0.6) sheet.scrollIntoView({ block: "start" });
    }

    function findChecks(event) {
      event.preventDefault();
      var text = symptoms.value.trim().replace(/\u2019/g, "'");

      if (!text) {
        symptoms.focus({ preventScroll: true });
        showFormMessage("Describe a symptom first, or choose an area below.");
        return;
      }

      var matches = Object.keys(AREA_PATTERNS).filter(function (key) {
        return AREA_PATTERNS[key].test(text);
      });

      if (!matches.length) {
        showFormMessage("This demonstration did not recognize those words. Please choose the closest area below.");
        return;
      }

      choices.forEach(function (choice) { choice.checked = matches.includes(choice.value); });
      showChosenAreas();
      showSheetTop();
    }

    function buildSummary() {
      var lines = [
        "PC REPAIR HELPER: REPAIR SUMMARY",
        "Demonstration only. The checks are general examples and no measurements were taken.",
        "",
        "Symptoms described",
        symptoms.value.trim() || "None entered",
        ""
      ];

      activeAreas().forEach(function (area) {
        lines.push(areaTitle(area).toUpperCase(), "", "Checks");
        area.querySelectorAll(".check").forEach(function (check) {
          lines.push((check.querySelector("input").checked ? "[x] " : "[ ] ") + check.textContent.trim());
        });
        lines.push("", "Clarification questions");
        area.querySelectorAll(".questions label").forEach(function (question) {
          lines.push("- " + question.querySelector(".question").textContent);
          lines.push("  Answer: " + (question.querySelector("input").value.trim() || "Not answered"));
        });
        lines.push("");
      });

      return lines.join("\n");
    }

    function downloadSummary() {
      var url = URL.createObjectURL(new Blob([buildSummary()], { type: "text/plain;charset=utf-8" }));
      var link = document.createElement("a");
      link.href = url;
      link.download = "pc-repair-summary-demo.txt";
      document.body.append(link);
      link.click();
      link.remove();
      window.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
      exportStatus.textContent = "Summary saved as pc-repair-summary-demo.txt.";
    }

    function reset() {
      form.reset();
      areas.forEach(function (area) {
        area.querySelectorAll("input").forEach(function (input) {
          input.checked = false;
          input.value = input.type === "text" ? "" : input.value;
        });
      });
      showChosenAreas();
      symptoms.focus();
    }

    document.querySelectorAll(".checks li").forEach(addCheckbox);
    document.querySelectorAll(".questions li").forEach(addAnswerField);

    form.addEventListener("submit", findChecks);
    choices.forEach(function (choice) { choice.addEventListener("change", showChosenAreas); });
    document.getElementById("download-summary").addEventListener("click", downloadSummary);
    document.getElementById("copy-summary").addEventListener("click", function () {
      copyText(buildSummary(), exportStatus, "Summary copied.", "Copying is blocked in this browser. Please use the download button.");
    });
    document.getElementById("reset-helper").addEventListener("click", reset);

    form.hidden = false;
    status.hidden = false;
    showChosenAreas();
  }

  setUpNavigation();
  setUpEmailCopy();
  setUpHelper();
})();
