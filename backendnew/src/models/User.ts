import { Schema, model } from "mongoose";

const userSchema = new Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, unique: true, lowercase: true },
  age: { type: Number, required: true, min: 1 },
  bmi: { type: Number, required: true, min: 0 },
  cycle_length: { type: Number, required: true, min: 1 },
  period_length: { type: Number, required: true, min: 1 },
  last_period_date: { type: Date, required: true },
  symptoms: { type: [String], default: [] },
  created_at: { type: Date, default: () => new Date() },
  updated_at: { type: Date, default: () => new Date() }
}, { versionKey: false });

const User = model("users", userSchema); // Use 'users' collection in sample_mflix
export default User;
