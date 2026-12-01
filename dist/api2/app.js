(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

  const els = {
    progressValue: $("#progressValue"), progressText: $("#progressText"), progressBar: $("#progressBar"), completedCount: $("#completedCount"),
    currentStepLabel: $("#currentStepLabel"),
    resetButton: $("#resetButton"),
    labGrid: $(".lab-grid"), stageCard: $(".stage-card"), flowStatus: $("#flowStatus"),
    flowDialog: $("#flowDialog"), dialogFlowStage: $("#dialogFlowStage"), dialogFlowStatus: $("#dialogFlowStatus"),
    flowDialogResult: $("#flowDialogResult"), flowDialogClose: $("#flowDialogClose"),
    responseContext: $("#responseContext"), responseContextLabel: $("#responseContextLabel"), responseContextText: $("#responseContextText"),
    responseOutput: $("#responseOutput"), terminalTitle: $("#terminalTitle"), statusBadge: $("#statusBadge"),
    getMetadata: $("#getMetadata"), selectionSection: $("#selectionSection"),
    selectionFields: $("#selectionFields"), indicatorSelect: $("#indicatorSelect"), activitySelect: $("#activitySelect"), periodOptions: $("#periodOptions"),
    selectionMath: $("#selectionMath"), valueCount: $("#valueCount"), sendSection: $("#sendSection"),
    sendFields: $("#sendFields"), requestPreview: $("#requestPreview"), sendRequest: $("#sendRequest"),
    rResult: $("#rResult"), rDataSource: $("#rDataSource"),
    rTableCaption: $("#rTableCaption"), rTableRows: $("#rTableRows"), rComparison: $("#rComparison"),
    comparisonExample: $("#comparisonExample"), validationSection: $("#validationSection"),
    validationFields: $("#validationFields"), checkScore: $("#checkScore"), takeaway: $("#takeaway"),
    practiceSuite: $(".practice-suite"), practiceCompleted: $("#practiceCompleted"), testMap: $("#testMap"),
    practiceCelebration: $("#practiceCelebration"), restartTests: $("#restartTests"),
    workflowKicker: $("#workflowKicker"), workflowRound: $("#workflowRound"),
    workflowBar: $("#workflowBar"), workflowQuestionNumber: $("#workflowQuestionNumber"), workflowPrompt: $("#workflowPrompt"),
    workflowInstruction: $("#workflowInstruction"), workflowOptions: $("#workflowOptions"),
    workflowFeedback: $("#workflowFeedback"), workflowNext: $("#workflowNext")
  };

  const initialState = () => ({
    metadata: false, successfulPost: false, responseViewed: false, checks: 0, currentStep: 1,
    xp: 0, awards: new Set(), completedTests: new Set(), unlockedTests: new Set(["workflow"]), activeTest: "workflow",
    workflow: { next: 0, complete: false },
    quizzes: {
      jsonQuiz: { index: 0, score: 0, locked: false, complete: false },
      url: { index: 0, score: 0, locked: false, complete: false },
      method: { index: 0, score: 0, locked: false, complete: false },
      detective: { index: 0, score: 0, locked: false, complete: false }
    }
  });
  let state = initialState();
  let dialogTarget = null;

  const metadataResponse = {
    title: "PA111: KESKMINE BRUTOKUUPALK, MEDIAAN, DETSIILID JA TÖÖTAJATE ARV TEGEVUSALARÜHMA (EMTAK 2008) JÄRGI (KVARTALID)",
    variables: [
      {
        code: "Näitaja",
        text: "Näitaja",
        values: ["GR_W_AVG", "NR_EMPL", "GR_W_D1", "GR_W_D2", "GR_W_D3", "GR_W_D4", "GR_W_D5", "GR_W_D6", "GR_W_D7", "GR_W_D8", "GR_W_D9", "GR_W_AVG_SM"],
        valueTexts: [
          "Keskmine brutokuupalk, eurot",
          "Töötajate arv",
          "Brutokuupalga I detsiil, eurot",
          "Brutokuupalga II detsiil, eurot",
          "Brutokuupalga III detsiil, eurot",
          "Brutokuupalga IV detsiil, eurot",
          "Brutokuupalga mediaan (V detsiil), eurot",
          "Brutokuupalga VI detsiil, eurot",
          "Brutokuupalga VII detsiil, eurot",
          "Brutokuupalga VIII detsiil, eurot",
          "Brutokuupalga IX detsiil, eurot",
          "Keskmise brutokuupalga muutus võrreldes eelmise aasta sama perioodiga, %"
        ]
      },
      {
        code: "Tegevusala",
        text: "Tegevusala",
        values: ["TOTAL", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S"],
        valueTexts: [
          "Kokku – kõik tegevusalad",
          "Põllumajandus, metsamajandus ja kalapüük",
          "Mäetööstus",
          "Töötlev tööstus",
          "Elektrienergia, gaasi, auru ja konditsioneeritud õhuga varustamine",
          "Veevarustus; kanalisatsioon; jäätme- ja saastekäitlus",
          "Ehitus",
          "Hulgi- ja jaekaubandus; mootorsõidukite ja mootorrataste remont",
          "Veondus ja laondus",
          "Majutus ja toitlustus",
          "Info ja side",
          "Finants- ja kindlustustegevus",
          "Kinnisvaraalane tegevus",
          "Kutse-, teadus- ja tehnikaalane tegevus",
          "Haldus- ja abitegevused",
          "Avalik haldus ja riigikaitse; kohustuslik sotsiaalkindlustus",
          "Haridus",
          "Tervishoid ja sotsiaalhoolekanne",
          "Kunst, meelelahutus ja vaba aeg",
          "Muud teenindavad tegevused"
        ],
        elimination: true
      },
      {
        code: "Vaatlusperiood",
        text: "Vaatlusperiood",
        values: ["2021Q1", "2021Q2", "2021Q3", "2021Q4", "2022Q1", "2022Q2", "2022Q3", "2022Q4", "2023Q1", "2023Q2", "2023Q3", "2023Q4", "2024Q1", "2024Q2", "2024Q3", "2024Q4", "2025Q1", "2025Q2", "2025Q3", "2025Q4", "2026Q1", "2026Q2"],
        valueTexts: [
          "2021 I kvartal", "2021 II kvartal", "2021 III kvartal", "2021 IV kvartal",
          "2022 I kvartal", "2022 II kvartal", "2022 III kvartal", "2022 IV kvartal",
          "2023 I kvartal", "2023 II kvartal", "2023 III kvartal", "2023 IV kvartal",
          "2024 I kvartal", "2024 II kvartal", "2024 III kvartal", "2024 IV kvartal",
          "2025 I kvartal", "2025 II kvartal", "2025 III kvartal", "2025 IV kvartal",
          "2026 I kvartal", "2026 II kvartal"
        ],
        time: true
      }
    ]
  };
  const officialPa111Wages = Object.freeze({
    "2024Q2": 2007,
    "2025Q2": 2126,
    "2026Q2": 2243
  });

  const workflowSteps = [
    "Alustuseks tasub mõelda, mida tahad andmetest teada saada.",
    "Kui küsimus on selge, saad leida sobiva tabeli ja selle API aadressi.",
    "Sellelt aadressilt saad GET-päringuga küsida tabeli kirjeldust.",
    "Tabeli kirjeldusest leiad oma näitaja, tegevusala ja perioodide koodid.",
    "Kui valik on koos, saab rakendus küsida POST-päringuga vastavad arvud.",
    "Kui vastus on käes, saad siduda iga arvu õige perioodiga ja väärtusi võrrelda."
  ];

  const quizDefinitions = {
    jsonQuiz: {
      completion: "Nüüd saad jälgida, kuidas perioodikoodid päringusse jõuavad ja kuidas vastuses iga arv õige perioodiga kokku viia.",
      rounds: [
        {
          context: "Leidsid tabeli PA111 kirjeldusest kolm kvartalit tähistavat koodi. Nende kvartalite arvud saad küsida POST-päringuga.",
          prompt: "Kuhu lähevad kvartalite koodid POST-päringu JSON-is?",
          options: ["Tabeli aadressi", "Vaatlusperioodi valiku loendisse values", "Vastuse vormingu väljale", "Tegevusala valiku loendisse values"], correct: 1,
          why: "Loendis query on igal muutujal oma valik. Kõik kolm kvartalikoodi lähevad vaatlusperioodi valiku loendisse selection.values."
        },
        {
          context: "Küsisid ühe näitaja ja ühe tegevusala andmeid kolme kvartali kohta. API vastas JSON-vormingus.",
          prompt: "Kuidas saad vastusest teada, mitu arvulist väärtust API tagastas?",
          options: ["Loen vastuses olevad näitajate nimetused kokku", "Vaatan vastuse olekukoodi", "Loen välja value kirjed kokku", "Vaatan, mitut kvartalit POST-päringus küsisin"], correct: 2,
          why: "Väljal value on API tagastatud arvud. Selles näites vastab igale kvartalile üks kirje."
        },
        {
          context: "Ühe näitaja ja ühe tegevusala vastuses on perioodikoodid 2024Q2, 2025Q2 ja 2026Q2. Välja value arvud on samas järjekorras 2007, 2126 ja 2243.",
          prompt: "Milline väärtus käib 2025. aasta II kvartali (2025Q2) kohta?",
          options: ["2126", "2007", "2243", "Kõigi kolme arvu summa"], correct: 0,
          why: "2025Q2 on selles vastuses teine perioodikood. Ühe näitaja ja tegevusala puhul vastab sellele välja value teine arv."
        },
        {
          context: "Andmepäringus on kaks näitajat, üks tegevusala ja kolm kvartalit. Vastuses on iga näitaja kohta üks väärtus kvartalis.",
          prompt: "Mitu väärtust on vastuses kokku?",
          options: ["3", "5", "6", "9"], correct: 2,
          why: "Kummagi näitaja kohta saad kolm väärtust, ühe igast perioodist. Kokku on neid kuus."
        }
      ]
    },
    url: {
      completion: "Kui tahad sama päringut kohandada, saad asukohta muuta koordinaatidega ja prognoosi pikkust parameetriga forecast_days.",
      rounds: [
        {
          context: "Open‑Meteo näidisaadressis järgneb API aadressile parameetrite loend. Selle esimene parameeter on latitude.",
          prompt: "Milline märk tähistab parameetrite loendi algust?",
          options: ["?", "&", "#", "/"], correct: 0,
          why: "Enne küsimärki näed API aadressi, selle järel algavad päringuparameetrid."
        },
        {
          context: "Näidisaadressis annavad asukoha parameetrid latitude=59.44 ja longitude=24.75.",
          prompt: "Milline märk eraldab aadressis need kaks parameetrit?",
          options: ["+", ":", "&", "="], correct: 2,
          why: "Parameetrite vahel näed märki &. Võrdusmärgi järel leiad iga parameetri väärtuse."
        },
        {
          context: "Näidisaadress küsib Tallinna ilmaprognoosi. Koordinaadipaari esimene arv on põhjalaius (latitude) ja teine idapikkus (longitude).",
          prompt: "Millist koordinaadipaari kasutab näidispäring Tallinna jaoks?",
          options: ["58.38, 26.73", "59.44, 24.75", "57.78, 26.03", "60.17, 24.94"], correct: 1,
          why: "Tallinna näites saad panna latitude väärtuseks 59.44 ja longitude väärtuseks 24.75. Nii annad päringule Tallinna ligikaudse asukoha."
        },
        {
          context: "Näidisaadress küsib Tallinna iga päeva kõrgeimat õhutemperatuuri. Päevade arv on kirjas ühe parameetri väärtusena.",
          prompt: "Milline aadressiosa määrab prognoosi pikkuseks seitse päeva?",
          options: ["days=7", "forecast=week", "forecast_days=7", "daily=7"], correct: 2,
          why: "forecast_days=7 tähendab siin prognoosi seitsmeks päevaks."
        }
      ]
    },
    method: {
      completion: "Kui pead ise andmete hankimise viisi valima, aitab mõelda, kust andmed kätte saad, kui palju neid on ja kas vajad neid uuesti.",
      rounds: [
        {
          context: "Veebitabelist on üheks tööks vaja kolme arvu. Kõik kolm on lehel juba näha.",
          prompt: "Kuidas saad need kolm arvu kõige väiksema vaevaga kätte?",
          options: ["Kopeerin arvud veebitabelist käsitsi", "Otsin ja laadin alla terve andmefaili", "Koostan API-päringu", "Kirjutan veebikraapimiseks skripti"], correct: 0,
          why: "Kolm nähtavat arvu saad ühekordseks tööks otse veebitabelist kopeerida."
        },
        {
          context: "Vajad korraga suurt andmestikku. Andmeallikas pakub kõiki vajalikke andmeid ühes CSV-failis.",
          prompt: "Kuidas saad kogu andmestikuga kõige otsemalt tööle hakata?",
          options: ["Kopeerin veebitabeli ridu käsitsi", "Laadin CSV-faili alla", "Panen kokku eraldi API-päringu", "Loen veebilehe andmed kraapimisega"], correct: 1,
          why: "CSV-failis on vajalik andmestik juba koos ja seda saab tabelina sisse lugeda."
        },
        {
          context: "Sinu aruanne vajab iga kuu värskeid arve. Andmeallikal on dokumenteeritud API ja värskendamine peaks käima automaatselt.",
          prompt: "Kuidas saab sinu skript iga kuu värsked arvud kätte?",
          options: ["Kopeerin arvud iga kuu skripti", "Salvestan veebitabelist ekraanipildi", "Skript teeb andmeallika API-le päringu", "Salvestan iga kuu PDF-väljavõtte"], correct: 2,
          why: "API-ga saad sama päringu skriptis uuesti käivitada ka siis, kui andmed vahepeal uuenevad."
        },
        {
          context: "Kogud korrapäraselt kirjeid avalikult veebilehelt. Leht ei paku neid failina ega API kaudu.",
          prompt: "Kuidas saaksid kirjeid otse veebilehelt automaatselt lugeda, kui lehe tingimused seda lubavad?",
          options: ["Kopeerin kirjed ükshaaval", "Laadin alla valmis CSV-faili", "Saadan API-le päringu", "Loen lehelt kirjed veebikraapimisega"], correct: 3,
          why: "Veebikraapimisega saab skript lugeda kirjed otse veebilehe HTML-ist."
        },
        {
          context: "Üks infosüsteem vajab teiselt iga päev värskeid andmeid. Inimene ei peaks iga edastust käivitama.",
          prompt: "Milline lahendus võimaldab süsteemidel otse ja automaatselt andmeid vahetada?",
          options: ["Inimene sisestab andmed teise süsteemi", "Inimene saadab CSV-faili e-postiga", "Süsteemid vahetavad andmeid API kaudu", "Inimene jagab andmetest ekraanipilte"], correct: 2,
          why: "API abil saab üks süsteem teiselt kokkulepitud vormingus andmeid küsida."
        }
      ]
    },
    detective: {
      completion: "Olekukood aitab sul aru saada, kuidas päring läks. Arvude tähenduse leiad vastuse sisust ja tabeli kirjeldusest.",
      rounds: [
        {
          context: "Statistikaameti API vastas sinu andmepäringule olekukoodiga 200 OK. Vastuse sisu on veel üle vaatamata.",
          prompt: "Mida saad öelda ainult olekukoodi 200 OK põhjal?",
          options: ["Andmed on sisuliselt õiged", "Päring õnnestus tehniliselt", "Ühik on euro", "Kõik perioodid saabusid"], correct: 1,
          why: "Päring õnnestus. Kas said õige näitaja, ühiku ja perioodid, näed vastuse sisust."
        },
        {
          context: "Küsisid API-st tabeli PA111 kirjeldust, aga said vastuseks 404 Not Found.",
          prompt: "Millist päringu osa tasub esimesena kontrollida?",
          options: ["API aadressi ja tabeli koodi", "JSON-vastuse soovitud vormingut", "Valitud kvartalite arvu", "Andmete ühikut"], correct: 0,
          why: "Server ei leidnud küsitud tabelit sellelt aadressilt. Üle tasub vaadata nii aadress kui ka tabeli kood."
        },
        {
          context: "Skript tegi lühikese aja jooksul mitu päringut. Viimasele vastas API olekukoodiga 429 Too Many Requests.",
          prompt: "Kuidas tasub järgmise päringuga edasi minna?",
          options: ["Saadan kohe mitu uut päringut", "Ootan ja teen edaspidi päringuid harvem", "Tõlgendan saamata jäänud väärtused nullina", "Muudan päringu vastuse vormingut"], correct: 1,
          why: "API piirab päringute sagedust. Kui vastus annab ette ooteaja, saad sellest lähtuda."
        },
        {
          context: "Maailmapanga API näidisvastuse esimeses osas on metaandmed, näiteks kirjete arv. Teises osas on vaatlused, kus on riigid, aastad ja rahvaarvud.",
          prompt: "Millisest vastuse osast saad rahvaarvutabeli read?",
          options: ["Vaatlustest, üks kirje iga vaadeldud riigi ja aasta kohta", "Metaandmetest, kus on kirjas kirjete koguarv", "HTTP olekukoodist", "Päringu aadressist"], correct: 0,
          why: "Vaatlused sisaldavad riiki, aastat ja väärtust. Nendest saab koostada andmetabeli read."
        },
        {
          context: "Täna küsisid Open‑Meteolt Tallinna järgmise seitsme päeva prognoosi. Homme saadad päringu samale aadressile.",
          prompt: "Kas sama aadress tagab, et saad homme samad andmed?",
          options: ["Jah, sest asukoht on sama", "Ei, sest prognoos ja selle kuupäevad võivad muutuda", "Jah, sest päring käib sama arvu päevade kohta", "Ei, sest sama aadressi saab kasutada ainult ühe korra"], correct: 1,
          why: "Prognoosi kuupäevad sõltuvad sellest, mis päeval päringu teed. Vahepeal võib ilmaennustus ka uueneda."
        },
        {
          context: "Sul on tabelist PA111 palgaarvud ja tahad neid oma töös võrrelda.",
          prompt: "Mida tasub kontrollida, et arvud sobiksid sinu küsimusele vastamiseks?",
          options: ["Kas vastus tuli JSON-vormingus", "Milline on näitaja, ühik, tegevusala ja periood ning millal andmeid uuendati", "Kas API vastas olekukoodiga 200 OK", "Kas vastuses on sama palju ridu kui eelmises päringus"], correct: 1,
          why: "Nende tunnuste järgi saad aru, mida iga arv mõõdab, kelle kohta see käib ja kui värske see on."
        }
      ]
    }
  };

  const quizHints = {
    jsonQuiz: [
      "Kõik kolm koodi kuuluvad samasse muutujasse. Siin on selleks vaatlusperiood.",
      "Siin aitab välja otsida koht, kus vastuses on arvud ise.",
      "Igal perioodikoodil ja selle väärtusel on oma loendis sama järjekorranumber.",
      "Ühe väärtuse saad iga näitaja, tegevusala ja perioodi kombinatsiooni kohta."
    ],
    url: [
      "Näidisaadressis asub see märk vahetult enne latitude-parameetrit.",
      "Siin aitab vaadata, milline märk on pärast arvu 59.44 ja enne järgmise parameetri nime.",
      "Koordinaadipaaris tuleb enne põhjalaius ja siis idapikkus.",
      "Aadressis on päevade arv kirjas parameetri juures, mille nimes on forecast ja days."
    ],
    method: [
      "Mis võtaks vähem aega, kas kolme arvu otsimine või skripti kirjutamine?",
      "Failis on vajalik andmestik juba koos.",
      "Siin on tähtis, et skript saaks sama päringut iga kuu korrata.",
      "Milline viis loeks andmeid otse veebilehelt, kui tingimused seda lubavad?",
      "Siin aitab liides, mille kaudu süsteemid saavad ise andmeid vahetada."
    ],
    detective: [
      "Olekukood ütleb, kuidas päring läks. Ühiku ja perioodid leiad vastuse sisust.",
      "Mis määrab, millist tabelit serverilt küsid?",
      "See kood annab vihje, et server sai lühikese aja jooksul liiga palju päringuid.",
      "Vaatlus on siin üks andmekirje, näiteks ühe riigi väärtus kindlal aastal.",
      "Sama päringu ajal võivad ilmateenusel olla uuemad lähteandmed.",
      "Mida peaksid arvu juures teadma, et seda õige perioodi ja ühikuga esitada?"
    ]
  };

  const testOrder = ["workflow", "jsonQuiz", "url", "method", "detective"];

  function populateSelectionOptions() {
    const [indicator, activity, period] = metadataResponse.variables;
    const fillSelect = (select, variable) => {
      const options = variable.values.map((value, index) => new Option(`${variable.valueTexts[index]} · ${value}`, value));
      select.replaceChildren(select.options[0], ...options);
    };
    fillSelect(els.indicatorSelect, indicator);
    fillSelect(els.activitySelect, activity);

    const years = new Map();
    period.values.forEach((value, index) => {
      const year = value.slice(0, 4);
      if (!years.has(year)) years.set(year, []);
      years.get(year).push({ value, text: period.valueTexts[index].replace(`${year} `, "") });
    });
    const groups = [...years].map(([year, periods]) => {
      const group = document.createElement("div");
      group.className = "period-year";
      const heading = document.createElement("b");
      heading.textContent = year;
      const grid = document.createElement("div");
      grid.className = "period-year-grid";
      periods.forEach(periodItem => {
        const label = document.createElement("label");
        const input = document.createElement("input");
        input.type = "checkbox";
        input.value = periodItem.value;
        const text = document.createElement("span");
        text.className = "period-label";
        text.textContent = periodItem.text.replace("kvartal", "kv");
        label.append(input, text);
        grid.append(label);
      });
      group.append(heading, grid);
      return group;
    });
    els.periodOptions.replaceChildren(...groups);
  }

  function selectedPeriods() {
    return $$("#selectionFields input[type='checkbox']:checked").map(input => input.value);
  }

  function requestBody() {
    return {
      query: [
        { code: "Näitaja", selection: { filter: "item", values: els.indicatorSelect.value ? [els.indicatorSelect.value] : [] } },
        { code: "Tegevusala", selection: { filter: "item", values: els.activitySelect.value ? [els.activitySelect.value] : [] } },
        { code: "Vaatlusperiood", selection: { filter: "item", values: selectedPeriods() } }
      ],
      response: { format: "json-stat2" }
    };
  }

  function award(key, points) {
    if (state.awards.has(key)) return;
    state.awards.add(key);
    state.xp = Math.min(100, state.xp + points);
  }

  function updateRequestPreview() {
    const body = requestBody();
    const [indicators, activities, periods] = body.query.map(({ selection }) => selection.values.length);
    const count = indicators * activities * periods;
    els.selectionMath.textContent = `${indicators} × ${activities} × ${periods}`;
    els.valueCount.textContent = `= ${count} ${count === 1 ? "väärtus" : "väärtust"}`;
    els.sendRequest.disabled = count === 0;
    const address = "https://andmed.stat.ee/api/v1/et/stat/PA111";
    const headers = ["Content-Type: application/json", "Accept: application/json"];
    els.requestPreview.textContent = [
      `POST ${address}`,
      ...headers,
      "",
      JSON.stringify(body, null, 2)
    ].join("\n");
  }

  function setProgress(step, completed = false) {
    state.currentStep = step;
    els.currentStepLabel.textContent = `SAMM ${step} / 4`;
    const percent = step === 1 ? 0 : step === 2 ? 25 : step === 3 ? 50 : completed ? 100 : 75;
    const labels = {
      1: "1. Tabeli kirjeldus",
      2: "2. Andmevalik",
      3: "3. Andmepäring",
      4: completed ? "Kõik sammud tehtud" : "4. Vastuse kontroll ja töötlus"
    };
    els.progressValue.textContent = `${percent}%`;
    els.progressText.textContent = labels[step];
    els.progressBar.style.width = `${percent}%`;
    els.completedCount.textContent = completed ? "4" : String(Math.max(0, step - 1));
    $$(".step").forEach(item => {
      const n = Number(item.dataset.step);
      const done = n < step || (completed && n === 4);
      item.classList.toggle("active", n === step && !completed);
      item.classList.toggle("done", done);
      if (n === step && !completed) item.setAttribute("aria-current", "step");
      else item.removeAttribute("aria-current");
      item.firstElementChild.textContent = done ? "✓" : n;
    });
    syncHeight();
  }

  function setResultPanelVisible(visible) {
    els.stageCard.hidden = !visible;
    els.labGrid.classList.toggle("result-pending", !visible);
    syncHeight();
  }
  function setStatus(code, kind) { els.statusBadge.textContent = code; els.statusBadge.className = kind; }
  function showResponse(data) { els.responseOutput.textContent = JSON.stringify(data, null, 2); }
  function escapeHtml(value) {
    return String(value)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }
  function showPostResponse(data, periods, values) {
    const indicator = els.indicatorSelect.value;
    const activity = els.activitySelect.value;
    const unit = indicatorUnit();
    let insideValues = false;
    let valueIndex = 0;

    const responseLines = JSON.stringify(data, null, 2).split("\n").map(line => {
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
          const period = periods[index];
          const hint = `${formatValue(values[index])} ${unit} · ${indicator} · ${activity} · ${period}`;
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
    });

    els.responseOutput.innerHTML = `<code>${responseLines.join("\n")}</code>`;
  }

  function toggleResultLinks(index, active) {
    els.responseOutput
      .querySelectorAll(`[data-result-index="${index}"], .request-code-shared`)
      .forEach(item => item.classList.toggle("is-linked", active));
  }
  function setResponseContext(label, text, kind = "neutral") {
    els.responseContextLabel.textContent = label;
    els.responseContextText.textContent = text;
    els.responseContext.className = `response-context ${kind}`;
    els.stageCard.classList.remove("response-neutral", "response-metadata", "response-data", "response-error");
    els.stageCard.classList.add(`response-${kind}`);
    els.stageCard.scrollTop = 0;
    els.responseOutput.scrollTop = 0;
  }
  function highlightNext(target = null) {
    $$(".is-next").forEach(item => item.classList.remove("is-next"));
    const guideTarget = target?.closest(".next-action-guide.contextual") || target;
    if (guideTarget) guideTarget.classList.add("is-next");
    syncHeight();
  }

  function advanceToValidation() {
    if (!state.successfulPost) return;
    if (!state.responseViewed) {
      state.responseViewed = true;
      els.validationSection.classList.remove("locked");
      els.validationSection.removeAttribute("aria-disabled");
      els.validationFields.disabled = false;
    }
    if (state.checks === 4) {
      setProgress(4, true);
      highlightNext(els.workflowKicker);
      return;
    }
    setProgress(4);
    const firstCheck = $("#validationFields .check-card:not(:has(input:checked))") || $("#validationFields .check-card");
    highlightNext(firstCheck);
  }

  function resetValidation() {
    state.responseViewed = false;
    state.checks = 0;
    els.validationSection.classList.add("locked");
    els.validationSection.setAttribute("aria-disabled", "true");
    els.validationFields.disabled = true;
    $$("#validationFields input").forEach(input => { input.checked = false; });
    els.checkScore.textContent = "0/4";
    els.takeaway.hidden = true;
    setPracticeLocked(true);
  }

  function openFlowDialog(method) {
    els.flowStatus.textContent = "Päring käib…";
    $("#flowDialogTitle").textContent = `${method}-päringu liikumine`;
    els.dialogFlowStatus.textContent = `${method}-päring on teel`;
    els.flowDialogResult.textContent = "";
    els.flowDialogResult.className = "";
    els.flowDialogClose.disabled = true;
    els.flowDialogClose.querySelector("span").textContent = "Vastus on veel teel";
    dialogTarget = null;
    if (!els.flowDialog.open) els.flowDialog.showModal();
  }

  function completeFlowDialog(method, target) {
    els.flowStatus.textContent = "Vastus on kohal";
    els.dialogFlowStatus.textContent = "200 OK";
    els.flowDialogResult.textContent = method === "GET"
      ? "Nüüd saad tabeli kirjeldusest vaadata, milliseid koode oma andmevalikus kasutada."
      : "Sinu valitud arvud on käes. Järgmisena näed neid JSON-is ja tabelis.";
    els.flowDialogResult.className = "success";
    els.flowDialogClose.querySelector("span").textContent = method === "GET" ? "Tabeli kirjelduse juurde" : "Vastuse ja tabeli juurde";
    els.flowDialogClose.disabled = false;
    dialogTarget = target;
    els.flowDialogClose.focus({ preventScroll: true });
  }

  async function animateFlow(method) {
    openFlowDialog(method);
    await window.playRequestFlow(els.dialogFlowStage, els.dialogFlowStatus, {
      method,
      sending: `Rakendus saadab ${method}-päringu`,
      processing: method === "GET" ? "API loeb tabeli PA111 metaandmeid" : "API valib tabelist PA111 küsitud andmed",
      returning: "JSON-vastus liigub rakendusse tagasi",
      arrived: "Vastus on kohal"
    });
  }

  async function loadMetadata() {
    if (els.getMetadata.disabled) return;
    setResultPanelVisible(true);
    els.stageCard.classList.remove("awaiting-response");
    els.stageCard.removeAttribute("aria-disabled");
    els.getMetadata.disabled = true;
    els.getMetadata.querySelector("span").textContent = "GET-päring on töötlemisel";
    highlightNext();
    await animateFlow("GET");
    showResponse(metadataResponse);
    els.terminalTitle.textContent = "metaandmed.json";
    setStatus("200 OK", "success");
    setResponseContext("GET-PÄRINGU VASTUS", "Kui näed loendis valueTexts sobivat nimetust, leiad selle koodi loendi values samalt kohalt. Seda koodi kasutad järgmises päringus.", "metadata");
    state.metadata = true;
    els.selectionSection.classList.remove("locked");
    els.selectionFields.disabled = false;
    els.sendSection.classList.remove("locked");
    els.sendFields.disabled = false;
    els.getMetadata.querySelector("span").textContent = "Tabeli kirjeldus on avatud";
    award("metadata", 15);
    setProgress(2);
    updateRequestPreview();
    highlightNext(els.selectionSection);
    completeFlowDialog("GET", els.responseContext);
  }

  function formatPeriod(period) {
    const quarters = { Q1: "I kv", Q2: "II kv", Q3: "III kv", Q4: "IV kv" };
    return `${period.slice(0, 4)} ${quarters[period.slice(4)]}`;
  }

  function indicatorUnit() {
    if (els.indicatorSelect.value === "NR_EMPL") return "töötajat";
    if (els.indicatorSelect.value === "GR_W_AVG_SM") return "%";
    return "€";
  }

  function formatValue(value) {
    const [whole, fraction] = String(value).split(".");
    const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, "\u00a0");
    return fraction ? `${grouped},${fraction}` : grouped;
  }

  function usesOfficialPa111Values(periods) {
    return els.indicatorSelect.value === "GR_W_AVG"
      && els.activitySelect.value === "TOTAL"
      && periods.every(period => Object.hasOwn(officialPa111Wages, period));
  }

  function simulatedValue(period) {
    const indicator = els.indicatorSelect.value;
    if (indicator === "GR_W_AVG" && els.activitySelect.value === "TOTAL" && Object.hasOwn(officialPa111Wages, period)) {
      return officialPa111Wages[period];
    }
    const activityIndex = metadataResponse.variables[1].values.indexOf(els.activitySelect.value);
    const year = Number(period.slice(0, 4));
    const quarter = Number(period.slice(-1));
    const timeIndex = (year - 2024) * 4 + quarter - 2;
    if (indicator === "NR_EMPL") return 100000 + timeIndex * 700 + activityIndex * 1200;
    if (indicator === "GR_W_AVG_SM") return Number((5.2 + timeIndex * .08 - activityIndex * .05).toFixed(1));
    const wageBase = {
      GR_W_AVG: 2007, GR_W_D1: 1150, GR_W_D2: 1320, GR_W_D3: 1490, GR_W_D4: 1660,
      GR_W_D5: 1840, GR_W_D6: 2030, GR_W_D7: 2260, GR_W_D8: 2570, GR_W_D9: 3100
    }[indicator] || 2007;
    return Math.max(1, Math.round(wageBase + timeIndex * 35 + activityIndex * 12));
  }

  function renderRResult(periods, values, officialValues) {
    const unit = indicatorUnit();
    const changeUnit = unit === "%" ? "protsendipunkti" : unit;
    const formatChange = difference => {
      const rounded = Number(difference.toFixed(1));
      const sign = rounded > 0 ? "+" : rounded < 0 ? "−" : "";
      return `${sign}${formatValue(Math.abs(rounded))} ${changeUnit}`;
    };
    const indicatorName = els.indicatorSelect.selectedOptions[0].textContent.split(" · ")[0];
    const activityName = els.activitySelect.selectedOptions[0].textContent.split(" · ")[0];
    els.rTableCaption.textContent = `${indicatorName}. ${activityName}.`;
    els.rDataSource.textContent = officialValues
      ? "Siin näed Statistikaameti tabeli PA111 palgaväärtusi."
      : "Selle valiku puhul saad arvutust proovida harjutuse jaoks loodud näidisväärtustega.";
    const rows = periods.map((period, index) => {
      const row = document.createElement("tr");
      const periodCell = document.createElement("th");
      periodCell.scope = "row";
      periodCell.textContent = formatPeriod(period);
      row.appendChild(periodCell);
      row.insertCell().textContent = `${formatValue(values[index])} ${unit}`;
      row.insertCell().textContent = index === 0 ? "—" : formatChange(values[index] - values[index - 1]);
      return row;
    });
    els.rTableRows.replaceChildren(...rows);
    els.rComparison.textContent = values.length === 1
      ? "Praegu näed ühe perioodi arvu. Muutuse võrdlemiseks saad valida vähemalt kaks perioodi."
      : `Muutus esimesest valitud perioodist viimaseni on ${formatChange(values.at(-1) - values[0])}.`;
    const calculations = periods.slice(1).map((period, index) => {
      const previous = values[index];
      const current = values[index + 1];
      return `${formatPeriod(period)}   ${formatValue(current)} − ${formatValue(previous)} = ${formatChange(current - previous)}`;
    });
    els.comparisonExample.textContent = calculations.join("\n") || "Siin on üks periood. Lahutamiseks on vaja teist väärtust.";
    els.rResult.hidden = false;
  }

  async function sendPost() {
    if (els.sendRequest.disabled) return;
    els.sendRequest.disabled = true;
    els.sendRequest.querySelector("span").textContent = "POST-päring on töötlemisel";
    els.rResult.hidden = true;
    state.successfulPost = false;
    resetValidation();
    setProgress(3);
    highlightNext();
    await animateFlow("POST");

    const periods = selectedPeriods();
    const values = periods.map(simulatedValue);
    const officialValues = usesOfficialPa111Values(periods);
    const postResponse = {
      version: "2.0",
      class: "dataset",
      label: "PA111 näidisvastus",
      id: ["Näitaja", "Tegevusala", "Vaatlusperiood"],
      size: [1, 1, periods.length],
      dimension: {
        Näitaja: { category: { index: [els.indicatorSelect.value] } },
        Tegevusala: { category: { index: [els.activitySelect.value] } },
        Vaatlusperiood: { category: { index: periods } }
      },
      value: values,
    };
    showPostResponse(postResponse, periods, values);
    renderRResult(periods, values, officialValues);
    setStatus("200 OK", "success");
    els.terminalTitle.textContent = "andmed.json";
    state.successfulPost = true;
    award("post", 25);
    els.sendRequest.disabled = false;
    els.sendRequest.querySelector("span").textContent = "Saadan andmepäringu uuesti";
    setResponseContext("POST-PÄRINGU VASTUS", "Välja value esimene arv käib esimese perioodikoodi kohta ja teine teise kohta. Kui liigud arvule, näed esile tõstetud perioodi ja teisi selle arvuga seotud koode.", "data");
    completeFlowDialog("POST", els.responseContext);
    syncHeight();
  }

  function updateChecks() {
    state.checks = $$("#validationFields input:checked").length;
    els.checkScore.textContent = `${state.checks}/4`;
    const done = state.checks === 4;
    els.takeaway.hidden = !done;
    if (done) {
      setPracticeLocked(false);
      award("validation", 25);
      setProgress(4, true);
      highlightNext(els.workflowKicker);
      window.setTimeout(() => els.workflowOptions.scrollIntoView({ behavior: "smooth", block: "center" }), 220);
    } else if (state.successfulPost) {
      setPracticeLocked(true);
      setProgress(4);
      const nextCheck = $("#validationFields .check-card:not(:has(input:checked))");
      highlightNext(nextCheck);
    }
    syncHeight();
  }

  function setPracticeLocked(locked) {
    els.practiceSuite.classList.toggle("locked", locked);
    if (locked) els.practiceSuite.setAttribute("aria-disabled", "true");
    else els.practiceSuite.removeAttribute("aria-disabled");
    els.practiceSuite.inert = locked;
    syncTestMap();
  }

  function updateQuestionVisual(question, numberLabel, index, total) {
    const toneClasses = ["question-tone-0", "question-tone-1", "question-tone-2", "question-tone-3", "question-tone-4"];
    numberLabel.textContent = `${index + 1} / ${total}`;
    question.classList.remove(...toneClasses, "question-updated");
    question.classList.add(toneClasses[index % toneClasses.length]);
    void question.offsetWidth;
    question.classList.add("question-updated");
  }

  function syncTestMap() {
    const suiteLocked = els.practiceSuite.classList.contains("locked");
    $$('button[data-open-test]', els.testMap).forEach((button, index) => {
      const id = button.dataset.openTest;
      const unlocked = state.unlockedTests.has(id) || state.completedTests.has(id);
      const complete = state.completedTests.has(id);
      const active = state.activeTest === id;
      button.disabled = suiteLocked || !unlocked;
      button.classList.toggle("active", active);
      button.classList.toggle("done", complete);
      button.classList.toggle("locked-step", !unlocked);
      if (active) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
      const status = button.querySelector("small");
      status.textContent = complete ? "läbitud" : active ? "praegu" : unlocked ? "avatud" : "lukus";
      button.querySelector("span").textContent = complete ? "✓" : String(index + 1);
    });
  }

  function openTest(id, shouldScroll = true) {
    if (!state.unlockedTests.has(id) && !state.completedTests.has(id)) return;
    state.activeTest = id;
    $$(".practice-card", els.practiceSuite).forEach(card => {
      card.hidden = card.dataset.test !== id;
    });
    syncTestMap();
    if (shouldScroll) {
      $(`button[data-open-test="${id}"]`, els.testMap)?.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
      window.setTimeout(() => $(`[data-test="${id}"]`)?.scrollIntoView({ behavior: "smooth", block: "start" }), 40);
    }
    syncHeight();
  }

  function setTestFeedback(target, tone, title, message) {
    target.className = `test-feedback${tone ? ` ${tone}` : ""}`;
    const icon = document.createElement("span");
    icon.className = "feedback-icon";
    icon.textContent = tone === "good" ? "✓" : tone === "bad" ? "↻" : "i";
    const copy = document.createElement("span");
    const heading = document.createElement("strong");
    heading.textContent = title;
    const detail = document.createElement("span");
    detail.textContent = message;
    copy.append(heading);
    if (message) copy.append(detail);
    target.replaceChildren(icon, copy);
  }

  function revealHint(id) {
    const quiz = state.quizzes[id];
    const ui = testElements(id);
    ui.hintPanel.textContent = quizHints[id][quiz.index];
    ui.hintPanel.hidden = false;
    ui.hint.textContent = "Vihje on avatud";
    ui.hint.disabled = true;
  }

  function testElements(id) {
    return {
      card: $(`[data-test="${id}"]`),
      kicker: $(`#${id}Kicker`), score: $(`#${id}Score`),
      bar: $(`#${id}Bar`), questionNumber: $(`#${id}QuestionNumber`), prompt: $(`#${id}Prompt`),
      context: $(`#${id}Context`), questionLabel: $(`#${id}QuestionLabel`),
      options: $(`#${id}Options`), feedback: $(`#${id}Feedback`), next: $(`#${id}Next`),
      hint: $(`#${id}Hint`), hintPanel: $(`#${id}HintPanel`)
    };
  }

  function markTestComplete(id) {
    if (state.completedTests.has(id)) return;
    state.completedTests.add(id);
    els.practiceCompleted.textContent = `${state.completedTests.size} / 5`;
    $(`[data-test="${id}"]`).classList.add("test-complete");
    award(`test-complete-${id}`, 15);
    const nextId = testOrder[testOrder.indexOf(id) + 1];
    if (nextId) state.unlockedTests.add(nextId);
    syncTestMap();
    if (state.completedTests.size === 5) {
      els.practiceCelebration.hidden = false;
      highlightNext();
    }
  }

  function resetWorkflowTest() {
    state.workflow.next = 0;
    state.workflow.complete = false;
    els.workflowRound.textContent = `0 / ${workflowSteps.length}`;
    els.workflowBar.style.width = "0%";
    els.workflowQuestionNumber.textContent = `1 / ${workflowSteps.length}`;
    els.workflowPrompt.textContent = "Mis järjekorras jõuad uurimisküsimusest API vastuse lugemiseni?";
    els.workflowInstruction.hidden = false;
    els.workflowFeedback.replaceChildren();
    els.workflowNext.hidden = true;
    $$("button[data-step]", els.workflowOptions).forEach(button => {
      button.disabled = false;
      button.classList.remove("placed", "wrong");
      button.querySelector("span").textContent = "?";
    });
  }

  function chooseWorkflowStep(event) {
    const button = event.target.closest("button[data-step]");
    if (!button || state.workflow.complete || button.classList.contains("placed")) return;
    const chosen = Number(button.dataset.step);
    if (chosen !== state.workflow.next) {
      button.classList.remove("wrong");
      void button.offsetWidth;
      button.classList.add("wrong");
      window.setTimeout(() => button.classList.remove("wrong"), 520);
      setTestFeedback(els.workflowFeedback, "bad", "Selle sammu juurde jõuad veidi hiljem", workflowSteps[state.workflow.next]);
      return;
    }

    button.classList.add("placed");
    button.disabled = true;
    button.querySelector("span").textContent = String(chosen + 1);
    state.workflow.next += 1;
    const done = state.workflow.next === workflowSteps.length;
    els.workflowRound.textContent = `${state.workflow.next} / ${workflowSteps.length}`;
    els.workflowBar.style.width = `${(state.workflow.next / workflowSteps.length) * 100}%`;
    els.workflowQuestionNumber.textContent = `${Math.min(state.workflow.next + 1, workflowSteps.length)} / ${workflowSteps.length}`;

    if (done) {
      state.workflow.complete = true;
      els.workflowPrompt.textContent = "Kõik kuus sammu on paigas";
      els.workflowInstruction.hidden = true;
      setTestFeedback(els.workflowFeedback, "good", "Päringust vastuseni", "GET-vastusest leiad valikute koodid. POST-vastuses on nende koodidega küsitud arvud, mille saad siduda õigete perioodidega.");
      els.workflowNext.hidden = false;
      markTestComplete("workflow");
    } else {
      setTestFeedback(els.workflowFeedback, "good", `Samm ${state.workflow.next} on paigas`);
    }
    syncHeight();
  }

  function renderQuiz(id) {
    const definition = quizDefinitions[id];
    const quiz = state.quizzes[id];
    const ui = testElements(id);
    const round = definition.rounds[quiz.index];
    ui.context.textContent = round.context;
    ui.context.closest(".test-context").hidden = false;
    ui.questionLabel.textContent = "Küsimus";
    ui.questionNumber.hidden = false;
    ui.prompt.textContent = round.prompt;
    updateQuestionVisual(ui.prompt.closest(".test-question"), ui.questionNumber, quiz.index, definition.rounds.length);
    ui.score.textContent = `${quiz.score} ${quiz.score === 1 ? "õige" : "õiget"}`;
    ui.bar.style.width = `${(quiz.index / definition.rounds.length) * 100}%`;
    ui.feedback.replaceChildren();
    ui.next.hidden = true;
    delete ui.next.dataset.advanceTo;
    ui.next.textContent = quiz.index === definition.rounds.length - 1 ? "Harjutuse kokkuvõte" : "Järgmine küsimus";
    quiz.locked = false;
    ui.hint.hidden = false;
    ui.hint.disabled = false;
    ui.hint.textContent = "Vihje";
    ui.hintPanel.hidden = true;
    ui.hintPanel.textContent = "";
    const letters = ["A", "B", "C", "D"];
    const buttons = round.options.map((option, index) => {
      const answer = document.createElement("button");
      answer.type = "button";
      answer.dataset.answer = String(index);
      const key = document.createElement("b");
      key.className = "answer-key";
      key.textContent = letters[index];
      const value = document.createElement("span");
      value.textContent = option;
      answer.append(key, value);
      return answer;
    });
    ui.options.replaceChildren(...buttons);
  }

  function chooseQuizAnswer(event) {
    const button = event.target.closest("button[data-answer]");
    const id = event.currentTarget.closest("[data-test]")?.dataset.test;
    if (!button || !id || !quizDefinitions[id]) return;
    const quiz = state.quizzes[id];
    if (quiz.locked || quiz.complete) return;
    const definition = quizDefinitions[id];
    const round = definition.rounds[quiz.index];
    const selected = Number(button.dataset.answer);
    const correct = selected === round.correct;
    const ui = testElements(id);

    if (!correct) {
      button.disabled = true;
      button.classList.add("wrong");
      revealHint(id);
      setTestFeedback(ui.feedback, "bad", "Võid vihje abil uuesti proovida");
      syncHeight();
      return;
    }

    quiz.locked = true;
    quiz.score += 1;
    award(`${id}-${quiz.index}`, 5);
    $$("button[data-answer]", ui.options).forEach((item, index) => {
      item.disabled = true;
      if (index === round.correct) item.classList.add("correct");
    });
    ui.score.textContent = `${quiz.score} ${quiz.score === 1 ? "õige" : "õiget"}`;
    ui.bar.style.width = `${((quiz.index + 1) / definition.rounds.length) * 100}%`;
    setTestFeedback(ui.feedback, "good", "Jah", round.why);
    ui.hint.hidden = true;
    ui.hintPanel.hidden = true;
    ui.next.hidden = false;
    ui.next.focus({ preventScroll: true });
    syncHeight();
  }

  function nextQuizRound(event) {
    const advanceTo = event.currentTarget.dataset.advanceTo;
    if (advanceTo) {
      delete event.currentTarget.dataset.advanceTo;
      openTest(advanceTo);
      return;
    }
    const id = event.currentTarget.closest("[data-test]")?.dataset.test;
    if (!id || !quizDefinitions[id]) return;
    const quiz = state.quizzes[id];
    const definition = quizDefinitions[id];
    if (!quiz.locked || quiz.complete) return;
    const ui = testElements(id);
    if (quiz.index < definition.rounds.length - 1) {
      quiz.index += 1;
      renderQuiz(id);
      ui.context.focus();
      return;
    }

    quiz.complete = true;
    ui.context.closest(".test-context").hidden = true;
    ui.questionLabel.textContent = "Kokkuvõte";
    ui.questionNumber.hidden = true;
    ui.prompt.textContent = `Õigeid vastuseid ${quiz.score} / ${definition.rounds.length}`;
    setTestFeedback(ui.feedback, "good", "Said harjutuse läbi", definition.completion);
    ui.hint.hidden = true;
    ui.hintPanel.hidden = true;
    markTestComplete(id);
    const nextId = testOrder[testOrder.indexOf(id) + 1];
    if (nextId) {
      ui.next.hidden = false;
      ui.next.dataset.advanceTo = nextId;
      ui.next.textContent = "Järgmine harjutus";
    } else {
      ui.next.hidden = true;
      window.setTimeout(() => els.practiceCelebration.scrollIntoView({ behavior: "smooth", block: "center" }), 120);
    }
    syncHeight();
  }

  function resetTests() {
    state.completedTests = new Set();
    state.unlockedTests = new Set(["workflow"]);
    state.activeTest = "workflow";
    state.workflow = { next: 0, complete: false };
    Object.keys(quizDefinitions).forEach(id => {
      state.quizzes[id] = { index: 0, score: 0, locked: false, complete: false };
    });
    els.practiceCompleted.textContent = "0 / 5";
    els.practiceCelebration.hidden = true;
    $$(".practice-card", els.practiceSuite).forEach(card => card.classList.remove("test-complete"));
    resetWorkflowTest();
    Object.keys(quizDefinitions).forEach(renderQuiz);
    openTest("workflow", false);
    syncTestMap();
  }

  function resetLab() {
    state = initialState();
    dialogTarget = null;
    if (els.flowDialog.open) els.flowDialog.close();
    setResultPanelVisible(false);
    els.stageCard.classList.add("awaiting-response");
    els.stageCard.setAttribute("aria-disabled", "true");
    els.selectionSection.classList.add("locked");
    els.selectionFields.disabled = true;
    els.sendSection.classList.add("locked");
    els.sendFields.disabled = true;
    resetValidation();
    $$("#selectionFields input[type='checkbox']").forEach(input => { input.checked = false; });
    els.indicatorSelect.value = "";
    els.activitySelect.value = "";
    els.getMetadata.disabled = false;
    els.getMetadata.querySelector("span").textContent = "Saadan GET-päringu";
    els.sendRequest.querySelector("span").textContent = "Saadan andmepäringu (POST)";
    els.rResult.hidden = true;
    els.terminalTitle.textContent = "vastus.json";
    setStatus("—", "neutral");
    setResponseContext("API VASTUS", "Siia ilmub päringu vastus JSON-vormingus.");
    showResponse({ status: "Päringut pole veel saadetud" });
    els.flowStatus.textContent = "Päringut pole veel saadetud";
    updateRequestPreview();
    resetTests();
    setProgress(1);
    highlightNext(els.getMetadata);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function syncHeight() {
    const params = new URLSearchParams(location.search);
    if (window.self === window.top && params.get("embed") !== "1" && params.get("embedMode") !== "1") return;
    const height = Math.ceil(document.documentElement.scrollHeight);
    window.parent.postMessage({ type: "simfluence:resize", height }, "*");
    window.parent.postMessage({ type: "resize", height }, "*");
  }

  els.getMetadata.addEventListener("click", loadMetadata);
  els.sendRequest.addEventListener("click", sendPost);
  els.responseOutput.addEventListener("pointerover", event => {
    const value = event.target.closest(".response-value");
    if (value) toggleResultLinks(value.dataset.resultIndex, true);
  });
  els.responseOutput.addEventListener("pointerout", event => {
    const value = event.target.closest(".response-value");
    if (value) toggleResultLinks(value.dataset.resultIndex, false);
  });
  els.responseOutput.addEventListener("focusin", event => {
    const value = event.target.closest(".response-value");
    if (value) toggleResultLinks(value.dataset.resultIndex, true);
  });
  els.responseOutput.addEventListener("focusout", event => {
    const value = event.target.closest(".response-value");
    if (value) toggleResultLinks(value.dataset.resultIndex, false);
  });
  els.flowDialogClose.addEventListener("click", () => els.flowDialog.close());
  els.flowDialog.addEventListener("cancel", event => {
    if (els.flowDialogClose.disabled) event.preventDefault();
  });
  els.flowDialog.addEventListener("close", () => {
    if (!dialogTarget) return;
    const target = dialogTarget;
    dialogTarget = null;
    if (state.successfulPost) advanceToValidation();
    target.focus({ preventScroll: true });
    target.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  els.resetButton.addEventListener("click", resetLab);
  els.selectionFields.addEventListener("change", () => {
    updateRequestPreview();
    if (state.metadata && !state.successfulPost) {
      highlightNext(els.sendRequest.disabled ? els.selectionSection : els.sendRequest);
    }
  });
  els.validationFields.addEventListener("change", updateChecks);
  els.workflowOptions.addEventListener("click", chooseWorkflowStep);
  els.workflowNext.addEventListener("click", () => openTest("jsonQuiz"));
  els.testMap.addEventListener("click", event => {
    const button = event.target.closest("button[data-open-test]");
    if (button) openTest(button.dataset.openTest);
  });
  $$(".quiz-options", els.practiceSuite).forEach(options => options.addEventListener("click", chooseQuizAnswer));
  $$(".next-question", els.practiceSuite).forEach(button => button.addEventListener("click", nextQuizRound));
  $$(".hint-button", els.practiceSuite).forEach(button => button.addEventListener("click", event => {
    const id = event.currentTarget.closest("[data-test]")?.dataset.test;
    if (id && state.quizzes[id] && !state.quizzes[id].locked) revealHint(id);
  }));
  els.restartTests.addEventListener("click", () => {
    resetTests();
    setPracticeLocked(false);
    els.testMap.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  window.addEventListener("message", event => {
    if (event.data?.type === "simfluence:measure" || event.data?.type === "measure") syncHeight();
  });

  const params = new URLSearchParams(location.search);
  if (params.get("embed") === "1" || params.get("embedMode") === "1") document.body.classList.add("embed-mode");
  if ("ResizeObserver" in window) new ResizeObserver(syncHeight).observe(document.body);
  populateSelectionOptions();
  updateRequestPreview();
  resetTests();
  setPracticeLocked(true);
  setProgress(1);
  highlightNext(els.getMetadata);
  window.setTimeout(syncHeight, 100);
})();
