"""
=============================================================
 XGBoost Period Prediction Model — Training & Evaluation Report
=============================================================
 This script trains the model and generates a full evaluation
 report with metrics, visualizations, and model details that
 can be shown to an examiner.
=============================================================
"""

import pandas as pd
import numpy as np
import matplotlib
matplotlib.use('Agg')  # Non-interactive backend for saving plots
import matplotlib.pyplot as plt
import matplotlib.gridspec as gridspec
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.metrics import (
    mean_absolute_error, mean_squared_error, r2_score,
    explained_variance_score
)
from xgboost import XGBRegressor
import joblib
import os
import json
from datetime import datetime

# ─── Configuration ─────────────────────────────────────────
DATASET_PATH = "menstrual_cycle_dataset_with_factors.csv"
MODEL_PATH = "xgboost_period_model.pkl"
REPORT_DIR = "evaluation_report"
TEST_SIZE = 0.2
RANDOM_STATE = 42

# Create report directory
os.makedirs(REPORT_DIR, exist_ok=True)

print("=" * 60)
print("  XGBoost Period Prediction — Training & Evaluation")
print("=" * 60)

# ─── Step 1: Load & Explore Dataset ────────────────────────
print("\n📂 STEP 1: Loading Dataset...")
df = pd.read_csv(DATASET_PATH)
print(f"   ✓ Dataset loaded: {df.shape[0]} rows × {df.shape[1]} columns")
print(f"   ✓ Columns: {list(df.columns)}")

# Show basic stats
print(f"\n📊 Dataset Overview:")
print(f"   • Total records: {df.shape[0]}")
print(f"   • Unique users: {df['User ID'].nunique()}")
print(f"   • Age range: {df['Age'].min()} – {df['Age'].max()}")
print(f"   • BMI range: {df['BMI'].min():.1f} – {df['BMI'].max():.1f}")
print(f"   • Cycle Length range: {df['Cycle Length'].min()} – {df['Cycle Length'].max()} days")
print(f"   • Period Length range: {df['Period Length'].min()} – {df['Period Length'].max()} days")

# ─── Step 2: Data Preprocessing ────────────────────────────
print("\n🔧 STEP 2: Data Preprocessing...")

# Convert dates
df['Cycle Start Date'] = pd.to_datetime(df['Cycle Start Date'])
df['Next Cycle Start Date'] = pd.to_datetime(df['Next Cycle Start Date'])

# Create target variable
df['days_to_next_cycle'] = (
    df['Next Cycle Start Date'] - df['Cycle Start Date']
).dt.days

print(f"   ✓ Target variable 'days_to_next_cycle' created")
print(f"   ✓ Target range: {df['days_to_next_cycle'].min()} – {df['days_to_next_cycle'].max()} days")
print(f"   ✓ Target mean: {df['days_to_next_cycle'].mean():.1f} days")
print(f"   ✓ Target std: {df['days_to_next_cycle'].std():.1f} days")

# Drop unnecessary columns
df = df.drop(columns=['User ID', 'Cycle Start Date', 'Next Cycle Start Date'])
df = df.dropna()
print(f"   ✓ Dropped ID and date columns, removed NaN rows")
print(f"   ✓ Clean dataset: {df.shape[0]} rows × {df.shape[1]} columns")

# Encode categorical features
categorical_cols = ['Exercise Frequency', 'Diet', 'Symptoms']
le_dict = {}
for col in categorical_cols:
    le = LabelEncoder()
    df[col] = le.fit_transform(df[col].astype(str))
    le_dict[col] = dict(zip(le.classes_, le.transform(le.classes_)))
    print(f"   ✓ Encoded '{col}': {le_dict[col]}")

# ─── Step 3: Feature–Target Split ──────────────────────────
print("\n📐 STEP 3: Feature–Target Separation...")
X = df.drop(columns=['days_to_next_cycle'])
y = df['days_to_next_cycle']

