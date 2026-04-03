import { Router } from "express";
import mongoose from "mongoose";
import { Schema, model } from "mongoose";
import { predictCycle } from "../services/prediction.js";

// In-memory predictions storage as fallback
const inMemoryPredictions: any[] = [];

// MongoDB Prediction Schema
const predictionSchema = new Schema({
  user_id: { type: String },
  email: { type: String, required: true },
  age: { type: Number, required: true },
  bmi: { type: Number, required: true },
  cycle_length: { type: Number, required: true },
  period_length: { type: Number, required: true },
  last_period_date: { type: Date, required: true },
  symptoms: { type: [String], default: [] },
  predicted_days: { type: Number, required: true },
  next_period_date: { type: Date, required: true },
  risk_level: { type: String, required: true },
  probability_score: { type: Number, required: true },
  created_at: { type: Date, default: () => new Date() }
}, { versionKey: false });

const Prediction = mongoose.models.predictions || model("predictions", predictionSchema);

const router = Router();

const isMongoConnected = () => mongoose.connection.readyState === 1;

router.post("/", async (req, res) => {
  try {
    const { age, bmi, cycle_length, period_length, last_period_date, symptoms, email, user_id } = req.body;

    if (!age || !bmi || !cycle_length || !period_length || !last_period_date) {
      return res.status(400).json({ error: "Missing required prediction fields" });
    }

    // Run ML prediction
    const prediction = await predictCycle({
      age: Number(age),
      bmi: Number(bmi),
      cycle_length: Number(cycle_length),
      period_length: Number(period_length),
      last_period_date,
      symptoms: Array.isArray(symptoms) ? symptoms : [],
    });

    // Save to database
    try {
      if (isMongoConnected() && email) {
        const predictionDoc = new Prediction({
          user_id: user_id || undefined,
          email,
          age: Number(age),
          bmi: Number(bmi),
          cycle_length: Number(cycle_length),
          period_length: Number(period_length),
          last_period_date: new Date(last_period_date),
          symptoms: Array.isArray(symptoms) ? symptoms : [],
          predicted_days: prediction.predicted_days,
          next_period_date: new Date(prediction.next_period_date),
          risk_level: prediction.risk_level,
          probability_score: prediction.probability_score
        });
        await predictionDoc.save();
      } else if (email) {
        // Fallback to in-memory
        inMemoryPredictions.push({
          id: Date.now().toString(),
          user_id: user_id || undefined,
          email,
          age: Number(age),
          bmi: Number(bmi),
          cycle_length: Number(cycle_length),
          period_length: Number(period_length),
          last_period_date: new Date(last_period_date),
          symptoms: Array.isArray(symptoms) ? symptoms : [],
          ...prediction,
          created_at: new Date()
        });
      }
    } catch (saveErr) {
      console.error("Warning: Failed to save prediction to database:", saveErr);
      // Still return prediction even if save fails
    }

    return res.json(prediction);
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

// Get prediction history for a user
router.get("/history/:email", async (req, res) => {
  try {
    if (isMongoConnected()) {
      const predictions = await Prediction.find({ email: req.params.email })
        .sort({ created_at: -1 })
        .lean();
      return res.json(predictions);
    } else {
      const predictions = inMemoryPredictions.filter(p => p.email === req.params.email);
      return res.json(predictions);
    }
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

export default router;
