import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";

import donorRoutes from "./routes/donorRoutes.js";
import stockRoutes from "./routes/stockRoutes.js";
import statsRoutes from "./routes/statsRoutes.js";
import requestRoutes from "./routes/requestRoutes.js";

dotenv.config();
connectDB();

const app = express();  // <<--- YOU WERE MISSING THIS

app.use(cors());
app.use(express.json());

// ROUTES
app.use("/api/donors", donorRoutes);
app.use("/api/stock", stockRoutes);
app.use("/api/stats", statsRoutes);
app.use("/api/requests", requestRoutes);

// START SERVER
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

