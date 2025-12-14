const fs = require("fs");
const path = require("path");

const dataDir = path.join(__dirname, "..", "data");

// Create /data folder if missing
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Ensure JSON file exists
function ensureFile(fileName, defaultValue = []) {
  const filePath = path.join(dataDir, fileName);

  if (!fs.existsSync(filePath)) {
    fs.writeFileSync(filePath, JSON.stringify(defaultValue, null, 2));
  }

  return filePath;
}

// Read JSON
function readJSON(fileName) {
  const filePath = ensureFile(fileName);

  try {
    const content = fs.readFileSync(filePath, "utf-8");
    return JSON.parse(content || "[]");
  } catch (error) {
    // Auto-reset corrupted file
    fs.writeFileSync(filePath, JSON.stringify([], null, 2));
    return [];
  }
}

// Write JSON
function writeJSON(fileName, data) {
  const filePath = ensureFile(fileName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
}

module.exports = { readJSON, writeJSON };
