import { Router } from "express";
import { Schema, model } from "mongoose";
import mongoose from "mongoose";

// In-memory fallback storage
const inMemoryUsers: any[] = [];

// MongoDB User Schema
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

const User = mongoose.models.users || model("users", userSchema);

const router = Router();

function sanitizeUser(user: any) {
  const doc = { ...user };
  if (doc._id) doc.id = doc._id.toString();
  delete doc._id;
  return doc;
}

const isMongoConnected = () => mongoose.connection.readyState === 1;

router.post("/", async (req, res) => {
  try {
    const { name, email, age, bmi, cycle_length, period_length, last_period_date, symptoms } = req.body;
    if (!name || !email || !age || !bmi || !cycle_length || !period_length || !last_period_date) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    if (isMongoConnected()) {
      // Use MongoDB
      try {
        let user = await User.findOne({ email });
        if (user) {
          // Update existing
          user.name = name;
          user.age = Number(age);
          user.bmi = Number(bmi);
          user.cycle_length = Number(cycle_length);
          user.period_length = Number(period_length);
          user.last_period_date = new Date(last_period_date);
          user.symptoms = Array.isArray(symptoms) ? symptoms : [];
          user.updated_at = new Date();
          await user.save();
          return res.json(sanitizeUser(user));
        }

        user = new User({
          name,
          email,
          age: Number(age),
          bmi: Number(bmi),
          cycle_length: Number(cycle_length),
          period_length: Number(period_length),
          last_period_date: new Date(last_period_date),
          symptoms: Array.isArray(symptoms) ? symptoms : []
        });
        await user.save();
        return res.status(201).json(sanitizeUser(user));
      } catch (mongoErr: any) {
        if (mongoErr.code === 11000) {
          return res.status(400).json({ error: "Email already exists" });
        }
        throw mongoErr;
      }
    } else {
      // Fallback to in-memory storage
      const existingIndex = inMemoryUsers.findIndex(u => u.email === email);
      if (existingIndex >= 0) {
        inMemoryUsers[existingIndex] = {
          ...inMemoryUsers[existingIndex],
          name,
          age: Number(age),
          bmi: Number(bmi),
          cycle_length: Number(cycle_length),
          period_length: Number(period_length),
          last_period_date: new Date(last_period_date),
          symptoms: Array.isArray(symptoms) ? symptoms : [],
          updated_at: new Date()
        };
        return res.json(sanitizeUser(inMemoryUsers[existingIndex]));
      }

      const user = {
        id: Date.now().toString(),
        name,
        email,
        age: Number(age),
        bmi: Number(bmi),
        cycle_length: Number(cycle_length),
        period_length: Number(period_length),
        last_period_date: new Date(last_period_date),
        symptoms: Array.isArray(symptoms) ? symptoms : [],
        created_at: new Date(),
        updated_at: new Date()
      };
      inMemoryUsers.push(user);
      return res.status(201).json(sanitizeUser(user));
    }
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

router.get("/:id", async (req, res) => {
  try {
    if (isMongoConnected()) {
      const user = await User.findById(req.params.id).lean();
      if (!user) return res.status(404).json({ error: "Not found" });
      return res.json(sanitizeUser(user));
    } else {
      const user = inMemoryUsers.find(u => u.id === req.params.id);
      if (!user) return res.status(404).json({ error: "Not found" });
      return res.json(sanitizeUser(user));
    }
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

router.get("/email/:email", async (req, res) => {
  try {
    if (isMongoConnected()) {
      const user = await User.findOne({ email: req.params.email }).lean();
      if (!user) return res.status(404).json({ error: "Not found" });
      return res.json(sanitizeUser(user));
    } else {
      const user = inMemoryUsers.find(u => u.email === req.params.email);
      if (!user) return res.status(404).json({ error: "Not found" });
      return res.json(sanitizeUser(user));
    }
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

router.put("/:id", async (req, res) => {
  try {
    if (isMongoConnected()) {
      const update = { ...req.body, updated_at: new Date() };
      if (update.last_period_date) update.last_period_date = new Date(update.last_period_date);
      const user = await User.findByIdAndUpdate(req.params.id, update, { new: true }).lean();
      if (!user) return res.status(404).json({ error: "Not found" });
      return res.json(sanitizeUser(user));
    } else {
      return res.status(503).json({ error: "Database not available" });
    }
  } catch (error) {
    return res.status(500).json({ error: String(error) });
  }
});

export default router;
