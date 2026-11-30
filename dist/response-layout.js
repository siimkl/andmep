(() => {
  "use strict";

  const control = document.querySelector(".lab-grid > .control-card");
  const response = document.querySelector(".lab-grid > .stage-card");

  function fitResponse() {
    const height = control.getBoundingClientRect().height;
    response.style.setProperty("--request-card-height", `${height}px`);
  }

  fitResponse();
  if ("ResizeObserver" in window) {
    new ResizeObserver(fitResponse).observe(control, { box: "border-box" });
  } else {
    window.addEventListener("resize", fitResponse);
  }
})();
