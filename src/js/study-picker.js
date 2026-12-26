export function setupStudyPicker(study, replay) {
  const controls = study.querySelector(".study-picker");
  if (!controls) return;
  const picker = controls.querySelector("select");
  const query = new URLSearchParams(location.search);
  const choice = query.get("study");
  const initial = study.dataset.study;
  const preview = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname)
    || query.get("preview") === "study";

  picker.value = [...picker.options].some(option => option.value === choice) ? choice : initial;
  study.dataset.study = picker.value;
  controls.hidden = !preview;
  if (!preview) return;

  function choose() {
    study.dataset.study = picker.value;
    const url = new URL(location.href);
    if (picker.value === initial) url.searchParams.delete("study");
    else url.searchParams.set("study", picker.value);
    history.replaceState(history.state, "", url);
    replay();
  }

  controls.querySelector(".study-replay").addEventListener("click", replay);
  picker.addEventListener("change", choose);
  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const count = picker.options.length;
      picker.selectedIndex = (picker.selectedIndex + Number(button.dataset.step) + count) % count;
      choose();
    });
  }
}
