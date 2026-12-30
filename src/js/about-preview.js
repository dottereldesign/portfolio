import { setupCopyPicker } from "./copy-picker.js?rev=initial";

const story = document.querySelector(".story");
const styles = document.createElement("link");
styles.rel = "stylesheet";
// Vite treats ?v= URLs as immutable, even while the preview styles are being edited.
styles.href = new URL("../styles/about-preview.css?rev=20", import.meta.url);
styles.onload = () => {
  // Share the real chapter rows, including when the illustrations stack on mobile.
  const feature = story.querySelector(".story__feature");
  for (const figure of feature.querySelectorAll("[data-scene]")) {
    const field = document.createElement("div");
    field.className = "story__band";
    field.dataset.for = figure.dataset.scene;
    field.setAttribute("aria-hidden", "true");
    feature.append(field);
  }
  setupCopyPicker({
    picker: story.querySelector(".draft-picker"),
    param: "about",
    hash: "about",
    initial: 11,
    versions: [
      ["Colour fields", "fields"],
      ["Split page", "split"],
      ["Orbit", "orbit"],
      ["Dot fade", "dots"],
      ["Isometric", "iso"],
      ["Index", "index"],
      ["Contours", "contours"],
      ["Fold", "fold"],
      ["Timeline", "timeline"],
      ["Ink", "ink"],
      ["Gallery", "gallery"],
      ["Alcoves", "alcoves"],
      ["Crop marks", "crop"],
      ["Folio", "folio"],
      ["Ridgeline", "ridge"],
      ["Tracks", "tracks"],
      ["Chamfer", "chamfer"],
      ["Grid paper", "grid"],
      ["Vinyl", "vinyl"],
      ["Graphite", "graphite"],
    ],
    render([, backdrop]) {
      story.dataset.backdrop = backdrop;
    },
  });
};
document.head.append(styles);
