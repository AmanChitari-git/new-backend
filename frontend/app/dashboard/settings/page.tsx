"use client";

import { useState, useEffect } from "react";

export default function SettingsPage() {
    const [animateIn, setAnimateIn] = useState(false);
    const [statusMessage, setStatusMessage] = useState("");
    const [form, setForm] = useState({
        name: "",
        email: "",
        age: "",
        bmi: "",
        cycle_length: "",
        period_length: "",
        last_period_date: "",
        symptoms: ""
    });

    useEffect(() => {
        setAnimateIn(true);
    }, []);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        setStatusMessage("Saving user profile...");

        try {
            const payload = {
                name: form.name,
                email: form.email,
                age: Number(form.age),
                bmi: Number(form.bmi),
                cycle_length: Number(form.cycle_length),
                period_length: Number(form.period_length),
                last_period_date: form.last_period_date,
                symptoms: form.symptoms
                    .split(",")
                    .map((x) => x.trim())
                    .filter(Boolean),
            };

            const res = await fetch("http://localhost:8000/users", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload),
            });

            if (!res.ok) {
                const error = await res.json();
                throw new Error(error?.error || "Failed to save user");
            }

            setStatusMessage("Profile saved successfully! 📥");
        } catch (err) {
            setStatusMessage(`Error: ${String(err)}`);
        }
    };

    return (
        <div className={`dash-page-inner ${animateIn ? "dash-animate-in" : ""}`}>
            <div className="dash-page-header">
                <h1>⚙️ Settings</h1>
                <p>Save your profile (age/bmi/cycle data) into MongoDB.</p>
            </div>

            <form onSubmit={handleSubmit} style={{ background: "#fff", padding: "24px", borderRadius: "16px", border: "1px solid #e5e7eb", marginTop: "16px" }}>
                <label>Name</label>
                <input name="name" value={form.name} onChange={handleChange} required />

                <label>Email</label>
                <input name="email" type="email" value={form.email} onChange={handleChange} required />

                <label>Age</label>
                <input name="age" type="number" value={form.age} onChange={handleChange} min={1} required />

                <label>BMI</label>
                <input name="bmi" type="number" step="0.1" value={form.bmi} onChange={handleChange} min={0} required />

                <label>Cycle Length (days)</label>
                <input name="cycle_length" type="number" value={form.cycle_length} onChange={handleChange} min={1} required />

                <label>Period Length (days)</label>
                <input name="period_length" type="number" value={form.period_length} onChange={handleChange} min={1} required />

                <label>Last Period Date</label>
                <input name="last_period_date" type="date" value={form.last_period_date} onChange={handleChange} required />

                <label>Symptoms (comma-separated)</label>
                <input name="symptoms" value={form.symptoms} onChange={handleChange} placeholder="cramps, fatigue" />

                <button type="submit" style={{ marginTop: "16px", backgroundColor: "#22c55e", color: "white", padding: "10px 18px", border: "none", borderRadius: "8px", cursor: "pointer" }}>Save Profile</button>

                <p style={{ marginTop: "12px", color: statusMessage.startsWith("Error") ? "#dc2626" : "#16a34a" }}>{statusMessage}</p>
            </form>
        </div>
    );
}
