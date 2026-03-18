from flask import Flask, request, jsonify
from flask_cors import CORS
from dotenv import load_dotenv
import joblib
import pandas as pd
import os
from datetime import datetime, timedelta

# Load environment variables from .env file
load_dotenv()

app = Flask(__name__)
CORS(app)

# Load trained model
model = joblib.load("xgboost_period_model.pkl")

@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.json

        # 1. Input from Frontend
        age = int(data["age"])
        bmi = float(data["bmi"])
        cycle_length = int(data["cycle_length"])
        period_length = int(data["period_length"])
        symptoms_count = len(data["symptoms"])

        # Frontend sends YYYY-MM-DD
        last_period_date = datetime.strptime(
            data["last_period_date"], "%Y-%m-%d"
        )

        # 2. Build feature input for XGBoost model
        # Cycle Length is the strongest predictor (medically accurate)
        # Other lifestyle features provide minor adjustments
        input_df = pd.DataFrame([{
            "Age": age, "BMI": bmi, "Stress Level": 3,
            "Exercise Frequency": 3, "Sleep Hours": 7, "Diet": 2,
            "Cycle Length": cycle_length, "Period Length": period_length,
            "Symptoms": symptoms_count
        }])

        # 3. Prediction logic (Next Period)
        predicted_cycle_days = int(round(model.predict(input_df)[0]))
        next_period_date = last_period_date + timedelta(days=predicted_cycle_days)

        # 4. Horoscope Risk Assessment (Heuristics based on AI inputs)
        risk_score = 0
        
        # Factor 1: Cycle Irregularity
        cycle_diff = abs(cycle_length - 28)
        if cycle_diff > 7:
            risk_score += 35
        elif cycle_diff > 3:
            risk_score += 15
            
        # Factor 2: BMI
        if bmi > 25:
            risk_score += 20
        if bmi > 30:
            risk_score += 15
            
        # Factor 3: Symptoms count
        if symptoms_count >= 3:
            risk_score += 15
        if symptoms_count >= 5:
            risk_score += 10
            
        # Factor 4: Age factor (optional slight adjustment)
        if age > 35:
            risk_score += 5

        probability_score = min(risk_score + 5, 95) # Cap at 95%
        
        # Categorize
        if probability_score >= 60:
            risk_level = "High"
        elif probability_score >= 35:
            risk_level = "Moderate"
        else:
            risk_level = "Low"

        # 5. Response
        return jsonify({
            "predicted_days": predicted_cycle_days, 
            "next_period_date": next_period_date.strftime("%Y-%m-%d"),
            "risk_level": risk_level,
            "probability_score": probability_score
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 400

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    debug = os.environ.get("FLASK_DEBUG", "True").lower() == "true"
    app.run(host="0.0.0.0", port=port, debug=debug)
