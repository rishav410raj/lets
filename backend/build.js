
const fs = require("fs");
const path = require("path");

const publicDir = path.join(__dirname, "public");

if (!fs.existsSync(publicDir)) {
  console.error("Frontend directory not found:", publicDir);
  process.exit(1);
}

const requiredFiles = [
  "index.html",
  "admin.html",
  "student-study-dashboard.html",
  "lms-login.html",
  "syllabus.html"
];

for (const file of requiredFiles) {
  const filePath = path.join(publicDir, file);

  if (!fs.existsSync(filePath)) {
    console.error(`Required frontend file missing: ${file}`);
    process.exit(1);
  }
}

console.log("Using backend/public as the deployment frontend.");
console.log("All frontend files verified successfully.");
