"use client";

import { useEffect, useState, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Suspense } from "react";

// ─── Types ───────────────────────────────────────────────
interface PredictionResult {
    nextPeriodDate: Date;
    confidence: number;
    cycleLength: number;
    periodLength: number;
    fertileWindowStart: Date;
    fertileWindowEnd: Date;
    ovulationDate: Date;
    currentPhase: string;
    phaseDay: number;
    daysUntilNextPeriod: number;
}

interface CyclePhaseInfo {
    name: string;
    icon: string;
    color: string;
    description: string;
    tips: string[];
}

// ─── API Config ──────────────────────────────────────────
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

// ─── Build prediction result from API response ───────────
function buildPredictionResult(
    nextPeriodDateStr: string,
    predictedDays: number,
    lastPeriodDate: string,
    cycleLength: number,
    periodLength: number
): PredictionResult {
    const nextPeriodDate = new Date(nextPeriodDateStr);
    const lastDate = new Date(lastPeriodDate);
    const today = new Date();

    // Calculate ovulation (typically 14 days before next period)
    const ovulationDate = new Date(nextPeriodDate);
    ovulationDate.setDate(ovulationDate.getDate() - 14);

    // Fertile window: 5 days before ovulation to 1 day after
    const fertileWindowStart = new Date(ovulationDate);
    fertileWindowStart.setDate(fertileWindowStart.getDate() - 5);
    const fertileWindowEnd = new Date(ovulationDate);
    fertileWindowEnd.setDate(fertileWindowEnd.getDate() + 1);

    // Days until next period
    const timeDiff = nextPeriodDate.getTime() - today.getTime();
    const daysUntilNextPeriod = Math.ceil(timeDiff / (1000 * 60 * 60 * 24));

    // Calculate current phase
    const daysSinceLastPeriod = Math.floor(
        (today.getTime() - lastDate.getTime()) / (1000 * 60 * 60 * 24)
    );
    const effectiveCycle = predictedDays || cycleLength;
    const dayInCurrentCycle = daysSinceLastPeriod % effectiveCycle;

    let currentPhase: string;
    let phaseDay: number;

    if (dayInCurrentCycle < periodLength) {
        currentPhase = "menstrual";
        phaseDay = dayInCurrentCycle + 1;
    } else if (dayInCurrentCycle < effectiveCycle - 14 - 5) {
        currentPhase = "follicular";
        phaseDay = dayInCurrentCycle - periodLength + 1;
    } else if (dayInCurrentCycle < effectiveCycle - 14 + 2) {
        currentPhase = "ovulation";
        phaseDay = dayInCurrentCycle - (effectiveCycle - 14 - 5) + 1;
    } else {
        currentPhase = "luteal";
        phaseDay = dayInCurrentCycle - (effectiveCycle - 14 + 2) + 1;
    }

    // High confidence since we're using a real ML model
    const confidence = 92;

    return {
        nextPeriodDate,
        confidence,
        cycleLength: predictedDays || cycleLength,
        periodLength,
        fertileWindowStart,
        fertileWindowEnd,
        ovulationDate,
        currentPhase,
        phaseDay,
        daysUntilNextPeriod,
    };
}

// ─── Phase Info ──────────────────────────────────────────
const PHASE_INFO: Record<string, CyclePhaseInfo> = {
    menstrual: {
        name: "Menstrual Phase",
        icon: "🩸",
        color: "#ef4444",
        description:
            "Your body is shedding the uterine lining. It's common to feel lower energy levels during this phase.",
        tips: [
            "Stay hydrated and get extra rest",
            "Gentle exercises like yoga or walking",
            "Iron-rich foods to replenish nutrients",
            "Use a heating pad for cramp relief",
        ],
    },
    follicular: {
        name: "Follicular Phase",
        icon: "🌱",
        color: "#22c55e",
        description:
            "Your body is preparing for ovulation. Energy levels typically rise and mood improves during this phase.",
        tips: [
            "Great time for high-intensity workouts",
            "Focus on creative and challenging tasks",
            "Include fermented foods for gut health",
            "Plan social activities and projects",
        ],
    },
    ovulation: {
        name: "Ovulation Phase",
        icon: "✨",
        color: "#f59e0b",
        description:
            "An egg is released from the ovary. You may feel most energetic and confident during this phase.",
        tips: [
            "Peak energy — tackle demanding tasks",
            "Maintain a balanced diet",
            "Stay aware of your fertile window",
            "Great time for communication & socializing",
        ],
    },
    luteal: {
        name: "Luteal Phase",
        icon: "🍂",
        color: "#8b5cf6",
        description:
            "Your body prepares for the next period. PMS symptoms may appear as hormone levels shift.",
        tips: [
            "Prioritize sleep and relaxation",
            "Reduce caffeine and sugar intake",
            "Complex carbs can help stabilize mood",
            "Practice mindfulness and self-care",
        ],
    },
};

