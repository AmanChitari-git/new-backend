"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";

const SYMPTOM_OPTIONS = [
    { id: "cramps", label: "Cramps", icon: "🤕" },
    { id: "bloating", label: "Bloating", icon: "🫤" },
    { id: "headache", label: "Headache", icon: "🤯" },
    { id: "fatigue", label: "Fatigue", icon: "😴" },
    { id: "mood_swings", label: "Mood Swings", icon: "🎭" },
    { id: "acne", label: "Acne / Breakouts", icon: "😖" },
    { id: "back_pain", label: "Back Pain", icon: "🔙" },
    { id: "nausea", label: "Nausea", icon: "🤢" },
    { id: "insomnia", label: "Insomnia", icon: "🌙" },
    { id: "food_cravings", label: "Food Cravings", icon: "🍫" },
    { id: "anxiety", label: "Anxiety", icon: "😰" },
    { id: "irritability", label: "Irritability", icon: "😤" },
    { id: "dizziness", label: "Dizziness", icon: "💫" },
    { id: "joint_pain", label: "Joint Pain", icon: "🦴" },
    { id: "hot_flashes", label: "Hot Flashes", icon: "🥵" },
];

export default function ProfileSetupPage() {
    const router = useRouter();

    const [age, setAge] = useState("");
    const [weight, setWeight] = useState("");
    const [weightUnit, setWeightUnit] = useState<"kg" | "lbs">("kg");
    const [height, setHeight] = useState("");
    const [heightUnit, setHeightUnit] = useState<"cm" | "ft">("cm");
    const [heightFeet, setHeightFeet] = useState("");
    const [heightInches, setHeightInches] = useState("");
    const [lastPeriodDate, setLastPeriodDate] = useState("");
    const [cycleLength, setCycleLength] = useState("28");
    const [periodLength, setPeriodLength] = useState("5");
    const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState<Record<string, string>>({});

    // Auto-calculate BMI
    const bmi = useMemo(() => {
        let weightKg = parseFloat(weight);
        let heightM = 0;

        if (!weightKg || weightKg <= 0) return null;

        if (weightUnit === "lbs") {
            weightKg = weightKg * 0.453592;
        }

        if (heightUnit === "cm") {
            const heightCm = parseFloat(height);
            if (!heightCm || heightCm <= 0) return null;
            heightM = heightCm / 100;
        } else {
            const ft = parseFloat(heightFeet);
            const inches = parseFloat(heightInches) || 0;
            if (!ft || ft <= 0) return null;
            const totalInches = ft * 12 + inches;
            heightM = totalInches * 0.0254;
        }

        if (heightM <= 0) return null;

        const bmiValue = weightKg / (heightM * heightM);
        return Math.round(bmiValue * 10) / 10;
    }, [weight, weightUnit, height, heightUnit, heightFeet, heightInches]);

    const getBmiCategory = (bmi: number) => {
        if (bmi < 18.5) return { label: "Underweight", color: "#3b82f6" };
        if (bmi < 25) return { label: "Normal", color: "#22c55e" };
        if (bmi < 30) return { label: "Overweight", color: "#f59e0b" };
        return { label: "Obese", color: "#ef4444" };
    };

    const toggleSymptom = (id: string) => {
        setSelectedSymptoms((prev) =>
            prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
        );
    };

    const validate = () => {
        const newErrors: Record<string, string> = {};

        if (!age || parseInt(age) < 10 || parseInt(age) > 100) {
            newErrors.age = "Please enter a valid age (10-100)";
        }
        if (!weight || parseFloat(weight) <= 0) {
            newErrors.weight = "Please enter your weight";
        }
        if (heightUnit === "cm") {
            if (!height || parseFloat(height) <= 0) {
                newErrors.height = "Please enter your height";
            }
        } else {
            if (!heightFeet || parseFloat(heightFeet) <= 0) {
                newErrors.height = "Please enter your height";
            }
        }
        if (!lastPeriodDate) {
            newErrors.lastPeriodDate = "Please select your last period date";
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async () => {
        if (!validate()) return;

        setIsSubmitting(true);

        const profileData = {
            age: parseInt(age),
            weight: parseFloat(weight),
            weightUnit,
            height: heightUnit === "cm" ? parseFloat(height) : null,
            heightFeet: heightUnit === "ft" ? parseFloat(heightFeet) : null,
            heightInches: heightUnit === "ft" ? parseFloat(heightInches) || 0 : null,
            heightUnit,
            bmi,
            lastPeriodDate,
            cycleLength: parseInt(cycleLength),
            periodLength: parseInt(periodLength),
            symptoms: selectedSymptoms,
            createdAt: new Date().toISOString(),
        };

        // TODO: Save profile to backend
        console.log("Profile saved:", profileData);

        await new Promise((resolve) => setTimeout(resolve, 1200));
        setIsSubmitting(false);

        // Navigate to prediction page with period data
        const params = new URLSearchParams({
            lastPeriodDate,
            cycleLength,
            periodLength,
            age,
            bmi: bmi ? bmi.toString() : "22",
            symptoms: selectedSymptoms.length.toString(),
        });
        router.push(`/prediction?${params.toString()}`);
    };

    // Get today's date in YYYY-MM-DD format for the max attribute
    const today = new Date().toISOString().split("T")[0];

    return (
        <div className="profile-page">
            <div className="profile-container">
                <button type="button" className="profile-back-btn" onClick={() => router.push("/dashboard")}>
                    ← Back to Dashboard
                </button>
                {/* Header */}
                <div className="profile-header">
                    <div className="auth-logo">
                        <div className="auth-logo-icon">🌿</div>
                        <span>Well Being Companion</span>
                    </div>
                    <div className="profile-step-badge">
                        <span>Step 2 of 2</span>
                    </div>
                    <h1>Set Up Your Profile</h1>
                    <p className="profile-subtitle">
                        Help us personalize your wellness experience. This information is kept private and secure.
                    </p>
                </div>

                {/* Body Metrics Section */}
                <div className="profile-section">
                    <div className="profile-section-header">
                        <span className="profile-section-icon">📏</span>
                        <h2>Body Metrics</h2>
                    </div>

                    {/* Age */}
                    <div className="profile-field">
                        <label className="form-label" htmlFor="profile-age">
                            Age <span className="field-required">*</span>
                        </label>
                        <div className="profile-input-row">
                            <input
                                id="profile-age"
                                className="form-input profile-input-short"
                                type="number"
                                placeholder="25"
                                min="10"
                                max="100"
                                value={age}
                                onChange={(e) => {
                                    setAge(e.target.value);
                                    if (errors.age) setErrors((p) => ({ ...p, age: "" }));
                                }}
                            />
                            <span className="profile-input-unit">years</span>
                        </div>
                        {errors.age && <p className="form-error">⚠ {errors.age}</p>}
                    </div>

                    {/* Weight */}
                    <div className="profile-field">
                        <label className="form-label" htmlFor="profile-weight">
                            Weight <span className="field-required">*</span>
                        </label>
                        <div className="profile-input-row">
                            <input
                                id="profile-weight"
                                className="form-input profile-input-short"
                                type="number"
                                placeholder={weightUnit === "kg" ? "60" : "132"}
                                min="20"
                                max="500"
                                step="0.1"
                                value={weight}
                                onChange={(e) => {
                                    setWeight(e.target.value);
                                    if (errors.weight) setErrors((p) => ({ ...p, weight: "" }));
                                }}
                            />
                            <div className="profile-unit-toggle">
                                <button
                                    type="button"
                                    className={`profile-unit-btn ${weightUnit === "kg" ? "active" : ""}`}
                                    onClick={() => setWeightUnit("kg")}
                                >
                                    kg
                                </button>
                                <button
                                    type="button"
                                    className={`profile-unit-btn ${weightUnit === "lbs" ? "active" : ""}`}
                                    onClick={() => setWeightUnit("lbs")}
                                >
                                    lbs
                                </button>
                            </div>
                        </div>
                        {errors.weight && <p className="form-error">⚠ {errors.weight}</p>}
                    </div>

                    {/* Height */}
                    <div className="profile-field">
                        <label className="form-label" htmlFor="profile-height">
                            Height <span className="field-required">*</span>
                        </label>
                        <div className="profile-input-row">
                            {heightUnit === "cm" ? (
                                <input
                                    id="profile-height"
                                    className="form-input profile-input-short"
                                    type="number"
                                    placeholder="165"
                                    min="50"
                                    max="300"
                                    step="0.1"
                                    value={height}
                                    onChange={(e) => {
                                        setHeight(e.target.value);
                                        if (errors.height) setErrors((p) => ({ ...p, height: "" }));
                                    }}
                                />
                            ) : (
                                <div className="profile-height-ft">
                                    <input
                                        id="profile-height"
                                        className="form-input profile-input-xs"
                                        type="number"
                                        placeholder="5"
                                        min="1"
                                        max="8"
                                        value={heightFeet}
                                        onChange={(e) => {
                                            setHeightFeet(e.target.value);
                                            if (errors.height) setErrors((p) => ({ ...p, height: "" }));
                                        }}
                                    />
                                    <span className="profile-input-unit-sm">ft</span>
                                    <input
                                        className="form-input profile-input-xs"
                                        type="number"
                                        placeholder="5"
                                        min="0"
                                        max="11"
                                        value={heightInches}
                                        onChange={(e) => setHeightInches(e.target.value)}
                                    />
                                    <span className="profile-input-unit-sm">in</span>
                                </div>
                            )}
                            <div className="profile-unit-toggle">
                                <button
                                    type="button"
                                    className={`profile-unit-btn ${heightUnit === "cm" ? "active" : ""}`}
                                    onClick={() => setHeightUnit("cm")}
                                >
                                    cm
                                </button>
                                <button
                                    type="button"
                                    className={`profile-unit-btn ${heightUnit === "ft" ? "active" : ""}`}
                                    onClick={() => setHeightUnit("ft")}
                                >
                                    ft/in
                                </button>
                            </div>
                        </div>
                        {errors.height && <p className="form-error">⚠ {errors.height}</p>}
                    </div>

                    {/* BMI Display */}
                    <div className="profile-bmi-card">
                        <div className="profile-bmi-label">
                            <span>📊</span>
                            <span>Your BMI</span>
                        </div>
                        {bmi ? (
                            <div className="profile-bmi-result">
                                <span
                                    className="profile-bmi-value"
                                    style={{ color: getBmiCategory(bmi).color }}
                                >
                                    {bmi}
                                </span>
                                <span
                                    className="profile-bmi-category"
                                    style={{
                                        color: getBmiCategory(bmi).color,
                                        background: `${getBmiCategory(bmi).color}15`,
                                    }}
                                >
                                    {getBmiCategory(bmi).label}
                                </span>
                            </div>
                        ) : (
                            <span className="profile-bmi-placeholder">
                                Enter weight &amp; height to calculate
                            </span>
                        )}
                    </div>
                </div>

                {/* Menstrual Cycle Section */}
                <div className="profile-section">
                    <div className="profile-section-header">
                        <span className="profile-section-icon">🩸</span>
                        <h2>Menstrual Cycle</h2>
                    </div>

                    {/* Last Period Date */}
                    <div className="profile-field">
                        <label className="form-label" htmlFor="profile-period-date">
                            Last Period Start Date <span className="field-required">*</span>
                        </label>
                        <input
                            id="profile-period-date"
                            className="form-input"
                            type="date"
                            max={today}
                            value={lastPeriodDate}
                            onChange={(e) => {
                                setLastPeriodDate(e.target.value);
                                if (errors.lastPeriodDate) setErrors((p) => ({ ...p, lastPeriodDate: "" }));
                            }}
                            style={{ paddingLeft: "1rem" }}
                        />
                        {errors.lastPeriodDate && <p className="form-error">⚠ {errors.lastPeriodDate}</p>}
                    </div>

                    {/* Cycle Length */}
                    <div className="profile-field">
                        <label className="form-label" htmlFor="profile-cycle-length">
                            Average Cycle Length
                        </label>
                        <div className="profile-slider-container">
                            <input
                                id="profile-cycle-length"
                                className="profile-slider"
                                type="range"
                                min="18"
                                max="45"
                                value={cycleLength}
                                onChange={(e) => setCycleLength(e.target.value)}
                            />
                            <div className="profile-slider-value">
                                <span className="profile-slider-number">{cycleLength}</span>
                                <span className="profile-slider-unit">days</span>
                            </div>
                        </div>
                        <p className="profile-field-hint">Average is 28 days. Normal range: 21-35 days.</p>
                    </div>

                    {/* Period Length */}
                    <div className="profile-field">
                        <label className="form-label" htmlFor="profile-period-length">
                            Period Length
                        </label>
                        <div className="profile-slider-container">
                            <input
                                id="profile-period-length"
                                className="profile-slider"
                                type="range"
                                min="2"
                                max="10"
                                value={periodLength}
                                onChange={(e) => setPeriodLength(e.target.value)}
                            />
                            <div className="profile-slider-value">
                                <span className="profile-slider-number">{periodLength}</span>
                                <span className="profile-slider-unit">days</span>
                            </div>
                        </div>
                        <p className="profile-field-hint">Average is 3-7 days.</p>
                    </div>
                </div>

                {/* Symptoms Section */}
                <div className="profile-section">
                    <div className="profile-section-header">
                        <span className="profile-section-icon">💊</span>
                        <h2>Common Symptoms</h2>
                    </div>
                    <p className="profile-section-desc">
                        Select any symptoms you typically experience. This helps our AI provide better insights.
                    </p>

                    <div className="profile-symptoms-grid">
                        {SYMPTOM_OPTIONS.map((symptom) => (
                            <button
                                key={symptom.id}
                                type="button"
                                className={`profile-symptom-chip ${selectedSymptoms.includes(symptom.id) ? "selected" : ""}`}
                                onClick={() => toggleSymptom(symptom.id)}
                            >
                                <span className="profile-symptom-icon">{symptom.icon}</span>
                                <span className="profile-symptom-label">{symptom.label}</span>
                                {selectedSymptoms.includes(symptom.id) && (
                                    <span className="profile-symptom-check">✓</span>
                                )}
                            </button>
                        ))}
                    </div>

                    {selectedSymptoms.length > 0 && (
                        <p className="profile-symptoms-count">
                            {selectedSymptoms.length} symptom{selectedSymptoms.length !== 1 ? "s" : ""} selected
                        </p>
                    )}
                </div>

                {/* Submit */}
                <div className="profile-actions">
                    <button
                        className="btn-primary profile-submit-btn"
                        onClick={handleSubmit}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? (
                            <span className="spinner" />
                        ) : (
                            <>
                                Complete Setup <span>→</span>
                            </>
                        )}
                    </button>
                    <p className="profile-footer-note">
                        You can update this information anytime from your profile settings.
                    </p>
                </div>
            </div>
        </div>
    );
}
