(() => {
  "use strict";

  const travelTime = 2250;
  const processingTime = 1100;
  const arrivalTime = 650;

  window.playRequestFlow = async (stage, status, {
    method, format = "JSON", sending, processing, returning, arrived,
    processAfterReturn = false, signal
  }) => {
    stage.querySelector("[data-flow-method]").textContent = method;
    stage.querySelector("[data-flow-format]").textContent = format;
    stage.style.setProperty("--travel-time", `${travelTime}ms`);

    const phases = [
      ["sending", sending, travelTime],
      ["returning", returning, travelTime],
      ["received", arrived, arrivalTime]
    ];
    phases.splice(processAfterReturn ? 2 : 1, 0, ["processing", processing, processingTime]);

    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      for (const [phase, description, duration] of phases) {
        if (signal?.aborted) return;
        stage.dataset.flowPhase = phase;
        status.textContent = description;
        await new Promise(resolve => window.setTimeout(resolve, duration));
      }
    }

    if (!signal?.aborted) stage.dataset.flowPhase = "complete";
  };
})();
