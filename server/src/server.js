import "dotenv/config"; // must be first: loads .env
import { connectDB } from "./config/db.js";
import app from "./app.js";


// stop early with a clear message if .env is incomplete
const missing = ["MONGO_URI", "JWT_SECRET", "CLIENT_URL"].filter((k) => !process.env[k]);
if (missing.length) {
  console.error("Missing in server/.env:", missing.join(", "));
  process.exit(1);
}
if (process.env.JWT_SECRET.length < 32) {
  console.error("JWT_SECRET must be at least 32 characters");
  process.exit(1);
}
if (process.env.AI_MOCK !== "true" && !process.env.AI_SERVICE_URL)
  console.warn("AI_MOCK is not true and AI_SERVICE_URL is empty: AI calls will fail");

await connectDB();
const port = process.env.PORT || 5000;
app.listen(port, () => console.log(`API running on http://localhost:${port}`));
