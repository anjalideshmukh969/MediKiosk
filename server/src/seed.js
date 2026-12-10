import "dotenv/config";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import User from "./models/User.js";

// Creates a demo doctor and a demo patient (FAKE accounts for demos only)
if (process.env.NODE_ENV === "production") {
  console.error("Seeding is disabled in production");
  process.exit(1);
}

await mongoose.connect(process.env.MONGO_URI);

const users = [
  { name: "Dr Demo Doctor", email: "doctor@demo.test", password: "DemoDoctor123", role: "doctor" },
  { name: "Demo Patient", email: "patient@demo.test", password: "DemoPatient123", role: "patient" },
];

for (const u of users) {
  await User.updateOne(
    { email: u.email },
    { $set: { name: u.name, role: u.role, isActive: true, password: await bcrypt.hash(u.password, 12) } },
    { upsert: true }
  );
  console.log(`Seeded ${u.role}: ${u.email} / ${u.password}`);
}
await mongoose.disconnect();
