// routes/loans.js
const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const LOANS_FILE = path.join(__dirname, "..", "data", "loans.json");

/* READ JSON SAFELY */
function loadLoans() {
  try {
    return JSON.parse(fs.readFileSync(LOANS_FILE, "utf8") || "[]");
  } catch {
    return [];
  }
}

/* WRITE JSON SAFELY */
function saveLoans(data) {
  fs.writeFileSync(LOANS_FILE, JSON.stringify(data, null, 2));
}

/* =====================================================
   📌 GET ALL LOANS (ADMIN USE)
===================================================== */
router.get("/", (req, res) => {
  res.json(loadLoans());
});

/* =====================================================
   📌 GET LOANS FOR CURRENT STUDENT
   /api/loans/student
===================================================== */
router.get("/student", (req, res) => {
  if (!req.session.user || req.session.user.role !== "student") {
    return res.json([]); 
  }

  const loans = loadLoans();
  const myLoans = loans.filter(l => l.studentId === req.session.user.id);

  res.json(myLoans);
});

/* =====================================================
   📌 BORROW A BOOK
   /api/loans/borrow/:bookId
===================================================== */
router.post("/borrow/:bookId", (req, res) => {
  if (!req.session.user || req.session.user.role !== "student") {
    return res.json({ ok: false, error: "Not authenticated" });
  }

  const bookId = req.params.bookId;
  const loans = loadLoans();

  const newLoan = {
    id: Date.now().toString(),
    studentId: req.session.user.id,
    bookId,
    borrowedAt: new Date().toISOString(),
  };

  loans.push(newLoan);
  saveLoans(loans);

  res.json({ ok: true, loan: newLoan });
});

/* =====================================================
   📌 RETURN A BOOK
   /api/loans/return/:bookId
===================================================== */
router.post("/return/:bookId", (req, res) => {
  const bookId = req.params.bookId;
  let loans = loadLoans();

  loans = loans.filter(l => l.bookId !== bookId);
  saveLoans(loans);

  res.json({ ok: true });
});

module.exports = router;
