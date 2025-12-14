const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const LOANS_FILE = path.join(__dirname, "..", "data", "loans.json");

function loadLoans() {
  try {
    if (!fs.existsSync(LOANS_FILE)) return [];
    return JSON.parse(fs.readFileSync(LOANS_FILE, "utf8") || "[]");
  } catch (err) {
    console.log("JSON read error:", err);
    return [];
  }
}

function saveLoans(data) {
  fs.writeFileSync(LOANS_FILE, JSON.stringify(data, null, 2));
}

/* ============================================================
   📌 ADMIN — GET ALL LOANS
   Route: GET /api/loans
============================================================ */
router.get("/", (req, res) => {
  const loans = loadLoans();
  res.json(loans);
});

/* ============================================================
   📌 STUDENT — GET MY LOANS
   Route: GET /api/loans/student
============================================================ */
router.get("/student", (req, res) => {
  if (!req.session.user || req.session.user.role !== "student") {
    return res.json([]);
  }

  const loans = loadLoans();
  const filtered = loans.filter(l => l.studentId === req.session.user.id);
  res.json(filtered);
});

/* ============================================================
   📌 BORROW BOOK
============================================================ */
router.post("/borrow/:bookId", (req, res) => {
  if (!req.session.user || req.session.user.role !== "student") {
    return res.json({ ok: false, error: "Not authorized" });
  }

  const loans = loadLoans();
  const bookId = req.params.bookId;

  if (loans.some(l => l.bookId === bookId && l.studentId === req.session.user.id)) {
    return res.json({ ok: false, error: "Already borrowed" });
  }

  const newLoan = {
    id: Date.now().toString(),
    bookId,
    studentId: req.session.user.id,
    borrowedAt: new Date().toISOString()
  };

  loans.push(newLoan);
  saveLoans(loans);

  res.json({ ok: true });
});

/* ============================================================
   📌 RETURN BOOK
============================================================ */
router.post("/return/:bookId", (req, res) => {
  if (!req.session.user || req.session.user.role !== "student") {
    return res.json({ ok: false, error: "Not authorized" });
  }

  const bookId = req.params.bookId;
  let loans = loadLoans();

  loans = loans.filter(
    l => !(l.bookId === bookId && l.studentId === req.session.user.id)
  );

  saveLoans(loans);

  res.json({ ok: true });
});

module.exports = router;
