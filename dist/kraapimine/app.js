(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const TOTAL_STEPS = 4;

  const stepTitles = [
    "Andmeallika hindamine",
    "HTML ja selektorid",
    "Esimese lehe andmed",
    "Kahe lehe ühendamine"
  ];

  const completedLabels = [
    "Allika hinnang on kinnitatud",
    "Selektorid kinnitatud",
    "Esimese lehe päring vaadatud",
    "Teise lehe päring vaadatud"
  ];

  const initialLabels = [
    "Kinnita allika hinnang",
    "Kinnita selektorid",
    "Näita esimese lehe päringut",
    "Näita teise lehe päringut"
  ];

  const dialogConfigs = {
    3: { endpoint: "/page/1/", action: "Koostab esimese lehe read", close: "Edasi teise lehe juurde" },
    4: { endpoint: "/page/2/", action: "Lisab teise lehe read", close: "Lõpuharjutuse juurde" }
  };

  const selectorNotes = {
    "h1": "Selektor valib pealkirja HTML-märgendi järgi.",
    ".quote": "Punkt tähistab klassi. Iga quote-klassi plokk sisaldab üht tsitaati koos autori ja märksõnadega.",
    ".text": "Selektor valib tsitaatide teksti sisaldavad elemendid.",
    ".author": "Selektor valib autorinimed.",
    ".tags": "Iga valitud ala sisaldab ühe tsitaadi kõiki märksõnu.",
    ".tag": "Selektor valib üksikud märksõnad kogu lehelt, sealhulgas külgribalt.",
    ".tags .tag": "Tühik tähendab, et .tag-elementi otsitakse .tags-elemendi seest.",
    ".quote .tag": "Selektor valib üksikud märksõnad ainult tsitaadiplokkidest.",
    "a": "Selektor valib kõik lehe lingid, sealhulgas märksõnalingid.",
    ".quote span a": "Selektor valib tsitaadiplokkides span-elementide sees olevad autorilingid. Lingi aadress on href-atribuudis."
  };

  const reviewAnswers = {
    source: { answer: "csv", hint: "Milline variant on juba tabelifailina olemas?", reason: "CSV-faili saad otse tabelina sisse lugeda." },
    tags: { answer: ".tags", hint: "Vaata, milline klass tähistab kogu ala.", reason: ".tags valib iga tsitaadi terve märksõnade ala. Nii saad ühe väärtuse iga rea jaoks." },
    quality: { answer: "compare", hint: "Kus näed, milline autor ja millised märksõnad algse tsitaadi juurde kuuluvad?", reason: "Võrdle vähemalt kaht rida veebilehega. See aitab märgata ka viga, mis ei muuda ridade arvu." },
    script: { answer: "script", hint: "Mõtle, mis toimub pärast HTML-i jõudmist brauserisse.", reason: "Brauser käivitab JavaScripti ja lisab tsitaadiplokid. Töölehe read_html() loeb serverilt tulnud HTML-i." }
  };
  const expectedOrder = ["read", "extract", "merge", "check"];
  const orderHints = [
    "Alustamiseks läheb vaja lehtede HTML-i.",
    "Nüüd saad otsida kummagi lehe HTML-ist vajalikud väljad.",
    "Mõlema lehe tabelid on käes. Järgmisena saad need kokku panna.",
    "Kui read on ühes tabelis, saad üle vaadata tulemuse ja faili salvestada."
  ];

  const els = {
    progressValue: $("#progressValue"), progressText: $("#progressText"), progressBar: $("#progressBar"),
    completedCount: $("#completedCount"), currentStepLabel: $("#currentStepLabel"),
    permissionChecklist: $("#permissionChecklist"), permissionFeedback: $("#permissionFeedback"),
    selectorFields: $("#selectorFields"), selectorFeedback: $("#selectorFeedback"),
    practiceSuite: $("#practiceSuite"), reviewOrder: $("#reviewOrder"), reviewProgress: $("#reviewProgress"),
    selectorModes: $("#selectorModes"), selectorPreview: $("#selectorPreview"), selectorPreviewNote: $("#selectorPreviewNote"),
    inspectorHelpOpen: $("#inspectorHelpOpen"),
    inspectorHelpDialog: $("#inspectorHelpDialog"), inspectorHelpClose: $("#inspectorHelpClose"),
    flowDialog: $("#flowDialog"),
    dialogFlowStage: $("#dialogFlowStage"), dialogFlowStatus: $("#dialogFlowStatus"), dialogApiName: $("#dialogApiName"),
    dialogServiceAction: $("#dialogServiceAction"), flowDialogClose: $("#flowDialogClose")
  };

  let currentStep = 1;
  let completed = 0;
  let running = false;
  let pendingDialogStep = 0;

  function syncHeight() {
    if (window.self === window.top) return;
    const height = Math.ceil(document.documentElement.scrollHeight);
    window.parent.postMessage({ type: "simfluence:resize", height }, "*");
    window.parent.postMessage({ type: "resize", height }, "*");
  }

  function updateProgress() {
    const percent = Math.round((completed / TOTAL_STEPS) * 100);
    els.progressValue.textContent = `${percent}%`;
    els.progressBar.style.width = `${percent}%`;
    els.completedCount.textContent = String(completed);
    els.progressText.textContent = completed === TOTAL_STEPS
      ? "Põhiülesanne lõpetatud"
      : `${completed + 1}. ${stepTitles[completed]}`;
    $$(".step").forEach((button) => {
      const step = Number(button.dataset.step);
      button.classList.toggle("done", step <= completed);
      button.disabled = step > completed + 1;
    });
  }

  function showStep(step, manual = false) {
    if (running || step < 1 || step > TOTAL_STEPS || step > completed + 1) return;
    currentStep = step;
    $$(".lesson-panel").forEach((panel) => {
      const active = Number(panel.dataset.lesson) === step;
      panel.hidden = !active;
      panel.classList.toggle("active", active);
    });
    $$(".step").forEach((button) => {
      const active = Number(button.dataset.step) === step;
      button.classList.toggle("active", active);
      if (active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    els.currentStepLabel.textContent = `SAMM ${step} / ${TOTAL_STEPS}`;
    if (manual) $(".control-card").scrollIntoView({ behavior: "smooth", block: "start" });
    syncHeight();
  }

  function completeStep(step) {
    completed = step;
    const button = $(`[data-run="${step}"]`);
    button.disabled = true;
    button.querySelector("span").textContent = completedLabels[step - 1];
    if (step === 1) els.permissionChecklist.disabled = true;
    if (step === 2) $$("select", els.selectorFields).forEach((select) => { select.disabled = true; });
    if (step === TOTAL_STEPS) {
      $("#reviewLink").hidden = false;
      els.practiceSuite.classList.remove("locked");
      els.practiceSuite.removeAttribute("aria-disabled");
      els.practiceSuite.inert = false;
    }
    updateProgress();
    running = false;
    showStep(Math.min(step + 1, TOTAL_STEPS));
    syncHeight();
  }

  async function openFlowDialog(step) {
    const config = dialogConfigs[step];
    const finishedStatus = "Lehe andmed on töödeldud";
    pendingDialogStep = step;
    running = true;
    els.dialogApiName.textContent = config.endpoint;
    els.dialogServiceAction.textContent = config.action;
    els.dialogFlowStatus.textContent = "Valmistab päringut ette";
    els.flowDialogClose.disabled = true;
    els.flowDialogClose.querySelector("span").textContent = "Lehte loetakse";
    els.flowDialog.showModal();
    await window.playRequestFlow(els.dialogFlowStage, els.dialogFlowStatus, {
      method: "GET",
      format: "HTML",
      sending: "Rakendus küsib veebiserverilt lehe sisu",
      returning: "Veebiserver saadab lehe HTML-i rakendusele",
      processing: "Rakendus teeb igast tsitaadiplokist tabelirea",
      arrived: finishedStatus,
      processAfterReturn: true
    });
    els.dialogFlowStatus.textContent = finishedStatus;
    els.flowDialogClose.querySelector("span").textContent = config.close;
    els.flowDialogClose.disabled = false;
    els.flowDialogClose.focus({ preventScroll: true });
  }

  function runStep(step) {
    if (running || step !== currentStep || step !== completed + 1) return;
    if ([3, 4].includes(step)) openFlowDialog(step);
    else {
      running = true;
      completeStep(step);
    }
  }

  function updatePermissionChecklist() {
    const inputs = $$("input[type=\"checkbox\"]", els.permissionChecklist);
    const checked = inputs.filter((input) => input.checked).length;
    const ready = checked === inputs.length;
    els.permissionFeedback.textContent = `${checked}/${inputs.length} asjaolu läbi vaadatud.`;
    els.permissionFeedback.className = `selection-feedback ${ready ? "success" : ""}`;
    $('[data-run="1"]').disabled = !ready;
  }

  function updateSelectorChoices() {
    const values = {
      record: $("#recordSelector").value,
      text: $("#textSelector").value,
      author: $("#authorSelector").value,
      tags: $("#tagSelector").value
    };
    const selected = Object.values(values).filter(Boolean).length;
    const correct = values.record === ".quote" && values.text === ".text" && values.author === ".author" && values.tags === ".tags";
    els.selectorFeedback.className = `selection-feedback ${correct ? "success" : selected === 4 ? "error" : ""}`;
    els.selectorFeedback.textContent = correct
      ? "Kõik neli selektorit sobivad näite HTML-iga."
      : selected === 4
        ? "Vähemalt üks selektor ei sobi. Kontrolli näite HTML-ist eraldi plokki ja selle sees olevaid välju."
        : `${selected}/4 selektorit valitud.`;
    $('[data-run="2"]').disabled = !correct;
  }

  function showSelectorPreview(selector) {
    $$(".is-selected", els.selectorPreview).forEach((element) => element.classList.remove("is-selected"));
    const matches = $$(selector, els.selectorPreview);
    matches.forEach((element) => element.classList.add("is-selected"));
    $$("button", els.selectorModes).forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.previewSelector === selector));
    });
    const elementWord = matches.length === 1 ? "element" : "elementi";
    els.selectorPreviewNote.textContent = `Näites leiti ${matches.length} ${elementWord}. ${selectorNotes[selector]}`;
  }

  function updateReviewProgress() {
    const tasks = $$("[data-review]", els.practiceSuite);
    const solved = tasks.filter((task) => task.disabled).length;
    els.reviewProgress.textContent = `${solved} / ${tasks.length} ülesannet tehtud`;
  }

  function showReviewFeedback(card, text, correct) {
    const feedback = $(".scrape-review-feedback", card);
    feedback.hidden = false;
    feedback.textContent = text;
    feedback.classList.toggle("success", correct);
  }

  function addReviewStep(card, button) {
    const index = els.reviewOrder.children.length;
    if (button.dataset.order !== expectedOrder[index]) {
      showReviewFeedback(card, orderHints[index], false);
      return;
    }

    const step = document.createElement("li");
    step.textContent = button.textContent;
    els.reviewOrder.append(step);
    button.disabled = true;
    card.disabled = index + 1 === expectedOrder.length;
    showReviewFeedback(card, card.disabled
      ? "Järjekord klapib. CSV-sse jõuavad mõlema lehe kontrollitud read."
      : orderHints[index + 1], true);
  }

  function checkReviewAnswer(event) {
    const button = event.target.closest("[data-answer], [data-order]");
    if (!button || els.practiceSuite.inert) return;
    const card = button.closest("[data-review]");
    if (card.disabled || button.disabled) return;

    if (button.dataset.order) {
      addReviewStep(card, button);
    } else {
      const { answer, hint, reason } = reviewAnswers[card.dataset.review];
      const correct = button.dataset.answer === answer;
      button.classList.add(correct ? "correct" : "incorrect");
      showReviewFeedback(card, correct ? reason : hint, correct);
      card.disabled = correct;
    }
    updateReviewProgress();
    syncHeight();
  }

  function resetReview() {
    els.reviewOrder.replaceChildren();
    $$("[data-review]", els.practiceSuite).forEach((card) => {
      card.disabled = false;
      $(".scrape-review-feedback", card).hidden = true;
      $$("button", card).forEach((button) => {
        button.disabled = false;
        button.classList.remove("correct", "incorrect");
      });
    });
    updateReviewProgress();
    syncHeight();
  }

  function reset() {
    currentStep = 1;
    completed = 0;
    running = false;
    pendingDialogStep = 0;
    if (els.inspectorHelpDialog.open) els.inspectorHelpDialog.close();
    if (els.flowDialog.open) els.flowDialog.close();
    $$('[data-run]').forEach((button) => {
      const step = Number(button.dataset.run);
      button.querySelector("span").textContent = initialLabels[step - 1];
      button.disabled = [1, 2].includes(step);
    });
    $$("input[type=\"checkbox\"]", els.permissionChecklist).forEach((input) => { input.checked = false; });
    els.permissionChecklist.disabled = false;
    $$("select", els.selectorFields).forEach((select) => {
      select.value = "";
      select.disabled = false;
    });
    $$(".export-example").forEach((details) => { details.open = false; });
    $("#quoteHtml").open = true;
    $("#reviewLink").hidden = true;
    showSelectorPreview(".quote");
    resetReview();
    els.practiceSuite.classList.add("locked");
    els.practiceSuite.setAttribute("aria-disabled", "true");
    els.practiceSuite.inert = true;
    updatePermissionChecklist();
    updateSelectorChoices();
    updateProgress();
    showStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  els.permissionChecklist.addEventListener("change", updatePermissionChecklist);
  els.selectorFields.addEventListener("change", updateSelectorChoices);
  els.selectorModes.addEventListener("click", (event) => {
    const button = event.target.closest("[data-preview-selector]");
    if (button) showSelectorPreview(button.dataset.previewSelector);
  });
  els.practiceSuite.addEventListener("click", checkReviewAnswer);
  $("#reviewReset").addEventListener("click", resetReview);
  $$('[data-run]').forEach((button) => button.addEventListener("click", () => runStep(Number(button.dataset.run))));
  $$(".step").forEach((button) => button.addEventListener("click", () => showStep(Number(button.dataset.step), true)));
  $("#resetButton").addEventListener("click", reset);
  els.inspectorHelpOpen.addEventListener("click", () => els.inspectorHelpDialog.showModal());
  els.inspectorHelpClose.addEventListener("click", () => els.inspectorHelpDialog.close());
  els.flowDialogClose.addEventListener("click", () => els.flowDialog.close());
  els.flowDialog.addEventListener("close", () => {
    const step = pendingDialogStep;
    if (!step) return;
    pendingDialogStep = 0;
    completeStep(step);
    const destination = step === TOTAL_STEPS ? $("#practiceTitle") : $("#mergeTitle");
    destination.focus({ preventScroll: true });
    destination.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.flowDialog.addEventListener("cancel", (event) => {
    if (els.flowDialogClose.disabled) event.preventDefault();
  });
  window.addEventListener("message", (event) => {
    if (event.data?.type === "simfluence:measure" || event.data?.type === "measure") syncHeight();
  });

  if ("ResizeObserver" in window) new ResizeObserver(syncHeight).observe(document.body);
  updatePermissionChecklist();
  updateSelectorChoices();
  showSelectorPreview(".quote");
  updateProgress();
  showStep(1);
  window.setTimeout(syncHeight, 100);
})();
