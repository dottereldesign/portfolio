import "./theme.js?v=charcoal";
import "./navigation.js?v=dock-2";
import "./section-reveals.js?v=class-of-2025";
import "./story.js?v=single-about";
import "./footer-palette.js";

const year = new Date().getFullYear();
document.querySelector("#portfolio-label").append(` / ${year}`);
document.querySelector("[data-current-year]").textContent = year;
