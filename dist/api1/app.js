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
      prompt: "Sind huvitab kõigi tegevusalade keskmine brutokuupalk 2024., 2025. ja 2026. aasta II kvartalis. Milline andmevalik aitaks need arvud kätte saada?",
      indicator: "GR_W_AVG",
      activity: "TOTAL",
      periods: ["2024Q2", "2025Q2", "2026Q2"]
    },
    {
      prompt: "Kui sind huvitab brutokuupalga mediaan hariduses 2025. ja 2026. aasta II kvartalis, millise andmevaliku teeksid?",
      indicator: "GR_W_D5",
      activity: "P",
      periods: ["2025Q2", "2026Q2"]
    },
    {
      prompt: "Kuidas paneksid kokku valiku, et näha töötajate arvu ehituses 2025. aasta kõigis neljas kvartalis?",
      indicator: "NR_EMPL",
      activity: "F",
      periods: ["2025Q1", "2025Q2", "2025Q3", "2025Q4"]
    }
  ];
  const quiz = [
    {
      prompt: "Mida saad tabeli PA111 kohta teada sellest GET-vastusest?",
      options: ["Tabeli muutujad ja lubatud valikud", "Kõigi tegevusalade kvartalipalgad", "Ainult tabeli pealkiri ja andmete uuendamise aeg"],
      correct: 0,
      explanation: "Selle päringuga saad kätte tabeli kirjelduse. Koodid ja nimetused aitavad sul valida, milliseid andmeid tabelist hiljem küsida."
    },
    {
      prompt: "Päringu järel näed olekukoodi 200 OK. Mida see sulle ütleb?",
      options: ["Kõik tabeli arvud on ajakohased", "Server töötles päringu edukalt", "Tabelis on 200 kirjet"],
      correct: 1,
      explanation: "Päring õnnestus. Et teada saada, mis päringuga tagasi tuli, saad vaadata JSON-vastust."
    },
    {
      prompt: "Proovid aadressiga /api/v1/et/stat/PA11 ja saad vastuseks 404 Not Found. Kust otsiksid kõigepealt põhjust?",
      options: ["Kas valitud kvartalis on palgaandmeid", "Kas vastuse keele tähis peaks olema en", "Kas aadressis on õige tabeli tunnus"],
      correct: 2,
      explanation: "404 annab vihje, et server ei leidnud sellelt aadressilt küsitud tabelit. Siin jäi aadressis tabeli tunnusest PA111 viimane number puudu."
    },
    {
      prompt: "Tahad saada sama tabeli kirjeldust inglise keeles ja ikka JSON-vormingus. Mida muudaksid päringus?",
      options: [
        "Aadressis asendan et tähisega en. Päis Accept: application/json jääb samaks.",
        "Aadress jääb samaks ja päiseks saab Accept: en.",
        "Aadress ja päis jäävad samaks. Päringukehasse lisatakse language: en."
      ],
      correct: 0,
      explanation: "Siin saad keelt muuta aadressis. Tähis et annab eestikeelse ja en ingliskeelse vastuse. Päis Accept: application/json küsib mõlemal juhul sama vormingut."
    },
    {
      prompt: "Sul on JSON-vastus ees ja tahad näha, milliseid tegevusalasid saad valida. Kust neid otsiksid?",
      options: [
        "Väljalt title, mis sisaldab tabeli pealkirja ja tegevusalade koode.",
        "Muutuja Näitaja väljadelt values ja valueTexts.",
        "Massiivi variables objektist, mille välja code väärtus on Tegevusala."
      ],
      correct: 2,
      explanation: "Loendis variables on iga muutuja eraldi. Kui jõuad muutujani Tegevusala, leiad sealt nii tegevusalade koodid kui ka nimetused."
    },
    {
      prompt: "Otsid ehituse koodi. Milline kood käib selles väljavõttes ehituse kohta?",
      excerpt: `{
  "code": "Tegevusala",
  "values": ["C", "F", "P"],
  "valueTexts": ["Töötlev tööstus", "Ehitus", "Haridus"]
}`,
      options: ["C", "F", "P"],
      correct: 1,
      explanation: "„Ehitus“ on nimetuste loendis teisel kohal. Koodide loendis on samal kohal F."
    },
    {
      prompt: "Valisid näitaja GR_W_AVG_SM ja perioodiks 2025. aasta II kvartali. Mida saad selle näitaja nimetuse põhjal tulemuse kohta öelda?",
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
      explanation: "Nimetuse lõpus olev protsendimärk annab sulle ühiku. „Eelmise aasta sama periood“ viib aga 2024. aasta II kvartalini."
    },
    {
      prompt: "Näidisvastusest leiad perioodikoodid 2026Q1 ja 2026Q2. 2026Q3 seal ei ole. Mida saad sellest järeldada?",
      options: [
        "Tabeli värskeimates metaandmetes puudub 2026Q3 kindlasti ka praegu.",
        "Tabelis on 2026. aasta III kvartali palgaväärtus 0 eurot.",
        "Siin saan valida 2026Q1 ja 2026Q2. Kui mind huvitavad uuemad perioodid, saan vaadata Statistikaameti praegust vastust."
      ],
      correct: 2,
      explanation: "Loend values näitab, millised perioodid olid näidisvastuse salvestamise ajal valikus. Vahepeal võis Statistikaamet uusi perioode lisada."
    },
    {
      prompt: "Tahad teada töötleva tööstuse keskmist brutokuupalka 2025. aasta IV kvartalis. Milliseid koode kasutaksid?",
      options: ["GR_W_D5 · C · 2025Q4", "GR_W_AVG · C · 2025Q4", "GR_W_AVG · F · 2025Q4", "GR_W_AVG · C · 2025Q3"],
      correct: 1,
      explanation: "Näitaja juurest leiad keskmise brutokuupalga koodi GR_W_AVG. Tegevusala on C ehk töötlev tööstus. 2025. aasta IV kvartali kood on 2025Q4."
    },
    {
      prompt: "Oletame, et tahad võrrelda hariduse ja ehituse töötajate arvu 2025. aasta I ja II kvartalis. Mitmest tabelilahtrist need arvud tuleksid?",
      options: [
        "Neljale lahtrile. Kummalgi tegevusalal on üks lahter kummagi kvartali kohta.",
        "Kahele lahtrile. Kummalgi tegevusalal on üks lahter mõlema kvartali peale kokku.",
        "Ühele lahtrile. Töötajate arv liidetakse mõlema tegevusala ja kvartali peale kokku."
      ],
      correct: 0,
      explanation: "Kummagi tegevusala kohta saad ühe arvu kummastki kvartalist. Nii tuleb ühe näitaja, kahe tegevusala ja kahe kvartali peale kokku neli lahtrit."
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
    $("#progressText").textContent = done ? "Kõik sammud tehtud" : stepTitles[completedSteps];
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
    requestButton.textContent = sent ? "GET-vastus käes" : "Saadan GET-päringu";
  }

  async function sendGet() {
    if (requestButton.disabled || flowDialog.open) return;
    const language = requestLanguage.value;
    running = true;
    updateRequestAvailability();
    flowClose.disabled = true;
    flowClose.textContent = "Vastus on veel teel";
    requestError.hidden = true;
    $("#flowDialogResult").textContent = "";
    const animation = new AbortController();
    flowDialog.showModal();

    try {
      const [metadata] = await Promise.all([
        loadSnapshots(),
        window.playRequestFlow(flowStage, flowStatus, {
          method: "GET",
          sending: "Päring läheb brauserist teele",
          processing: "API otsib tabeli PA111 kirjeldust",
          returning: "JSON-vastus liigub brauserisse tagasi",
          arrived: "Vastus on kohal",
          signal: animation.signal
        })
      ]);
      pendingResponse = { address: endpoint(language), body: metadata[language] };
      flowStatus.textContent = "200 OK";
      $("#flowDialogResult").textContent = "Nüüd saad JSON-ist vaadata, millised valikud tabelis olemas on.";
      flowClose.textContent = "JSON-vastuse juurde";
      flowClose.disabled = false;
      flowClose.focus();
    } catch {
      animation.abort();
      delete flowStage.dataset.flowPhase;
      flowDialog.close();
      requestError.textContent = "Näidisvastus jäi seekord laadimata. Sama päringut saad uuesti proovida.";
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
    fillSelect(indicatorSelect, indicator, "Veel valimata");
    fillSelect(activitySelect, activity, "Veel valimata");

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
    if (missingFields.length) hints.push("Veel on valimata " + listFormat.format(missingFields) + ".");
    if (fields.length) hints.push("Ülesandes on mõeldud teist " + listFormat.format(fields) + ".");
    if (missingPeriods.length) hints.push(describePeriods(missingPeriods) + " on veel valikust puudu.");
    if (extraPeriods.length) hints.push("Valikusse on sattunud ka " + describePeriods(extraPeriods) + ", mida siin ei küsita.");
    readingFeedback.hidden = false;
    if (hints.length) {
      readingFeedback.className = "feedback error";
      readingFeedback.textContent = hints.join(" ");
      nextSelectionTask.hidden = true;
      return;
    }
    if (selectionTaskIndex + 1 < selectionTasks.length) {
      readingFeedback.className = "feedback success";
      readingFeedback.textContent = "Sinu näitaja, tegevusala ja perioodid klapivad ülesandega.";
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
    const expected = question.options[question.correct].replace(/\.$/, "");
    quizFeedback.textContent = (correct ? "Jah. " : "Siin sobib vastus „" + expected + "“. ") + question.explanation;
    quizFeedback.hidden = false;
    quizNext.textContent = quizIndex + 1 === quiz.length ? "Minu tulemus" : "Järgmine küsimus";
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
    $("#quizScore").textContent = "Vastasid õigesti " + quizScore + " küsimusele " + quiz.length + "-st.";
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
