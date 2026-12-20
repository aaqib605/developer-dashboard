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

/* =========================================================
   COMMIT 10: DYNAMIC PROJECT RENDERING
   ========================================================= */

/* ---------------------------------------------------------
   1. PROJECT DATA
   --------------------------------------------------------- */

const projects = [
  // PROJECT 1

  {
    id: "orbit",

    title: "Orbit Analytics",

    category: "Dashboard",

    image: "assets/images/orbit.svg",

    alt: "Orbit dashboard with summary metrics and a purple growth chart.",

    description:
      "A calmer home for the numbers that matter. A responsive analytics interface.",

    technologies: ["HTML", "CSS Grid", "SVG"],

    challenge: "Make dense information readable on small screens.",

    approach:
      "Reflow metric cards with Grid and use a scalable chart illustration.",

    practice: "Grid tracks, responsive images, and clear content hierarchy.",

    disclaimer: "Illustrative concept; no live analytics service.",
  },

  // PROJECT 2

  {
    id: "folio",

    title: "Folio Studio",

    category: "Portfolio",

    image: "assets/images/folio.svg",

    alt: "Folio portfolio with bold typography and a green geometric globe.",

    description:
      "A bold, minimal canvas for creative work. Designed to let the details speak.",

    technologies: ["HTML", "Flexbox", "Typography"],

    challenge: "Balance expressive typography with readability.",

    approach: "Use fluid headings, generous spacing, and a restrained palette.",

    practice: "clamp(), spacing, and reusable visual styles.",

    disclaimer: "Illustrative concept; no external portfolio linked.",
  },

  // PROJECT 3

  {
    id: "taskflow",

    title: "Taskflow",

    category: "Productivity",

    image: "assets/images/taskflow.svg",

    alt: "Taskflow board with labeled To do, In progress, and Done columns.",

    description:
      "A little more focus, a little less friction. A clean workspace for everyday tasks.",

    technologies: ["HTML", "CSS", "Responsive"],

    challenge: "Communicate task status without relying on color alone.",

    approach: "Pair color with named columns and readable task labels.",

    practice: "Semantic structure, contrast, and flexible layouts.",

    disclaimer: "Illustrative concept; no task editing or storage.",
  },
];

/* ---------------------------------------------------------
   2. SELECT HTML ELEMENTS
   --------------------------------------------------------- */

const projectGrid = document.querySelector("#project-grid");

const projectCount = document.querySelector("#project-count");

/* ---------------------------------------------------------
   3. CREATE A REUSABLE PROJECT CARD

   Only pass trusted, locally authored project data
   into this HTML template.
   --------------------------------------------------------- */

function createProjectCard(project) {
  // Extract properties from the project object.

  const {
    id,
    title,
    category,
    image,
    alt,
    description,
    technologies,
    challenge,
    approach,
    practice,
    disclaimer,
  } = project;

  /* -----------------------------------------------------
       GENERATE TECHNOLOGY TAGS
       ----------------------------------------------------- */

  const tags = technologies.map((tech) => `<li>${tech}</li>`).join("");

  /* -----------------------------------------------------
       RETURN THE COMPLETE PROJECT CARD HTML
       ----------------------------------------------------- */

  return `
        <article
            class="panel project-card"
            aria-labelledby="${id}-title"
        >

            <img
                class="project-image"
                src="${image}"
                alt="${alt}"
                width="640"
                height="360"
                loading="lazy"
            >

            <div class="project-body">

                <p class="project-category">
                    ${category}
                </p>

                <h3 id="${id}-title">
                    ${title}
                </h3>

                <p class="project-description">
                    ${description}
                </p>

                <ul
                    class="project-tags"
                    role="list"
                    aria-label="${title} technologies"
                >
                    ${tags}
                </ul>

                <details class="project-details">

                    <summary>
                        About ${title}
                    </summary>

                    <div class="project-notes">

                        <p>
                            <strong>Challenge:</strong>
                            ${challenge}
                        </p>

                        <p>
                            <strong>Approach:</strong>
                            ${approach}
                        </p>

                        <p>
                            <strong>Practice:</strong>
                            ${practice}
                        </p>

                        <p class="project-disclaimer">
                            ${disclaimer}
                        </p>

                    </div>

                </details>

            </div>

        </article>
    `;
}

/* ---------------------------------------------------------
   4. RENDER PROJECTS
   --------------------------------------------------------- */

function renderProjects(items) {
  // Calculate the number of projects.

  const count = items.length;

  // Convert every project object into an HTML card.

  const cards = items.map(createProjectCard).join("");

  // Display the cards or an empty-state message.

  projectGrid.innerHTML =
    cards ||
    `
        <p class="panel project-message">
            No matching projects.
        </p>
    `;

  /* -----------------------------------------------------
       UPDATE THE PROJECT COUNT
       ----------------------------------------------------- */

  const number = String(count).padStart(2, "0");

  const noun = count === 1 ? "project" : "projects";

  projectCount.textContent = `${number} illustrative ${noun}`;
}

