const motions = {
  designer: ["Tracking", "Curtain", "Hinge", "Wipe", "Split", "Float", "Outline", "Draw", "Wave", "Focus"],
  developer: ["Scramble", "Binary", "Centre", "Cursor", "Pairs", "Reverse", "Hex", "Columns", "Shuffle", "Pulse"],
  engineer: ["Matter", "Rain", "Orbit", "Sweep", "Magnets", "Embers", "Prism", "Grid", "Ripple", "Burst"],
};
const count = motions.engineer.length;
const number = (index) => String(index + 1).padStart(2, "0");

export function setupRolePicker(onPlay) {
  const picker = document.createElement("div");
  picker.className = "role-picker";
  picker.setAttribute("role", "group");
  picker.setAttribute("aria-label", "Title animations");
  picker.innerHTML = `
    <button type="button" data-motion-step="-1" aria-label="Previous preset">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12H4m7-7-7 7 7 7"/></svg>
    </button>
    <button type="button" class="role-picker__preset" aria-label="Customise title motions"
      aria-expanded="false" aria-controls="role-options" aria-describedby="role-current">
      <span id="role-current" aria-live="polite">
        <span class="role-picker__number"></span><span class="role-picker__name"></span>
      </span>
      <svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg>
    </button>
    <button type="button" data-motion-step="1" aria-label="Next preset">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>
    </button>
    <button type="button" class="role-picker__replay" aria-label="Replay titles" title="Replay titles">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4v6h6M4 10a8.25 8.25 0 1 1 .9 6.5"/></svg>
    </button>
    <div id="role-options" class="role-picker__options" hidden>
      <strong>Title animations</strong>
      <button type="button" aria-label="Close title motions">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>
      </button>
      <label>Designer<select name="designer" aria-label="Designer motion"></select></label>
      <label>Developer<select name="developer" aria-label="Developer motion"></select></label>
      <label>AI Engineer<select name="engineer" aria-label="AI Engineer motion"></select></label>
    </div>`;
  document.querySelector(".site-header > .logo").after(picker);

  const trigger = picker.querySelector(".role-picker__preset");
  const panel = picker.querySelector(".role-picker__options");
  const selects = [...panel.querySelectorAll("select")];
  const params = new URLSearchParams(location.search);
  function readIndex(key, fallback) {
    const index = Number(params.get(key)) - 1;
    return Number.isInteger(index) && index >= 0 && index < count ? index : fallback;
  }

  let preset = readIndex("roles", motions.engineer.indexOf("Orbit"));
  for (const select of selects) {
    motions[select.name].forEach((name, index) => {
      select.add(new Option(`${number(index)} ${name}`, String(index + 1)));
    });
    select.selectedIndex = readIndex(select.name, preset);
  }

  function play(updateUrl = false) {
    const indices = Object.fromEntries(selects.map((select) => [select.name, select.selectedIndex]));
    const mixed = selects.some((select) => select.selectedIndex !== indices.engineer);
    if (!mixed) preset = indices.engineer;
    picker.querySelector(".role-picker__number").textContent = mixed ? "" : number(preset);
    picker.querySelector(".role-picker__name").textContent = mixed ? "Mixed" : motions.engineer[preset];
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set("roles", String(preset + 1));
      for (const select of selects) {
        if (select.selectedIndex === preset) url.searchParams.delete(select.name);
        else url.searchParams.set(select.name, select.value);
      }
      history.replaceState(history.state, "", url);
    }
    onPlay(indices);
  }

  function close(restoreFocus = false) {
    panel.hidden = true;
    trigger.setAttribute("aria-expanded", "false");
    if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  trigger.addEventListener("click", (event) => {
    if (!panel.hidden) return close();
    panel.hidden = false;
    trigger.setAttribute("aria-expanded", "true");
    if (event.detail === 0) selects[0].focus({ preventScroll: true });
  });
  panel.querySelector("button").addEventListener("click", () => close(true));
  panel.addEventListener("change", () => {
    close(true);
    play(true);
  });
  for (const button of picker.querySelectorAll("[data-motion-step]")) {
    button.addEventListener("click", () => {
      preset = (preset + Number(button.dataset.motionStep) + count) % count;
      for (const select of selects) select.selectedIndex = preset;
      play(true);
    });
  }
  picker.querySelector(".role-picker__replay").addEventListener("click", () => play());
  function closeOutside(event) {
    if (!panel.hidden && !panel.contains(event.target) && !trigger.contains(event.target)) close();
  }
  document.addEventListener("pointerdown", closeOutside);
  document.addEventListener("focusin", closeOutside);
  document.addEventListener("keydown", (event) => {
    if (!panel.hidden && event.key === "Escape") close(true);
  });
  play();
}
