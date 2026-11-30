(() => {
  "use strict";

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => [...document.querySelectorAll(selector)];
  const requestLanguage = $("#requestLanguage");
  const requestButton = $("#getMetadata");
  const requestError = $("#requestError");
  const flowDialog = $("#flowDialog");
  const flowStage = $("#dialogFlowStage");
  const flowStatus = $("#dialogFlowStatus");
  const flowClose = $("#flowDialogClose");
  const responsePart = $("#responsePart");
  const responseOutput = $("#responseOutput");
  const stageCard = $("#stageCard");
  const readingSection = $("#readingSection");
  const readingForm = $("#readingForm");
  const readingFeedback = $("#readingFeedback");
  const indicatorSelect = $("#indicatorSelect");
  const activitySelect = $("#activitySelect");
  const periodField = $("#periodField");
  const clearPeriods = $("#clearPeriods");
  const nextSelectionTask = $("#nextSelectionTask");
  const quizSection = $("#quizSection");
  const quizOptions = $("#quizOptions");
  const quizFeedback = $("#quizFeedback");
  const quizNext = $("#quizNext");

  const selectionTasks = [
    {
      prompt: "Vali kõigi tegevusalade keskmine brutokuupalk 2024., 2025. ja 2026. aasta II kvartalis.",
      indicator: "GR_W_AVG",
      activity: "TOTAL",
      periods: ["2024Q2", "2025Q2", "2026Q2"]
    },
    {
      prompt: "Vali hariduse tegevusala brutokuupalga mediaan 2025. ja 2026. aasta II kvartalis.",
      indicator: "GR_W_D5",
      activity: "P",
      periods: ["2025Q2", "2026Q2"]
    },
    {
      prompt: "Vali ehituse tegevusala töötajate arv 2025. aasta kõigis kvartalites.",
      indicator: "NR_EMPL",
      activity: "F",
      periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4"]
    }
  ];
  const quiz = [
    {
      prompt: "Mida sisaldab tabeli PA111 GET-vastus?",
      options: ["Tabeli muutujad ja lubatud valikud", "Kõigi tegevusalade kvartalipalgad", "Ainult tabeli pealkiri ja andmete uuendamise aeg"],
      correct: 0,
      explanation: "See otspunkt tagastab metaandmed ehk tabeli kirjelduse, sealhulgas valikute koodid ja nimetused."
    },
    {
      prompt: "Mida ütleb olekukood 200 OK?",
      options: ["Kõik tabeli arvud on ajakohased", "Server töötles päringu edukalt", "Tabelis on 200 kirjet"],
      correct: 1,
      explanation: "Olekukood kirjeldab päringu tulemust. Vastuse sisu tuleb vaadata JSON-ist."
    },
    {
      prompt: "Päring GET /api/v1/et/stat/PA11 tagastas 404 Not Found. Mida tasub kõigepealt kontrollida?",
      options: ["Kas valitud kvartalis on palgaandmeid", "Kas vastuse keele tähis peaks olema en", "Kas aadressis on õige tabeli tunnus"],
      correct: 2,
      explanation: "404 tähendab, et aadressilt ei leitud soovitud ressurssi. Selle tabeli tunnus on PA111."
    },
    {
      prompt: "Soovid sama tabeli metaandmeid inglise keeles ja JSON-vormingus. Mis peaks muutuma?",
      options: [
        "Aadressis asendan et tähisega en. Päis Accept: application/json jääb samaks.",
        "Aadress jääb samaks ja päiseks saab Accept: en.",
        "Aadress ja päis jäävad samaks. Päringukehasse lisatakse language: en."
      ],
      correct: 0,
      explanation: "Selles otspunktis määrab vastuse keele aadressi osa et või en. Päis Accept: application/json ütleb, millises vormingus klient vastust ootab."
    },
    {
      prompt: "Kust leiad GET-vastuses tabeli tegevusalade lubatud valikud?",
      options: [
        "Väljalt title, mis sisaldab tabeli pealkirja ja tegevusalade koode.",
        "Muutuja Näitaja väljadelt values ja valueTexts.",
        "Massiivi variables objektist, mille välja code väärtus on Tegevusala."
      ],
      correct: 2,
      explanation: "Massiiv variables koondab tabeli muutujad. Igal muutujal on oma valikukoodid ja nimetused."
    },
    {
      prompt: "Milline kood vastab selles väljavõttes ehitusele?",
      excerpt: `{
  "code": "Tegevusala",
  "values": ["C", "F", "P"],
  "valueTexts": ["Töötlev tööstus", "Ehitus", "Haridus"]
}`,
      options: ["C", "F", "P"],
      correct: 1,
      explanation: "Kood ja nimetus paiknevad oma massiivides samal kohal. Teisele nimetusele „Ehitus“ vastab teine kood F."
    },
    {
      prompt: "Mida näitab koodiga GR_W_AVG_SM valitud näitaja 2025. aasta II kvartali puhul?",
      excerpt: `{
  "code": "Näitaja",
  "values": ["GR_W_AVG", "GR_W_AVG_SM"],
  "valueTexts": [
    "Keskmine brutokuupalk, eurot",
    "Keskmise brutokuupalga muutus võrreldes eelmise aasta sama perioodiga, %"
  ]
}`,
      options: [
        "Keskmise brutokuupalga muutust protsentides võrreldes 2024. aasta II kvartaliga.",
        "Keskmist brutokuupalka eurodes 2025. aasta II kvartalis.",
        "Keskmise brutokuupalga muutust protsentides võrreldes 2025. aasta I kvartaliga."
      ],
      correct: 0,
      explanation: "Nimetus annab nii ühiku kui ka võrdlusperioodi. Eelmise aasta sama periood on siin 2024. aasta II kvartal."
    },
    {
      prompt: "Näidisvastuses on vaatlusperioodide seas 2026Q1 ja 2026Q2, kuid puudub 2026Q3. Mida saab selle põhjal järeldada?",
      options: [
        "Tabeli värskeimates metaandmetes puudub 2026Q3 kindlasti ka praegu.",
        "Tabelis on 2026. aasta III kvartali palgaväärtus 0 eurot.",
        "Selle näidisvastuse põhjal saab valida 2026Q1 ja 2026Q2. Värskeimaid perioode tuleb kontrollida ajakohasest vastusest."
      ],
      correct: 2,
      explanation: "Väli values loetleb vastuses pakutavad perioodikoodid. Salvestatud näidisvastus võib olla vanem kui Statistikaameti praegune vastus."
    },
    {
      prompt: "Millised näitaja, tegevusala ja perioodi koodid vastavad töötleva tööstuse keskmisele brutokuupalgale 2025. aasta IV kvartalis?",
      options: ["GR_W_D5 · C · 2025Q4", "GR_W_AVG · C · 2025Q4", "GR_W_AVG · F · 2025Q4", "GR_W_AVG · C · 2025Q3"],
      correct: 1,
      explanation: "GR_W_AVG tähistab keskmist brutokuupalka, C töötlevat tööstust ja 2025Q4 2025. aasta IV kvartalit."
    },
    {
      prompt: "Valid töötajate arvu hariduses ja ehituses 2025. aasta I ja II kvartalis. Mitmele tabelilahtrile see valik vastab?",
      options: [
        "Neljale lahtrile. Kummalgi tegevusalal on üks lahter kummagi kvartali kohta.",
        "Kahele lahtrile. Kummalgi tegevusalal on üks lahter mõlema kvartali peale kokku.",
        "Ühele lahtrile. Töötajate arv liidetakse mõlema tegevusala ja kvartali peale kokku."
      ],
      correct: 0,
      explanation: "Üks näitaja, kaks tegevusala ja kaks perioodi annavad 1 × 2 × 2 = 4 kombinatsiooni. Iga kombinatsioon määrab ühe tabelilahtri."
    }
  ];

  const listFormat = new Intl.ListFormat("et");
  const quarters = ["I", "II", "III", "IV"];
  const stepTitles = ["1. GET-päring", "2. Andmevalik", "3. Lühitest"];
  let savedMetadata;
  let response = null;
  let pendingResponse = null;
  let running = false;
  let completedSteps = 0;
  let selectionTaskIndex = 0;
  let quizIndex = 0;
  let quizScore = 0;
  let answered = false;

  function endpoint(language) {
    return "https://andmed.stat.ee/api/v1/" + language + "/stat/PA111";
  }

  function updateRequest() {
    const address = endpoint(requestLanguage.value);
    $("#requestPath").textContent = new URL(address).pathname;
    $("#requestPreview").textContent = "GET " + address + "\nAccept: application/json";
    requestError.hidden = true;
  }

  function updateProgress() {
    const done = completedSteps === stepTitles.length;
    const progress = Math.round(completedSteps / stepTitles.length * 100) + "%";
    $("#progressValue").textContent = progress;
    $("#progressBar").style.width = progress;
    $("#progressText").textContent = done ? "Harjutus lõpetatud" : stepTitles[completedSteps];
    $("#completedCount").textContent = completedSteps;
    $("#continueToSelection").hidden = completedSteps !== 1;
    $$(".get-steps .step").forEach((step, index) => {
      const current = index === completedSteps && !done;
      step.classList.toggle("active", current);
      step.classList.toggle("done", index < completedSteps);
      step.firstElementChild.textContent = index < completedSteps ? "✓" : index + 1;
      if (current) step.setAttribute("aria-current", "step");
      else step.removeAttribute("aria-current");
    });
  }

  async function loadSnapshots() {
    if (savedMetadata) return savedMetadata;
    const file = await fetch("pa111-metadata.json?v=1");
    if (!file.ok) throw new Error("Sample data unavailable");
    savedMetadata = await file.json();
    return savedMetadata;
  }

  function updateRequestAvailability() {
    const sent = pendingResponse !== null || completedSteps > 0;
    const disabled = running || sent;
    requestButton.disabled = disabled;
    requestLanguage.disabled = disabled;
    requestButton.textContent = sent ? "GET-päring tehtud" : "Saada GET-päring";
  }

  async function sendGet() {
    if (requestButton.disabled || flowDialog.open) return;
    const language = requestLanguage.value;
    running = true;
    updateRequestAvailability();
    flowClose.disabled = true;
    flowClose.textContent = "Päring on töötlemisel";
    requestError.hidden = true;
    $("#flowDialogResult").textContent = "";
    const animation = new AbortController();
    flowDialog.showModal();

    try {
      const [metadata] = await Promise.all([
        loadSnapshots(),
        window.playRequestFlow(flowStage, flowStatus, {
          method: "GET",
          sending: "Brauser saadab GET-päringu",
          processing: "API loeb tabeli PA111 metaandmeid",
          returning: "API saadab JSON-vastuse brauserile",
          arrived: "Brauser sai vastuse",
          signal: animation.signal
        })
      ]);
      pendingResponse = { address: endpoint(language), body: metadata[language] };
      flowStatus.textContent = "200 OK";
      $("#flowDialogResult").textContent = "Näidisvastus sisaldab tabeli PA111 pealkirja ja muutujaid.";
      flowClose.textContent = "Vaata JSON-vastust";
      flowClose.disabled = false;
      flowClose.focus();
    } catch {
      animation.abort();
      delete flowStage.dataset.flowPhase;
      flowDialog.close();
      requestError.textContent = "Salvestatud näidisvastust ei õnnestunud laadida. Proovi päringut uuesti.";
      requestError.hidden = false;
    } finally {
      running = false;
      updateRequestAvailability();
    }
  }

  function renderJson() {
    const variable = response.body.variables.find(item => item.code === responsePart.value);
    responseOutput.textContent = JSON.stringify(variable ?? response.body, null, 2);
    $("#responseFile").textContent = variable ? variable.code + " · JSON-i väljavõte" : "metaandmed.json";
    responseOutput.scrollTop = 0;
    responseOutput.scrollLeft = 0;
  }

  function revealResponse() {
    if (!pendingResponse) return;
    response = pendingResponse;
    pendingResponse = null;
    $("#responsePath").textContent = new URL(response.address).pathname;
    $("#liveResponse").href = response.address;
    responsePart.value = "";
    renderJson();
    stageCard.hidden = false;
    $(".lab-grid").classList.remove("result-pending");
    renderSelectionChoices();
    readingSection.hidden = false;
    completedSteps = 1;
    updateRequestAvailability();
    updateProgress();
    $("#responseTitle").focus({ preventScroll: true });
    stageCard.scrollIntoView({ block: "nearest" });
  }

  function selectedPeriods() {
    return $$("#periodOptions input:checked").map(input => input.value);
  }

  function fillSelect(select, variable, prompt) {
    const placeholder = new Option(prompt, "", true, true);
    placeholder.disabled = true;
    const options = variable.values.map((value, index) => {
      return new Option(variable.valueTexts[index] + " · " + value, value);
    });
    select.replaceChildren(placeholder, ...options);
  }

  function renderSelectionChoices() {
    const [indicator, activity, period] = ["Näitaja", "Tegevusala", "Vaatlusperiood"].map(code =>
      response.body.variables.find(variable => variable.code === code)
    );
    fillSelect(indicatorSelect, indicator, "Vali näitaja");
    fillSelect(activitySelect, activity, "Vali tegevusala");

    const years = new Map();
    period.values.forEach((code, index) => {
      const year = code.slice(0, 4);
      if (!years.has(year)) years.set(year, []);
      years.get(year).push({ code, name: period.valueTexts[index] });
    });
    const groups = [...years].map(([year, periods]) => {
      const group = document.createElement("div");
      group.className = "period-year";
      const heading = document.createElement("b");
      heading.textContent = year;
      const grid = document.createElement("div");
      grid.className = "period-year-grid";

      periods.forEach(({ code, name }) => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = code;
        input.setAttribute("aria-label", name);
        const text = document.createElement("span");
        text.className = "period-label";
        text.textContent = name.replace(year + " ", "").replace("kvartal", "kv");
        const mark = document.createElement("i");
        mark.className = "period-checkmark";
        mark.setAttribute("aria-hidden", "true");
        mark.textContent = "✓";
        text.append(mark);
        label.append(input, text);
        grid.append(label);
      });

      group.append(heading, grid);
      return group;
    });
    $("#periodOptions").replaceChildren(...groups);
    $("#selectionCounts").textContent = indicator.values.length + " näitajat · " + activity.values.length
      + " tegevusala · " + period.values.length + " vaatlusperioodi";
    updateSelectionSummary();
  }

  function updateSelectionSummary() {
    const periods = selectedPeriods();
    const indicators = indicatorSelect.value ? 1 : 0;
    const activities = activitySelect.value ? 1 : 0;
    const total = indicators * activities * periods.length;
    clearPeriods.disabled = periods.length === 0;
    $("#selectedIndicatorCode").textContent = indicatorSelect.value || "Valik puudub";
    $("#selectedActivityCode").textContent = activitySelect.value || "Valik puudub";
    $("#selectedPeriodCodes").textContent = periods.length ? periods.join(", ") : "Valik puudub";
    $("#selectionMath").textContent = [indicators, activities, periods.length].join(" × ");
    $("#valueCount").textContent = "= " + total + (total === 1 ? " väärtus" : " väärtust");
  }

  function clearSelectionFeedback() {
    for (const field of [indicatorSelect, activitySelect, periodField]) field.removeAttribute("aria-invalid");
    readingFeedback.hidden = true;
    nextSelectionTask.hidden = true;
  }

  function renderSelectionTask() {
    clearSelectionFeedback();
    const task = selectionTasks[selectionTaskIndex];
    $("#selectionTask").hidden = !task;
    $("#selectionActions").hidden = !task;
    $("#selectionComplete").hidden = Boolean(task);
    if (!task) return;
    readingForm.reset();
    updateSelectionSummary();
    $("#selectionTaskCount").textContent = "Ülesanne " + (selectionTaskIndex + 1) + " / " + selectionTasks.length;
    $("#selectionTaskPrompt").textContent = task.prompt;
  }

  function describePeriods(codes) {
    return listFormat.format(codes.map(code => (
      code.slice(0, 4) + ". aasta " + quarters[Number(code.at(-1)) - 1] + " kvartal"
    )));
  }

  function checkSelection(event) {
    event.preventDefault();
    const task = selectionTasks[selectionTaskIndex];
    if (!response || !task) return;
    const periods = selectedPeriods();
    const missingPeriods = task.periods.filter(code => !periods.includes(code));
    const extraPeriods = periods.filter(code => !task.periods.includes(code));
    periodField.setAttribute("aria-invalid", String(Boolean(missingPeriods.length || extraPeriods.length)));
    const checks = [
      { field: indicatorSelect, name: "näitaja", label: "näitajat", correct: indicatorSelect.value === task.indicator },
      { field: activitySelect, name: "tegevusala", label: "tegevusala", correct: activitySelect.value === task.activity }
    ];
    checks.forEach(({ field, correct }) => field.setAttribute("aria-invalid", String(!correct)));

    const hints = [];
    const missingFields = checks.filter(check => !check.field.value).map(check => check.name);
    const fields = checks.filter(check => check.field.value && !check.correct).map(check => check.label);
    if (missingFields.length) hints.push("Vali " + listFormat.format(missingFields) + ".");
    if (fields.length) hints.push("Kontrolli uuesti " + listFormat.format(fields) + ".");
    if (missingPeriods.length) hints.push("Lisa " + describePeriods(missingPeriods) + ".");
    if (extraPeriods.length) hints.push("Eemalda " + describePeriods(extraPeriods) + ".");
    readingFeedback.hidden = false;
    if (hints.length) {
      readingFeedback.className = "feedback error";
      readingFeedback.textContent = hints.join(" ");
      nextSelectionTask.hidden = true;
      return;
    }
    if (selectionTaskIndex + 1 < selectionTasks.length) {
      readingFeedback.className = "feedback success";
      readingFeedback.textContent = "Valitud näitaja, tegevusala ja perioodid vastavad ülesandele.";
      nextSelectionTask.hidden = false;
      return;
    }
    selectionTaskIndex++;
    renderSelectionTask();
    quizSection.hidden = false;
    completedSteps = 2;
    updateProgress();
    renderQuestion();
    $("#practiceTitle").focus();
  }

  function renderQuestion() {
    const question = quiz[quizIndex];
    answered = false;
    $("#quizCount").textContent = "Küsimus " + (quizIndex + 1) + " / " + quiz.length;
    $("#quizPrompt").textContent = question.prompt;
    const excerpt = $("#quizExcerpt");
    excerpt.textContent = question.excerpt ?? "";
    excerpt.hidden = !question.excerpt;
    quizFeedback.hidden = true;
    quizNext.hidden = true;
    quizOptions.replaceChildren(...question.options.map((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.answer = String(index);
      button.textContent = option;
      return button;
    }));
  }

  function chooseAnswer(event) {
    const button = event.target.closest("[data-answer]");
    if (!button || answered || completedSteps !== 2) return;
    const question = quiz[quizIndex];
    const correct = Number(button.dataset.answer) === question.correct;
    answered = true;
    if (correct) quizScore++;
    [...quizOptions.children].forEach((option, index) => {
      option.disabled = true;
      option.classList.toggle("correct", index === question.correct);
    });
    if (!correct) button.classList.add("wrong");
    quizFeedback.className = correct ? "feedback success" : "feedback error";
    quizFeedback.textContent = (correct ? "Õige vastus. " : "Õige vastus on „" + question.options[question.correct] + "”. ") + question.explanation;
    quizFeedback.hidden = false;
    quizNext.textContent = quizIndex + 1 === quiz.length ? "Lõpeta lühitest" : "Järgmine küsimus";
    quizNext.hidden = false;
    quizNext.focus({ preventScroll: true });
  }

  function nextQuestion() {
    if (!answered || completedSteps !== 2) return;
    quizIndex++;
    if (quizIndex < quiz.length) {
      renderQuestion();
      $("#quizPrompt").focus();
      return;
    }
    completedSteps = 3;
    updateProgress();
    $("#quizQuestion").hidden = true;
    $("#quizSummary").hidden = false;
    $("#quizScore").textContent = "Lühitest on lõpetatud. Õigeid vastuseid " + quizScore + " / " + quiz.length + ".";
    $("#quizScore").focus();
  }

  function reset() {
    response = null;
    pendingResponse = null;
    completedSteps = 0;
    selectionTaskIndex = 0;
    quizIndex = 0;
    quizScore = 0;
    answered = false;
    requestLanguage.value = "et";
    responsePart.value = "";
    responseOutput.textContent = "";
    stageCard.hidden = true;
    $(".lab-grid").classList.add("result-pending");
    readingSection.hidden = true;
    renderSelectionTask();
    quizSection.hidden = true;
    $("#quizQuestion").hidden = false;
    $("#quizSummary").hidden = true;
    updateRequest();
    updateRequestAvailability();
    updateProgress();
    window.scrollTo({ top: 0 });
  }

  function syncHeight() {
    if (window.self === window.top && !embedded) return;
    const height = Math.ceil(document.documentElement.scrollHeight);
    window.parent.postMessage({ type: "simfluence:resize", height }, "*");
    window.parent.postMessage({ type: "resize", height }, "*");
  }

  requestLanguage.addEventListener("change", updateRequest);
  requestButton.addEventListener("click", sendGet);
  flowClose.addEventListener("click", () => flowDialog.close());
  flowDialog.addEventListener("cancel", event => {
    if (running) event.preventDefault();
  });
  flowDialog.addEventListener("close", revealResponse);
  responsePart.addEventListener("change", renderJson);
  readingForm.addEventListener("submit", checkSelection);
  readingForm.addEventListener("change", () => {
    updateSelectionSummary();
    clearSelectionFeedback();
  });
  clearPeriods.addEventListener("click", () => {
    $$("#periodOptions input:checked").forEach(input => { input.checked = false; });
    updateSelectionSummary();
    clearSelectionFeedback();
  });
  nextSelectionTask.addEventListener("click", () => {
    if (nextSelectionTask.hidden) return;
    selectionTaskIndex++;
    renderSelectionTask();
    $("#selectionTaskPrompt").focus();
  });
  renderSelectionTask();
  quizOptions.addEventListener("click", chooseAnswer);
  quizNext.addEventListener("click", nextQuestion);
  $("#resetButton").addEventListener("click", reset);

  const params = new URLSearchParams(location.search);
  const embedded = params.get("embed") === "1" || params.get("embedMode") === "1";
  if (embedded) document.body.classList.add("embed-mode");
  if ("ResizeObserver" in window) new ResizeObserver(syncHeight).observe(document.body);
  window.addEventListener("message", event => {
    if (event.data?.type === "simfluence:measure" || event.data?.type === "measure") syncHeight();
  });
})();