/* =========================================================
   COMMIT 11: REAL-TIME PROJECT SEARCH AND FILTERING
   ========================================================= */

/* ---------------------------------------------------------
   1. SELECT HTML ELEMENTS
   --------------------------------------------------------- */

const projectTools = document.querySelector("#project-tools");

const projectSearch = document.querySelector("#project-search");

const categoryFilters = document.querySelector("#category-filters");

const clearFilters = document.querySelector("#clear-filters");

/* ---------------------------------------------------------
   2. APPLICATION STATE
   --------------------------------------------------------- */

// An empty category represents "All".

let activeCategory = "";

/* ---------------------------------------------------------
   3. EXTRACT UNIQUE PROJECT CATEGORIES
   --------------------------------------------------------- */

const categories = new Set(projects.map((project) => project.category));

/* ---------------------------------------------------------
   4. CREATE CATEGORY BUTTONS
   --------------------------------------------------------- */

function addCategoryButton(category) {
  // Create a new HTML button.

  const button = document.createElement("button");

  // Configure the button.

  button.type = "button";

  // Store the category in a custom HTML data attribute.

  button.dataset.category = category;

  // Display "All" when the category is empty.

  button.textContent = category || "All";

  // Add the button to the category container.

  categoryFilters.append(button);
}

/* ---------------------------------------------------------
   5. GENERATE ALL CATEGORY BUTTONS
   --------------------------------------------------------- */

// Create the default "All" button.

addCategoryButton("");

// Create a button for every unique category.

categories.forEach(addCategoryButton);

/* ---------------------------------------------------------
   6. SEARCH AND FILTER PROJECTS
   --------------------------------------------------------- */

function updateProjects() {
  // Read the search input.
  // Remove unnecessary spaces.
  // Convert the search query to lowercase.

  const query = projectSearch.value.trim().toLowerCase();

  // Create a new array containing matching projects.

  const matches = projects.filter((project) => {
    /* -------------------------------------------------
           CHECK CATEGORY
           ------------------------------------------------- */

    const inCategory = !activeCategory || project.category === activeCategory;

    /* -------------------------------------------------
           COLLECT SEARCHABLE FIELDS
           ------------------------------------------------- */

    const fields = [project.title, project.category, ...project.technologies];

    /* -------------------------------------------------
           CHECK SEARCH QUERY
           ------------------------------------------------- */

    const inSearch = fields.some((field) =>
      field.toLowerCase().includes(query),
    );

    /* -------------------------------------------------
           BOTH CONDITIONS MUST BE SATISFIED
           ------------------------------------------------- */

    return inCategory && inSearch;
  });

  /* -----------------------------------------------------
       UPDATE THE ACTIVE CATEGORY BUTTON
       ----------------------------------------------------- */

  categoryFilters.querySelectorAll("button").forEach((button) => {
    const selected = button.dataset.category === activeCategory;

    button.setAttribute("aria-pressed", String(selected));
  });

  /* -----------------------------------------------------
       DISPLAY THE FILTERED PROJECTS
       ----------------------------------------------------- */

  renderProjects(matches);
}

/* ---------------------------------------------------------
   7. REAL-TIME SEARCH EVENT
   --------------------------------------------------------- */

projectSearch.addEventListener("input", updateProjects);

/* ---------------------------------------------------------
   8. CATEGORY FILTER EVENT

   Event delegation allows a single listener to handle
   clicks on all the category buttons.
   --------------------------------------------------------- */

categoryFilters.addEventListener("click", (event) => {
  // Find the category button that was clicked.

  const button = event.target.closest("button[data-category]");

  // Ignore clicks outside category buttons.

  if (!button) {
    return;
  }

  // Update application state.

  activeCategory = button.dataset.category;

  // Recalculate the results and update the interface.

  updateProjects();
});

/* ---------------------------------------------------------
   9. CLEAR SEARCH AND FILTERS
   --------------------------------------------------------- */

clearFilters.addEventListener("click", () => {
  // Empty the search input.

  projectSearch.value = "";

  // Reset the category to "All".

  activeCategory = "";

  // Restore the original project collection.

  updateProjects();

  // Return keyboard focus to the search input.

  projectSearch.focus();
});

/* ---------------------------------------------------------
   10. INITIALIZE THE PROJECT FILTERS
   --------------------------------------------------------- */

// Display the appropriate initial projects.

updateProjects();

// Reveal the controls after successful initialization.

projectTools.hidden = false;

/* =========================================================
   COMMIT 12: INTERACTIVE CONTACT FORM VALIDATION
   ========================================================= */

