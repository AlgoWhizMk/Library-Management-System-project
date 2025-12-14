/* -----------------------------------------------------
    ADMIN — BOOK MANAGEMENT (FINAL FULLY WORKING)
------------------------------------------------------*/

const API = "/api/books";

let ALL_BOOKS = [];
let FILTERED = [];

/* ELEMENTS */
const searchBar = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const sortSelect = document.getElementById("sortSelect");
const tbody = document.querySelector("#booksTableBody");

/* -----------------------
    LOAD BOOKS FROM API
------------------------*/
async function loadBooks() {
  try {
    const search = searchBar.value.trim();
    const category = categoryFilter.value.trim();

    const res = await fetch(
      `/api/books?search=${encodeURIComponent(search)}&category=${encodeURIComponent(category)}`
    );

    ALL_BOOKS = await res.json();
    FILTERED = [...ALL_BOOKS];

    buildCategoryFilter();
    applyFilters();

  } catch (err) {
    console.error(err);
    tbody.innerHTML = "<tr><td colspan='6'>Failed to load.</td></tr>";
  }
}

/* -----------------------
    CATEGORY DROPDOWN
------------------------*/
function buildCategoryFilter() {
  const categories = ["all", ...new Set(ALL_BOOKS.map(b => b.category))];

  categoryFilter.innerHTML = categories
    .map(c => `<option value="${c}">${c}</option>`)
    .join("");
}

/* -----------------------
    APPLY SEARCH + FILTER + SORT
------------------------*/
function applyFilters() {
  const q = searchBar.value.trim().toLowerCase();
  const cat = categoryFilter.value;
  const sort = sortSelect.value;

  // Search + Category
  FILTERED = ALL_BOOKS.filter(b => {
    const matchText =
      b.title.toLowerCase().includes(q) ||
      b.author.toLowerCase().includes(q) ||
      b.category.toLowerCase().includes(q);

    const matchCat = cat === "all" || b.category === cat;

    return matchText && matchCat;
  });

  // Sorting
  if (sort === "az") FILTERED.sort((a, b) => a.title.localeCompare(b.title));
  if (sort === "za") FILTERED.sort((a, b) => b.title.localeCompare(a.title));
  if (sort === "newest") FILTERED.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));

  renderBooks(FILTERED);
}

/* -----------------------
    RENDER TABLE
------------------------*/
function renderBooks(books) {
  tbody.innerHTML = "";

  if (!books.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No books found</td></tr>`;
    return;
  }

  books.forEach(book => {
    tbody.innerHTML += `
      <tr>
        <td>${book.title}</td>
        <td>${book.author}</td>
        <td>${book.category}</td>
        <td>${book.totalCopies} / ${book.availableCopies}</td>

        <td>
          <button class="edit-btn" onclick="openEdit('${book.id}')">Edit</button>
          <button class="delete-btn" onclick="deleteBook('${book.id}')">Delete</button>
        </td>
      </tr>
    `;
  });
}

/* -----------------------
    ADD BOOK
------------------------*/
async function addBook(e) {
  e.preventDefault();

  const book = {
    title: document.getElementById("bookTitle").value.trim(),
    author: document.getElementById("bookAuthor").value.trim(),
    category: document.getElementById("bookCategory").value.trim(),
    image: document.getElementById("bookImage").value.trim()
  };

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book)
  });

  const data = await res.json();

  if (data.ok) {
    alert("Book added");
    loadBooks();
    document.getElementById("bookForm").reset();
  } else {
    alert(data.error);
  }
}

/* -----------------------
    EDIT
------------------------*/
let EDIT_ID = null;

async function openEdit(id) {
  EDIT_ID = id;

  const res = await fetch(`${API}/${id}`);
  const book = await res.json();

  document.getElementById("bookTitle").value = book.title;
  document.getElementById("bookAuthor").value = book.author;
  document.getElementById("bookCategory").value = book.category;
  document.getElementById("bookImage").value = book.image;

  document.getElementById("formTitle").innerText = "Edit Book";
  document.getElementById("saveBtn").innerText = "Update";
}

/* -----------------------
    UPDATE BOOK
------------------------*/
async function updateBook(e) {
  e.preventDefault();

  const book = {
    title: document.getElementById("bookTitle").value.trim(),
    author: document.getElementById("bookAuthor").value.trim(),
    category: document.getElementById("bookCategory").value.trim(),
    image: document.getElementById("bookImage").value.trim()
  };

  const res = await fetch(`${API}/${EDIT_ID}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(book)
  });

  const data = await res.json();

  if (data.ok) {
    alert("Updated");
    loadBooks();
    document.getElementById("bookForm").reset();
    EDIT_ID = null;

    document.getElementById("formTitle").innerText = "Add Book";
    document.getElementById("saveBtn").innerText = "Save";
  }
}

/* -----------------------
    DELETE
------------------------*/
async function deleteBook(id) {
  if (!confirm("Delete book?")) return;

  const res = await fetch(`${API}/${id}`, { method: "DELETE" });
  const data = await res.json();

  if (data.ok) {
    alert("Deleted");
    loadBooks();
  }
}

/* -----------------------
    FORM HANDLER
------------------------*/
document.getElementById("bookForm").addEventListener("submit", (e) => {
  if (EDIT_ID) updateBook(e);
  else addBook(e);
});

/* -----------------------
    LIVE FILTERING
------------------------*/
searchBar.addEventListener("input", loadBooks);
categoryFilter.addEventListener("change", loadBooks);
sortSelect.addEventListener("change", applyFilters);

/* -----------------------
    INIT
------------------------*/
document.addEventListener("DOMContentLoaded", loadBooks);
