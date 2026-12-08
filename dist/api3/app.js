(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const TOTAL_STEPS = 4;
  const GEMINI_ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/interactions";
  const GEMINI_MODEL = "gemini-3.6-flash";

  const metadataSample = `{
  "title": "PA111: Keskmine brutokuupalk",
  "variables": [
    { "code": "Näitaja", "values": ["GR_W_AVG", "..."] },
    { "code": "Tegevusala", "values": ["TOTAL", "..."] },
    { "code": "Vaatlusperiood", "values": ["2024Q2", "2025Q2", "2026Q2", "..."] }
  ]
}`;

  const metadataOptions = {
    indicators: [
      ["GR_W_AVG", "Keskmine brutokuupalk, eurot"],
      ["NR_EMPL", "Töötajate arv"],
      ["GR_W_D1", "Brutokuupalga I detsiil, eurot"],
      ["GR_W_D2", "Brutokuupalga II detsiil, eurot"],
      ["GR_W_D3", "Brutokuupalga III detsiil, eurot"],
      ["GR_W_D4", "Brutokuupalga IV detsiil, eurot"],
      ["GR_W_D5", "Brutokuupalga mediaan (V detsiil), eurot"],
      ["GR_W_D6", "Brutokuupalga VI detsiil, eurot"],
      ["GR_W_D7", "Brutokuupalga VII detsiil, eurot"],
      ["GR_W_D8", "Brutokuupalga VIII detsiil, eurot"],
      ["GR_W_D9", "Brutokuupalga IX detsiil, eurot"],
      ["GR_W_AVG_SM", "Keskmise brutokuupalga muutus võrreldes eelmise aasta sama perioodiga, %"]
    ],
    activities: [
      ["TOTAL", "Kokku – kõik tegevusalad"],
      ["A", "Põllumajandus, metsamajandus ja kalapüük"],
      ["B", "Mäetööstus"],
      ["C", "Töötlev tööstus"],
      ["D", "Elektrienergia, gaasi, auru ja konditsioneeritud õhuga varustamine"],
      ["E", "Veevarustus; kanalisatsioon; jäätme- ja saastekäitlus"],
      ["F", "Ehitus"],
      ["G", "Hulgi- ja jaekaubandus; mootorsõidukite ja mootorrataste remont"],
      ["H", "Veondus ja laondus"],
      ["I", "Majutus ja toitlustus"],
      ["J", "Info ja side"],
      ["K", "Finants- ja kindlustustegevus"],
      ["L", "Kinnisvaraalane tegevus"],
      ["M", "Kutse-, teadus- ja tehnikaalane tegevus"],
      ["N", "Haldus- ja abitegevused"],
      ["O", "Avalik haldus ja riigikaitse; kohustuslik sotsiaalkindlustus"],
      ["P", "Haridus"],
      ["Q", "Tervishoid ja sotsiaalhoolekanne"],
      ["R", "Kunst, meelelahutus ja vaba aeg"],
      ["S", "Muud teenindavad tegevused"]
    ],
    periods: [
      ["2021Q1", "I kv"], ["2021Q2", "II kv"], ["2021Q3", "III kv"], ["2021Q4", "IV kv"],
      ["2022Q1", "I kv"], ["2022Q2", "II kv"], ["2022Q3", "III kv"], ["2022Q4", "IV kv"],
      ["2023Q1", "I kv"], ["2023Q2", "II kv"], ["2023Q3", "III kv"], ["2023Q4", "IV kv"],
      ["2024Q1", "I kv"], ["2024Q2", "II kv"], ["2024Q3", "III kv"], ["2024Q4", "IV kv"],
      ["2025Q1", "I kv"], ["2025Q2", "II kv"], ["2025Q3", "III kv"], ["2025Q4", "IV kv"],
      ["2026Q1", "I kv"], ["2026Q2", "II kv"]
    ]
  };
  const defaultPeriods = new Set(["2024Q2", "2025Q2", "2026Q2"]);
  const officialWages = Object.freeze({ "2024Q2": 2007, "2025Q2": 2126, "2026Q2": 2243 });

  const runLabels = [
    "Saadan GET-päringu",
    "Kinnitan andmevaliku",
    "Saadan Statistikaameti päringu (POST)",
    "Proovin Gemini näidispäringut"
  ];
  const completedLabels = [
    "Tabeli kirjeldus on avatud",
    "Andmevalik on kinnitatud",
    "Statistikaameti vastus on avatud",
    "Mudeli näidisvastus on avatud"
  ];

  let currentStep = 1;
  let completed = 0;
  let running = false;
  let selectedData = null;
  const els = {
    progressValue: $("#progressValue"),
    progressText: $("#progressText"),
    progressBar: $("#progressBar"),
    completedCount: $("#completedCount"),
    labGrid: $(".lab-grid"),
    stageTitle: $("#stageTitle"),
    stageCard: $("#stageCard"),
    statusChip: $("#statusChip"),
    statusText: $("#statusText"),
    responseContext: $("#responseContext"),
    responseContextLabel: $("#responseContextLabel"),
    responseContextText: $("#responseContextText"),
    consoleOutput: $("#consoleOutput"),
    consoleBadge: $("#consoleBadge"),
    terminalTitle: $("#terminalTitle"),
    currentStepLabel: $("#currentStepLabel"),
    prevLesson: $("#prevLesson"),
    nextLesson: $("#nextLesson"),
    flowMap: $("#flowMap"),
    flowPackage: $("#flowPackage"),
    flowApi: $("#flowApi"),
    flowMethodLabel: $("#flowMethodLabel"),
    flowApiRole: $("#flowApiRole"),
    flowApiName: $("#flowApiName"),
    postResponseOutput: $("#postResponseOutput"),
    dataSummary: $("#dataSummary"),
    dataSourceNote: $("#dataSourceNote"),
    dataTableCaption: $("#dataTableCaption"),
    dataRows: $("#dataRows"),
    dataComparison: $("#dataComparison"),
    modelInputPreview: $("#modelInputPreview"),
    modelResult: $("#modelResult"),
    modelAnswer: $("#modelAnswer"),
    selectionFields: $("#selectionFields"),
    indicatorSelect: $("#indicatorSelect"),
    activitySelect: $("#activitySelect"),
    periodOptions: $("#periodOptions"),
    selectionMath: $("#selectionMath"),
    valueCount: $("#valueCount"),
    selectionFeedback: $("#selectionFeedback"),
    selectionAction: $("#selectionAction"),
    modelGuide: $("#modelGuide"),
    sequenceExercise: $("#sequenceExercise"),
    practiceSuite: $("#practiceSuite"),
    flowDialog: $("#flowDialog"),
    dialogFlowStage: $("#dialogFlowStage"),
    dialogFlowStatus: $("#dialogFlowStatus"),
    flowDialogResult: $("#flowDialogResult"),
    flowDialogClose: $("#flowDialogClose"),
    dialogApiName: $("#dialogApiName"),
    dialogServiceIcon: $("#dialogServiceIcon"),
    dialogServiceRole: $("#dialogServiceRole"),
    dialogServiceName: $("#dialogServiceName"),
    dialogServiceAction: $("#dialogServiceAction")
  };

  function syncHeight() {
    const params = new URLSearchParams(location.search);
    if (window.self === window.top && params.get("embed") !== "1" && params.get("embedMode") !== "1") return;
    const height = Math.ceil(document.documentElement.scrollHeight);
    window.parent.postMessage({ type: "simfluence:resize", height }, "*");
    window.parent.postMessage({ type: "resize", height }, "*");
  }

  function setResultPanelVisible(visible) {
    els.stageCard.hidden = !visible;
    els.labGrid.classList.toggle("result-pending", !visible);
    syncHeight();
  }

  function alignResponseWithLesson(step) {
    const desktop = window.matchMedia("(min-width: 1001px)").matches;
    const lesson = $(`[data-lesson="${step}"]`);
    const target = desktop && lesson ? lesson : els.stageCard;
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function setResponseContext(label, message, kind = "neutral") {
    els.responseContextLabel.textContent = label;
    els.responseContextText.textContent = message;
    els.responseContext.className = `response-context ${kind}`;
  }

  function populateSelectionOptions() {
    const fillSelect = (select, options) => {
      select.replaceChildren(...options.map(([value, label]) => {
        const option = document.createElement("option");
        option.value = value;
        option.textContent = `${label} · ${value}`;
        return option;
      }));
    };
    fillSelect(els.indicatorSelect, metadataOptions.indicators);
    fillSelect(els.activitySelect, metadataOptions.activities);

    const years = new Map();
    metadataOptions.periods.forEach(([value, label]) => {
      const year = value.slice(0, 4);
      if (!years.has(year)) years.set(year, []);
      years.get(year).push([value, label]);
    });
    els.periodOptions.replaceChildren(...[...years].map(([year, periods]) => {
      const group = document.createElement("div");
      group.className = "period-year";
      const heading = document.createElement("b");
      heading.textContent = year;
      const grid = document.createElement("div");
      grid.className = "period-year-grid";
      periods.forEach(([value, label]) => {
        const item = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = value;
        input.checked = defaultPeriods.has(value);
        const text = document.createElement("span");
        text.className = "period-label";
        text.textContent = label;
        item.append(input, text);
        grid.append(item);
      });
      group.append(heading, grid);
      return group;
    }));
  }

  function selectedPeriods() {
    return $$("input[type='checkbox']:checked", els.periodOptions).map((input) => input.value);
  }

  function requestBody() {
    return {
      query: [
        { code: "Näitaja", selection: { filter: "item", values: [els.indicatorSelect.value] } },
        { code: "Tegevusala", selection: { filter: "item", values: [els.activitySelect.value] } },
        { code: "Vaatlusperiood", selection: { filter: "item", values: selectedPeriods() } }
      ],
      response: { format: "json-stat2" }
    };
  }

  function fullPostRequest() {
    return [
      "POST https://andmed.stat.ee/api/v1/et/stat/PA111",
      "Content-Type: application/json",
      "Accept: application/json",
      "",
      JSON.stringify(requestBody(), null, 2)
    ].join("\n");
  }

  function updateRequestPreview() {
    const count = selectedPeriods().length;
    els.selectionMath.textContent = `1 × 1 × ${count}`;
    els.valueCount.textContent = `= ${count} ${count === 1 ? "väärtus" : "väärtust"}`;
    $("#code2").textContent = fullPostRequest();
    els.selectionFeedback.className = `selection-feedback ${count ? "" : "error"}`.trim();
    els.selectionFeedback.textContent = count ? "" : "Vaatlusperiood on veel valimata. Päringu jaoks piisab ka ühest kvartalist.";
    syncHeight();
  }

  function indicatorUnit() {
    if (els.indicatorSelect.value === "NR_EMPL") return "töötajat";
    if (els.indicatorSelect.value === "GR_W_AVG_SM") return "%";
    return "€";
  }

  function simulatedValue(period) {
    const indicator = els.indicatorSelect.value;
    if (indicator === "GR_W_AVG" && els.activitySelect.value === "TOTAL" && Object.hasOwn(officialWages, period)) {
      return officialWages[period];
    }
    const activityIndex = metadataOptions.activities.findIndex(([code]) => code === els.activitySelect.value);
    const year = Number(period.slice(0, 4));
    const quarter = Number(period.slice(-1));
    const timeIndex = (year - 2024) * 4 + quarter - 2;
    if (indicator === "NR_EMPL") return 100000 + timeIndex * 700 + activityIndex * 1200;
    if (indicator === "GR_W_AVG_SM") return Number((5.2 + timeIndex * 0.08 - activityIndex * 0.05).toFixed(1));
    const wageBase = {
      GR_W_AVG: 2007, GR_W_D1: 1150, GR_W_D2: 1320, GR_W_D3: 1490, GR_W_D4: 1660,
      GR_W_D5: 1840, GR_W_D6: 2030, GR_W_D7: 2260, GR_W_D8: 2570, GR_W_D9: 3100
    }[indicator] || 2007;
    return Math.max(1, Math.round(wageBase + timeIndex * 35 + activityIndex * 12));
  }

  function formatValue(value) {
    const [whole, fraction] = String(value).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    return fraction ? `${grouped},${fraction}` : grouped;
  }

  function formatPeriod(period, inSentence = false) {
    const quarters = { Q1: "I", Q2: "II", Q3: "III", Q4: "IV" };
    const year = period.slice(0, 4);
    const quarter = quarters[period.slice(4)];
    return inSentence ? `${year}. aasta ${quarter} kvartalis` : `${year} ${quarter} kv`;
  }

  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  function usesOfficialValues(periods) {
    return els.indicatorSelect.value === "GR_W_AVG"
      && els.activitySelect.value === "TOTAL"
      && periods.every((period) => Object.hasOwn(officialWages, period));
  }

  function linkedPostResponse(data, { indicator, activity, unit, periods, values }) {
    let insideValues = false;
    let valueIndex = 0;

    return JSON.stringify(data, null, 2).split("\n").map((line) => {
      const trimmed = line.trim();
      if (trimmed === '"value": [') {
        insideValues = true;
        return escapeHtml(line);
      }
      if (insideValues && /^\],?$/.test(trimmed)) {
        insideValues = false;
        return escapeHtml(line);
      }
      if (insideValues) {
        const valueMatch = line.match(/^(\s*)(-?\d+(?:\.\d+)?)(,?)$/);
        if (valueMatch) {
          const index = valueIndex++;
          const hint = `${formatValue(values[index])} ${unit} · ${indicator} · ${activity} · ${periods[index]}`;
          return `${escapeHtml(valueMatch[1])}<span class="response-value" tabindex="0" data-result-index="${index}" title="${escapeHtml(hint)}" aria-label="${escapeHtml(hint)}">${escapeHtml(valueMatch[2])}</span>${valueMatch[3]}`;
        }
      }

      const codeMatch = line.match(/^(\s*)"([^"]+)"(,?)$/);
      if (codeMatch) {
        const code = codeMatch[2];
        const periodIndex = periods.indexOf(code);
        if (code === indicator || code === activity) {
          return `${escapeHtml(codeMatch[1])}<span class="response-code request-code-shared" title="Päringus valitud kood">&quot;${escapeHtml(code)}&quot;</span>${codeMatch[3]}`;
        }
        if (periodIndex !== -1) {
          return `${escapeHtml(codeMatch[1])}<span class="response-code" data-result-index="${periodIndex}" title="Päringus valitud periood">&quot;${escapeHtml(code)}&quot;</span>${codeMatch[3]}`;
        }
      }
      return escapeHtml(line);
    }).join("\n");
  }

  function toggleResultLinks(index, active) {
    els.postResponseOutput
      .querySelectorAll(`[data-result-index="${index}"], .request-code-shared`)
      .forEach((item) => item.classList.toggle("is-linked", active));
  }

  function captureSelectedData() {
    const periods = selectedPeriods();
    const values = periods.map(simulatedValue);
    const unit = indicatorUnit();
    const first = values[0];
    const last = values.at(-1);
    const hasComparison = periods.length > 1;
    return {
      periods, values, unit,
      indicator: els.indicatorSelect.value,
      indicatorName: els.indicatorSelect.selectedOptions[0].textContent.split(" · ")[0],
      activity: els.activitySelect.value,
      activityName: els.activitySelect.selectedOptions[0].textContent.split(" · ")[0],
      official: usesOfficialValues(periods),
      changeUnit: unit === "%" ? "protsendipunkti" : unit,
      change: hasComparison ? Number((last - first).toFixed(1)) : null,
      relativeChange: hasComparison && unit !== "%" && first !== 0
        ? Number(((last / first - 1) * 100).toFixed(1))
        : null
    };
  }

  function signed(value) {
    return `${value > 0 ? "+" : value < 0 ? "−" : ""}${formatValue(Math.abs(value))}`;
  }

  function formattedChange(data) {
    const relative = data.relativeChange === null ? "" : ` (${signed(data.relativeChange)}%)`;
    return `${signed(data.change)} ${data.changeUnit}${relative}`;
  }

  function renderSelectedData(data) {
    const { periods, values, unit, indicator, activity, official } = data;
    const response = {
      version: "2.0",
      class: "dataset",
      label: "PA111 näidisvastus",
      id: ["Näitaja", "Tegevusala", "Vaatlusperiood"],
      size: [1, 1, periods.length],
      dimension: {
        Näitaja: { category: { index: [indicator] } },
        Tegevusala: { category: { index: [activity] } },
        Vaatlusperiood: { category: { index: periods } }
      },
      value: values
    };
    els.postResponseOutput.innerHTML = `<code>${linkedPostResponse(response, data)}</code>`;
    els.dataSourceNote.textContent = official
      ? "Siin näed Statistikaameti tabeli PA111 palgaväärtusi."
      : "Selle valiku puhul saad arvutust proovida harjutuse jaoks loodud näidisväärtustega.";
    els.dataTableCaption.textContent = `${data.indicatorName}. ${data.activityName}.`;
    const rows = periods.map((period, index) => {
      const row = document.createElement("tr");
      const heading = document.createElement("th");
      heading.scope = "row";
      heading.textContent = formatPeriod(period);
      row.append(heading);
      row.insertCell().textContent = `${formatValue(values[index])} ${unit}`;
      return row;
    });
    els.dataRows.replaceChildren(...rows);
    if (data.change === null) {
      els.dataComparison.textContent = "Praegu näed ühe perioodi arvu. Muutuse arvutamiseks on vaja vähemalt kaht perioodi.";
    } else {
      const firstValue = values[0] < 0 ? `(${formatValue(values[0])})` : formatValue(values[0]);
      const subtraction = `${formatValue(values.at(-1))} − ${firstValue} = ${signed(data.change)} ${data.changeUnit}`;
      const relative = data.relativeChange === null ? "" : ` Võrreldes esimese perioodiga on muutus ${signed(data.relativeChange)}%.`;
      els.dataComparison.textContent = `Harjutuse veebirakendus lahutab viimasest väärtusest esimese. ${subtraction}.${relative}`;
    }
    els.dataSummary.hidden = false;
  }

  function renderModelInput(data) {
    const task = data.change === null
      ? "Kirjelda valitud perioodi väärtust ja selgita, mida oleks vaja ajas muutumise hindamiseks."
      : "Sõnasta kahe lausega ainult etteantud arvudel põhinev järeldus esimese ja viimase perioodi kohta.";
    const source = data.official ? "Statistikaameti tabel PA111" : "Harjutuse näidisandmed";
    const input = {
      ulesanne: task,
      allikas: source,
      naitaja: data.indicatorName,
      tegevusala: data.activityName,
      perioodid: data.periods,
      vaartused: data.values,
      uhik: data.unit,
      muutus: data.change,
      muutuse_uhik: data.changeUnit,
      suhteline_muutus_protsentides: data.relativeChange
    };
    els.modelInputPreview.textContent = JSON.stringify(input, null, 2);
    const requestBody = { model: GEMINI_MODEL, input: JSON.stringify(input), store: false };
    $("#modelRequestPreview").textContent = `POST ${GEMINI_ENDPOINT}\nContent-Type: application/json\n\n${JSON.stringify(requestBody, null, 2)}`;
  }

  function modelResponse(data) {
    const indicator = data.indicatorName.split(", ")[0];
    const activity = data.activity === "TOTAL" ? "kõik tegevusalad" : data.activityName;
    const subject = `${indicator} (${activity})`;
    const first = formatPeriod(data.periods[0], true);
    const firstValue = formatValue(data.values[0]);
    const last = formatPeriod(data.periods.at(-1), true);
    const lastValue = formatValue(data.values.at(-1));
    const text = data.change === null
      ? `${subject} oli ${first} ${firstValue} ${data.unit}. Muutuse hindamiseks on vaja vähemalt kaht perioodi.`
      : `${subject} oli ${first} ${firstValue} ${data.unit} ja ${last} ${lastValue} ${data.unit}. Muutus oli ${formattedChange(data)}.`;
    els.modelAnswer.textContent = text;
    els.modelResult.hidden = false;
    return {
      id: "interaction_demo",
      status: "completed",
      steps: [{ type: "model_output", content: [{ type: "text", text }] }]
    };
  }

  function updateProgress() {
    const labels = ["1. Tabeli kirjeldus", "2. Andmevalik", "3. Andmepäring", "4. Mudeli päring ja vastus", "Kõik sammud tehtud"];
    const percent = Math.round((completed / TOTAL_STEPS) * 100);
    els.progressValue.textContent = `${percent}%`;
    els.progressText.textContent = labels[completed];
    els.progressBar.style.width = `${percent}%`;
    els.completedCount.textContent = completed;
    $$(".step").forEach((step) => {
      const number = Number(step.dataset.step);
      step.classList.toggle("done", number <= completed);
      step.disabled = number > completed + 1;
    });
  }

  function showStep(step, scroll = false) {
    if (step < 1 || step > TOTAL_STEPS || step > completed + 1 || running) return;
    currentStep = step;
    const visibleLesson = step === 3 ? 2 : step;
    $$(".lesson-panel").forEach((panel) => {
      const number = Number(panel.dataset.lesson);
      panel.hidden = number > visibleLesson;
      panel.classList.toggle("active", number === visibleLesson);
      panel.classList.toggle("completed", number <= completed && (number < visibleLesson || number === TOTAL_STEPS));
    });
    if (step === 2) {
      els.selectionAction.dataset.run = "2";
      els.selectionAction.classList.remove("orange");
      els.selectionAction.disabled = completed >= 2;
      els.selectionAction.querySelector("span").textContent = completed >= 2 ? completedLabels[1] : runLabels[1];
    } else if (step === 3) {
      els.selectionAction.dataset.run = "3";
      els.selectionAction.classList.add("orange");
      els.selectionAction.disabled = completed >= 3;
      els.selectionAction.querySelector("span").textContent = completed >= 3 ? completedLabels[2] : runLabels[2];
    }
    $$(".step").forEach((item) => {
      const active = Number(item.dataset.step) === step;
      item.classList.toggle("active", active);
      if (active) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
    });
    els.currentStepLabel.textContent = `SAMM ${step} / ${TOTAL_STEPS}`;
    els.prevLesson.disabled = step === 1;
    els.nextLesson.disabled = step >= completed + 1 || step === TOTAL_STEPS;
    const aiStep = step === 4;
    els.flowMethodLabel.textContent = aiStep ? "POST" : "GET / POST";
    els.flowApiRole.textContent = aiStep ? "AI TEENUS" : "ANDMEALLIKAS";
    els.flowApiName.textContent = aiStep ? "Gemini API" : "PA111 API";
    els.flowPackage.classList.toggle("active", completed >= 1);
    els.flowApi.classList.toggle("active", completed >= 2);
    if (scroll) alignResponseWithLesson(step);
    syncHeight();
  }

  function showResponsePanel(panelId) {
    $$(".workspace-panel").forEach((panel) => { panel.hidden = panel.id !== panelId; });
    els.stageCard.scrollTop = 0;
    els.consoleOutput.scrollTop = 0;
    syncHeight();
  }

  const dialogConfigs = {
    1: {
      method: "GET",
      api: "Statistikaameti API",
      description: "Rakendus küsib Statistikaametilt tabeli PA111 kirjeldust. Vastusest saad teada, milliseid koode andmepäringus kasutada.",
      icon: "PA",
      serviceRole: "Andmeallikas",
      service: "Tabel PA111",
      serviceAction: "Tabeli kirjeldus ja valikud",
      processing: "API otsib tabeli PA111 kirjeldust",
      result: "Nüüd saad tabeli kirjeldusest vaadata, milliseid koode oma andmevalikus kasutada.",
      close: "Tabeli kirjelduse juurde"
    },
    3: {
      method: "POST",
      api: "Statistikaameti API",
      description: "Rakendus saadab Statistikaametile sinu valitud koodid ja saab tagasi neile vastavad arvud.",
      icon: "PA",
      serviceRole: "Andmeallikas",
      service: "Tabel PA111",
      serviceAction: "Valitud andmete allikas",
      processing: "API valib tabelist PA111 küsitud andmed",
      result: "Sinu valitud arvud on käes. Rakendus paneb need perioodide kaupa tabelisse ja arvutab muutuse.",
      close: "Andmete ja arvutuse juurde"
    },
    4: {
      method: "POST",
      api: "Gemini API",
      description: "Rakendus saadab Geminile arvud, arvutatud muutuse ja ülesande. Tagasi tuleb mudeli sõnastatud selgitus.",
      icon: "AI",
      serviceRole: "Vastuse koostaja",
      service: "Keelemudel",
      serviceAction: "Koostab selgituse",
      processing: "Keelemudel koostab vastuse",
      result: "Nüüd saad kõrvutada mudeli sõnastust nende arvudega, mille talle kaasa andsid.",
      close: "Selgituse ja lähteandmete juurde"
    }
  };

  function openFlowDialog(config) {
    $("#flowDialogTitle").textContent = `${config.method}-päringu liikumine`;
    $("#flowDialogDescription").textContent = config.description;
    els.dialogFlowStatus.textContent = `${config.method}-päring on teel`;
    els.flowDialogResult.textContent = "";
    els.flowDialogResult.className = "";
    els.dialogApiName.textContent = config.api;
    els.dialogServiceIcon.textContent = config.icon;
    els.dialogServiceRole.textContent = config.serviceRole;
    els.dialogServiceName.textContent = config.service;
    els.dialogServiceAction.textContent = config.serviceAction;
    els.flowDialogClose.disabled = true;
    els.flowDialogClose.querySelector("span").textContent = "Vastus on veel teel";
    if (!els.flowDialog.open) els.flowDialog.showModal();
  }

  function completeFlowDialog(config) {
    els.dialogFlowStatus.textContent = "200 OK";
    els.flowDialogResult.textContent = config.result;
    els.flowDialogResult.className = "success";
    els.flowDialogClose.querySelector("span").textContent = config.close;
    els.flowDialogClose.disabled = false;
    els.flowDialogClose.focus({ preventScroll: true });
  }

  async function animateFlow(config) {
    els.flowPackage.classList.add("active");
    openFlowDialog(config);
    els.flowMap.classList.add("sending");
    await window.playRequestFlow(els.dialogFlowStage, els.dialogFlowStatus, {
      method: config.method,
      sending: `Rakendus saadab ${config.method}-päringu`,
      processing: config.processing,
      returning: "JSON-vastus liigub rakendusse tagasi",
      arrived: "Vastus on kohal"
    });
    els.flowMap.classList.remove("sending");
    els.flowApi.classList.add("active");
  }

  function setPracticeLocked(locked) {
    [els.sequenceExercise, els.practiceSuite].forEach((section) => {
      section.classList.toggle("locked", locked);
      section.inert = locked;
      if (locked) section.setAttribute("aria-disabled", "true");
      else section.removeAttribute("aria-disabled");
    });
  }

  async function runStep(step) {
    if (running || step !== currentStep || step !== completed + 1) return;
    if ((step === 2 || step === 3) && selectedPeriods().length === 0) {
      els.selectionFeedback.className = "selection-feedback error";
      els.selectionFeedback.textContent = "Vaatlusperiood on veel valimata. Päringu jaoks piisab ka ühest kvartalist.";
      return;
    }
    const button = $(`[data-run="${step}"]`);
    if (step === 2) {
      completed = step;
      updateProgress();
      showStep(3);
      return;
    }
    running = true;
    if (step === 4) els.modelGuide.hidden = true;
    if (step === 1) {
      setResultPanelVisible(true);
      els.stageCard.classList.remove("awaiting-response");
      els.stageCard.removeAttribute("aria-disabled");
    }
    if (step === 3) {
      selectedData = captureSelectedData();
      els.selectionFields.disabled = true;
      els.selectionFeedback.textContent = "Kui tahad proovida teist andmevalikut, saad praktikumi uuesti alustada.";
    }
    button.disabled = true;
    const config = dialogConfigs[step];
    els.statusChip.className = "status-chip running";
    els.statusText.textContent = "Vastus on veel teel";
    await animateFlow(config);
    els.statusChip.className = "status-chip success";
    els.statusText.textContent = "Vastus on kohal";
    els.consoleBadge.textContent = "200 OK";
    els.consoleBadge.className = "success";

    if (step === 1) {
      els.terminalTitle.textContent = "metaandmed.json";
      els.consoleOutput.textContent = metadataSample;
      setResponseContext("GET-VASTUSE VÄLJAVÕTE", "Siit leiad väljal values koodid, millega saad järgmises päringus oma andmevaliku kirja panna.", "metadata");
      showResponsePanel("consolePanel");
    }
    if (step === 3) {
      renderSelectedData(selectedData);
      renderModelInput(selectedData);
      setResponseContext("STATISTIKAAMETI POST-VASTUS", "Otsid arvu juurde õiget kvartalit? Välja value esimene arv käib esimese perioodikoodi kohta, teine teise kohta ja nii edasi.", "data");
      showResponsePanel("jsonPanel");
      els.modelGuide.hidden = false;
    }
    if (step === 4) {
      els.terminalTitle.textContent = "gemini-vastus.json";
      els.consoleOutput.textContent = JSON.stringify(modelResponse(selectedData), null, 2);
      setResponseContext("GEMINI POST-VASTUS", "Kui tahad sama teksti JSON-ist üles leida, tasub vaadata loendit steps. Mudeli selgitus on seal väljal content.", "data");
      showResponsePanel("consolePanel");
      setPracticeLocked(false);
    }

    completed = step;
    button.querySelector("span").textContent = completedLabels[step - 1];
    updateProgress();
    running = false;
    showStep(Math.min(step + 1, TOTAL_STEPS));
    completeFlowDialog(config);
    syncHeight();
  }

  const sequenceCorrectOrder = ["source", "transform", "ai", "output"];
  const sequenceInitialOrder = ["output", "ai", "source", "transform"];
  let draggedSequenceBlock = null;

  function sequenceBlocks() {
    return $$(".sequence-block", $("#sequenceStack"));
  }

  function updateSequenceExercise() {
    const blocks = sequenceBlocks();
    let positionsCorrect = 0;
    let choicesCorrect = 0;

    blocks.forEach((block, index) => {
      const select = $("select", block);
      const positionCorrect = block.dataset.flowKey === sequenceCorrectOrder[index];
      const choiceCorrect = select.value === select.dataset.answer;
      if (positionCorrect) positionsCorrect += 1;
      if (choiceCorrect) choicesCorrect += 1;
      $(".block-order", block).textContent = String(index + 1);
      block.classList.toggle("position-correct", positionCorrect);
      select.classList.toggle("choice-correct", choiceCorrect);
      select.classList.toggle("choice-wrong", Boolean(select.value) && !choiceCorrect);
      const upButton = $('[data-sequence-move="up"]', block);
      const downButton = $('[data-sequence-move="down"]', block);
      upButton.disabled = index === 0;
      downButton.disabled = index === blocks.length - 1;
    });

    const total = sequenceCorrectOrder.length;
    const inOrder = positionsCorrect === total;
    const solved = inOrder && choicesCorrect === total;
    const score = positionsCorrect + choicesCorrect;
    $("#sequenceState").textContent = `${positionsCorrect} / ${total} sammu õiges kohas · ${choicesCorrect} / ${total} tegevust õigesti`;
    $("#sequenceProgress").style.width = `${score / (2 * total) * 100}%`;

    const feedback = $("#sequenceFeedback");
    feedback.hidden = !inOrder;
    feedback.className = `sequence-feedback ${solved ? "complete" : "choices"}`;
    feedback.querySelector("span").textContent = solved ? "✓" : "2";
    feedback.querySelector("b").textContent = solved ? "Said töövoo kokku" : "Sammude järjekord klapib";
    feedback.querySelector("p").textContent = solved
      ? "Palgaarvud tulevad Statistikaametilt, vahe arvutab veebirakendus ja selgituse sõnastab Gemini. Selgitust saad võrrelda arvude ja arvutusega."
      : "Iga ploki küsimus aitab täpsustada, kes selles sammus mida teeb.";
    syncHeight();
  }

  function moveSequenceBlock(block, direction) {
    const stack = $("#sequenceStack");
    if (direction === "up" && block.previousElementSibling) stack.insertBefore(block, block.previousElementSibling);
    if (direction === "down" && block.nextElementSibling) stack.insertBefore(block.nextElementSibling, block);
    updateSequenceExercise();
  }

  function resetSequenceExercise() {
    const stack = $("#sequenceStack");
    const byKey = Object.fromEntries(sequenceBlocks().map((block) => [block.dataset.flowKey, block]));
    sequenceInitialOrder.forEach((key) => stack.append(byKey[key]));
    sequenceBlocks().forEach((block) => {
      $("select", block).value = "";
      block.classList.remove("dragging", "drop-target");
    });
    updateSequenceExercise();
  }

  const quizQuestions = [
    {
      context: "Londoni reisikorraldaja jälgib tööpäeva jooksul kümneid ühistranspordiliine. Kui mitmel liinil on korraga häireid, vajab töötaja nende kohta üht värsket kokkuvõtet. Rakendusel on ligipääs TfL-i ja OpenAI Responses API-le.",
      prompt: "Kuidas saab rakendus kokkuvõtte koostamisel neid kahte API-t kasutada?",
      options: ["Keelemudel tuletab liinide häired varasematest kokkuvõtetest.", "Rakendus saadab mudelile liininumbrid ja palub tal praegused häired ise oletada.", "Rakendus loeb kehtivad häireteated TfL-i API-st ja palub mudelil need kokku võtta.", "Rakendus annab mudelile sõiduplaani ja palub sellest praegused häired välja lugeda."],
      correct: 2,
      hint: "Millisest teenusest tuleb ajakohane info selle kohta, mis liinidel praegu toimub?",
      explanation: "TfL-i API annab liinide oleku ja häirete kirjeldused. Mudel saab neist koostada mustandi, mida töötaja võrdleb algsete teadetega.",
      source: "https://content.tfl.gov.uk/example-api-requests.pdf#page=2"
    },
    {
      context: "Arendustiim tahab igal esmaspäeval automaatset ülevaadet mitme projekti veateadetest. Rakendus küsib GitHubi otsingu API-st kahe viimase täisnädala jooksul suletud veateated. Aruandesse läheb nädalate vahe ja lühike lause muutuse kohta.",
      prompt: "Kuidas saad aruandesse kontrollitava arvutuse ja selgituse?",
      options: ["Rakendus loeb kummagi nädala kirjed kokku ning saadab mudelile mõlemad arvud ja arvutatud vahe.", "Rakendus võrdleb kirjete viimase muutmise kuupäevi ja kasutab neid sulgemiskuupäevadena.", "Rakendus saadab mudelile ainult viimase nädala arvu ja palub selgitada muutust.", "Rakendus liidab mõlema nädala veateated ja palub mudelil kogusummat kirjeldada."],
      correct: 0,
      hint: "Nädalate võrdlemiseks vajad kummagi nädala arvu eraldi.",
      explanation: "GitHubis saab veateateid otsida sulgemiskuupäeva järgi. Kui rakendus arvutab kahe nädala vahe ise, on mudeli kirjutatud lauset lihtne kontrollida.",
      source: "https://docs.github.com/en/search-github/searching-on-github/searching-issues-and-pull-requests#search-by-when-an-issue-or-pull-request-was-closed"
    },
    {
      context: "E-poodi lisandub igal nädalal kümneid ingliskeelseid tootekirjeldusi. Uued ja muudetud kirjeldused tuleb tõlkida soome keelde ning salvestada vastava toote juurde. Rakendus saadab kirjeldused rühmadena DeepL-i tõlke API-le.",
      prompt: "Kuhu paned ühe POST-päringu JSON-is kirjeldused ja sihtkeele?",
      options: ["Kirjeldused väljale context ja soome keele koodi väljale source_lang.", "Kirjeldused loendisse text ja soome keele koodi väljale target_lang.", "Kirjeldused väljale target_lang ja soome keele koodi loendisse text.", "Kirjeldused loendisse text ja soome keele koodi väljale source_lang."],
      correct: 1,
      hint: "Sihtkeel on keel, milles tõlge tagasi tuleb.",
      explanation: "DeepL-i väljale text saab panna mitu tõlgitavat teksti. Väärtus FI väljal target_lang määrab tõlke tulemuse keeleks soome keele.",
      source: "https://developers.deepl.com/api-reference/translate/request-translation"
    },
    {
      context: "Haljastusfirma planeerib iga päev töid eri paikades. Server pärib OpenWeatheri API-st tööobjektide koordinaatide järgi prognoosid ja kuvab need ühes vaates. Päring vajab API-võtit. Ilmavaate lähtekood on avalik.",
      prompt: "Kus saab võtit hoida nii, et see jääb privaatseks ja server saab seda kasutada?",
      options: ["Avaliku lähtekoodi failis, kus on tööobjektide koordinaadid.", "Avalikult allalaaditavas näidisfailis.", "Koos prognoosiga brauserisse saadetavas seadistusfailis.", "Serveri privaatses keskkonnamuutujas."],
      correct: 3,
      hint: "Päringu teeb server. Töögraafiku vaataja brauser vajab ainult prognoosi andmeid.",
      explanation: "Server loeb võtme privaatsest keskkonnamuutujast ja lisab selle OpenWeatheri päringusse parameetrina appid.",
      source: "https://openweathermap.org/api/forecast5"
    },
    {
      context: "E-poe kasutajatugi saab Zendeskis päevas sadu korduvaid küsimusi. Uue pöördumise saabudes küsib rakendus Claude Messages API-lt vastuse mustandit. Töötaja näeb mustandit pöördumise kõrval ja vaatab selle enne kliendile saatmist üle.",
      prompt: "Millises Claude'i JSON-vastuse osas on mustandi tekst?",
      options: ["Väljal id, mis eristab seda vastust teistest.", "Loendi content tekstiploki väljal text.", "Väljal usage, mis kirjeldab kasutatud tokeneid.", "Väljal stop_reason, mis näitab, miks mudel teksti lõpetas."],
      correct: 1,
      hint: "Claude'i vastuse sisu on jaotatud eri tüüpi plokkideks.",
      explanation: "Rakendus saab loendist content valida ploki tüübiga text ning kuvada selle välja text väärtuse.",
      source: "https://platform.claude.com/docs/en/api/messages/create"
    },
    {
      context: "Hooldussüsteem saadab uute tööde kohta Slacki kanalisse teateid. Suur tööde import käivitab korraga kümneid saatmisi. Slacki API vastab koodiga 429 ja päises Retry-After on väärtus 30.",
      prompt: "Millal saab rakendus sama teadet uuesti saata proovida?",
      options: ["Kohe pärast 429 vastust.", "30 uue teate lisandumise järel.", "Vähemalt 30 sekundi pärast.", "Pärast järgmise 30 päringu saatmist."],
      correct: 2,
      hint: "Retry-After annab Slacki vastuses ooteaja sekundites.",
      explanation: "Rakendus saab jätta teate saatmisjärjekorda, oodata vähemalt 30 sekundit ja jätkata seejärel väiksema saatmissagedusega.",
      source: "https://docs.slack.dev/apis/web-api/rate-limits/#responding-to-rate-limiting-conditions"
    },
    {
      context: "Energiaülevaade kogub Eleringi API-st Eesti elektri börsihindu. Näites arvutab rakendus, et nädala keskmine hind oli eelmise nädalaga võrreldes 18% madalam. Mudeli päring õnnestub koodiga 200 OK ja vastus põhjendab hinnalangust tugeva tuulega.",
      prompt: "Millise väite saad hinnavõrdlusega kinnitada?",
      options: ["Tugeva tuule mõju, sest mudeli päring õnnestus.", "Tuuletoodangu 18% kasvu, sest hind langes sama palju.", "Hinna 18% langust igal nädalapäeval.", "Kahe nädala keskmiste 18% erinevust. Põhjuse hindamiseks on vaja muid andmeid."],
      correct: 3,
      hint: "Eleringi päringust saad selles näites hinnad. Millist lisainfot oleks vaja tuule mõju hindamiseks?",
      explanation: "HTTP 200 kinnitab päringu õnnestumist. Hinnaandmed toetavad kahe nädala keskmiste võrdlust. Tuule mõju hindamiseks oleks vaja näiteks tootmisandmeid.",
      source: "https://dashboard.elering.ee/assets/swagger-ui/index.html#/nps-controller/getPriceAsCSV"
    },
    {
      context: "Raamatupidamisse jõuab igal nädalal sadu PDF-arveid. Kuupäev ja lõppsumma tuleb kanda arvestussüsteemi. Tiim kaalub automaatseks andmete eraldamiseks Azure Document Intelligence'i arvemudelit ja Amazon Textracti AnalyzeExpense API-t.",
      prompt: "Kuidas leiad, kumb teenus sobib nende arvete töötlemiseks?",
      options: ["Proovin mõlemaga samu arve ning võrdlen kuupäevi ja summasid käsitsi kontrollitud andmetega.", "Valin teenuse selle järgi, kumb väljastab ühe arve kohta rohkem välju.", "Valin kiirema teenuse esimese ilusa PDF-i põhjal.", "Võrdlen teenuste hinda ja otsustan arvetelt loetud andmeid kontrollimata."],
      correct: 0,
      hint: "Mõlema teenuse puhul aitavad samad näidisarved näha, kui tihti tuleb kuupäev ja summa õigesti välja.",
      explanation: "Sama kontrollvalim teeb tulemused võrreldavaks. Pärast täpsuse hindamist saad arvestada ka töötluskiiruse, hinna ja andmekäitlusega.",
      source: "https://learn.microsoft.com/en-us/azure/ai-services/document-intelligence/prebuilt/invoice"
    },
    {
      context: "Igal semestril uuendatakse kursusekataloogis sadu õppeainete kirjeldusi. Rakendus saadab muudetud kirjeldused OpenRouteri kaudu mudelile, et saada kataloogi jaoks lühitekstid. Vahendaja võib sama mudeli päringu suunata eri teenusepakkujatele.",
      prompt: "Mida on vaja vahendaja rolli kohta teada?",
      options: ["Mis järjekorras ilmuvad ained kataloogis?", "Kas lühitekst mahub ühe kaardi peale?", "Millise reegli järgi pakkuja valitakse ja milline teenus saab päringu sisu?", "Mitu sõna algses ainekavas on?"],
      correct: 2,
      hint: "Üks mudelinimi võib vahendaja juures tähendada mitut võimalikku pakkujat.",
      explanation: "Pakkuja valik määrab, kuhu OpenRouter konkreetse päringu edasi saadab. Seadistusest saad uurida, millised pakkujad on selle töövoo jaoks lubatud.",
      source: "https://openrouter.ai/docs/guides/routing/provider-selection"
    },
    {
      context: "Ülikool tahab teha iga semestri järel sadadest kursusetagasiside vastustest kokkuvõtteid. Vabatekstis võivad olla inimeste nimed või kontaktandmed. Kavandis saadab rakendus tekstid OpenAI Responses API-le sättega store: false.",
      prompt: "Mida tasub enne saatmist kontrollida?",
      options: ["Milliseid andmeid kokkuvõte vajab, mida tohib teenusele saata ja kuidas teenus neid säilitab.", "Kas mudel oskab nimed valmis kokkuvõttest eemaldada.", "Kas nimed ja telefonid saab päringus eraldi väljadele panna.", "Kas kokkuvõtte saab seada nii lühikeseks, et kontaktid sellesse ei mahu."],
      correct: 0,
      hint: "Isikuandmed liiguvad päringuga teenusele juba enne vastuse koostamist.",
      explanation: "Säte store: false puudutab mudeli vastuse salvestamist selle hilisemaks pärimiseks API kaudu. Logimise ja andmete käitlemise tingimusi saad uurida eraldi.",
      source: "https://developers.openai.com/api/docs/guides/your-data"
    }
  ];

  const quizOptions = $("#apiQuizOptions");
  const quizFeedback = $("#apiQuizFeedback");
  const quizNext = $("#apiQuizNext");
  let quizIndex = 0;
  let quizFirstTry = 0;

  function renderQuizQuestion() {
    const question = quizQuestions[quizIndex];
    $("#apiQuizCount").textContent = `Küsimus ${quizIndex + 1} / ${quizQuestions.length}`;
    const progress = $("#apiQuizProgress");
    progress.max = quizQuestions.length;
    progress.value = quizIndex;
    $("#apiQuizContext").textContent = question.context;
    $("#apiQuizPrompt").textContent = question.prompt;
    quizFeedback.hidden = true;
    quizNext.hidden = true;
    quizOptions.replaceChildren(...question.options.map((option, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.answer = String(index);
      const letter = document.createElement("b");
      letter.textContent = "ABCD"[index];
      const text = document.createElement("span");
      text.textContent = option;
      button.append(letter, text);
      return button;
    }));
    syncHeight();
  }

  function chooseQuizAnswer(event) {
    const answer = event.target.closest("button[data-answer]");
    if (!answer || answer.disabled || els.practiceSuite.inert) return;
    const question = quizQuestions[quizIndex];
    const correct = Number(answer.dataset.answer) === question.correct;
    quizFeedback.classList.toggle("success", correct);
    quizFeedback.classList.toggle("error", !correct);
    $("#apiQuizFeedbackTitle").textContent = correct ? "Õige vastus" : "Vihje";
    $("#apiQuizFeedbackText").textContent = correct ? question.explanation : question.hint;
    const source = $("#apiQuizSource");
    source.href = question.source;
    source.hidden = !correct;
    quizFeedback.hidden = false;

    if (correct) {
      if (!quizOptions.querySelector(".wrong")) quizFirstTry += 1;
      [...quizOptions.children].forEach((option) => { option.disabled = true; });
      answer.classList.add("correct");
      $("#apiQuizProgress").value = quizIndex + 1;
      quizNext.textContent = quizIndex + 1 === quizQuestions.length ? "Minu tulemus" : "Järgmine küsimus";
      quizNext.hidden = false;
      quizNext.focus();
    } else {
      answer.disabled = true;
      answer.classList.add("wrong");
    }
    syncHeight();
  }

  function advanceQuiz() {
    if (quizNext.hidden || els.practiceSuite.inert) return;
    quizIndex += 1;
    if (quizIndex < quizQuestions.length) {
      renderQuizQuestion();
      $("#apiQuizContext").focus();
      return;
    }
    $("#apiQuizRound").hidden = true;
    $("#apiQuizSummary").hidden = false;
    const result = $("#apiQuizScore");
    result.textContent = `Vastasid esimesel katsel õigesti ${quizFirstTry} küsimusele ${quizQuestions.length}-st.`;
    result.focus();
    syncHeight();
  }

  function resetQuiz() {
    quizIndex = 0;
    quizFirstTry = 0;
    $("#apiQuizRound").hidden = false;
    $("#apiQuizSummary").hidden = true;
    renderQuizQuestion();
  }

  function reset() {
    currentStep = 1;
    completed = 0;
    running = false;
    selectedData = null;
    if (els.flowDialog.open) els.flowDialog.close();
    setResultPanelVisible(false);
    els.selectionAction.dataset.run = "2";
    els.selectionAction.classList.remove("orange");
    $$("[data-run]").forEach((button) => {
      button.disabled = false;
      button.querySelector("span").textContent = runLabels[Number(button.dataset.run) - 1];
    });
    els.consoleOutput.textContent = JSON.stringify({ status: "Päringut pole veel saadetud" }, null, 2);
    els.terminalTitle.textContent = "vastus.json";
    els.consoleBadge.textContent = "—";
    els.consoleBadge.className = "neutral";
    setResponseContext("API VASTUS", "Siia ilmub päringu vastus JSON-vormingus.");
    els.statusChip.className = "status-chip neutral";
    els.statusText.textContent = "Päringut pole veel saadetud";
    els.stageCard.classList.add("awaiting-response");
    els.stageCard.setAttribute("aria-disabled", "true");
    els.dataSummary.hidden = true;
    els.modelResult.hidden = true;
    els.selectionFields.disabled = false;
    $(".r-example").open = false;
    els.flowPackage.classList.remove("active");
    els.flowApi.classList.remove("active");
    els.flowMap.classList.remove("sending", "returning");
    els.modelGuide.hidden = true;
    setPracticeLocked(true);
    els.indicatorSelect.selectedIndex = 0;
    els.activitySelect.selectedIndex = 0;
    $$('input[type="checkbox"]', els.periodOptions).forEach((input) => {
      input.checked = defaultPeriods.has(input.value);
    });
    updateRequestPreview();
    resetSequenceExercise();
    resetQuiz();
    showResponsePanel("consolePanel");
    updateProgress();
    showStep(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  $$("[data-run]").forEach((button) => button.addEventListener("click", () => runStep(Number(button.dataset.run))));
  els.selectionFields.addEventListener("change", updateRequestPreview);
  ["pointerover", "focusin"].forEach((type) => els.postResponseOutput.addEventListener(type, (event) => {
    const value = event.target.closest(".response-value");
    if (value) toggleResultLinks(value.dataset.resultIndex, true);
  }));
  ["pointerout", "focusout"].forEach((type) => els.postResponseOutput.addEventListener(type, (event) => {
    const value = event.target.closest(".response-value");
    if (value) toggleResultLinks(value.dataset.resultIndex, false);
  }));
  $$(".step").forEach((button) => button.addEventListener("click", () => showStep(Number(button.dataset.step), true)));
  els.prevLesson.addEventListener("click", () => showStep(currentStep - 1, true));
  els.nextLesson.addEventListener("click", () => showStep(currentStep + 1, true));
  $("#resetButton").addEventListener("click", reset);
  $("#sequenceStack").addEventListener("dragstart", (event) => {
    const block = event.target.closest(".sequence-block");
    if (!block || event.target.closest("select, button")) {
      event.preventDefault();
      return;
    }
    draggedSequenceBlock = block;
    block.classList.add("dragging");
    event.dataTransfer.effectAllowed = "move";
    event.dataTransfer.setData("text/plain", block.dataset.flowKey);
  });
  $("#sequenceStack").addEventListener("dragover", (event) => {
    if (!draggedSequenceBlock) return;
    event.preventDefault();
    const target = event.target.closest(".sequence-block");
    $$(".sequence-block.drop-target").forEach((block) => block.classList.remove("drop-target"));
    if (target && target !== draggedSequenceBlock) target.classList.add("drop-target");
  });
  $("#sequenceStack").addEventListener("drop", (event) => {
    if (!draggedSequenceBlock) return;
    event.preventDefault();
    const target = event.target.closest(".sequence-block");
    if (target && target !== draggedSequenceBlock) {
      const afterTarget = event.clientY > target.getBoundingClientRect().top + target.offsetHeight / 2;
      target.parentElement.insertBefore(draggedSequenceBlock, afterTarget ? target.nextElementSibling : target);
    }
    updateSequenceExercise();
  });
  $("#sequenceStack").addEventListener("dragend", () => {
    sequenceBlocks().forEach((block) => block.classList.remove("dragging", "drop-target"));
    draggedSequenceBlock = null;
    updateSequenceExercise();
  });
  $("#sequenceStack").addEventListener("click", (event) => {
    const button = event.target.closest("[data-sequence-move]");
    if (!button) return;
    const block = button.closest(".sequence-block");
    moveSequenceBlock(block, button.dataset.sequenceMove);
    button.focus({ preventScroll: true });
  });
  $("#sequenceStack").addEventListener("change", (event) => {
    if (event.target.matches("select")) updateSequenceExercise();
  });
  $("#resetSequence").addEventListener("click", resetSequenceExercise);
  quizOptions.addEventListener("click", chooseQuizAnswer);
  quizNext.addEventListener("click", advanceQuiz);
  $("#restartApiQuiz").addEventListener("click", () => {
    resetQuiz();
    $("#apiQuizContext").focus();
  });
  els.modelGuide.addEventListener("click", () => {
    const target = $("#model-request-title");
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.flowDialogClose.addEventListener("click", () => els.flowDialog.close());
  els.flowDialog.addEventListener("close", () => {
    if (completed === 0 || running || els.flowDialog.open) return;
    els.stageCard.scrollTop = 0;
    els.stageTitle.focus({ preventScroll: true });
    els.stageCard.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.flowDialog.addEventListener("cancel", (event) => {
    if (els.flowDialogClose.disabled) event.preventDefault();
  });
  window.addEventListener("message", (event) => {
    if (event.data?.type === "simfluence:measure" || event.data?.type === "measure") syncHeight();
  });

  const params = new URLSearchParams(location.search);
  if (params.get("embed") === "1" || params.get("embedMode") === "1") document.body.classList.add("embed-mode");
  if ("ResizeObserver" in window) new ResizeObserver(syncHeight).observe(document.body);
  populateSelectionOptions();
  updateRequestPreview();
  updateProgress();
  showStep(1);
  updateSequenceExercise();
  resetQuiz();
  window.setTimeout(syncHeight, 100);
})();
