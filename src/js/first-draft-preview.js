const feature = document.querySelector("#first-draft");
const picker = feature.querySelector(".draft-picker");
const select = picker.querySelector("select");
const title = feature.querySelector("h3");
const intro = feature.querySelector("[data-draft-intro]");
const detail = feature.querySelector("[data-draft-detail]");

// The published version lives in the HTML and works without JavaScript.
const versions = [
  ["Anywhere", title.textContent, intro.innerHTML, detail.innerHTML],
  [
    "Delivery",
    "The words are only half the idea.",
    "You can write down a line and still forget how it went. Was there a pause before the last word? Did the melody go up or down? <strong>First Draft Pocket</strong> lets you record it on your Android phone while it’s fresh.",
    "When you reconnect to <strong>First Draft</strong> on Windows, your recordings and saved lines sync to your PC. Listen back to that first idea as you write, then record a different delivery and compare the two.",
  ],
  [
    "Voice memos",
    "Which beat went with that voice memo?",
    "A recording called “New Recording 47” tells you very little a week later. In <strong>First Draft Pocket</strong>, you can take a beat with you on Android and record a verse against it, even offline.",
    "When you reconnect, each take syncs to the right song in <strong>First Draft</strong> on Windows. Press play and you’ll hear your voice come in exactly where you recorded it. No hunting through files or lining up audio by hand.",
  ],
  [
    "Offline",
    "Take the beat with you.",
    "Open an instrumental in <strong>First Draft</strong> on Windows, scan a QR code with your Android phone and save the song offline. Now you can take your beat and lyrics wherever you like.",
    "Put on headphones and try a chorus on your lunch break, even without a signal. Back home, open both apps on the same Wi-Fi. Your takes sync to your PC so you can hear which one works.",
  ],
  [
    "Poetry",
    "Hear your poem before you perform it.",
    "Read a verse straight through. Then try it again with a longer pause before the last line. With <strong>First Draft Pocket</strong> on Android, you can record both readings wherever you find a quiet minute.",
    "Your takes sync to <strong>First Draft</strong> on Windows when you reconnect. Loop a passage, follow the words on screen and listen for the places you run out of breath. Change a line and try it again.",
  ],
  [
    "Demo",
    "From a hummed melody to a demo.",
    "A melody comes to you on the walk home. You’ve got the tune but none of the words. Open <strong>First Draft Pocket</strong> on your Android phone and hum it over a beat you saved earlier.",
    "When you reconnect to your PC, the recording syncs to <strong>First Draft</strong> on Windows. Loop the melody while you write the lyrics, record a vocal take and export an MP3 to send to your band.",
  ],
  [
    "Takes",
    "One verse. Three different ways to deliver it.",
    "Come in just ahead of the beat. Try it a little later. Leave the last word hanging. <strong>First Draft Pocket</strong> lets you record each version on your Android phone and keep them all.",
    "When your phone reconnects to <strong>First Draft</strong> on Windows, all three takes sync to the same track. Switch between them on your PC and hear what a fraction of a second does to the rhythm.",
  ],
  [
    "Microphone",
    "Your phone is the microphone.",
    "The quietest room in the house might be nowhere near your PC. Pair <strong>First Draft Pocket</strong> on Android with the Windows app, put on headphones and take your backing track into the next room.",
    "Record a vocal or a spoken word piece on your phone. The takes sync back to <strong>First Draft</strong> on your PC over Wi-Fi, ready to play alongside the track. You can even export the vocals as separate WAV files.",
  ],
  [
    "Stash",
    "Save a line for a song you haven’t written yet.",
    "Sometimes you get one good line and have no idea where it belongs. Save it in Stash, the notebook inside <strong>First Draft Pocket</strong> on Android. When you find a beat that fits, record yourself trying it out.",
    "Your lines and recordings sync to your PC when you reconnect to <strong>First Draft</strong> on Windows. The recording stays with the beat. The line stays in Stash, where you can use it in any song.",
  ],
  [
    "The build",
    "Eight bars in on your phone. Eight bars in on your PC.",
    "I designed and built <strong>First Draft</strong> around a simple idea. If you start singing eight bars into a track on your phone, that’s exactly where you should hear your voice come in when you play it back on your PC.",
    "Save a backing track in <strong>First Draft Pocket</strong> on Android and record over it anywhere, even offline. When you reconnect, each take syncs into place in the Windows app. You can compare takes without lining up audio by hand.",
  ],
];

versions.forEach(([label], index) => {
  const number = index + 1;
  select.add(new Option(`${String(number).padStart(2, "0")} ${label}`, String(number)));
});

function show(index) {
  select.selectedIndex = index;
  const [, headline, first, second] = versions[index];
  title.textContent = headline;
  intro.innerHTML = first;
  detail.innerHTML = second;
}

function choose(index) {
  show((index + versions.length) % versions.length);
  const url = new URL(location.href);
  url.searchParams.set("draft", select.value);
  url.hash = "first-draft";
  history.replaceState(history.state, "", url);
}

const requested = new URLSearchParams(location.search).get("draft");
select.value = requested;
show(Math.max(0, select.selectedIndex));
title.setAttribute("aria-live", "polite");
select.addEventListener("change", () => choose(select.selectedIndex));
for (const button of picker.querySelectorAll("[data-step]")) {
  button.addEventListener("click", () => choose(select.selectedIndex + Number(button.dataset.step)));
}
picker.hidden = false;
