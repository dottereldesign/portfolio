import "./theme.js?v=charcoal";
import "./navigation.js?v=dock-2";
import "./section-reveals.js?rev=first-draft-writing";
import "./story.js?rev=rotate-before-play";
import "./footer-palette.js";

const year = new Date().getFullYear();
document.querySelector("#portfolio-label").append(` / ${year}`);
document.querySelector("[data-current-year]").textContent = year;
