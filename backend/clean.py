import pandas as pd
from sklearn.preprocessing import LabelEncoder
from xgboost import XGBRegressor
from sklearn.model_selection import train_test_split
from sklearn.metrics import mean_absolute_error, mean_squared_error

# Load dataset
df = pd.read_csv("menstrual_cycle_dataset_with_factors.csv")

# Convert date columns to datetime
df['Cycle Start Date'] = pd.to_datetime(df['Cycle Start Date'])
df['Next Cycle Start Date'] = pd.to_datetime(df['Next Cycle Start Date'])

# Create target variable
df['days_to_next_cycle'] = (
    df['Next Cycle Start Date'] - df['Cycle Start Date']
).dt.days

# Drop unnecessary columns
df = df.drop(columns=[
    'User ID',
    'Cycle Start Date',
    'Next Cycle Start Date'
])

# Handle missing values
df = df.dropna()

# Saving the Cleaned Dataset
df.to_csv("cleaned_menstrual_data.csv", index=False)

# Categorical Feature Encoding
categorical_cols = ['Exercise Frequency', 'Diet', 'Symptoms']

le = LabelEncoder()
for col in categorical_cols:
    df[col] = le.fit_transform(df[col].astype(str))

print(df.dtypes)

# Feature–Target Separation
# Cycle Length is included as a feature because a woman's previous cycle
# length is medically the strongest predictor of her next cycle.
# Other features (stress, sleep, BMI, etc.) provide adjustments.
X = df.drop(columns=['days_to_next_cycle'])
y = df['days_to_next_cycle']

# Train–Test Data Splitting
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=0.2, random_state=42
)

# Model Initialization and Training
model = XGBRegressor(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.05,
    random_state=42
)

model.fit(X_train, y_train)

# Feature Importance Visualization
import matplotlib.pyplot as plt

xgb_importance = model.feature_importances_
features = X.columns

plt.figure(figsize=(8,5))
plt.barh(features, xgb_importance)
plt.xlabel("Importance Score")
plt.title("Feature Importance for Period Prediction")
plt.show()

# Model Prediction
preds = model.predict(X_test)

# Model Evaluation Using Root Mean Squared Error (RMSE)
import numpy as np
rmse = np.sqrt(mean_squared_error(y_test, preds))
print("RMSE:", rmse)


import numpy as np

preds = model.predict(X_test)

print("MAE (days):", mean_absolute_error(y_test, preds))
print("RMSE:", np.sqrt(mean_squared_error(y_test, preds)))

#save the model
import joblib

joblib.dump(model, "xgboost_period_model.pkl")
print("Model saved successfully!")