/* ---------------------------------------------------------
   1. SELECT HTML ELEMENTS
   --------------------------------------------------------- */

// Select the complete contact form.

const contactForm = document.querySelector(".contact-form");

// Select all required fields inside the form.

const requiredFields = contactForm.querySelectorAll("[required]");

// Select the message textarea.

const message = document.querySelector("#contact-message");

// Select the character counter.

const messageCount = document.querySelector("#message-count");

// Select the successful validation message.

const contactStatus = document.querySelector("#contact-status");

/* ---------------------------------------------------------
   2. UPDATE THE LIVE CHARACTER COUNTER
   --------------------------------------------------------- */

function updateMessageCount() {
  messageCount.textContent = `${message.value.length} / ${message.maxLength}`;
}

/* ---------------------------------------------------------
   3. DETERMINE THE ERROR MESSAGE FOR A FIELD
   --------------------------------------------------------- */

function getFieldError(field) {
  // Remove surrounding whitespace.

  const value = field.value.trim();

  /* CHECK 1: EMPTY INPUT */

  if (!value) {
    return "This field is required.";
  }

  /* CHECK 2: INVALID EMAIL FORMAT */

  if (field.validity.typeMismatch) {
    return "Enter an email like alex@example.com.";
  }

  /* CHECK 3: MINIMUM LENGTH */

  if (value.length < field.minLength) {
    return `Enter at least ${field.minLength} characters, excluding spaces at the ends.`;
  }

  /* CHECK 4: MAXIMUM LENGTH */

  if (field.value.length > field.maxLength) {
    return `Use at most ${field.maxLength} characters.`;
  }

  // An empty string means there is no validation error.

  return "";
}

/* ---------------------------------------------------------
   4. VALIDATE A SINGLE FIELD
   --------------------------------------------------------- */

function validateField(field) {
  // Determine whether the field contains an error.

  const error = getFieldError(field);

  // Locate the corresponding error message element.

  const feedback = document.getElementById(`${field.id}-error`);

  // Update the browser's custom validation state.

  field.setCustomValidity(error);

  // Update the visible error only when it has changed.

  if (feedback.textContent !== error) {
    feedback.textContent = error;
  }

  // Communicate the field's validity to assistive technology.

  field.setAttribute("aria-invalid", String(Boolean(error)));

  // Return true when valid and false when invalid.

  return !error;
}

/* ---------------------------------------------------------
   5. VALIDATE REQUIRED FIELDS DURING INTERACTION
   --------------------------------------------------------- */

requiredFields.forEach((field) => {
  // Validate when the user leaves the field.

  field.addEventListener("blur", () => {
    validateField(field);
  });

  // Recheck an invalid field as the user corrects it.

  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") {
      validateField(field);
    }
  });
});

/* ---------------------------------------------------------
   6. LIVE CHARACTER COUNTER EVENT
   --------------------------------------------------------- */

message.addEventListener("input", updateMessageCount);

/* ---------------------------------------------------------
   7. CLEAR PREVIOUS COMPLETION FEEDBACK
   --------------------------------------------------------- */

contactForm.addEventListener("input", () => {
  contactStatus.textContent = "";
});

/* ---------------------------------------------------------
   8. HANDLE FORM SUBMISSION
   --------------------------------------------------------- */

contactForm.addEventListener("submit", (event) => {
  // Prevent the browser's default form navigation.

  event.preventDefault();

  // Clear any previous completion message.

  contactStatus.textContent = "";

  // Remember the first invalid field.

  let firstInvalid = null;

  /* VALIDATE ALL REQUIRED FIELDS */

  requiredFields.forEach((field) => {
    if (!validateField(field) && !firstInvalid) {
      firstInvalid = field;
    }
  });

  /* HANDLE INVALID SUBMISSION */

  if (firstInvalid) {
    // Move keyboard focus to the first invalid field.

    firstInvalid.focus();

    // Stop the submission process.

    return;
  }

  /* HANDLE SUCCESSFUL VALIDATION */

  // Restore the original form values.

  contactForm.reset();

  // Remove previous validation attributes.

  requiredFields.forEach((field) => {
    field.removeAttribute("aria-invalid");
  });

  // Reset the character counter.

  updateMessageCount();

  // Display honest demo feedback.

  contactStatus.textContent =
    "Demo complete. Your entries passed validation. No message was sent.";
});

/* ---------------------------------------------------------
   9. INITIALIZE THE FORM
   --------------------------------------------------------- */

// Display the initial character count.

updateMessageCount();

// Reveal the character counter.

messageCount.hidden = false;

// Use our custom validation interface after initialization.
// Native validation remains available without JavaScript.

contactForm.noValidate = true;

