import { channels } from "./data.js";
import { setupDirectory } from "./utils/directory.js";
import { setupTheme } from "./utils/theme.js";

function initializeApp() {
  setupTheme();
  setupDirectory(channels);
  document.getElementById("year").textContent = new Date().getFullYear();
}

document.addEventListener("DOMContentLoaded", initializeApp);
