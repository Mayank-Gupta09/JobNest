import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import applicationRoutes from "./routes/applications.js";
import jobRoutes from "./routes/jobs.js";
import aiRoutes from "./routes/ai.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

app.get("/", (req, res) => res.json({ ok: true, message: "API running" }));
app.use("/api/auth", authRoutes);
app.use("/api/applications", applicationRoutes);
app.use("/api/jobs", jobRoutes);
app.use("/api/ai", aiRoutes);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("DB connected");
    const port = process.env.PORT || 5000;
    app.listen(port, () => console.log("Server on port " + port));
  })
  .catch((err) => console.error("DB error:", err.message));
