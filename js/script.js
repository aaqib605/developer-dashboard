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

/* =========================================================
   COMMIT 9: ANIMATED STATISTICS COUNTERS
   ========================================================= */

/* ---------------------------------------------------------
   1. SELECT ALL COUNTERS
   --------------------------------------------------------- */

const counters = document.querySelectorAll("#statistics .counter");

/* ---------------------------------------------------------
   2. CHECK THE USER'S MOTION PREFERENCE
   --------------------------------------------------------- */

const motionAllowed = window.matchMedia(
  "(prefers-reduced-motion: no-preference)",
);

/* ---------------------------------------------------------
   3. CREATE THE COUNTER ANIMATION FUNCTION
   --------------------------------------------------------- */

function animateCounter(counter) {
  // Read the original text, preserving leading zeros.
  const digits = counter.textContent.trim();

  // Convert the text into a number.
  const target = Number(digits);

  // Read the animation duration from HTML.
  const duration = Number(counter.dataset.duration);

  /* -----------------------------------------------------
       VALIDATE THE INPUT DATA
       ----------------------------------------------------- */

  if (
    !motionAllowed.matches ||
    !/^\d+$/.test(digits) ||
    !Number.isSafeInteger(target) ||
    target === 0 ||
    !Number.isFinite(duration) ||
    duration <= 0
  ) {
    return;
  }

  /* -----------------------------------------------------
       CREATE A TEMPORARY ANIMATED ELEMENT
       ----------------------------------------------------- */

  const frame = document.createElement("span");

  frame.className = "counter-frame";

  // Avoid announcing every changing number to screen readers.
  frame.setAttribute("aria-hidden", "true");

  // Begin with the appropriate number of zeros.
  frame.textContent = "0".repeat(digits.length);

  // Insert the animated number after the original number.
  counter.after(frame);

  // Visually hide the original number during animation.
  counter.classList.add("is-counting");

  /* -----------------------------------------------------
       STORE THE ANIMATION START TIME
       ----------------------------------------------------- */

  let startTime;

  /* -----------------------------------------------------
       UPDATE THE COUNTER ON EACH ANIMATION FRAME
       ----------------------------------------------------- */

  function update(timestamp) {
    // Record the first animation frame's timestamp.
    if (startTime === undefined) {
      startTime = timestamp;
    }

    // Calculate animation progress between 0 and 1.
    const progress = Math.min((timestamp - startTime) / duration, 1);

    /* -------------------------------------------------
           FINISH THE ANIMATION
           ------------------------------------------------- */

    if (progress === 1 || !motionAllowed.matches) {
      // Restore the original final number.
      counter.classList.remove("is-counting");

      // Remove the temporary animated element.
      frame.remove();

      return;
    }

    /* -------------------------------------------------
           CALCULATE THE CURRENT NUMBER
           ------------------------------------------------- */

    const current = Math.floor(target * progress);

    /* -------------------------------------------------
           DISPLAY THE CURRENT NUMBER
           ------------------------------------------------- */

    frame.textContent = String(current).padStart(digits.length, "0");

    // Request the next animation frame.
    requestAnimationFrame(update);
  }

  // Start the animation.
  requestAnimationFrame(update);
}

/* ---------------------------------------------------------
   4. DETECT WHEN COUNTERS ENTER THE VIEWPORT
   --------------------------------------------------------- */

if (
  motionAllowed.matches &&
  "IntersectionObserver" in window &&
  "requestAnimationFrame" in window
) {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      // Ignore counters outside the viewport.
      if (!entry.isIntersecting) {
        return;
      }

      // Stop observing this counter so it animates once.
      observer.unobserve(entry.target);

      // Start this counter's animation.
      animateCounter(entry.target);
    });
  });

  /* -----------------------------------------------------
       5. REGISTER EACH COUNTER WITH THE OBSERVER
       ----------------------------------------------------- */

  counters.forEach((counter) => {
    observer.observe(counter);
  });
}
