// routes/books.js
const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const BOOKS_FILE = path.join(__dirname, "..", "data", "books.json");

/* -------------------------------------
   SAFE READ JSON
-------------------------------------- */
function loadBooks() {
  try {
    if (!fs.existsSync(BOOKS_FILE)) return [];
    const raw = fs.readFileSync(BOOKS_FILE, "utf8") || "[]";
    return JSON.parse(raw);
  } catch (err) {
    console.log("JSON read error:", err);
    return [];
  }
}

/* -------------------------------------
   SAFE WRITE JSON
-------------------------------------- */
function saveBooks(data) {
  fs.writeFileSync(BOOKS_FILE, JSON.stringify(data, null, 2));
}

/* --------------------------------------------------------
   GET ALL BOOKS (SEARCH + CATEGORY FILTER)
-------------------------------------------------------- */
router.get("/", (req, res) => {
  let books = loadBooks();

  const search = (req.query.search || "").toLowerCase();
  const category = (req.query.category || "all").toLowerCase();

  // Normalize mixed formats (cover/image, available/availableCopies)
  books = books.map(b => ({
    ...b,
    image: b.image || b.cover || "/assets/books/placeholder.svg",
    availableCopies:
      b.availableCopies ??
      b.available ??
      b.totalCopies ??
      0
  }));

  // 🔍 SEARCH filter
  if (search) {
    books = books.filter(b =>
      b.title.toLowerCase().includes(search) ||
      b.author.toLowerCase().includes(search) ||
      b.category.toLowerCase().includes(search)
    );
  }

  // 📂 CATEGORY filter
  if (category !== "all") {
    books = books.filter(
      b => b.category.toLowerCase() === category
    );
  }

  return res.json(books);
});

/* --------------------------------------------------------
   ADD NEW BOOK
-------------------------------------------------------- */
router.post("/", (req, res) => {
  let books = loadBooks();
  const { title, author, category, image, totalCopies, isReference } = req.body;

  if (!title || !author) {
    return res.json({ ok: false, error: "Title & Author required" });
  }

  const newBook = {
    id: Date.now().toString(),
    title,
    author,
    category: category || "General",
    image: image || "/assets/books/placeholder.svg",
    totalCopies: Number(totalCopies) || 1,
    availableCopies: Number(totalCopies) || 1,
    isReference: isReference === "yes",
    createdAt: new Date().toISOString()
  };

  books.push(newBook);
  saveBooks(books);

  return res.json({ ok: true, book: newBook });
});

/* --------------------------------------------------------
   GET SINGLE BOOK
-------------------------------------------------------- */
router.get("/:id", (req, res) => {
  const books = loadBooks();
  const book = books.find(b => b.id == req.params.id);

  if (!book) return res.json({ ok: false, error: "Book not found" });

  return res.json(book);
});

/* --------------------------------------------------------
   UPDATE BOOK
-------------------------------------------------------- */
router.put("/:id", (req, res) => {
  const books = loadBooks();
  const index = books.findIndex(b => b.id == req.params.id);

  if (index === -1)
    return res.json({ ok: false, error: "Book not found" });

  books[index] = { ...books[index], ...req.body };
  saveBooks(books);

  return res.json({ ok: true });
});

/* --------------------------------------------------------
   DELETE BOOK
-------------------------------------------------------- */
router.delete("/:id", (req, res) => {
  const books = loadBooks();
  const updated = books.filter(b => b.id != req.params.id);

  saveBooks(updated);

  return res.json({ ok: true });
});

module.exports = router;