print(f"   ✓ Features (X): {list(X.columns)}")
print(f"   ✓ Feature shape: {X.shape}")
print(f"   ✓ Target shape: {y.shape}")
print(f"\n   Feature Data Types:")
for col in X.columns:
    print(f"     {col:25s} → {X[col].dtype}")

# ─── Step 4: Train-Test Split ──────────────────────────────
print(f"\n✂️  STEP 4: Train-Test Split ({int((1-TEST_SIZE)*100)}:{int(TEST_SIZE*100)})...")
X_train, X_test, y_train, y_test = train_test_split(
    X, y, test_size=TEST_SIZE, random_state=RANDOM_STATE
)
print(f"   ✓ Training set: {X_train.shape[0]} samples ({(1-TEST_SIZE)*100:.0f}%)")
print(f"   ✓ Test set:     {X_test.shape[0]} samples ({TEST_SIZE*100:.0f}%)")

# ─── Step 5: Model Training ───────────────────────────────
print("\n🧠 STEP 5: Training XGBoost Model...")
print("   Hyperparameters:")
print("     • n_estimators:  200")
print("     • max_depth:     5")
print("     • learning_rate: 0.05")
print("     • random_state:  42")

model = XGBRegressor(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.05,
    random_state=RANDOM_STATE
)

model.fit(X_train, y_train)
print("   ✓ Model trained successfully!")

# ─── Step 6: Predictions ──────────────────────────────────
print("\n🎯 STEP 6: Making Predictions...")
y_pred_train = model.predict(X_train)
y_pred_test = model.predict(X_test)

# ─── Step 7: Evaluation Metrics ───────────────────────────
print("\n📈 STEP 7: Model Evaluation Metrics")
print("   " + "─" * 50)

# Training metrics
train_mae = mean_absolute_error(y_train, y_pred_train)
train_rmse = np.sqrt(mean_squared_error(y_train, y_pred_train))
train_r2 = r2_score(y_train, y_pred_train)

# Test metrics
test_mae = mean_absolute_error(y_test, y_pred_test)
test_rmse = np.sqrt(mean_squared_error(y_test, y_pred_test))
test_r2 = r2_score(y_test, y_pred_test)
test_evs = explained_variance_score(y_test, y_pred_test)

print(f"\n   {'Metric':<30s} {'Train':>10s} {'Test':>10s}")
print(f"   {'─'*50}")
print(f"   {'MAE (Mean Absolute Error)':<30s} {train_mae:>10.4f} {test_mae:>10.4f}")
print(f"   {'RMSE (Root Mean Sq Error)':<30s} {train_rmse:>10.4f} {test_rmse:>10.4f}")
print(f"   {'R² Score':<30s} {train_r2:>10.4f} {test_r2:>10.4f}")
print(f"   {'Explained Variance':<30s} {'—':>10s} {test_evs:>10.4f}")
print(f"   {'─'*50}")

# Accuracy interpretation
print(f"\n   🏆 Model Performance Summary:")
print(f"   • The model predicts within ±{test_mae:.2f} days on average")
print(f"   • R² Score of {test_r2:.4f} means {test_r2*100:.2f}% of variance explained")
if test_r2 > 0.95:
    print(f"   • Rating: ⭐⭐⭐⭐⭐ EXCELLENT")
elif test_r2 > 0.85:
    print(f"   • Rating: ⭐⭐⭐⭐ VERY GOOD")
elif test_r2 > 0.7:
    print(f"   • Rating: ⭐⭐⭐ GOOD")
else:
    print(f"   • Rating: ⭐⭐ NEEDS IMPROVEMENT")

# ─── Step 8: Cross-Validation ─────────────────────────────
print("\n🔄 STEP 8: 5-Fold Cross-Validation...")
cv_scores = cross_val_score(model, X, y, cv=5, scoring='r2')
print(f"   ✓ CV R² Scores: {[f'{s:.4f}' for s in cv_scores]}")
print(f"   ✓ Mean CV R²:   {cv_scores.mean():.4f} ± {cv_scores.std():.4f}")

