"use client";

import { useState } from "react";
import Link from "next/link";

export default function LoginPage() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const validate = () => {
        const newErrors: { email?: string; password?: string } = {};
        if (!email.trim()) {
            newErrors.email = "Email is required";
        } else if (!/\S+@\S+\.\S+/.test(email)) {
            newErrors.email = "Please enter a valid email";
        }
        if (!password) {
            newErrors.password = "Password is required";
        } else if (password.length < 6) {
            newErrors.password = "Password must be at least 6 characters";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);
        // TODO: Implement actual login logic
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsLoading(false);
        // Returning user → go straight to main dashboard
        window.location.href = "/dashboard";
    };

    return (
        <div className="auth-container">
            {/* Left Side — Login Form */}
            <div className="auth-left">
                <div className="auth-card">
                    {/* Logo */}
                    <div className="auth-logo">
                        <div className="auth-logo-icon">🌿</div>
                        <span>Well Being Companion</span>
                    </div>

                    <h1>Welcome back</h1>
                    <p className="auth-subtitle">
                        Sign in to continue your wellness journey
                    </p>

                    <form onSubmit={handleSubmit} noValidate>
                        {/* Email Field */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="login-email">
                                Email Address
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="login-email"
                                    className="form-input"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                                    }}
                                    autoComplete="email"
                                    style={{ paddingLeft: "2.75rem" }}
                                />
                                <span className="form-input-icon">✉</span>
                            </div>
                            {errors.email && (
                                <p className="form-error">⚠ {errors.email}</p>
                            )}
                        </div>

                        {/* Password Field */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="login-password">
                                Password
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="login-password"
                                    className="form-input"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        if (errors.password)
                                            setErrors((p) => ({ ...p, password: undefined }));
                                    }}
                                    autoComplete="current-password"
                                    style={{ paddingLeft: "2.75rem", paddingRight: "2.75rem" }}
                                />
                                <span className="form-input-icon">🔒</span>
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword(!showPassword)}
                                    aria-label={showPassword ? "Hide password" : "Show password"}
                                >
                                    {showPassword ? "🙈" : "👁"}
                                </button>
                            </div>
                            {errors.password && (
                                <p className="form-error">⚠ {errors.password}</p>
                            )}
                        </div>

                        {/* Remember Me & Forgot Password */}
                        <div className="form-row">
                            <div className="checkbox-wrapper">
                                <input type="checkbox" id="remember" />
                                <label htmlFor="remember">Remember me</label>
                            </div>
                            <Link href="#" className="forgot-link">
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? <span className="spinner" /> : "Sign In"}
                        </button>
                    </form>

                    {/* Footer */}
                    <p className="auth-footer">
                        Don&apos;t have an account?{" "}
                        <Link href="/auth/register">Create one</Link>
                    </p>
                </div>
            </div>

            {/* Right Side — Decorative Panel */}
            <div className="auth-right">
                <div className="auth-right-content">
                    <h2>Your Wellness,<br />Your Way</h2>
                    <p>
                        Track your habits, reflect on your well-being, and build a healthier
                        lifestyle — one day at a time.
                    </p>
                </div>
            </div>
        </div>
    );
}
