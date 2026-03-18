"use client";

import { useState, useEffect } from "react";

const CARE_TIPS = [
    { icon: "🥑", title: "Diet Adjustments", desc: "Anti-inflammatory foods, omega-3 rich diet, reduce processed sugar. Include leafy greens, berries, and whole grains.", color: "#22c55e" },
    { icon: "🏋️", title: "Exercise & Sleep", desc: "30 min moderate exercise daily, 7-8 hrs quality sleep. Try yoga, walking, or swimming during menstruation.", color: "#6c63ff" },
    { icon: "🧠", title: "Stress & Mood", desc: "Mindfulness practices, journaling, deep breathing exercises. Track your emotional patterns through the cycle.", color: "#f59e0b" },
    { icon: "💊", title: "Doctor's Remedies", desc: "Consult for supplements: Vitamin D, Inositol, Omega-3, Magnesium. Regular check-ups are key.", color: "#ef4444" },
];

const QUIZ_QUESTIONS = [
    { q: "How many hours of sleep did you get last night?", options: ["< 5 hrs", "5-6 hrs", "7-8 hrs", "8+ hrs"] },
    { q: "How would you rate your stress today?", options: ["Very High", "High", "Moderate", "Low"] },
    { q: "Did you exercise today?", options: ["No", "Light walk", "30 min workout", "Intense session"] },
    { q: "How is your mood right now?", options: ["Very Low", "Somewhat Low", "Neutral", "Great"] },
    { q: "How many glasses of water today?", options: ["0-2", "3-4", "5-6", "7+"] },
];

const ARTICLES = [
    { icon: "🔬", title: "Understanding PCOS", desc: "Learn about symptoms, causes, and management strategies for Polycystic Ovary Syndrome", tag: "Health" },
    { icon: "🧪", title: "Hormonal Health 101", desc: "How hormones affect your cycle, mood, energy levels, and overall well-being", tag: "Education" },
    { icon: "🌙", title: "Sleep & Cycles", desc: "The connection between sleep quality and menstrual health — why it matters", tag: "Wellness" },
    { icon: "🥦", title: "Nutrition for Cycles", desc: "Best foods for each phase of your menstrual cycle to optimize health", tag: "Nutrition" },
    { icon: "🧘", title: "Stress & Hormones", desc: "How stress impacts hormonal balance and what you can do about it", tag: "Mental Health" },
    { icon: "💊", title: "Supplements Guide", desc: "Evidence-based supplements that may support menstrual and hormonal health", tag: "Remedies" },
];

export default function CareCornerPage() {
    const [animateIn, setAnimateIn] = useState(false);
    const [quizStep, setQuizStep] = useState(0);
    const [quizAnswers, setQuizAnswers] = useState<number[]>([]);
    const [showQuizResult, setShowQuizResult] = useState(false);

    useEffect(() => { setAnimateIn(true); }, []);

    const handleQuizAnswer = (answerIdx: number) => {
        const newAnswers = [...quizAnswers, answerIdx];
        setQuizAnswers(newAnswers);
        if (quizStep < QUIZ_QUESTIONS.length - 1) {
            setQuizStep(quizStep + 1);
        } else {
            setShowQuizResult(true);
        }
    };

    const resetQuiz = () => {
        setQuizStep(0);
        setQuizAnswers([]);
        setShowQuizResult(false);
    };

    const quizScore = Math.max(30, 95 - quizAnswers.reduce((a, b) => a + (3 - b) * 6, 0));

    return (
        <div className={`dash-page-inner ${animateIn ? "dash-animate-in" : ""}`}>
            <div className="dash-page-header">
                <h1>💚 Care Corner – Personalized Support Hub</h1>
                <p>Customized diet plans, exercise routines, sleep strategies, and emotional wellness support</p>
            </div>

            {/* Tips Grid */}
            <div className="dash-care-grid">
                {CARE_TIPS.map((tip, i) => (
                    <div key={i} className="dash-care-card" style={{ borderLeftColor: tip.color }}>
                        <span className="dash-care-icon">{tip.icon}</span>
                        <h4>{tip.title}</h4>
                        <p>{tip.desc}</p>
                    </div>
                ))}
            </div>

            {/* Educational Hub */}
            <div className="dash-edu-hub">
                <h3>📚 Educational Hub</h3>
                <div className="dash-edu-cards">
                    {ARTICLES.map((article, i) => (
                        <div key={i} className="dash-edu-card">
                            <span>{article.icon}</span>
                            <span className="dash-edu-tag">{article.tag}</span>
                            <h4>{article.title}</h4>
                            <p>{article.desc}</p>
                        </div>
                    ))}
                </div>
            </div>

            {/* MindPiq Quiz */}
            <div className="dash-quiz-section">
                <div className="dash-quiz-header">
                    <span>🧩</span>
                    <h3>MindPiq Quiz</h3>
                    <p>Track your emotional well-being with a quick daily check-in</p>
                </div>

                {!showQuizResult ? (
                    <div className="dash-quiz-body">
                        <div className="dash-quiz-progress">
                            {QUIZ_QUESTIONS.map((_, i) => (
                                <div
                                    key={i}
                                    className={`dash-quiz-dot ${i < quizStep ? "dash-quiz-dot-done" : i === quizStep ? "dash-quiz-dot-current" : ""}`}
                                />
                            ))}
                        </div>
                        <span className="dash-quiz-step-label">
                            Question {quizStep + 1} of {QUIZ_QUESTIONS.length}
                        </span>
                        <h4>{QUIZ_QUESTIONS[quizStep].q}</h4>
                        <div className="dash-quiz-options">
                            {QUIZ_QUESTIONS[quizStep].options.map((opt, i) => (
                                <button key={i} className="dash-quiz-opt" onClick={() => handleQuizAnswer(i)}>
                                    {opt}
                                </button>
                            ))}
                        </div>
                    </div>
                ) : (
                    <div className="dash-quiz-result">
                        <span className="dash-quiz-result-icon">🌟</span>
                        <h4>Well-being Score: {quizScore}%</h4>
                        <div className="dash-quiz-score-bar">
                            <div className="dash-quiz-score-fill" style={{ width: `${quizScore}%` }} />
                        </div>
                        <p>
                            {quizScore >= 80
                                ? "Excellent! You're taking great care of yourself. Keep it up! 💪"
                                : quizScore >= 60
                                    ? "Good effort! There's room to improve — check the tips above."
                                    : "Let's work on this together! Small changes make a big difference. 💙"}
                        </p>
                        <button className="dash-quiz-retry" onClick={resetQuiz}>
                            Retake Quiz
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
