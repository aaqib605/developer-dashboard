/* =========================================================
   COMMIT 8: LIGHT AND DARK THEME SWITCHER
   ========================================================= */

/* ---------------------------------------------------------
   1. SELECT HTML ELEMENTS
   --------------------------------------------------------- */

// Select the root <html> element.
const root = document.documentElement;

// Select the theme toggle button.
const themeButton = document.querySelector("#theme-toggle");

/* ---------------------------------------------------------
   2. DETECT SYSTEM PREFERENCE
   --------------------------------------------------------- */

// Check whether the operating system prefers dark mode.
const systemTheme = window.matchMedia("(prefers-color-scheme: dark)");

// Key used to store the selected theme in the browser.
const storageKey = "devspace-theme";

/* ---------------------------------------------------------
   3. READ THE SAVED THEME
   --------------------------------------------------------- */

function readTheme() {
  try {
    const saved = localStorage.getItem(storageKey);

    // Accept only supported theme values.
    return saved === "light" || saved === "dark" ? saved : null;
  } catch {
    // Storage may be unavailable or blocked.
    return null;
  }
}

// Store the user's explicit preference, if available.
let preference = readTheme();

/* ---------------------------------------------------------
   4. APPLY THE THEME
   --------------------------------------------------------- */

function applyTheme() {
  // Determine the operating system's preferred theme.
  const fallback = systemTheme.matches ? "dark" : "light";

  // Use the saved preference when available.
  const theme = preference ?? fallback;

  // Update the data-theme attribute on <html>.
  root.dataset.theme = theme;

  // Update the button to describe its next action.
  themeButton.textContent =
    theme === "dark" ? "Use light theme" : "Use dark theme";
}

/* ---------------------------------------------------------
   5. HANDLE THE BUTTON CLICK
   --------------------------------------------------------- */

themeButton.addEventListener("click", () => {
  // Switch to the opposite theme.
  preference = root.dataset.theme === "dark" ? "light" : "dark";

  // Immediately update the interface.
  applyTheme();

  // Remember the selection for future visits.
  try {
    localStorage.setItem(storageKey, preference);
  } catch {
    // The theme still works during the current page visit
    // even when browser storage is unavailable.
  }
});

/* ---------------------------------------------------------
   6. RESPOND TO SYSTEM THEME CHANGES
   --------------------------------------------------------- */

// Follow system changes unless the user selected a theme.
systemTheme.addEventListener("change", applyTheme);

/* ---------------------------------------------------------
   7. INITIALIZE THE APPLICATION
   --------------------------------------------------------- */

// Apply the appropriate theme when the page loads.
applyTheme();

// Reveal the button once JavaScript is ready.
themeButton.hidden = false;
