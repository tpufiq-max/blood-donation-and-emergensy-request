import dotenv from "dotenv";
import mongoose from "mongoose";
import connectDB from "../config/db.js";
import User from "../models/userModel.js";

dotenv.config();

(async () => {
  try {
    await connectDB();

    const email = (process.env.ADMIN_EMAIL || "admin@blood.com").toLowerCase();
    const password = process.env.ADMIN_PASSWORD || "Admin@123";
    const name = process.env.ADMIN_NAME || "System Admin";

    const existing = await User.findOne({ email });
    if (existing) {
      // eslint-disable-next-line no-console
      console.log(`Admin already exists: ${email}`);
      await mongoose.disconnect();
      process.exit(0);
    }

    const passwordHash = await User.hashPassword(password);
    await User.create({
      name,
      email,
      passwordHash,
      role: "admin",
      isActive: true,
    });

    // eslint-disable-next-line no-console
    console.log("Admin created");
    // eslint-disable-next-line no-console
    console.log(`  email:    ${email}`);
    // eslint-disable-next-line no-console
    console.log(`  password: ${password}`);
    await mongoose.disconnect();
    process.exit(0);
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Seed admin failed:", err);
    process.exit(1);
  }
})();
