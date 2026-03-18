"use client";

import { useState, useEffect } from "react";

interface Task {
    id: string;
    title: string;
    description: string;
    reward: number;
    completed: boolean;
}

export default function RewardsPage() {
    const [animateIn, setAnimateIn] = useState(false);
    const [points, setPoints] = useState(0);
    const [tasks, setTasks] = useState<Task[]>([
        { id: "t1", title: "Log your cycle symptoms", description: "Keep your FlowSight up to date to improve predictions.", reward: 20, completed: false },
        { id: "t2", title: "Hydration Goal", description: "Drink 8 glasses of water today for hormonal balance.", reward: 15, completed: false },
        { id: "t3", title: "Mind Piq Quiz", description: "Complete today's emotional wellness check-in.", reward: 25, completed: false }
    ]);

    useEffect(() => { 
        setAnimateIn(true); 
        // Load points from local storage
        const savedPoints = localStorage.getItem("bloomPoints");
        if (savedPoints) setPoints(parseInt(savedPoints));
        
        const savedTasks = localStorage.getItem("bloomTasks");
        if (savedTasks) setTasks(JSON.parse(savedTasks));
    }, []);

    const completeTask = (taskId: string) => {
        setTasks(prev => {
            const nextTasks = prev.map(t => {
                if (t.id === taskId && !t.completed) {
                    
                    const newPoints = points + t.reward;
                    setPoints(newPoints);
                    localStorage.setItem("bloomPoints", newPoints.toString());

                    const isGranted = "Notification" in window && Notification.permission === "granted";
                    if (isGranted) {
                        new Notification(`🎉 Task Completed!`, {
                            body: `You earned +${t.reward} Bloom Points for completing: ${t.title}`,
                            icon: "/icons/icon-192x192.png"
                        });
                    } else {
                        alert(`🎉 Task Completed! You earned +${t.reward} Bloom Points for: ${t.title}`);
                    }
                    
                    return { ...t, completed: true };
                }
                return t;
            });
            localStorage.setItem("bloomTasks", JSON.stringify(nextTasks));
            return nextTasks;
        });
    };

    return (
        <div className={`dash-page-inner ${animateIn ? "dash-animate-in" : ""}`}>
            <div className="dash-page-header">
                <h1>🏆 Rewards & Tasks</h1>
                <p>Complete your daily wellness tasks to earn Bloom Points!</p>
            </div>

            <div style={{ background: "linear-gradient(135deg, #6c63ff20, #a855f720)", padding: "24px", borderRadius: "16px", marginBottom: "30px", border: "1px solid #6c63ff30", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                    <h3 style={{ color: "#6c63ff", margin: "0 0 10px 0" }}>Your Bloom Points Balance</h3>
                    <p style={{ margin: 0, opacity: 0.8 }}>Turn on Notifications in Settings to receive alerts when you earn points!</p>
                </div>
                <div style={{ fontSize: "3.5rem", fontWeight: "bold", color: "#6c63ff" }}>
                    ⭐ {points}
                </div>
            </div>

            <div>
                <h3 style={{ marginBottom: "20px" }}>📝 Today's Wellness Tasks</h3>
                <div style={{ display: "grid", gap: "15px" }}>
                    {tasks.map(task => (
                        <div key={task.id} style={{ 
                            background: task.completed ? "#f0fdf4" : "#fff", 
                            border: `1px solid ${task.completed ? "#bbf7d0" : "#e5e7eb"}`,
                            padding: "20px 24px", 
                            borderRadius: "16px",
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            transition: "all 0.3s ease",
                            boxShadow: "0 2px 4px rgba(0,0,0,0.02)"
                        }}>
                            <div>
                                <h4 style={{ margin: "0 0 8px 0", textDecoration: task.completed ? "line-through" : "none", color: task.completed ? "#166534" : "inherit" }}>
                                    {task.title}
                                </h4>
                                <p style={{ margin: 0, color: task.completed ? "#15803d" : "#6b7280", fontSize: "0.95rem" }}>
                                    {task.description}
                                </p>
                            </div>
                            
                            <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
                                <span style={{ fontWeight: "bold", color: "#f59e0b", fontSize: "1.1rem" }}>
                                    +{task.reward} pts
                                </span>
                                <button 
                                    onClick={() => completeTask(task.id)}
                                    disabled={task.completed}
                                    style={{
                                        padding: "10px 20px",
                                        borderRadius: "20px",
                                        border: "none",
                                        fontWeight: "bold",
                                        cursor: task.completed ? "default" : "pointer",
                                        background: task.completed ? "#22c55e" : "#6c63ff",
                                        color: "white",
                                        opacity: task.completed ? 0.7 : 1,
                                        width: "120px"
                                    }}
                                >
                                    {task.completed ? "✓ Done" : "Complete"}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

