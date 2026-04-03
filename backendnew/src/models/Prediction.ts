import { Schema, model } from "mongoose";

const predictionSchema = new Schema({
  user_id: { type: String, required: true },
  email: { type: String, required: true },
  age: { type: Number, required: true },
  bmi: { type: Number, required: true },
  cycle_length: { type: Number, required: true },
  period_length: { type: Number, required: true },
  last_period_date: { type: Date, required: true },
  symptoms: { type: [String], default: [] },
  predicted_days: { type: Number, required: true },
  next_period_date: { type: Date, required: true },
  risk_level: { type: String, required: true, enum: ["Low", "Moderate", "High"] },
  probability_score: { type: Number, required: true },
  created_at: { type: Date, default: () => new Date() }
}, { versionKey: false });

const Prediction = model("predictions", predictionSchema);
export default Prediction;
