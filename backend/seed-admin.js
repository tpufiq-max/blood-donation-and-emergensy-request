require("dotenv").config();
const bcrypt = require("bcryptjs");
const User = require("./models/User");
const connectDB = require("./config/db");

(async () => {
  await connectDB(process.env.MONGO_URI);

  const exists = await User.findOne({ email: "admin@blood.com" });
  if (exists) {
    console.log("Admin already exists");
    process.exit(0);
  }

  const hash = await bcrypt.hash("Admin123", 10);

  await User.create({
    name: "Admin",
    email: "admin@blood.com",
    passwordHash: hash,
    bloodType: "O+",
    role: "admin",
  });

  console.log("Admin created: admin@blood.com / Admin123");
  process.exit(0);
})();
