// routes/auth.js
const express = require("express");
const fs = require("fs");
const path = require("path");

const router = express.Router();

const DATA_DIR = path.join(__dirname, "..", "data");
const ADMINS_FILE = path.join(DATA_DIR, "admins.json");
const STUDENTS_FILE = path.join(DATA_DIR, "student.json");

// SAFE JSON READ
function readJSON(filePath) {
  try {
    if (!fs.existsSync(filePath)) return [];
    return JSON.parse(fs.readFileSync(filePath, "utf8") || "[]");
  } catch (err) {
    console.log("readJSON error:", err);
    return [];
  }
}

// SAFE JSON WRITE
function writeJSON(filePath, data) {
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

/* ============================================================
   🔐 ADMIN LOGIN
============================================================ */
router.post("/admin-login", (req, res) => {
  const { username, password } = req.body;

  const admins = readJSON(ADMINS_FILE);
  const admin = admins.find(a => a.username === username && a.password === password);

  if (!admin) return res.json({ ok: false, error: "Invalid username or password" });

  req.session.user = {
    id: admin.id || admin.username,
    username: admin.username,
    name: admin.name || "Admin",
    role: "admin"
  };

  return res.json({ ok: true, user: req.session.user });
});

/* ============================================================
   🧑‍🎓 STUDENT LOGIN
============================================================ */
router.post("/student-login", (req, res) => {
  const { username, password } = req.body;

  const students = readJSON(STUDENTS_FILE);
  const student = students.find(
    s => s.username === username && s.password === password
  );

  if (!student)
    return res.json({ ok: false, error: "Invalid username or password" });

  req.session.user = {
    id: student.id,
    username: student.username,
    name: student.name,
    role: "student"
  };

  return res.json({ ok: true, user: req.session.user });
});

/* ============================================================
   🧑‍🎓 STUDENT REGISTER
============================================================ */
router.post("/student-register", (req, res) => {
  const { name, username, email, password } = req.body;

  if (!name || !username || !email || !password)
    return res.json({ ok: false, error: "All fields required" });

  let students = readJSON(STUDENTS_FILE);

  if (students.some(s => s.username === username || s.email === email))
    return res.json({ ok: false, error: "Username or email already exists" });

  const newStudent = {
    id: Date.now().toString(),
    name,
    username,
    email,
    password,
    role: "student",
    createdAt: new Date().toISOString()
  };

  students.push(newStudent);
  writeJSON(STUDENTS_FILE, students);

  return res.json({ ok: true });
});

/* ============================================================
   🔍 SESSION CHECK
============================================================ */
router.get("/me", (req, res) => {
  if (!req.session.user)
    return res.json({ ok: false, user: null });

  res.json({ ok: true, user: req.session.user });
});

/* ============================================================
   🚪 LOGOUT
============================================================ */
router.post("/logout", (req, res) => {
  req.session.destroy(() => res.json({ ok: true }));
});

// EXPORT — NOTHING BELOW THIS LINE
module.exports = router;