cv_mae_scores = -cross_val_score(model, X, y, cv=5, scoring='neg_mean_absolute_error')
print(f"   ✓ CV MAE Scores: {[f'{s:.4f}' for s in cv_mae_scores]}")
print(f"   ✓ Mean CV MAE:   {cv_mae_scores.mean():.4f} ± {cv_mae_scores.std():.4f}")

# ─── Step 9: Generate Visualizations ─────────────────────
print("\n🎨 STEP 9: Generating Visualizations...")

# Set style
plt.style.use('seaborn-v0_8-whitegrid')
fig_color = '#1a1a2e'

# ────── Figure 1: Feature Importance ──────
fig1, ax1 = plt.subplots(figsize=(10, 6))
importances = model.feature_importances_
features = X.columns
sorted_idx = np.argsort(importances)
colors = plt.cm.viridis(np.linspace(0.3, 0.9, len(features)))

ax1.barh(range(len(sorted_idx)), importances[sorted_idx], color=colors)
ax1.set_yticks(range(len(sorted_idx)))
ax1.set_yticklabels(features[sorted_idx], fontsize=11)
ax1.set_xlabel('Importance Score', fontsize=12)
ax1.set_title('Feature Importance — XGBoost Period Prediction', fontsize=14, fontweight='bold')

for i, (val, idx) in enumerate(zip(importances[sorted_idx], sorted_idx)):
    ax1.text(val + 0.005, i, f'{val:.3f}', va='center', fontsize=10)

plt.tight_layout()
fig1.savefig(f'{REPORT_DIR}/1_feature_importance.png', dpi=150, bbox_inches='tight')
print(f"   ✓ Saved: {REPORT_DIR}/1_feature_importance.png")

# ────── Figure 2: Actual vs Predicted ──────
fig2, (ax2a, ax2b) = plt.subplots(1, 2, figsize=(14, 6))

# Train
ax2a.scatter(y_train, y_pred_train, alpha=0.5, s=30, c='#6c63ff', label='Predictions')
ax2a.plot([y.min(), y.max()], [y.min(), y.max()], 'r--', lw=2, label='Perfect Prediction')
ax2a.set_xlabel('Actual Days', fontsize=12)
ax2a.set_ylabel('Predicted Days', fontsize=12)
ax2a.set_title(f'Training Set (R² = {train_r2:.4f})', fontsize=13, fontweight='bold')
ax2a.legend()

# Test
ax2b.scatter(y_test, y_pred_test, alpha=0.5, s=30, c='#00c9a7', label='Predictions')
ax2b.plot([y.min(), y.max()], [y.min(), y.max()], 'r--', lw=2, label='Perfect Prediction')
ax2b.set_xlabel('Actual Days', fontsize=12)
ax2b.set_ylabel('Predicted Days', fontsize=12)
ax2b.set_title(f'Test Set (R² = {test_r2:.4f})', fontsize=13, fontweight='bold')
ax2b.legend()

fig2.suptitle('Actual vs Predicted — Days to Next Cycle', fontsize=15, fontweight='bold', y=1.02)
plt.tight_layout()
fig2.savefig(f'{REPORT_DIR}/2_actual_vs_predicted.png', dpi=150, bbox_inches='tight')
print(f"   ✓ Saved: {REPORT_DIR}/2_actual_vs_predicted.png")

# ────── Figure 3: Residual Analysis ──────
fig3, (ax3a, ax3b) = plt.subplots(1, 2, figsize=(14, 5))

residuals = y_test - y_pred_test

ax3a.scatter(y_pred_test, residuals, alpha=0.5, s=30, c='#ff6b6b')
ax3a.axhline(y=0, color='black', linestyle='--', lw=1.5)
ax3a.set_xlabel('Predicted Days', fontsize=12)
ax3a.set_ylabel('Residual (Actual - Predicted)', fontsize=12)
ax3a.set_title('Residual Plot', fontsize=13, fontweight='bold')

