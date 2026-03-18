"use client";

import { useState, useEffect } from "react";

export default function HoroscopePage() {
    const [cycleDay] = useState(Math.floor(Math.random() * 28) + 1);
    const [animateIn, setAnimateIn] = useState(false);
    
    // AI Prediction States
    const [riskLevel, setRiskLevel] = useState("Loading...");
    const [riskProb, setRiskProb] = useState(0);

    useEffect(() => { 
        setAnimateIn(true); 
        
        // Fetch AI Prediction
        const fetchPrediction = async () => {
            try {
                const storedProfile = localStorage.getItem("profileData");
                const profile = storedProfile ? JSON.parse(storedProfile) : {};
                
                // Uses mock sensible defaults if profile is empty for testing
                const response = await fetch("http://localhost:8000/predict", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        age: profile.age || 25,
                        bmi: profile.bmi || 22.5,
                        cycle_length: profile.cycleLength || 28,
                        period_length: profile.periodLength || 5,
                        symptoms: profile.symptoms || [],
                        last_period_date: profile.lastPeriodDate || new Date().toISOString().split("T")[0]
                    })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setRiskLevel(data.risk_level || "Low");
                    setRiskProb(data.probability_score || 10);
                }
            } catch (err) {
                console.error("Failed to fetch prediction:", err);
            }
        };
        
        fetchPrediction();
    }, []);

    const getPhase = () => {
        if (cycleDay <= 5) return { name: "Menstrual", icon: "🩸", color: "#ef4444" };
        if (cycleDay <= 13) return { name: "Follicular", icon: "🌱", color: "#22c55e" };
        if (cycleDay <= 16) return { name: "Ovulation", icon: "✨", color: "#f59e0b" };
        return { name: "Luteal", icon: "🍂", color: "#8b5cf6" };
    };

    const phase = getPhase();

    return (
        <div className={`dash-page-inner ${animateIn ? "dash-animate-in" : ""}`}>
            <div className="dash-page-header">
                <h1>🔮 Hormone Horoscope – AI Risk Prediction</h1>
                <p>Predicts wellness score (Low/Moderate/High Risk) and provides personalized daily insights based on your health data</p>
            </div>

            {/* Phase Banner */}
            <div className="dash-horoscope-phase" style={{ borderColor: phase.color }}>
                <span className="dash-horoscope-phase-icon">{phase.icon}</span>
                <div>
                    <h3 style={{ color: phase.color }}>{phase.name} Phase — Day {cycleDay}</h3>
                    <p>Your daily wellness insight based on hormonal patterns</p>
                </div>
            </div>

            {/* Forecast Grid */}
            <div className="dash-forecast-grid">
                {[
                    { icon: "⚡", label: "Energy", value: cycleDay <= 5 ? "Low" : cycleDay <= 16 ? "High" : "Moderate", pct: cycleDay <= 5 ? "35%" : cycleDay <= 16 ? "85%" : "55%", color: "#f59e0b" },
                    { icon: "😊", label: "Mood", value: cycleDay <= 5 ? "Sensitive" : cycleDay <= 16 ? "Positive" : "Variable", pct: cycleDay <= 5 ? "45%" : cycleDay <= 16 ? "90%" : "50%", color: "#22c55e" },
                    { icon: "💪", label: "Exercise", value: cycleDay <= 5 ? "Rest" : cycleDay <= 16 ? "High Intensity" : "Moderate", pct: cycleDay <= 5 ? "30%" : cycleDay <= 16 ? "80%" : "60%", color: "#6c63ff" },
                    { icon: "🍎", label: "Nutrition", value: "Iron-rich foods", pct: "70%", color: "#ef4444" },
                ].map((item, i) => (
                    <div key={i} className="dash-forecast-item">
                        <span className="dash-forecast-icon">{item.icon}</span>
                        <span className="dash-forecast-label">{item.label}</span>
                        <div className="dash-forecast-bar">
                            <div className="dash-forecast-fill" style={{ width: item.pct, background: item.color }} />
                        </div>
                        <span className="dash-forecast-value">{item.value}</span>
                    </div>
                ))}
            </div>

            {/* Insight */}
            <div className="dash-horoscope-insight">
                <span className="dash-insight-icon">💡</span>
                <p>
                    {cycleDay <= 5
                        ? "Your body is recovering. Focus on gentle movement, warm foods, and extra rest. Iron-rich foods will help replenish your energy."
                        : cycleDay <= 13
                            ? "Rising estrogen is boosting your energy and creativity! Great time for challenging workouts and new projects."
                            : cycleDay <= 16
                                ? "You're at peak energy and confidence. Take on big projects, socialize, and enjoy high-intensity exercise."
                                : "Progesterone is rising — you may notice PMS symptoms. Focus on calming activities, complex carbs, and early bedtimes."}
                </p>
            </div>

            {/* PCOS Risk */}
            <div className="dash-pcos-risk">
                <h4>🩺 PCOS Risk Assessment</h4>
                <div className="dash-risk-meter">
                    <div className="dash-risk-bar">
                        <div 
                            className="dash-risk-fill" 
                            style={{ 
                                width: `${riskProb}%`, 
                                background: riskLevel === "High" ? "#ef4444" : riskLevel === "Moderate" ? "#f59e0b" : "#22c55e" 
                            }} 
                        />
                        <div className="dash-risk-marker" style={{ left: `${riskProb}%` }} />
                    </div>
                    <div className="dash-risk-labels">
                        <span style={{ color: "#22c55e", fontWeight: riskLevel === "Low" ? "bold" : "normal" }}>Low</span>
                        <span style={{ color: "#f59e0b", fontWeight: riskLevel === "Moderate" ? "bold" : "normal" }}>Moderate</span>
                        <span style={{ color: "#ef4444", fontWeight: riskLevel === "High" ? "bold" : "normal" }}>High</span>
                    </div>
                </div>
                <p className="dash-risk-note">
                    <strong>AI Output:</strong> {riskProb}% probability ({riskLevel} Risk). <br/>
                    Based on your profile data. Consult a doctor for medical advice.
                </p>
            </div>

            {/* Detailed Phase Guide */}
            <div className="dash-phase-guide">
                <h3>📖 Phase Guide</h3>
                <div className="dash-phase-guide-grid">
                    {[
                        { name: "Menstrual", icon: "🩸", color: "#ef4444", days: "Day 1–5", desc: "Rest and recovery. Focus on gentle activities, iron-rich foods, and self-care." },
                        { name: "Follicular", icon: "🌱", color: "#22c55e", days: "Day 6–13", desc: "Rising energy. Great for creative tasks, new projects, and strength training." },
                        { name: "Ovulation", icon: "✨", color: "#f59e0b", days: "Day 14–16", desc: "Peak performance. Ideal for socializing, challenging tasks, and HIIT workouts." },
                        { name: "Luteal", icon: "🍂", color: "#8b5cf6", days: "Day 17–28", desc: "Winding down. Prioritize sleep, reduce caffeine, and practice mindfulness." },
                    ].map((p) => (
                        <div
                            key={p.name}
                            className={`dash-phase-guide-card ${phase.name === p.name ? "dash-phase-guide-current" : ""}`}
                            style={{ borderLeftColor: p.color }}
                        >
                            <div className="dash-phase-guide-top">
                                <span>{p.icon}</span>
                                <div>
                                    <h4 style={{ color: p.color }}>{p.name}</h4>
                                    <span className="dash-phase-guide-days">{p.days}</span>
                                </div>
                                {phase.name === p.name && (
                                    <span className="dash-phase-you-badge">You&apos;re here</span>
                                )}
                            </div>
                            <p>{p.desc}</p>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
