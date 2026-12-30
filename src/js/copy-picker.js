// Each preview owns its query parameter so both selections survive a reload.
export function setupCopyPicker({ picker, param, hash, versions, render, initial = 1 }) {
  const select = picker.querySelector("select");
  versions.forEach(([label], index) => {
    const number = String(index + 1);
    select.add(new Option(`${number.padStart(2, "0")} ${label}`, number));
  });

  function show(index) {
    select.selectedIndex = (index + versions.length) % versions.length;
    render(versions[select.selectedIndex]);
  }

  function choose(index) {
    show(index);
    const url = new URL(location.href);
    url.searchParams.set(param, select.value);
    url.hash = hash;
    history.replaceState(history.state, "", url);
  }

  select.value = new URLSearchParams(location.search).get(param) ?? String(initial);
  show(Math.max(0, select.selectedIndex));
  select.addEventListener("change", () => choose(select.selectedIndex));
  for (const button of picker.querySelectorAll("[data-step]")) {
    button.addEventListener("click", () => choose(select.selectedIndex + Number(button.dataset.step)));
  }
  picker.hidden = false;
}