ax3b.hist(residuals, bins=30, color='#8b83ff', edgecolor='white', alpha=0.8)
ax3b.axvline(x=0, color='red', linestyle='--', lw=1.5)
ax3b.set_xlabel('Residual (days)', fontsize=12)
ax3b.set_ylabel('Frequency', fontsize=12)
ax3b.set_title('Residual Distribution', fontsize=13, fontweight='bold')

fig3.suptitle('Residual Analysis', fontsize=15, fontweight='bold', y=1.02)
plt.tight_layout()
fig3.savefig(f'{REPORT_DIR}/3_residual_analysis.png', dpi=150, bbox_inches='tight')
print(f"   ✓ Saved: {REPORT_DIR}/3_residual_analysis.png")

# ────── Figure 4: Cross-Validation Scores ──────
fig4, (ax4a, ax4b) = plt.subplots(1, 2, figsize=(12, 5))

folds = [f'Fold {i+1}' for i in range(5)]

bars1 = ax4a.bar(folds, cv_scores, color=['#6c63ff', '#8b83ff', '#a9a1ff', '#6c63ff', '#8b83ff'],
                  edgecolor='white', linewidth=1.5)
ax4a.axhline(y=cv_scores.mean(), color='red', linestyle='--', lw=1.5, label=f'Mean = {cv_scores.mean():.4f}')
ax4a.set_ylabel('R² Score', fontsize=12)
ax4a.set_title('Cross-Validation R² Scores', fontsize=13, fontweight='bold')
ax4a.legend()
for bar, score in zip(bars1, cv_scores):
    ax4a.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.002,
              f'{score:.4f}', ha='center', fontsize=10)

bars2 = ax4b.bar(folds, cv_mae_scores, color=['#00c9a7', '#33d4b7', '#66dfc7', '#00c9a7', '#33d4b7'],
                  edgecolor='white', linewidth=1.5)
ax4b.axhline(y=cv_mae_scores.mean(), color='red', linestyle='--', lw=1.5, label=f'Mean = {cv_mae_scores.mean():.4f}')
ax4b.set_ylabel('MAE (days)', fontsize=12)
ax4b.set_title('Cross-Validation MAE Scores', fontsize=13, fontweight='bold')
ax4b.legend()
for bar, score in zip(bars2, cv_mae_scores):
    ax4b.text(bar.get_x() + bar.get_width()/2, bar.get_height() + 0.001,
              f'{score:.4f}', ha='center', fontsize=10)

plt.tight_layout()
fig4.savefig(f'{REPORT_DIR}/4_cross_validation.png', dpi=150, bbox_inches='tight')
print(f"   ✓ Saved: {REPORT_DIR}/4_cross_validation.png")

# ────── Figure 5: Target Distribution ──────
fig5, ax5 = plt.subplots(figsize=(10, 5))
ax5.hist(y, bins=25, color='#6c63ff', edgecolor='white', alpha=0.8, label='All Data')
ax5.axvline(x=y.mean(), color='red', linestyle='--', lw=2, label=f'Mean = {y.mean():.1f} days')
ax5.set_xlabel('Days to Next Cycle', fontsize=12)
ax5.set_ylabel('Frequency', fontsize=12)
ax5.set_title('Distribution of Target Variable (Days to Next Cycle)', fontsize=14, fontweight='bold')
ax5.legend(fontsize=11)
plt.tight_layout()
fig5.savefig(f'{REPORT_DIR}/5_target_distribution.png', dpi=150, bbox_inches='tight')
print(f"   ✓ Saved: {REPORT_DIR}/5_target_distribution.png")

plt.close('all')

