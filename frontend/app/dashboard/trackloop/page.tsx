"use client";

import { useState, useEffect } from "react";

export default function TrackLoopPage() {
    const [animateIn, setAnimateIn] = useState(false);
    const [glowStreak, setGlowStreak] = useState(7);
    const [dailyLogged, setDailyLogged] = useState(false);
    const [cycleDay] = useState(Math.floor(Math.random() * 28) + 1);
    const [symptomLog, setSymptomLog] = useState<string[]>([]);
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);

    useEffect(() => {
        setAnimateIn(true);
        if ("Notification" in window && Notification.permission === "granted") {
            setNotificationsEnabled(true);
        }
    }, []);

    const enableNotifications = async () => {
        if (!("Notification" in window)) {
            alert("This browser does not support desktop notifications");
            return;
        }
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            setNotificationsEnabled(true);
            if ('serviceWorker' in navigator) {
                navigator.serviceWorker.ready.then(registration => {
                    registration.showNotification("🌸 BloomAlert Enabled", {
                        body: "You'll now receive regular reminders for your cycle tracking and well-being.",
                        icon: "/icons/icon-192x192.png",
                    });
                });
            }
        }
    };

    const sendTestReminder = () => {
        if ('serviceWorker' in navigator && Notification.permission === 'granted') {
            navigator.serviceWorker.ready.then(registration => {
                registration.showNotification("⏰ Time to Check In!", {
                    body: "Log your daily symptoms on TrackLoop to maintain your GlowStreak.",
                    icon: "/icons/icon-192x192.png"
                });
            });
        }
    };

    const getPhase = () => {
        if (cycleDay <= 5) return { name: "Menstrual", icon: "🩸", color: "#ef4444" };
        if (cycleDay <= 13) return { name: "Follicular", icon: "🌱", color: "#22c55e" };
        if (cycleDay <= 16) return { name: "Ovulation", icon: "✨", color: "#f59e0b" };
        return { name: "Luteal", icon: "🍂", color: "#8b5cf6" };
    };

    const phase = getPhase();

    const handleLogDaily = () => {
        setDailyLogged(true);
        setGlowStreak((prev) => prev + 1);
    };

    const toggleSymptom = (symptom: string) => {
        setSymptomLog((prev) =>
            prev.includes(symptom) ? prev.filter((s) => s !== symptom) : [...prev, symptom]
        );
    };

    const SYMPTOMS = ["Cramps", "Headache", "Bloating", "Fatigue", "Mood Swings", "Back Pain", "Nausea", "Acne"];

    return (
        <div className={`dash-page-inner ${animateIn ? "dash-animate-in" : ""}`}>
            <div className="dash-page-header">
                <h1>📊 TrackLoop – Continuous Health Monitoring</h1>
                <p>Features FlowSight daily logs, GlowStreak streaks, Cycle Track, and BloomAlert smart reminders</p>
            </div>

            <div className="dash-trackloop-grid">
                {/* GlowStreak */}
                <div className="dash-glow-card">
                    <div className="dash-glow-header">
                        <span className="dash-glow-icon">✨</span>
                        <h3>GlowStreak</h3>
                    </div>
                    <div className="dash-glow-number">{glowStreak}</div>
                    <p>consecutive days tracked</p>
                    <div className="dash-glow-dots">
                        {Array.from({ length: 7 }, (_, i) => (
                            <div key={i} className={`dash-glow-dot ${i < Math.min(glowStreak, 7) ? "dash-glow-dot-active" : ""}`} />
                        ))}
                    </div>
                    <span className="dash-glow-label">This Week</span>
                </div>

                {/* FlowSight */}
                <div className="dash-flow-card">
                    <div className="dash-flow-header">
                        <span className="dash-flow-icon">🩸</span>
                        <h3>FlowSight</h3>
                    </div>
                    {!dailyLogged ? (
                        <div className="dash-flow-log">
                            <p>Log today&apos;s flow and symptoms</p>
                            <div className="dash-flow-options">
                                {["No Flow", "Light", "Medium", "Heavy"].map((opt) => (
                                    <button key={opt} className="dash-flow-opt-btn" onClick={handleLogDaily}>
                                        {opt}
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="dash-flow-done">
                            <span className="dash-flow-check">✅</span>
                            <p>Today&apos;s flow logged!</p>
                            <span className="dash-flow-streak">Streak: {glowStreak} 🔥</span>
                        </div>
                    )}
                </div>
            </div>

            {/* Cycle Tracker Visual */}
            <div className="dash-cycle-tracker">
                <h3>🔄 Cycle Tracker</h3>
                <div className="dash-cycle-ring-wrap">
                    <div className="dash-cycle-ring">
                        <svg viewBox="0 0 200 200" className="dash-cycle-svg">
                            <circle cx="100" cy="100" r="85" fill="none" stroke="#e5e7eb" strokeWidth="12" />
                            <circle
                                cx="100" cy="100" r="85" fill="none"
                                stroke="url(#cycleGrad)"
                                strokeWidth="12"
                                strokeDasharray={`${(cycleDay / 28) * 534} 534`}
                                strokeLinecap="round"
                                transform="rotate(-90 100 100)"
                            />
                            <defs>
                                <linearGradient id="cycleGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                                    <stop offset="0%" stopColor="#ef4444" />
                                    <stop offset="33%" stopColor="#22c55e" />
                                    <stop offset="66%" stopColor="#f59e0b" />
                                    <stop offset="100%" stopColor="#8b5cf6" />
                                </linearGradient>
                            </defs>
                        </svg>
                        <div className="dash-cycle-center">
                            <span className="dash-cycle-day-num">Day {cycleDay}</span>
                            <span className="dash-cycle-phase-label" style={{ color: phase.color }}>
                                {phase.icon} {phase.name}
                            </span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Symptom Tracker */}
            <div className="dash-symptom-tracker">
                <h3>🩹 Today&apos;s Symptoms</h3>
                <div className="dash-symptom-grid">
                    {SYMPTOMS.map((symptom) => (
                        <button
                            key={symptom}
                            className={`dash-symptom-btn ${symptomLog.includes(symptom) ? "dash-symptom-active" : ""}`}
                            onClick={() => toggleSymptom(symptom)}
                        >
                            {symptom}
                        </button>
                    ))}
                </div>
                {symptomLog.length > 0 && (
                    <p className="dash-symptom-count">
                        {symptomLog.length} symptom{symptomLog.length > 1 ? "s" : ""} logged today
                    </p>
                )}
            </div>

            {/* BloomAlert */}
            <div className="dash-bloom-alert">
                <div className="dash-bloom-content">
                    <div className="dash-bloom-icon">🌸</div>
                    <div className="dash-bloom-text">
                        <h4>BloomAlert</h4>
                        <p>Your next period is estimated in <strong>{28 - cycleDay} days</strong>. Stay prepared!</p>
                    </div>
                </div>
                <div className="dash-bloom-actions">
                    {!notificationsEnabled ? (
                        <button className="dash-bloom-btn" onClick={enableNotifications}>
                            Enable Reminders
                        </button>
                    ) : (
                        <button className="dash-bloom-btn dash-bloom-btn-outline" onClick={sendTestReminder}>
                            Test Reminder
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
