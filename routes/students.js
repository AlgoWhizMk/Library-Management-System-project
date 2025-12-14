// routes/students.js
const express = require("express");
const router = express.Router();
const fs = require("fs");
const path = require("path");

const STUDENTS_FILE = path.join(__dirname, "..", "data", "students.json");

/* ---------------- SAFE READ ---------------- */
function loadStudents() {
  try {
    if (!fs.existsSync(STUDENTS_FILE)) return [];
    return JSON.parse(fs.readFileSync(STUDENTS_FILE, "utf8") || "[]");
  } catch (err) {
    console.log("JSON read error:", err);
    return [];
  }
}

/* ---------------- SAFE WRITE ---------------- */
function saveStudents(data) {
  fs.writeFileSync(STUDENTS_FILE, JSON.stringify(data, null, 2));
}

/* ============================================================
   📌 GET ALL STUDENTS
============================================================ */
router.get("/", (req, res) => {
  const students = loadStudents();
  res.json(students);
});

/* ============================================================
   📌 ADD NEW STUDENT (Used by Signup)
============================================================ */
router.post("/", (req, res) => {
  const students = loadStudents();
  const user = req.body;

  user.id = Date.now().toString();  // Always string ID

  students.push(user);
  saveStudents(students);

  res.json({ ok: true, message: "Student added", user });
});

/* ============================================================
   📌 DELETE STUDENT
   Route: DELETE /api/students/:id
============================================================ */
router.delete("/:id", (req, res) => {
  const id = req.params.id; // id is string

  const students = loadStudents();
  const updatedList = students.filter(s => s.id !== id);

  if (students.length === updatedList.length) {
    return res.json({ ok: false, error: "Student not found" });
  }

  saveStudents(updatedList);
  res.json({ ok: true, message: "Student deleted" });
});

module.exports = router;
