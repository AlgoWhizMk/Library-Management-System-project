/* -----------------------------------------------------
    STUDENT CATALOG PAGE
------------------------------------------------------ */

const searchInput = document.getElementById("searchBar");
const categoryFilter = document.getElementById("filterCategory");
const sortSelect = document.getElementById("sortSelect");

const API_BOOKS = "/api/books";

let ALL_BOOKS = [];
let FILTERED = [];

/* -----------------------
   SAFE TEXT
------------------------ */
function esc(t) {
  return String(t || "").replace(/[&<>"']/g, m => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
  }[m]));
}

/* -----------------------
   LOAD BOOKS FROM SERVER
------------------------ */
async function loadBooks() {
  try {
    const search = searchInput.value.trim();
    const category = categoryFilter.value.toLowerCase();

    const res = await fetch(
      `/api/books?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
    );

    ALL_BOOKS = await res.json();

    // Fix mixed key formats (image/cover, available/availableCopies)
    ALL_BOOKS = ALL_BOOKS.map(b => ({
      ...b,
      image: b.image || b.cover || "/assets/books/placeholder.svg",
      availableCopies: b.availableCopies ?? b.available ?? 0
    }));

    buildCategoryDropdown();
    applyFilters();
  } catch (err) {
    console.error("Load error:", err);
    document.getElementById("catalogList").innerHTML =
      "<p class='error'>Failed to load books.</p>";
  }
}

/* -----------------------
   CATEGORY DROPDOWN
------------------------ */
function buildCategoryDropdown() {
  const categories = ["All", ...new Set(ALL_BOOKS.map(b => b.category))];
  categoryFilter.innerHTML = categories
    .map(c => `<option value="${c}">${c}</option>`)
    .join("");
}

/* -----------------------
   RENDER BOOK CARDS
------------------------ */
function renderBooks(arr) {
  const list = document.getElementById("catalogList");

  if (!arr.length) {
    list.innerHTML = "<p>No books found.</p>";
    return;
  }

  list.innerHTML = arr
    .map((b, i) => {
      const available = b.availableCopies > 0;
      const status = available
        ? `<span class="tag available">Available</span>`
        : `<span class="tag unavailable">Unavailable</span>`;

      return `
        <div class="book-card" style="animation-delay:${i * 0.04}s"
             onclick="openBook('${b.id}')">

          <div class="cover">
            <img src="${b.image}" alt="">
          </div>

          <div class="info">
            <h3>${esc(b.title)}</h3>
            <p class="author">${esc(b.author)}</p>
            <p class="cat">${esc(b.category)}</p>
            ${status}
          </div>

        </div>
      `;
    })
    .join("");
}

/* -----------------------
   APPLY FILTERS + SORT
------------------------ */
function applyFilters() {
  const q = searchInput.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const sort = sortSelect.value;

  FILTERED = ALL_BOOKS.filter(b => {
    const matchText =
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q);

    const matchCat = cat === "All" || b.category === cat;

    return matchText && matchCat;
  });

  if (sort === "az")
    FILTERED.sort((a, b) => a.title.localeCompare(b.title));

  if (sort === "new")
    FILTERED.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  renderBooks(FILTERED);
}

/* -----------------------
   OPEN DETAIL PAGE
------------------------ */
function openBook(id) {
  window.location.href = `/detail.html?id=${id}`;
}

/* -----------------------
   INIT
------------------------ */
document.addEventListener("DOMContentLoaded", () => {
  loadBooks();
  searchInput.addEventListener("input", loadBooks);
  categoryFilter.addEventListener("change", loadBooks);
  sortSelect.addEventListener("change", applyFilters);
});
