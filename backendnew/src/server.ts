import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import mongoose from "mongoose";
import usersRouter from "./routes/users.js";
import predictionsRouter from "./routes/predictions.js";

dotenv.config();

const app = express();
app.use(cors({ origin: ["http://localhost:3000", "http://localhost:3001"], credentials: true }));
app.use(express.json());

const port = Number(process.env.PORT ?? 8000);
const mongoUri = process.env.MONGO_URI;

// Connect to MongoDB
if (mongoUri) {
  mongoose
    .connect(mongoUri)
    .then(() => console.log("✅ Connected to MongoDB"))
    .catch((err) => {
      console.error("❌ MongoDB connection failed:", err.message);
      console.log("⚠️  Running with in-memory storage as fallback");
    });
} else {
  console.log("⚠️  MONGO_URI not set - using in-memory storage");
}

app.use("/users", usersRouter);
app.use("/predict", predictionsRouter);
app.use("/predictions", predictionsRouter);

app.get("/health", (_req, res) => res.json({ status: "ok" }));

app.listen(port, () => {
  console.log(`🚀 backendnew server running http://localhost:${port}`);
});
