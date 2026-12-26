// Keep both previews in the URL so a reload plays the chosen combination.
export function setupHeroPicker(controls, key, apply) {
  const picker = controls.querySelector("select");
  const requested = new URL(location.href).searchParams.get(key);
  picker.value = [...picker.options].some(option => option.value === requested)
    ? requested : picker.options[0].value;
  apply(picker.value);

  function choose() {
    apply(picker.value);
    const url = new URL(location.href);
    if (picker.value === "0") url.searchParams.delete(key);
    else url.searchParams.set(key, picker.value);
    history.replaceState(history.state, "", url);
  }

  picker.addEventListener("change", choose);
  for (const button of controls.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => {
      const count = picker.options.length;
      picker.selectedIndex = (picker.selectedIndex + Number(button.dataset.step) + count) % count;
      choose();
    });
  }
}
