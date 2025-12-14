/* -------------------------
   UI HANDLING & ANIMATION
--------------------------*/

// Sidebar toggle
const sidebarToggle = document.querySelector(".sidebar-toggle");
const sidebar = document.querySelector(".sidebar");

if (sidebarToggle && sidebar) {
  sidebarToggle.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

/* -------------------------
   PAGE LOADER FADE ANIMATION
--------------------------*/
window.addEventListener("load", () => {
  const loader = document.querySelector(".page-loader");
  if (loader) {
    loader.classList.add("fade-out");
    setTimeout(() => loader.style.display = "none", 600);
  }
});

/* -------------------------
   SMOOTH FADE-IN FOR PAGES
--------------------------*/
document.addEventListener("DOMContentLoaded", () => {
  document.body.classList.add("fade-in");
});

/* -------------------------
   DROPDOWN MENU (PROFILE)
--------------------------*/
const dropdownBtn = document.querySelector(".dropdown-btn");
const dropdownMenu = document.querySelector(".dropdown-menu");

if (dropdownBtn && dropdownMenu) {
  dropdownBtn.addEventListener("click", () => {
    dropdownMenu.classList.toggle("show");
  });

  window.addEventListener("click", (e) => {
    if (!dropdownBtn.contains(e.target)) dropdownMenu.classList.remove("show");
  });
}

/* -------------------------
   SEARCH BAR ANIMATION
--------------------------*/
const searchInput = document.querySelector(".search-input");

if (searchInput) {
  searchInput.addEventListener("focus", () => {
    searchInput.classList.add("active");
  });
  searchInput.addEventListener("blur", () => {
    searchInput.classList.remove("active");
  });
}

/* -------------------------
   REUSABLE CARD ANIMATION
--------------------------*/
function animateCards() {
  const cards = document.querySelectorAll(".card");
  cards.forEach((card, index) => {
    card.style.animationDelay = `${index * 0.07}s`;
    card.classList.add("card-animate");
  });
}

document.addEventListener("DOMContentLoaded", animateCards);

/* -------------------------
   NOTIFICATION POPUP
--------------------------*/
function notify(message, type = "success") {
  const alertBox = document.createElement("div");
  alertBox.className = `notify ${type}`;
  alertBox.innerText = message;

  document.body.appendChild(alertBox);

  setTimeout(() => {
    alertBox.classList.add("show");
  }, 50);

  setTimeout(() => {
    alertBox.classList.remove("show");
    setTimeout(() => alertBox.remove(), 300);
  }, 2500);
}

/* -------------------------
   EXPORT GLOBAL FUNCTIONS
--------------------------*/
window.notify = notify;
