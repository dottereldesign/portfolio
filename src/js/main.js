import "./theme.js?v=charcoal";
import "./navigation.js?v=dock-2";
import "./section-reveals.js?v=static-activity";
import "./story.js?v=about-spacing";
import "./footer-palette.js";

const year = new Date().getFullYear();
document.querySelector("#portfolio-label").append(` / ${year}`);
document.querySelector("[data-current-year]").textContent = year;
