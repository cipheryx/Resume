// Certificate viewer, record list, and the switch that starts the 3D scene.
function setupCertificates() {
  const viewer = document.getElementById("viewer");
  const image = viewer.querySelector("img");
  const caption = viewer.querySelector("figcaption");
  document.querySelectorAll("[data-cert]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      image.src = trigger.dataset.cert;
      image.alt = `${trigger.dataset.caption} certificate`;
      caption.textContent = trigger.dataset.caption;
      viewer.showModal();
    });
  });
  viewer.addEventListener("click", (event) => {
    if (event.target === viewer) viewer.close();
  });
}

function setupRecords() {
  const button = document.querySelector(".records-toggle");
  const records = [...document.querySelectorAll(".record")];
  const sync = () => {
    const allOpen = records.every((record) => record.open);
    button.textContent = allOpen ? "Close all" : "Open all";
  };
  button.hidden = false;
  button.addEventListener("click", () => {
    const open = !records.every((record) => record.open);
    records.forEach((record) => { record.open = open; });
  });
  records.forEach((record) => record.addEventListener("toggle", sync));
}

async function setupStage() {
  const stage = document.querySelector(".stage");
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // Reserve the scroll track before loading so the page never jumps afterwards.
  stage.classList.add("is-scroll");
  try {
    const { startStage } = await import("./stage.js?v=15");
    await startStage(stage);
  } catch (error) {
    console.warn("3D scene unavailable, showing the still image instead.", error);
    stage.classList.remove("is-scroll");
  }
}

setupCertificates();
setupRecords();
setupStage();