/* =========================================================
   COMMIT 13: SMART NAVIGATION AND SCROLL INTERACTIONS
   ========================================================= */

/* ---------------------------------------------------------
   1. SELECT THE BACK-TO-TOP CONTROL
   --------------------------------------------------------- */

const backToTop = document.querySelector("#back-to-top");

/* ---------------------------------------------------------
   2. CONNECT NAVIGATION LINKS WITH THEIR SECTIONS
   --------------------------------------------------------- */

const navItems = Array.from(
  document.querySelectorAll(".navigation a[href^='#']"),
)
  .map((link) => ({
    link,

    section: document.getElementById(link.hash.slice(1)),
  }))

  .filter((item) => item.section);

/* ---------------------------------------------------------
   3. STORE THE CURRENT NAVIGATION STATE
   --------------------------------------------------------- */

// Remember the currently highlighted navigation link.

let currentLink = null;

// Prevent multiple updates within the same animation frame.

let updatePending = false;

/* ---------------------------------------------------------
   4. UPDATE THE ACTIVE NAVIGATION LINK
   --------------------------------------------------------- */

function updateNavigation() {
  // Allow another update to be scheduled.

  updatePending = false;

  /* -----------------------------------------------------
       READ SCROLL INFORMATION
       ----------------------------------------------------- */

  const y = window.scrollY;

  const height = window.innerHeight;

  // Determine whether the user has reached the page bottom.

  const atBottom =
    y > 0 && y + height >= document.documentElement.scrollHeight - 1;

  // Use a reference line 30% down the viewport.

  const readingLine = height * 0.3;

  /* -----------------------------------------------------
       DETERMINE THE CURRENT SECTION
       ----------------------------------------------------- */

  // Default to the first navigation item.

  let active = navItems[0];

  // Track the closest section above the reading line.

  let rowTop = -Infinity;

  for (const item of navItems) {
    // Read the section's position relative to the viewport.

    const top = item.section.getBoundingClientRect().top;

    // Ignore sections that have not reached the reading line.

    if (top > readingLine) {
      continue;
    }

    /*
          Skills and Activity can share the same horizontal row.

          When their top positions are equal, prefer the
          navigation link selected through the URL fragment.
        */

    if (top > rowTop || (top === rowTop && item.link.hash === location.hash)) {
      active = item;

      rowTop = top;
    }
  }

  /* -----------------------------------------------------
       HANDLE TOP AND BOTTOM EDGE CASES
       ----------------------------------------------------- */

  if (atBottom) {
    active = navItems[navItems.length - 1];
  }

  if (y <= 0) {
    active = navItems[0];
  }

  /* -----------------------------------------------------
       UPDATE THE ACTIVE NAVIGATION LINK
       ----------------------------------------------------- */

  if (active && active.link !== currentLink) {
    // Remove the previous active state, if one exists.

    currentLink?.removeAttribute("aria-current");

    // Remember the new active link.

    currentLink = active.link;

    // Mark the current navigation location.

    currentLink.setAttribute("aria-current", "location");
  }

  /* -----------------------------------------------------
       SHOW OR HIDE THE BACK-TO-TOP CONTROL
       ----------------------------------------------------- */

  backToTop.hidden = y < 400;
}

/* ---------------------------------------------------------
   5. SCHEDULE NAVIGATION UPDATES
   --------------------------------------------------------- */

function scheduleNavigation() {
  // Avoid scheduling duplicate updates.

  if (updatePending) {
    return;
  }

  updatePending = true;

  // Run the update before an upcoming browser repaint.

  window.requestAnimationFrame(updateNavigation);
}

/* ---------------------------------------------------------
   6. LISTEN FOR BROWSER EVENTS
   --------------------------------------------------------- */

// Respond to page scrolling.

window.addEventListener("scroll", scheduleNavigation, { passive: true });

// Respond to viewport size changes.

window.addEventListener("resize", scheduleNavigation);

// Respond to navigation fragment changes.

window.addEventListener("hashchange", scheduleNavigation);

// Respond when the browser displays or restores the page.

window.addEventListener("pageshow", scheduleNavigation);

/* ---------------------------------------------------------
   7. OBSERVE SECTION VISIBILITY
   --------------------------------------------------------- */

/*
  Recalculate navigation when section visibility changes.

  This helps when filtering projects or expanding
  project details changes the page layout.
*/

if ("IntersectionObserver" in window) {
  const sectionObserver = new IntersectionObserver(
    scheduleNavigation,

    {
      threshold: [0, 0.5, 1],
    },
  );

  // Register each section with the observer.

  navItems.forEach((item) => {
    sectionObserver.observe(item.section);
  });
}

/* ---------------------------------------------------------
   8. INITIALIZE NAVIGATION
   --------------------------------------------------------- */

// Set the correct navigation state immediately on page load.

updateNavigation();
