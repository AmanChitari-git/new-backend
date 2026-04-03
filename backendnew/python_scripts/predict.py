#!/usr/bin/env python3
"""
XGBoost Period Prediction Service
Accepts JSON input, returns prediction with risk assessment
"""
import sys
import json
import joblib
from datetime import datetime, timedelta
from pathlib import Path

# Add parent directory to path
script_dir = Path(__file__).parent.parent
model_path = script_dir / "models" / "xgboost_period_model.pkl"

def predict(payload):
    """Calculate next period prediction and risk level"""
    try:
        # Load model
        model = joblib.load(str(model_path))
        
        # Extract input
        age = int(payload["age"])
        bmi = float(payload["bmi"])
        cycle_length = int(payload["cycle_length"])
        period_length = int(payload["period_length"])
        symptoms_count = len(payload.get("symptoms", []))
        last_period_date = datetime.strptime(payload["last_period_date"], "%Y-%m-%d")
        
        # Build feature vector for XGBoost
        import pandas as pd
        input_df = pd.DataFrame([{
            "Age": age,
            "BMI": bmi,
            "Stress Level": 3,
            "Exercise Frequency": 3,
            "Sleep Hours": 7,
            "Diet": 2,
            "Cycle Length": cycle_length,
            "Period Length": period_length,
            "Symptoms": symptoms_count
        }])
        
        # Get prediction
        predicted_cycle_days = int(round(model.predict(input_df)[0]))
        next_period_date = last_period_date + timedelta(days=predicted_cycle_days)
        
        # Risk assessment heuristics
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
        
        # Factor 4: Age factor
        if age > 35:
            risk_score += 5
        
        probability_score = min(risk_score + 5, 95)
        
        # Categorize
        if probability_score >= 60:
            risk_level = "High"
        elif probability_score >= 35:
            risk_level = "Moderate"
        else:
            risk_level = "Low"
        
        return {
            "predicted_days": predicted_cycle_days,
            "next_period_date": next_period_date.strftime("%Y-%m-%d"),
            "risk_level": risk_level,
            "probability_score": probability_score
        }
    except Exception as e:
        raise Exception(f"Prediction error: {str(e)}")

if __name__ == "__main__":
    try:
        payload = json.loads(sys.stdin.read())
        result = predict(payload)
        print(json.dumps(result))
        sys.exit(0)
    except Exception as e:
        error_response = {"error": str(e)}
        print(json.dumps(error_response))
        sys.exit(1)
