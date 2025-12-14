/* -----------------------------------------------------
    BOOK DETAIL PAGE
------------------------------------------------------ */

const API_BOOK = "/api/books/";
const API_BORROW = "/api/loans/borrow";

/* -----------------------
   GET URL PARAM
------------------------ */
function getParam(key) {
  return new URLSearchParams(window.location.search).get(key);
}

const bookId = getParam("id");

/* -----------------------
   LOAD BOOK DETAILS
------------------------ */
async function loadDetail() {
  const container = document.getElementById("bookDetail");

  if (!bookId) {
    container.innerHTML = "<p>Book not found.</p>";
    return;
  }

  try {
    const book = await fetch(API_BOOK + bookId).then(r => r.json());

    const available = book.availableCopies > 0;
    const status = available
      ? `<span class="tag available">Available</span>`
      : `<span class="tag unavailable">Unavailable</span>`;

    container.innerHTML = `
      <div class="detail-card">
        
        <div class="cover-big">
          <img src="${book.cover || "/assets/books/placeholder.svg"}" alt="">
        </div>

        <div class="info">
          <h1 class="title">${book.title}</h1>
          <p class="author">By ${book.author}</p>
          <p class="category">Category: <strong>${book.category}</strong></p>

          <div class="copies">
            <p>Total Copies: ${book.totalCopies}</p>
            <p>Available: ${book.availableCopies}</p>
            ${status}
          </div>

          <button class="borrow-btn" onclick="borrowBook('${book.id}')"
            ${!available ? "disabled" : ""}>
              Borrow Book
          </button>

          <a href="/catalog.html" class="back-link">← Back to Catalog</a>
        </div>

      </div>
    `;

  } catch (err) {
    console.error(err);
    container.innerHTML = "<p>Error loading book.</p>";
  }
}

/* -----------------------
   BORROW BOOK
------------------------ */
async function borrowBook(id) {
  try {
    const res = await fetch(API_BORROW, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ bookId: id })
    });

    const data = await res.json();

    if (data.error === "Not logged in") {
      return (window.location.href = "/student-login.html");
    }

    if (!data.ok) {
      alert(data.error);
      return;
    }

    alert("Book borrowed successfully!");
    loadDetail();

  } catch (err) {
    console.error(err);
    alert("Something went wrong.");
  }
}

/* -----------------------
   INIT
------------------------ */
document.addEventListener("DOMContentLoaded", loadDetail);
