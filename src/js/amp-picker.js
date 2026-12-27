export function setupAmpPicker(names, onChange) {
  const picker = document.createElement("div");
  picker.className = "amp-picker";
  picker.innerHTML = `
    <button type="button" data-step="-1" aria-label="Previous ampersand">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
    </button>
    <select aria-label="Ampersand style"></select>
    <button type="button" data-step="1" aria-label="Next ampersand">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
    </button>`;

  const select = picker.querySelector("select");
  names.forEach((name, index) => {
    const value = String(index + 1);
    select.add(new Option(`${value.padStart(2, "0")} ${name}`, value));
  });
  select.value = new URLSearchParams(location.search).get("amp") ?? "1";
  if (select.selectedIndex === -1) select.selectedIndex = 0;

  function choose() {
    const url = new URL(location.href);
    url.searchParams.set("amp", select.value);
    for (const key of ["roles", "designer", "developer", "engineer"]) url.searchParams.delete(key);
    history.replaceState(history.state, "", url);
    onChange(select.selectedIndex);
  }

  select.addEventListener("change", choose);
  for (const button of picker.querySelectorAll("button")) {
    button.addEventListener("click", () => {
      select.selectedIndex = (select.selectedIndex + Number(button.dataset.step) + names.length) % names.length;
      choose();
    });
  }
  document.querySelector(".site-header > .logo").after(picker);
  onChange(select.selectedIndex);
}
