import { setupCopyPicker } from "./copy-picker.js";

const feature = document.querySelector("#first-draft");
const title = feature.querySelector("h3");
const intro = feature.querySelector("[data-draft-intro]");
const detail = feature.querySelector("[data-draft-detail]");

// The published version lives in the HTML and works without JavaScript.
const versions = [
  ["First line", title.textContent, intro.innerHTML, detail.innerHTML],
  [
    "The hook",
    "Write a chorus by singing back to yourself.",
    "Try leaving the last two bars of your verse on repeat. After a few passes you might find yourself singing an answer to your own voice. That could be the start of a chorus.",
    "I built <strong>First Draft</strong> so you can write like that. In the Windows app, you can loop a recording with the lyrics in front of you, then record your reply over the beat.",
  ],
  [
    "Last 10s",
    "That was good. Was I recording?",
    "Sometimes the line you want to keep comes out while you’re still warming up. I added a setting called <strong>Remember last 10s</strong> to my songwriting app, <strong>First Draft</strong>, for exactly that moment.",
    "Switch it on before you play the beat. If you freestyle a line you like, save the last ten seconds from your mic as a take. Play it back while you write down the words.",
  ],
  [
    "Across loops",
    "One hook, split across two takes.",
    "You start singing just before the beat loops and finish on the next pass. Now the first half of your hook is at the end of one take and the rest is on another.",
    "That’s why <strong>First Draft Pocket</strong> keeps the whole session on your Android phone. You can save one continuous vocal as a WAV and still compare the individual takes.",
  ],
  [
    "Voice Stash",
    "A good line can wait for the right beat.",
    "Sometimes a line you love belongs in a different song. In <strong>First Draft</strong>, you can save the words and up to 20 seconds of your delivery together in <strong>Voice Stash</strong>.",
    "When you start a new track, look for ideas within five beats per minute of its tempo. Play a few back and hear how you originally phrased them before trying them over the new beat.",
  ],
  [
    "Timing",
    "Half a beat early, on purpose.",
    "I loved recording ideas on my phone. Lining them up with the beat again on my PC drove me mad. So I built <strong>First Draft Pocket</strong> for Android to remember where I came in.",
    "Say you start singing just ahead of the drums. When the paired apps sync over Wi-Fi, you’ll hear that same early entrance in <strong>First Draft</strong> on Windows.",
  ],
  [
    "Rewrites",
    "Which words did I sing on take three?",
    "By the time you’ve finished rewriting a verse, your favourite recording might be two drafts behind. I designed <strong>First Draft</strong> to keep the lyrics you used with each take.",
    "Play an earlier recording and the words open beside the beat. Loop the line while you try a rewrite, then switch back to hear whether the old wording had a better rhythm.",
  ],
  [
    "Space bar",
    "Why I put Record on the space bar.",
    "I often know what I want to try next before I’ve finished the take I’m on. I wanted to keep my hands on the keyboard and get straight into the next one.",
    "In <strong>First Draft</strong> for Windows, hold Space in Studio to record over the beat. Let go to save the take. When you’re typing lyrics, Ctrl+Space keeps the space bar free for writing.",
  ],
  [
    "Offline",
    "Start a song with just your phone.",
    "Import an instrumental into <strong>First Draft Pocket</strong> on Android and let it loop while you work out a verse. You can record offline, even before you’ve paired your phone with a PC.",
    "Pair it with <strong>First Draft</strong> on Windows when you’re ready. Open both apps on the same Wi-Fi and your beat and vocals sync as separate tracks, with your timing intact.",
  ],
  [
    "Studio",
    "A songwriting studio for Windows and Android.",
    "I designed and built <strong>First Draft</strong> for people who work out their lyrics by singing or rapping over a beat. You can write a verse and record it a few bars at a time.",
    "Try another delivery in <strong>First Draft Pocket</strong> on Android. Once the paired apps sync over Wi-Fi, compare takes on Windows and star your favourites. You can export the result as an MP3 demo.",
  ],
];

setupCopyPicker({
  picker: feature.querySelector(".draft-picker"),
  param: "draft",
  hash: "first-draft",
  versions,
  render([, headline, first, second]) {
    title.textContent = headline;
    intro.innerHTML = first;
    detail.innerHTML = second;
  },
});
title.setAttribute("aria-live", "polite");
