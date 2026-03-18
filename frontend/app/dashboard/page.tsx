"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

const FEATURES = [
    {
        id: "horoscope",
        path: "/dashboard/horoscope",
        title: "Hormone Horoscope – AI Risk Prediction",
        icon: "🔮",
        desc: "Analyzes health data to predict wellness score (Low/Moderate/High Risk) and provides personalized daily insights.",
        color: "#6c63ff",
        gradient: "linear-gradient(135deg, #6c63ff20, #a855f720)",
    },
    {
        id: "trackloop",
        path: "/dashboard/trackloop",
        title: "TrackLoop – Continuous Health Monitoring",
        icon: "📊",
        desc: "Features FlowSight daily logs, GlowStreak gamified streaks, Cycle Track, and BloomAlert smart reminders.",
        color: "#00c9a7",
        gradient: "linear-gradient(135deg, #00c9a720, #22c55e20)",
    },
    {
        id: "digital-twin",
        path: "/dashboard/digital-twin",
        title: "Digital Twin – What-If Simulation",
        icon: "🪞",
        desc: "Adjust sleep, stress, diet, and exercise to recalculate predicted risk and see how lifestyle changes affect your health.",
        color: "#f59e0b",
        gradient: "linear-gradient(135deg, #f59e0b20, #eab30820)",
    },
    {
        id: "care-corner",
        path: "/dashboard/care-corner",
        title: "Care Corner – Personalized Support Hub",
        icon: "💚",
        desc: "Converts predictions into actionable guidance: customized diet plans, exercise routines, sleep & stress strategies.",
        color: "#ef4444",
        gradient: "linear-gradient(135deg, #ef444420, #f5910020)",
    },
];

export default function DashboardHub() {
    const router = useRouter();
    const [currentDate] = useState(new Date());
    const [animateIn, setAnimateIn] = useState(false);
    const [cycleDay] = useState(Math.floor(Math.random() * 28) + 1);

    useEffect(() => {
        setAnimateIn(true);
    }, []);

    const getPhase = () => {
        if (cycleDay <= 5) return { name: "Menstrual", icon: "🩸", color: "#ef4444" };
        if (cycleDay <= 13) return { name: "Follicular", icon: "🌱", color: "#22c55e" };
        if (cycleDay <= 16) return { name: "Ovulation", icon: "✨", color: "#f59e0b" };
        return { name: "Luteal", icon: "🍂", color: "#8b5cf6" };
    };

    const phase = getPhase();

    return (
        <div className={`dash-hub ${animateIn ? "dash-animate-in" : ""}`}>
            {/* ─── Greeting ─── */}
            <section className="dash-hub-hero">
                <span className="dash-hero-date">
                    {currentDate.toLocaleDateString("en-US", {
                        weekday: "long",
                        month: "long",
                        day: "numeric",
                    })}
                </span>
                <h1>
                    Good{" "}
                    {currentDate.getHours() < 12
                        ? "Morning"
                        : currentDate.getHours() < 17
                            ? "Afternoon"
                            : "Evening"}{" "}
                    👋
                </h1>
                <p className="dash-hero-subtitle">
                    You&apos;re on <strong>Day {cycleDay}</strong> of your cycle
                    <span
                        className="dash-phase-chip"
                        style={{
                            background: `${phase.color}20`,
                            color: phase.color,
                        }}
                    >
                        {phase.icon} {phase.name} Phase
                    </span>
                </p>
            </section>

            {/* ─── Quick Stats ─── */}
            <section className="dash-hub-stats">
                <div className="dash-stat-card">
                    <span className="dash-stat-icon">🔥</span>
                    <div>
                        <span className="dash-stat-value">7</span>
                        <span className="dash-stat-label">Day Streak</span>
                    </div>
                </div>
                <div className="dash-stat-card">
                    <span className="dash-stat-icon">📅</span>
                    <div>
                        <span className="dash-stat-value">{28 - cycleDay}</span>
                        <span className="dash-stat-label">Days to Period</span>
                    </div>
                </div>
                <div className="dash-stat-card">
                    <span className="dash-stat-icon">💚</span>
                    <div>
                        <span className="dash-stat-value">Good</span>
                        <span className="dash-stat-label">Wellness Score</span>
                    </div>
                </div>
            </section>

            {/* ─── Feature Cards ─── */}
            <section className="dash-hub-features">
                <h2>Explore Your Tools</h2>
                <div className="dash-hub-grid">
                    {FEATURES.map((feature) => (
                        <button
                            key={feature.id}
                            className="dash-feature-card"
                            onClick={() => router.push(feature.path)}
                            style={{
                                background: feature.gradient,
                                borderColor: `${feature.color}30`,
                            }}
                        >
                            <span className="dash-feature-icon">{feature.icon}</span>
                            <h3 style={{ color: feature.color }}>{feature.title}</h3>
                            <p>{feature.desc}</p>
                            <span className="dash-feature-arrow" style={{ color: feature.color }}>
                                Explore →
                            </span>
                        </button>
                    ))}
                </div>
            </section>
        </div>
    );
}
