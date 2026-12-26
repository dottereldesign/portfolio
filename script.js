import "./src/js/theme.js?v=moogle-theme";
import "./src/js/navigation.js";
import "./src/js/text-scramble.js?v=study-1";
import "./src/js/jw-motion.js?v=moogle-theme";
import "./src/js/section-reveals.js?v=first-draft-1";
import "./src/js/story.js";
import "./src/js/story-motion.js";
import "./src/js/footer-palette.js";

const year = new Date().getFullYear();
document.querySelector("#portfolio-label").append(` / ${year}`);
document.querySelector("[data-current-year]").textContent = year;
