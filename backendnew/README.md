# backendnew

Integrated Node.js/TypeScript + Python backend for Wellbeing Companion PWA

**Stack:**
- Node.js/Express (API server)
- MongoDB (user profiles & data)
- Python/XGBoost (ML predictions via child_process)
- TypeScript (type-safe Express routes)

## Setup

1. Copy `.env.example` to `.env` and configure MongoDB URI:

   ```bash
   cp .env.example .env
   # on Windows: copy .env.example .env
   ```

2. Install Node dependencies:

   ```bash
   npm install
   ```

3. Install Python dependencies (required for ML predictions):

   ```bash
   pip install -r requirements.txt
   ```

4. Start development server:

   ```bash
   npm run dev
   ```

5. Health check:

   ```bash
   GET http://localhost:8000/health
   ```

## API Endpoints

### Users
- `POST /users` — Create user profile
- `GET /users/:id` — Get user by ID
- `PUT /users/:id` — Update user profile

**Create user payload:**
```json
{
  "name": "Jane Doe",
  "email": "jane@example.com",
  "age": 28,
  "bmi": 22.6,
  "cycle_length": 28,
  "period_length": 5,
  "last_period_date": "2026-03-20",
  "symptoms": ["fatigue", "cramps"]
}
```

### Predictions
- `POST /predict` — Get menstrual cycle prediction & risk assessment

**Prediction request:**
```json
{
  "age": 28,
  "bmi": 22.6,
  "cycle_length": 28,
  "period_length": 5,
  "last_period_date": "2026-03-20",
  "symptoms": ["fatigue"]
}
```

**Response:**
```json
{
  "predicted_days": 28,
  "next_period_date": "2026-04-17",
  "risk_level": "Low",
  "probability_score": 25
}
```

## Project Structure

```
backendnew/
├── src/
│   ├── server.ts              # Express app entry
│   ├── models/
│   │   └── User.ts            # MongoDB user schema
│   ├── routes/
│   │   ├── users.ts           # User CRUD routes
│   │   └── predictions.ts     # ML prediction routes
│   └── services/
│       └── prediction.ts      # Python ML service caller
├── python_scripts/
│   └── predict.py             # XGBoost prediction logic
├── models/
│   └── xgboost_period_model.pkl
├── data/
│   ├── cleaned_menstrual_data.csv
│   └── menstrual_cycle_dataset_with_factors.csv
├── package.json
├── tsconfig.json
├── requirements.txt           # Python dependencies
└── README.md
```

## How It Works

1. **Frontend** (Next.js) sends form data to `/users` endpoint
2. **Express** validates and saves user to MongoDB
3. **Frontend** can then call `/predict` with user data
4. **Express** spawns Python process with `python_scripts/predict.py`
5. **Python** loads XGBoost model and calculates prediction
6. **Express** returns results to frontend

## Database

Make sure MongoDB is running:

**Local:**
```bash
mongod --dbpath <path>
```

**Atlas:**
Update `.env` with your cluster URI

