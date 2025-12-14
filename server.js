const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const cors = require("cors");
const path = require("path");

const app = express();

/* ---------------------------------------------------
   ROUTE IMPORTS
--------------------------------------------------- */
const authRoute = require("./routes/auth");
const booksRoute = require("./routes/books");
const studentsRoute = require("./routes/students");
const loansRoute = require("./routes/loans");

/* ---------------------------------------------------
   CORS (IMPORTANT FOR COOKIES + SESSIONS)
--------------------------------------------------- */
app.use(cors({
  origin: "http://localhost:4000",
  credentials: true
}));

/* ---------------------------------------------------
   JSON + URL ENCODED MIDDLEWARE
--------------------------------------------------- */
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

/* ---------------------------------------------------
   SESSION HANDLING
--------------------------------------------------- */
app.use(
  session({
    secret: "super-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      maxAge: 24 * 60 * 60 * 1000   // 24 hours
    }
  })
);

/* ---------------------------------------------------
   STATIC FILES (PUBLIC UI)
--------------------------------------------------- */
app.use(express.static(path.join(__dirname, "public")));

/* ---------------------------------------------------
   API ROUTES — MUST COME BEFORE 404 CATCHER
--------------------------------------------------- */
app.use("/api/auth", authRoute);
app.use("/api/books", booksRoute);
app.use("/api/students", studentsRoute);
app.use("/api/loans", loansRoute);

/* ---------------------------------------------------
   API NOT FOUND (KEEP ONLY FOR /api/*)
--------------------------------------------------- */
app.use("/api/*", (req, res) => {
  res.status(404).json({ error: "API route not found" });
});

/* ---------------------------------------------------
   FRONTEND FALLBACK (SPA STYLE)
--------------------------------------------------- */
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

/* ---------------------------------------------------
   START SERVER
--------------------------------------------------- */
const PORT = 4000;
app.listen(PORT, () => {
  console.log(`🚀 Library System running at http://localhost:${PORT}`);
});
