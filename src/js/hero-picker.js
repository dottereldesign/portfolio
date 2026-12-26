// Keep the selected preview in the URL so it can be shared or reloaded.
export function setupHeroPicker(controls, key, apply) {
  const picker = controls.querySelector("select");
  const requested = new URL(location.href).searchParams.get(key);
  const options = [...picker.options];
  const initial = options.find(option => option.defaultSelected) ?? options[0];
  picker.value = options.some(option => option.value === requested) ? requested : initial.value;
  apply(picker.selectedOptions[0]);

  function choose() {
    apply(picker.selectedOptions[0]);
    const url = new URL(location.href);
    if (picker.value === initial.value) url.searchParams.delete(key);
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