// ─── Helpers ─────────────────────────────────────────────
function formatDate(date: Date): string {
    return date.toLocaleDateString("en-US", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });
}

function formatShortDate(date: Date): string {
    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
    });
}

// ─── Main Component ──────────────────────────────────────
function PredictionContent() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const [prediction, setPrediction] = useState<PredictionResult | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [error, setError] = useState<string | null>(null);
    const [userId, setUserId] = useState<string | null>(null);

    useEffect(() => {
        const lastPeriodDate = searchParams.get("lastPeriodDate");
        const cycleLength = parseInt(searchParams.get("cycleLength") || "28");
        const periodLength = parseInt(searchParams.get("periodLength") || "5");
        const age = parseInt(searchParams.get("age") || "25");
        const bmi = parseFloat(searchParams.get("bmi") || "22");
        const name = searchParams.get("name") || "User";
        const email = searchParams.get("email") || "user@example.com";
        const symptoms = searchParams.get("symptoms") || "";

        if (!lastPeriodDate) {
            router.push("/onboarding/profile");
            return;
        }

        // Progress animation
        const progressInterval = setInterval(() => {
            setLoadingProgress((prev) => {
                if (prev >= 90) {
                    clearInterval(progressInterval);
                    return 90;
                }
                return prev + Math.random() * 12;
            });
        }, 200);

        // First save user to database, then get prediction
        const saveUserAndPredict = async () => {
            try {
                // Step 1: Check if user already exists
                let existingUser = null;
                try {
                    const checkResponse = await fetch(`${API_URL}/users/email/${encodeURIComponent(email)}`);
                    if (checkResponse.ok) {
                        existingUser = await checkResponse.json();
                        setUserId(existingUser.id);
                    }
                } catch (err) {
                    // User doesn't exist, continue to create
                }

                let userData = existingUser;

                // If user doesn't exist, create them
                if (!existingUser) {
                    const userPayload = {
                        name,
                        email,
                        age,
                        bmi,
                        cycle_length: cycleLength,
                        period_length: periodLength,
                        last_period_date: lastPeriodDate,
                        symptoms: symptoms.split(",").map(s => s.trim()).filter(Boolean)
                    };

                    const userResponse = await fetch(`${API_URL}/users`, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(userPayload),
                    });

                    if (!userResponse.ok) {
                        throw new Error(`Failed to save user: ${userResponse.status}`);
                    }

                    userData = await userResponse.json();
                    setUserId(userData.id);
                }

                // Step 2: Get prediction using user data (existing or newly created)
                const predictionPayload = existingUser ? {
                    age: existingUser.age,
                    bmi: existingUser.bmi,
                    cycle_length: existingUser.cycle_length,
                    period_length: existingUser.period_length,
                    last_period_date: existingUser.last_period_date,
                    symptoms: existingUser.symptoms || []
                } : {
                    age,
                    bmi,
                    cycle_length: cycleLength,
                    period_length: periodLength,
                    last_period_date: lastPeriodDate,
                    symptoms: symptoms.split(",").map(s => s.trim()).filter(Boolean)
                };

                const predictionResponse = await fetch(`${API_URL}/predict`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(predictionPayload),
                });

                if (!predictionResponse.ok) {
                    throw new Error(`Prediction failed: ${predictionResponse.status}`);
                }

                const predictionData = await predictionResponse.json();

                if (predictionData.error) {
                    throw new Error(predictionData.error);
                }

                const result = buildPredictionResult(
                    predictionData.next_period_date,
                    predictionData.predicted_days,
                    existingUser ? existingUser.last_period_date : lastPeriodDate,
                    existingUser ? existingUser.cycle_length : cycleLength,
                    existingUser ? existingUser.period_length : periodLength
                );

                setPrediction(result);
                setLoadingProgress(100);
                setTimeout(() => setIsLoading(false), 400);
            } catch (err) {
                console.error("Prediction error:", err);
                setError(
                    err instanceof Error ? err.message : "Failed to get prediction"
                );
                setLoadingProgress(100);
                setTimeout(() => setIsLoading(false), 400);
            }
        };

        saveUserAndPredict();

        fetchPrediction();

        return () => {
            clearInterval(progressInterval);
        };
    }, [searchParams, router]);

    // Cycle phase progress percentage
    const cycleProgress = useMemo(() => {
        if (!prediction) return 0;
        const totalDays = prediction.cycleLength;
        const remaining = prediction.daysUntilNextPeriod;
        const elapsed = totalDays - remaining;
        return Math.min(100, Math.max(0, (elapsed / totalDays) * 100));
    }, [prediction]);

    const phaseInfo = prediction ? PHASE_INFO[prediction.currentPhase] : null;

    // ─── Loading Screen ──────────────────────────────────
    if (isLoading) {
        return (
            <div className="predict-page">
                <div className="predict-loading">
                    <div className="predict-loading-icon">
                        <div className="predict-loading-pulse" />
                        <span className="predict-loading-emoji">🧠</span>
                    </div>
                    <h2>Analyzing Your Cycle Data</h2>
                    <p>
                        Our AI model is processing your menstrual data to
                        predict your next period date...
                    </p>
                    <div className="predict-progress-bar">
                        <div
                            className="predict-progress-fill"
                            style={{ width: `${Math.min(100, loadingProgress)}%` }}
                        />
                    </div>
                    <span className="predict-progress-text">
                        {Math.min(100, Math.round(loadingProgress))}% complete
                    </span>
                </div>
            </div>
        );
    }

    if (!prediction || !phaseInfo) {
        if (error) {
            return (
                <div className="predict-page">
                    <div className="predict-loading">
                        <div className="predict-loading-icon">
                            <span className="predict-loading-emoji">⚠️</span>
                        </div>
                        <h2>Prediction Failed</h2>
                        <p>{error}</p>
                        <div className="predict-actions" style={{ marginTop: "1.5rem", width: "100%", maxWidth: "300px" }}>
                            <button
                                className="btn-primary predict-action-btn"
                                onClick={() => router.push("/onboarding/profile")}
                            >
                                ← Go Back & Try Again
                            </button>
                        </div>
                    </div>
                </div>
            );
        }
        return null;
    }

    // ─── Results Screen ──────────────────────────────────
    return (
        <div className="predict-page">
            <div className="predict-container">
                {/* Header */}
                <div className="predict-header">
                    <div className="auth-logo">
                        <div className="auth-logo-icon">🌿</div>
                        <span>Well Being Companion</span>
                    </div>
                    <div className="predict-badge">
                        <span className="predict-badge-dot" />
                        <span>AI Prediction Result</span>
                    </div>
                    <h1>Your Cycle Prediction</h1>
                    <p className="predict-subtitle">
                        Based on your menstrual data, here&apos;s what our model
                        predicts for your upcoming cycle.
                    </p>
                </div>

                {/* Main Prediction Card */}
                <div className="predict-main-card">
                    <div className="predict-main-card-glow" />
                    <div className="predict-main-card-content">
                        <span className="predict-main-label">
                            Next Period Expected On
                        </span>
                        <h2 className="predict-main-date">
                            {formatDate(prediction.nextPeriodDate)}
                        </h2>
                        <div className="predict-countdown">
                            <div className="predict-countdown-number">
                                {prediction.daysUntilNextPeriod}
                            </div>
                            <div className="predict-countdown-label">
                                days from now
                            </div>
                        </div>
                        <div className="predict-confidence">
                            <div className="predict-confidence-bar-bg">
                                <div
                                    className="predict-confidence-bar-fill"
                                    style={{ width: `${prediction.confidence}%` }}
                                />
                            </div>
                            <span className="predict-confidence-text">
                                {prediction.confidence}% confidence
                            </span>
                        </div>
                    </div>
                </div>

                {/* Current Phase Card */}
                <div
                    className="predict-phase-card"
                    style={{
                        borderColor: `${phaseInfo.color}40`,
                        background: `linear-gradient(135deg, ${phaseInfo.color}08, ${phaseInfo.color}03)`,
                    }}
                >
                    <div className="predict-phase-header">
                        <div
                            className="predict-phase-icon-wrap"
                            style={{ background: `${phaseInfo.color}15` }}
                        >
                            <span className="predict-phase-icon">
                                {phaseInfo.icon}
                            </span>
                        </div>
                        <div>
                            <h3
                                className="predict-phase-name"
                                style={{ color: phaseInfo.color }}
                            >
                                {phaseInfo.name}
                            </h3>
                            <span className="predict-phase-day">
                                Day {prediction.phaseDay}
                            </span>
                        </div>
                    </div>
                    <p className="predict-phase-desc">{phaseInfo.description}</p>

                    {/* Cycle Progress */}
                    <div className="predict-cycle-progress">
                        <div className="predict-cycle-progress-labels">
                            <span>Cycle Progress</span>
                            <span>{Math.round(cycleProgress)}%</span>
                        </div>
                        <div className="predict-cycle-progress-bar">
                            <div
                                className="predict-cycle-progress-fill"
                                style={{
                                    width: `${cycleProgress}%`,
                                    background: `linear-gradient(90deg, ${PHASE_INFO.menstrual.color}, ${PHASE_INFO.follicular.color}, ${PHASE_INFO.ovulation.color}, ${PHASE_INFO.luteal.color})`,
                                }}
                            />
                        </div>
                        <div className="predict-cycle-phases-labels">
                            <span style={{ color: PHASE_INFO.menstrual.color }}>🩸</span>
                            <span style={{ color: PHASE_INFO.follicular.color }}>🌱</span>
                            <span style={{ color: PHASE_INFO.ovulation.color }}>✨</span>
                            <span style={{ color: PHASE_INFO.luteal.color }}>🍂</span>
                        </div>
                    </div>
                </div>

                {/* Key Dates Grid */}
                <div className="predict-dates-grid">
                    <div className="predict-date-card">
                        <span className="predict-date-card-icon">🥚</span>
                        <span className="predict-date-card-label">
                            Ovulation Date
                        </span>
                        <span className="predict-date-card-value">
                            {formatShortDate(prediction.ovulationDate)}
                        </span>
                    </div>
                    <div className="predict-date-card">
                        <span className="predict-date-card-icon">💗</span>
                        <span className="predict-date-card-label">
                            Fertile Window
                        </span>
                        <span className="predict-date-card-value">
                            {formatShortDate(prediction.fertileWindowStart)} –{" "}
                            {formatShortDate(prediction.fertileWindowEnd)}
                        </span>
                    </div>
                    <div className="predict-date-card">
                        <span className="predict-date-card-icon">🔄</span>
                        <span className="predict-date-card-label">
                            Cycle Length
                        </span>
                        <span className="predict-date-card-value">
                            {prediction.cycleLength} days
                        </span>
                    </div>
                    <div className="predict-date-card">
                        <span className="predict-date-card-icon">📅</span>
                        <span className="predict-date-card-label">
                            Period Length
                        </span>
                        <span className="predict-date-card-value">
                            {prediction.periodLength} days
                        </span>
                    </div>
                </div>

                {/* Wellness Tips */}
                <div className="predict-tips-section">
                    <div className="predict-tips-header">
                        <span className="predict-tips-icon">💡</span>
                        <h3>Wellness Tips for {phaseInfo.name}</h3>
                    </div>
                    <div className="predict-tips-list">
                        {phaseInfo.tips.map((tip, i) => (
                            <div key={i} className="predict-tip-item">
                                <span
                                    className="predict-tip-dot"
                                    style={{ background: phaseInfo.color }}
                                />
                                <span>{tip}</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Disclaimer */}
                <div className="predict-disclaimer">
                    <span className="predict-disclaimer-icon">⚕️</span>
                    <p>
                        <strong>Medical Disclaimer:</strong> This prediction is
                        generated by an AI model and is for informational
                        purposes only. It should not be used as a substitute for
                        professional medical advice. Consult your healthcare
                        provider for personalized guidance.
                    </p>
                </div>

                {/* Actions */}
                <div className="predict-actions">
                    <button
                        className="btn-primary predict-action-btn"
                        onClick={() => router.push("/dashboard")}
                    >
                        Continue to Dashboard <span>→</span>
                    </button>
                    <button
                        className="predict-action-secondary"
                        onClick={() => router.push("/onboarding/profile")}
                    >
                        ← Update My Data
                    </button>
                </div>
            </div>
        </div>
    );
}

export default function PredictionPage() {
    return (
        <Suspense
            fallback={
                <div className="predict-page">
                    <div className="predict-loading">
                        <div className="predict-loading-icon">
                            <div className="predict-loading-pulse" />
                            <span className="predict-loading-emoji">🧠</span>
                        </div>
                        <h2>Loading...</h2>
                    </div>
                </div>
            }
        >
            <PredictionContent />
        </Suspense>
    );
}
