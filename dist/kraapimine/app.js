(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const stepTitles = [
    "Veebilehe laadimine",
    "Selektorite valimine",
    "Andmete eraldamine"
  ];
  const TOTAL_STEPS = stepTitles.length;

  const completedLabels = [
    "Lehe HTML on laaditud",
    "Selektorid kinnitatud",
    "Andmed on eraldatud"
  ];

  const initialLabels = [
    "Laadi lehe HTML",
    "Kinnita selektorid",
    "Eralda andmed"
  ];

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
  const expectedOrder = ["read", "select", "extract", "check"];
  const orderHints = [
    "Alustamiseks on vaja lehe HTML-i.",
    "Kui HTML on olemas, saad valida vajalikud selektorid.",
    "Valitud selektoritega saad HTML-ist väljad eraldada ja tabeli koostada.",
    "Kui tabel on valmis, saad selle ridu algse veebilehega võrrelda."
  ];

  const els = {
    progressValue: $("#progressValue"), progressText: $("#progressText"), progressBar: $("#progressBar"),
    completedCount: $("#completedCount"), currentStepLabel: $("#currentStepLabel"),
    workflow: $(".scrape-workflow"),
    rawPanel: $("#rawPanel"), rawTitle: $("#rawTitle"), rawScroller: $("#rawScroller"),
    rawSource: $("#rawSource"), rawLineCount: $("#rawLineCount"), selectNext: $("#selectNext"),
    extractedPanel: $("#extractedPanel"), extractedTitle: $("#extractedTitle"),
    extractedRows: $("#extractedRows"), resultCount: $("#resultCount"),
    selectorTitle: $("#selectorTitle"), extractTitle: $("#extractTitle"),
    selectorFields: $("#selectorFields"), selectorFeedback: $("#selectorFeedback"),
    practiceSuite: $("#practiceSuite"), reviewOrder: $("#reviewOrder"), reviewProgress: $("#reviewProgress"),
    selectorModes: $("#selectorModes"), selectorPreview: $("#selectorPreview"), selectorPreviewNote: $("#selectorPreviewNote"),
    inspectorHelpOpen: $("#inspectorHelpOpen"),
    inspectorHelpDialog: $("#inspectorHelpDialog"), inspectorHelpClose: $("#inspectorHelpClose"),
    flowDialog: $("#flowDialog"),
    dialogFlowStage: $("#dialogFlowStage"), dialogFlowStatus: $("#dialogFlowStatus"), flowDialogClose: $("#flowDialogClose")
  };

  let currentStep = 1;
  let completed = 0;
  let loadController = null;
  let sourceDocument = null;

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
    if (loadController || step < 1 || step > TOTAL_STEPS || step > completed + 1) return;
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
    const showTable = step === TOTAL_STEPS && completed === TOTAL_STEPS;
    els.rawPanel.hidden = !sourceDocument || showTable;
    els.extractedPanel.hidden = !showTable;
    els.workflow.classList.toggle("has-output", !els.rawPanel.hidden || showTable);
    els.selectNext.hidden = step !== 1;
    if (manual) $(".control-card").scrollIntoView({ behavior: "smooth", block: "start" });
    syncHeight();
  }

  function focusAndReveal(element) {
    element.focus({ preventScroll: true });
    element.scrollIntoView({ block: "start", behavior: "instant" });
  }

  function completeStep(step) {
    completed = step;
    const button = $(`[data-run="${step}"]`);
    button.disabled = true;
    button.querySelector("span").textContent = completedLabels[step - 1];
    if (step === 2) $$("select", els.selectorFields).forEach((select) => { select.disabled = true; });
    if (step === TOTAL_STEPS) {
      els.practiceSuite.classList.remove("locked");
      els.practiceSuite.removeAttribute("aria-disabled");
      els.practiceSuite.inert = false;
    }
    updateProgress();
    showStep(step === 2 ? TOTAL_STEPS : step);
    focusAndReveal([els.rawTitle, els.extractTitle, els.extractedTitle][step - 1]);
  }

  async function fetchSource(signal) {
    const response = await fetch("./quotes-page.html?v=1", { signal });
    if (!response.ok) throw new Error(`HTML-i laadimine ebaõnnestus (${response.status})`);
    return response.text();
  }

  async function loadPage() {
    loadController = new AbortController();
    const { signal } = loadController;
    els.dialogFlowStatus.textContent = "Valmistab päringut ette";
    els.flowDialogClose.disabled = true;
    els.flowDialogClose.querySelector("span").textContent = "Lehte loetakse";
    els.flowDialog.showModal();
    const finishedStatus = "Kogu lehe HTML on laaditud";
    try {
      const [source] = await Promise.all([
        fetchSource(signal),
        window.playRequestFlow(els.dialogFlowStage, els.dialogFlowStatus, {
          method: "GET",
          format: "HTML",
          sending: "Rakendus küsib veebiserverilt lehe sisu",
          returning: "Veebiserver saadab lehe HTML-i rakendusele",
          processing: "Rakendus loeb saadud HTML-i",
          arrived: "Rakendus sai veebilehe HTML-i",
          processAfterReturn: true,
          signal
        })
      ]);
      if (signal.aborted) return;
      const parsed = new DOMParser().parseFromString(source, "text/html");
      if (!parsed.querySelector(".quote")) throw new Error("Näidislehe HTML-is pole tsitaate.");
      sourceDocument = parsed;
      els.rawSource.textContent = source;
      els.rawLineCount.textContent = `${source.trimEnd().split(/\r?\n/).length} rida`;
      els.rawScroller.scrollTop = 0;
      els.dialogFlowStatus.textContent = finishedStatus;
      els.flowDialogClose.querySelector("span").textContent = "Vaata laaditud HTML-i";
    } catch {
      if (signal.aborted) return;
      loadController.abort();
      els.dialogFlowStatus.textContent = "HTML-i laadimine ei õnnestunud. Saad uuesti proovida.";
      els.flowDialogClose.querySelector("span").textContent = "Tagasi laadimise juurde";
    }
    els.flowDialogClose.disabled = false;
    els.flowDialogClose.focus({ preventScroll: true });
  }

  function extractRows() {
    const { record, text, author, tags } = selectedSelectors();
    const records = $$(record, sourceDocument);
    const rows = records.map((quote) => {
      const row = document.createElement("tr");
      const tagsArea = $(tags, quote);
      const fields = [
        $(text, quote)?.textContent.trim().replace(/^[“"]|[”"]$/g, "") ?? "",
        $(author, quote)?.textContent.trim() ?? "",
        tagsArea ? $$(".tag", tagsArea).map((tag) => tag.textContent.trim()).join(", ") : ""
      ];
      fields.forEach((value) => { row.insertCell().textContent = value; });
      return row;
    });
    els.extractedRows.replaceChildren(...rows);
    els.resultCount.textContent = `${rows.length} rida, 3 veergu`;
  }

  function runStep(step) {
    if (loadController || step !== currentStep || step !== completed + 1) return;
    if (step === 1) {
      loadPage();
      return;
    }
    if (step === TOTAL_STEPS) extractRows();
    completeStep(step);
  }

  function selectedSelectors() {
    return {
      record: $("#recordSelector").value,
      text: $("#textSelector").value,
      author: $("#authorSelector").value,
      tags: $("#tagSelector").value
    };
  }

  function updateSelectorChoices() {
    const values = selectedSelectors();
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
      ? "Järjekord klapib. Tabelisse jõuavad valitud väljad samalt veebilehelt."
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
    loadController?.abort();
    loadController = null;
    sourceDocument = null;
    if (els.inspectorHelpDialog.open) els.inspectorHelpDialog.close();
    if (els.flowDialog.open) els.flowDialog.close();
    $$('[data-run]').forEach((button) => {
      const step = Number(button.dataset.run);
      button.querySelector("span").textContent = initialLabels[step - 1];
      button.disabled = step === 2;
    });
    $$("select", els.selectorFields).forEach((select) => {
      select.value = "";
      select.disabled = false;
    });
    $("#quoteHtml").open = true;
    els.rawSource.textContent = "";
    els.rawLineCount.textContent = "";
    els.extractedRows.replaceChildren();
    els.resultCount.textContent = "";
    showSelectorPreview(".quote");
    resetReview();
    els.practiceSuite.classList.add("locked");
    els.practiceSuite.setAttribute("aria-disabled", "true");
    els.practiceSuite.inert = true;
    updateSelectorChoices();
    updateProgress();
    showStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  els.selectorFields.addEventListener("change", updateSelectorChoices);
  els.selectorModes.addEventListener("click", (event) => {
    const button = event.target.closest("[data-preview-selector]");
    if (button) showSelectorPreview(button.dataset.previewSelector);
  });
  els.practiceSuite.addEventListener("click", checkReviewAnswer);
  $("#reviewReset").addEventListener("click", resetReview);
  $$('[data-run]').forEach((button) => button.addEventListener("click", () => runStep(Number(button.dataset.run))));
  $$(".step").forEach((button) => button.addEventListener("click", () => showStep(Number(button.dataset.step), true)));
  els.selectNext.addEventListener("click", () => {
    showStep(2);
    focusAndReveal(els.selectorTitle);
  });
  $("#resetButton").addEventListener("click", reset);
  els.inspectorHelpOpen.addEventListener("click", () => els.inspectorHelpDialog.showModal());
  els.inspectorHelpClose.addEventListener("click", () => els.inspectorHelpDialog.close());
  els.flowDialogClose.addEventListener("click", () => els.flowDialog.close());
  els.flowDialog.addEventListener("close", () => {
    if (!loadController || els.flowDialog.open) return;
    loadController = null;
    if (sourceDocument) completeStep(1);
    else $('[data-run="1"]').focus();
  });
  els.flowDialog.addEventListener("cancel", (event) => {
    if (els.flowDialogClose.disabled) event.preventDefault();
  });
  window.addEventListener("message", (event) => {
    if (event.data?.type === "simfluence:measure" || event.data?.type === "measure") syncHeight();
  });

  if ("ResizeObserver" in window) new ResizeObserver(syncHeight).observe(document.body);
  updateSelectorChoices();
  showSelectorPreview(".quote");
  updateProgress();
  showStep(1);
  window.setTimeout(syncHeight, 100);
})();