# ─── Step 10: Save Model ─────────────────────────────────
print("\n💾 STEP 10: Saving Model...")
joblib.dump(model, MODEL_PATH)
print(f"   ✓ Model saved to: {MODEL_PATH}")

# ─── Step 11: Generate Text Report ───────────────────────
print("\n📝 STEP 11: Generating Text Report...")

report = f"""
{'='*60}
  XGBOOST PERIOD PREDICTION MODEL — EVALUATION REPORT
{'='*60}
  Generated: {datetime.now().strftime('%Y-%m-%d %H:%M:%S')}
{'='*60}

1. DATASET INFORMATION
   ─────────────────────────────────────────────────
   • Source File:     {DATASET_PATH}
   • Total Records:  {df.shape[0]}
   • Features Used:  {len(X.columns)}
   • Feature Names:  {', '.join(X.columns)}
   • Target:         days_to_next_cycle

2. DATA SPLIT
   ─────────────────────────────────────────────────
   • Split Ratio:    {int((1-TEST_SIZE)*100)}% Train / {int(TEST_SIZE*100)}% Test
   • Training Set:   {X_train.shape[0]} samples
   • Test Set:       {X_test.shape[0]} samples
   • Random State:   {RANDOM_STATE}

3. MODEL CONFIGURATION
   ─────────────────────────────────────────────────
   • Algorithm:      XGBRegressor (XGBoost)
   • n_estimators:   200 (number of trees)
   • max_depth:      5  (maximum tree depth)
   • learning_rate:  0.05
   • random_state:   {RANDOM_STATE}

4. EVALUATION METRICS
   ─────────────────────────────────────────────────
   {'Metric':<30s} {'Train':>10s} {'Test':>10s}
   {'─'*50}
   {'MAE (Mean Absolute Error)':<30s} {train_mae:>10.4f} {test_mae:>10.4f}
   {'RMSE (Root Mean Sq Error)':<30s} {train_rmse:>10.4f} {test_rmse:>10.4f}
   {'R² Score':<30s} {train_r2:>10.4f} {test_r2:>10.4f}
   {'Explained Variance Score':<30s} {'—':>10s} {test_evs:>10.4f}

   Interpretation:
   • MAE of {test_mae:.4f} means predictions are off by ~{test_mae:.2f} days
   • R² of {test_r2:.4f} means {test_r2*100:.2f}% of variance is explained
   • RMSE of {test_rmse:.4f} days

5. CROSS-VALIDATION (5-Fold)
   ─────────────────────────────────────────────────
   • R² Scores:  {[f'{s:.4f}' for s in cv_scores]}
   • Mean R²:    {cv_scores.mean():.4f} ± {cv_scores.std():.4f}
   • MAE Scores: {[f'{s:.4f}' for s in cv_mae_scores]}
   • Mean MAE:   {cv_mae_scores.mean():.4f} ± {cv_mae_scores.std():.4f}

6. FEATURE IMPORTANCE (Ranked)
   ─────────────────────────────────────────────────"""

for idx in np.argsort(importances)[::-1]:
    report += f"\n   {features[idx]:<25s} → {importances[idx]:.4f}"

report += f"""

7. GENERATED VISUALIZATIONS
   ─────────────────────────────────────────────────
   1. {REPORT_DIR}/1_feature_importance.png
   2. {REPORT_DIR}/2_actual_vs_predicted.png
   3. {REPORT_DIR}/3_residual_analysis.png
   4. {REPORT_DIR}/4_cross_validation.png
   5. {REPORT_DIR}/5_target_distribution.png

{'='*60}
  END OF REPORT
{'='*60}
"""

report_path = f'{REPORT_DIR}/evaluation_report.txt'
with open(report_path, 'w') as f:
    f.write(report)
print(f"   ✓ Report saved to: {report_path}")

# Print the report
print(report)

print("\n" + "=" * 60)
print("  ✅ ALL DONE! Check the 'evaluation_report/' folder")
print("     for charts and the full text report.")
print("=" * 60)
