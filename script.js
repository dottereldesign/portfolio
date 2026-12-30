import "./src/js/theme.js?v=charcoal";
import "./src/js/navigation.js?v=dock-2";
import "./src/js/section-reveals.js?v=diploma-preview";
import "./src/js/story.js?v=about-spacing";
import "./src/js/story-motion.js?v=measure-2";
import "./src/js/footer-palette.js";
const year = new Date().getFullYear();
document.querySelector("#portfolio-label").append(` / ${year}`);
document.querySelector("[data-current-year]").textContent = year;
