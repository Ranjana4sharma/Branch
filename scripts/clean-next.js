/* Remove .next — fixes broken dev builds (common with OneDrive + Turbopack on Windows). */
const fs = require("fs");
const path = require("path");

const dir = path.join(process.cwd(), ".next");
if (fs.existsSync(dir)) {
  fs.rmSync(dir, { recursive: true, force: true });
  console.log("Removed .next — run npm run dev again.");
}
