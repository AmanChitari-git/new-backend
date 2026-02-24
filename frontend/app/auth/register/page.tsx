"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [errors, setErrors] = useState<{
        name?: string;
        email?: string;
        password?: string;
        confirmPassword?: string;
    }>({});

    const validate = () => {
        const newErrors: typeof errors = {};
        if (!name.trim()) {
            newErrors.name = "Full name is required";
        }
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
        if (!confirmPassword) {
            newErrors.confirmPassword = "Please confirm your password";
        } else if (password !== confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match";
        }
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;

        setIsLoading(true);
        // TODO: Implement actual registration logic
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsLoading(false);
        // Redirect to consent page after successful registration
        router.push("/auth/consent");
    };

    const clearError = (field: keyof typeof errors) => {
        if (errors[field]) {
            setErrors((prev) => ({ ...prev, [field]: undefined }));
        }
    };

    return (
        <div className="auth-container">
            {/* Left Side — Register Form */}
            <div className="auth-left">
                <div className="auth-card">
                    {/* Logo */}
                    <div className="auth-logo">
                        <div className="auth-logo-icon">🌿</div>
                        <span>Well Being Companion</span>
                    </div>

                    <h1>Create your account</h1>
                    <p className="auth-subtitle">
                        Start your journey to a healthier, happier you
                    </p>

                    <form onSubmit={handleSubmit} noValidate>
                        {/* Name Field */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="register-name">
                                Full Name
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="register-name"
                                    className="form-input"
                                    type="text"
                                    placeholder="John Doe"
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        clearError("name");
                                    }}
                                    autoComplete="name"
                                    style={{ paddingLeft: "2.75rem" }}
                                />
                                <span className="form-input-icon">👤</span>
                            </div>
                            {errors.name && (
                                <p className="form-error">⚠ {errors.name}</p>
                            )}
                        </div>

                        {/* Email Field */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="register-email">
                                Email Address
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="register-email"
                                    className="form-input"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => {
                                        setEmail(e.target.value);
                                        clearError("email");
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
                            <label className="form-label" htmlFor="register-password">
                                Password
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="register-password"
                                    className="form-input"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={password}
                                    onChange={(e) => {
                                        setPassword(e.target.value);
                                        clearError("password");
                                    }}
                                    autoComplete="new-password"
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

                        {/* Confirm Password Field */}
                        <div className="form-group">
                            <label className="form-label" htmlFor="register-confirm-password">
                                Confirm Password
                            </label>
                            <div className="form-input-wrapper">
                                <input
                                    id="register-confirm-password"
                                    className="form-input"
                                    type={showConfirmPassword ? "text" : "password"}
                                    placeholder="••••••••"
                                    value={confirmPassword}
                                    onChange={(e) => {
                                        setConfirmPassword(e.target.value);
                                        clearError("confirmPassword");
                                    }}
                                    autoComplete="new-password"
                                    style={{ paddingLeft: "2.75rem", paddingRight: "2.75rem" }}
                                />
                                <span className="form-input-icon">🔒</span>
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                    aria-label={
                                        showConfirmPassword ? "Hide password" : "Show password"
                                    }
                                >
                                    {showConfirmPassword ? "🙈" : "👁"}
                                </button>
                            </div>
                            {errors.confirmPassword && (
                                <p className="form-error">⚠ {errors.confirmPassword}</p>
                            )}
                        </div>

                        {/* Terms */}
                        <div className="checkbox-wrapper" style={{ marginBottom: "1.5rem" }}>
                            <input type="checkbox" id="terms" required />
                            <label htmlFor="terms">
                                I agree to the{" "}
                                <Link href="#" style={{ fontWeight: 600 }}>
                                    Terms of Service
                                </Link>{" "}
                                and{" "}
                                <Link href="#" style={{ fontWeight: 600 }}>
                                    Privacy Policy
                                </Link>
                            </label>
                        </div>

                        {/* Submit Button */}
                        <button
                            type="submit"
                            className="btn-primary"
                            disabled={isLoading}
                        >
                            {isLoading ? <span className="spinner" /> : "Create Account"}
                        </button>
                    </form>

                    {/* Footer */}
                    <p className="auth-footer">
                        Already have an account?{" "}
                        <Link href="/auth/login">Sign in</Link>
                    </p>
                </div>
            </div>

            {/* Right Side — Decorative Panel */}
            <div className="auth-right">
                <div className="auth-right-content">
                    <h2>Begin Your<br />Wellness Journey</h2>
                    <p>
                        Join thousands of people who are already improving their well-being
                        with personalized tracking and insights.
                    </p>
                </div>
            </div>
        </div>
    );
}
