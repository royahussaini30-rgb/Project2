const themeToggle = document.querySelector("#theme-toggle");
const savedCount = document.querySelector("#saved-count");
const projectList = document.querySelector("#project-list");
const menuOpen = document.querySelector("#menu-open");
const mobileMenu = document.querySelector("#mobile-menu");

const savedProjects = new Set(
  JSON.parse(sessionStorage.getItem("roya-saved-projects") || "[]")
);

// Apply the theme and update the button to show the next action.
function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.dataset.bsTheme = theme;

  if (themeToggle) {
    themeToggle.textContent = isDark ? "Light mode" : "Dark mode";
    themeToggle.setAttribute("aria-pressed", String(isDark));
  }
}

// Switch between light and dark mode.
function toggleTheme() {
  const currentTheme = document.documentElement.dataset.bsTheme;
  const nextTheme = currentTheme === "dark" ? "light" : "dark";
  sessionStorage.setItem("roya-theme", nextTheme);
  applyTheme(nextTheme);
}

// Show how many projects are currently saved.
function updateSavedCount() {
  if (savedCount) {
    savedCount.textContent = savedProjects.size;
  }
}

// Update a Save button to match its project's current state.
function updateSaveButton(button, project) {
  const isSaved = savedProjects.has(project.id);

  button.textContent = isSaved ? "Saved" : "Save";
  button.setAttribute("aria-label", `${isSaved ? "Saved" : "Save"}: ${project.title}`);
  button.setAttribute("aria-pressed", String(isSaved));
  button.classList.toggle("btn-solid", isSaved);
  button.classList.toggle("btn-outline", !isSaved);
}

// Add or remove a project and refresh the button and navbar counter.
function toggleSavedProject(button, project) {
  if (savedProjects.has(project.id)) {
    savedProjects.delete(project.id);
  } else {
    savedProjects.add(project.id);
  }

  sessionStorage.setItem("roya-saved-projects", JSON.stringify([...savedProjects]));
  updateSaveButton(button, project);
  updateSavedCount();
}

// Build one project card and connect its Save button.
function createProjectCard(project) {
  const column = document.createElement("div");
  column.className = "col-12 md:col-6 lg:col-4";

  column.innerHTML = `
    <article class="card h-100">
      <img class="card-img-top project-image" loading="lazy" alt="">
      <div class="card-body d-flex flex-column">
        <p class="project-category mb-2"></p>
        <h3 class="card-title"></h3>
        <p class="card-text"></p>
        <div class="d-flex flex-wrap gap-2 mt-auto">
          <a class="btn btn-solid theme-primary project-details">Details</a>
          <button class="btn theme-primary project-save" type="button">Save</button>
        </div>
      </div>
    </article>
  `;

  const image = column.querySelector("img");
  image.src = project.image;
  image.alt = project.imageAlt;

  column.querySelector(".project-category").textContent = project.category;
  column.querySelector(".card-title").textContent = project.title;
  column.querySelector(".card-text").textContent = project.description;

  const detailsLink = column.querySelector(".project-details");
  detailsLink.href = `detail.html?id=${encodeURIComponent(project.id)}`;
  detailsLink.setAttribute("aria-label", `Details: ${project.title}`);

  const saveButton = column.querySelector(".project-save");
  updateSaveButton(saveButton, project);

  // Toggle this card's saved state when its button is activated.
  saveButton.addEventListener("click", () => {
    toggleSavedProject(saveButton, project);
  });

  return column;
}

// Render all projects on the home page.
function renderProjects() {
  if (projectList) {
    projectList.replaceChildren(...projects.map(createProjectCard));
  }
}

// Open the mobile navigation drawer.
function openMobileMenu() {
  mobileMenu.showModal();
}

applyTheme(sessionStorage.getItem("roya-theme") || "light");
updateSavedCount();
renderProjects();

if (themeToggle) {
  themeToggle.addEventListener("click", toggleTheme);
}

if (menuOpen && mobileMenu) {
  menuOpen.addEventListener("click", openMobileMenu);
}

// Fill the detail page using the project ID from the URL.
function loadProjectDetail() {
  const detailPage = document.querySelector("#project-detail");

  if (!detailPage) {
    return;
  }

  const projectId = new URLSearchParams(window.location.search).get("id");
  const project = projects.find((item) => item.id === projectId) || projects[0];

  document.title = `Roya Creates | ${project.title}`;
  document.querySelector("#project-title").textContent = project.title;
  document.querySelector("#project-intro").textContent =
    `${project.category} · ${project.format}`;
  document.querySelector("#project-overview").textContent = project.description;
  document.querySelector("#project-key-point").textContent =
    `Design focus: ${project.focus}.`;

  document.querySelector("#project-category").textContent = project.category;
  document.querySelector("#project-format").textContent = project.format;
  document.querySelector("#project-focus").textContent = project.focus;
  document.querySelector("#faq-format").textContent = project.format;
  document.querySelector("#faq-focus").textContent = project.focus;

  const image = document.querySelector("#project-image");
  image.src = project.image;
  image.alt = project.imageAlt;
  document.querySelector("#project-media").hidden = false;

  const designNotes = {
    "autumn-studio": "On smaller screens, the layout stacks the content so visitors can read each section in order and reach the navigation easily.",
    "maple-cafe": "The earthy palette and simple type could carry across a café menu, a cup label, and a storefront sign.",
    "fall-art-fair": "The event title comes first, with the date, time, and location grouped together so someone can find them at a glance.",
    "harvest-market": "The layout puts the market hours and location near the top and gives the vendor list its own section.",
    "cedar-candle": "Keeping the product name in the same place on each label makes the collection feel consistent. A different accent colour can distinguish each scent.",
    "campus-photo-walk": "The flyer gives the meeting point and start time their own lines so students can find both details quickly.",
    "autumn-lookbook": "Short captions sit close to their photos, while repeated spacing gives the pages a consistent rhythm.",
    "studio-notes": "Short headings break up the newsletter so readers can jump to the next event, the featured project, or the latest studio update."
  };

  const readMoreButton = document.querySelector("#read-more-toggle");
  const moreText = document.querySelector("#project-more");
  moreText.textContent = designNotes[project.id] || project.description;
  readMoreButton.hidden = false;

  // Toggle the extra design note and update the button label.
  function toggleDesignNote() {
    const showMore = moreText.hidden;
    moreText.hidden = !showMore;
    readMoreButton.textContent = showMore ? "Show less" : "Read more";
    readMoreButton.setAttribute("aria-expanded", String(showMore));
  }

  readMoreButton.addEventListener("click", toggleDesignNote);
}

// Connect the character counter and demo submission on the contact page.
function setupContactForm() {
  const form = document.querySelector("#contact-form");

  if (!form) {
    return;
  }

  const message = document.querySelector("#message");
  const messageCount = document.querySelector("#message-count");
  const formStatus = document.querySelector("#form-status");
  const sendButton = document.querySelector("#send-message");

  // Display the number of characters currently in the message.
  function updateMessageCount() {
    messageCount.textContent =
      `${message.value.length} / ${message.maxLength} characters`;
  }

  // Confirm a valid demo submission and reset the form.
  function submitDemoForm(event) {
    event.preventDefault();
    form.reset();
    updateMessageCount();
    formStatus.textContent = "Demo complete. Your message stayed in this browser.";
  }

  message.addEventListener("input", updateMessageCount);
  form.addEventListener("submit", submitDemoForm);
  updateMessageCount();
  sendButton.disabled = false;
}

loadProjectDetail();
setupContactForm();