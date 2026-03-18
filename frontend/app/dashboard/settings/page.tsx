"use client";

import { useState, useEffect } from "react";

export default function SettingsPage() {
    const [animateIn, setAnimateIn] = useState(false);
    const [notificationsEnabled, setNotificationsEnabled] = useState(false);

    useEffect(() => { 
        setAnimateIn(true); 
        if ("Notification" in window && Notification.permission === "granted") {
            setNotificationsEnabled(true);
        }
    }, []);

    const toggleNotification = async () => {
        if (!("Notification" in window)) {
            alert("This browser does not support desktop notifications.");
            return;
        }
        
        if (notificationsEnabled) {
            setNotificationsEnabled(false);
            return;
        }

        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
            setNotificationsEnabled(true);
            new Notification("🌸 Bloom Notifications Enabled", {
                body: "You will now receive task reminders and reward notifications!",
                icon: "/icons/icon-192x192.png"
            });
        }
    };

    return (
        <div className={`dash-page-inner ${animateIn ? "dash-animate-in" : ""}`}>
            <div className="dash-page-header">
                <h1>⚙️ Settings</h1>
                <p>Manage your application preferences and permissions.</p>
            </div>

            {/* Notifications Section */}
            <div style={{ background: "#fff", padding: "24px", borderRadius: "16px", border: "1px solid #e5e7eb" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div>
                        <h3 style={{ margin: "0 0 10px 0" }}>🔔 Push Notifications</h3>
                        <p style={{ margin: 0, color: "#6b7280" }}>Enable push notifications to get reminders for your daily rewards and tasks.</p>
                    </div>
                    <button 
                        onClick={toggleNotification}
                        style={{ 
                            padding: "12px 24px", 
                            borderRadius: "8px", 
                            fontWeight: "bold", 
                            border: "none", 
                            cursor: "pointer",
                            background: notificationsEnabled ? "#22c55e" : "#e5e7eb",
                            color: notificationsEnabled ? "white" : "black",
                            transition: "background 0.2s"
                        }}
                    >
                        {notificationsEnabled ? "Enabled ✓" : "Enable Notifications"}
                    </button>
                </div>
            </div>
        </div>
    );
}
