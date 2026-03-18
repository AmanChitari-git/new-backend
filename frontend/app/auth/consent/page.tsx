"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ConsentPage() {
    const router = useRouter();
    const [expandedSection, setExpandedSection] = useState<string | null>("data-collection");
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [isDeleting, setIsDeleting] = useState(false);
    const [isAgreeing, setIsAgreeing] = useState(false);

    // Required consent checkboxes
    const [consentDataStorage, setConsentDataStorage] = useState(false);
    const [consentAiPrediction, setConsentAiPrediction] = useState(false);

    // Optional consent checkboxes
    const [consentNotifications, setConsentNotifications] = useState(false);
    const [consentPartnerSharing, setConsentPartnerSharing] = useState(false);

    // All required checkboxes must be checked
    const allRequiredChecked = consentDataStorage && consentAiPrediction;

    const toggleSection = (id: string) => {
        setExpandedSection(expandedSection === id ? null : id);
    };

    const handleAgree = async () => {
        if (!allRequiredChecked) return;

        setIsAgreeing(true);

        // Build consent object with timestamp
        const consentData = {
            dataStorage: consentDataStorage,
            aiPrediction: consentAiPrediction,
            notifications: consentNotifications,
            partnerSharing: consentPartnerSharing,
            timestamp: new Date().toISOString(),
        };

        // TODO: Save consent to backend
        console.log("Consent saved:", consentData);

        // Simulated API call
        await new Promise((resolve) => setTimeout(resolve, 1000));
        setIsAgreeing(false);

        // Navigate to profile setup after consent
        router.push("/onboarding/profile");
    };

    const handleDeleteAccount = async () => {
        setIsDeleting(true);
        // TODO: Delete temporary user from backend
        console.log("Account deletion requested at:", new Date().toISOString());
        await new Promise((resolve) => setTimeout(resolve, 1500));
        setIsDeleting(false);
        setShowDeleteConfirm(false);
        // Redirect to register (landing) page
        router.push("/auth/register");
    };

    return (
        <div className="consent-page">
            <div className="consent-container">
                {/* Header */}
                <div className="consent-header">
                    <div className="auth-logo">
                        <div className="auth-logo-icon">🌿</div>
                        <span>Well Being Companion</span>
                    </div>
                    <div className="consent-badge">
                        <span className="consent-badge-icon">🛡️</span>
                        <span>Your Privacy Matters</span>
                    </div>
                    <h1>Before You Continue</h1>
                    <p className="consent-intro">
                        We believe in full transparency. Please review how we handle your data
                        and use AI in our app. Your trust is our priority.
                    </p>
                </div>

                {/* Consent Sections */}
                <div className="consent-sections">
                    {/* Section 1: Data Collection */}
                    <div className={`consent-section ${expandedSection === "data-collection" ? "expanded" : ""}`}>
                        <button
                            className="consent-section-header"
                            onClick={() => toggleSection("data-collection")}
                            aria-expanded={expandedSection === "data-collection"}
                        >
                            <div className="consent-section-title">
                                <span className="consent-section-icon">📋</span>
                                <div>
                                    <h2>What Data We Collect</h2>
                                    <p>Information we gather to personalize your experience</p>
                                </div>
                            </div>
                            <span className="consent-chevron">▾</span>
                        </button>
                        <div className="consent-section-body">
                            <div className="consent-data-grid">
                                <div className="consent-data-item">
                                    <span className="consent-data-icon">👤</span>
                                    <div>
                                        <strong>Profile Information</strong>
                                        <p>Name, email address, and age — used to create and manage your account.</p>
                                    </div>
                                </div>
                                <div className="consent-data-item">
                                    <span className="consent-data-icon">📊</span>
                                    <div>
                                        <strong>Well-Being Responses</strong>
                                        <p>Your self-reported mood, sleep, stress, and activity data — used to generate personalized insights.</p>
                                    </div>
                                </div>
                                <div className="consent-data-item">
                                    <span className="consent-data-icon">📝</span>
                                    <div>
                                        <strong>Journal Entries</strong>
                                        <p>Optional free-text reflections — used to enhance AI-driven recommendations.</p>
                                    </div>
                                </div>
                                <div className="consent-data-item">
                                    <span className="consent-data-icon">📈</span>
                                    <div>
                                        <strong>Usage Analytics</strong>
                                        <p>App usage patterns and feature interactions — used to improve the app experience. No personal content is tracked.</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 2: Why We Collect It */}
                    <div className={`consent-section ${expandedSection === "why-collect" ? "expanded" : ""}`}>
                        <button
                            className="consent-section-header"
                            onClick={() => toggleSection("why-collect")}
                            aria-expanded={expandedSection === "why-collect"}
                        >
                            <div className="consent-section-title">
                                <span className="consent-section-icon">🎯</span>
                                <div>
                                    <h2>Why We Collect It</h2>
                                    <p>The purpose behind each piece of information</p>
                                </div>
                            </div>
                            <span className="consent-chevron">▾</span>
                        </button>
                        <div className="consent-section-body">
                            <ul className="consent-purpose-list">
                                <li>
                                    <span className="consent-check">✓</span>
                                    <span><strong>Personalized Insights:</strong> Your well-being data helps our AI generate tailored recommendations specific to your patterns and needs.</span>
                                </li>
                                <li>
                                    <span className="consent-check">✓</span>
                                    <span><strong>Progress Tracking:</strong> We store your historical data so you can visualize trends and improvements over time.</span>
                                </li>
                                <li>
                                    <span className="consent-check">✓</span>
                                    <span><strong>Account Management:</strong> Your email and profile info let you securely log in and manage your account.</span>
                                </li>
                                <li>
                                    <span className="consent-check">✓</span>
                                    <span><strong>App Improvement:</strong> Aggregated, anonymized usage data helps us understand which features are most helpful and where we can improve.</span>
                                </li>
                            </ul>
                            <div className="consent-note">
                                <span>💡</span>
                                <p>We never sell your personal data to third parties. Your data is used solely to power your experience within this app.</p>
                            </div>
                        </div>
                    </div>

                    {/* Section 3: How We Protect It */}
                    <div className={`consent-section ${expandedSection === "protection" ? "expanded" : ""}`}>
                        <button
                            className="consent-section-header"
                            onClick={() => toggleSection("protection")}
                            aria-expanded={expandedSection === "protection"}
                        >
                            <div className="consent-section-title">
                                <span className="consent-section-icon">🔐</span>
                                <div>
                                    <h2>How Your Data is Protected</h2>
                                    <p>Security measures we use to keep your data safe</p>
                                </div>
                            </div>
                            <span className="consent-chevron">▾</span>
                        </button>
                        <div className="consent-section-body">
                            <div className="consent-protection-grid">
                                <div className="consent-protection-card">
                                    <span className="consent-protection-icon">🔒</span>
                                    <h3>Encrypted Storage</h3>
                                    <p>Your health data is encrypted before storage using industry-standard AES-256 encryption. Nobody can read your raw data.</p>
                                </div>
                                <div className="consent-protection-card">
                                    <span className="consent-protection-icon">🔑</span>
                                    <h3>Secure Passwords</h3>
                                    <p>Passwords are securely hashed — we never store your password in plain text. Even our team cannot see it.</p>
                                </div>
                                <div className="consent-protection-card">
                                    <span className="consent-protection-icon">🌐</span>
                                    <h3>HTTPS Transmission</h3>
                                    <p>All data is transmitted over secure HTTPS connections. Your information is protected during every interaction.</p>
                                </div>
                                <div className="consent-protection-card">
                                    <span className="consent-protection-icon">👁️‍🗨️</span>
                                    <h3>Your Data, Your Access</h3>
                                    <p>Only you can access your personal data. We do not share it with advertisers, data brokers, or any third parties.</p>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Section 4: AI Usage Disclaimer */}
                    <div className={`consent-section consent-section-ai ${expandedSection === "ai-usage" ? "expanded" : ""}`}>
                        <button
                            className="consent-section-header"
                            onClick={() => toggleSection("ai-usage")}
                            aria-expanded={expandedSection === "ai-usage"}
                        >
                            <div className="consent-section-title">
                                <span className="consent-section-icon">🤖</span>
                                <div>
                                    <h2>AI Usage Disclaimer</h2>
                                    <p>How artificial intelligence is used in this app</p>
                                </div>
                            </div>
                            <span className="consent-chevron">▾</span>
                        </button>
                        <div className="consent-section-body">
                            <div className="consent-ai-banner">
                                <span className="consent-ai-banner-icon">⚠️</span>
                                <p><strong>Important:</strong> This app uses AI-powered features. Please read the following carefully.</p>
                            </div>
                            <ul className="consent-ai-list">
                                <li>
                                    <span className="consent-ai-dot"></span>
                                    <span>Predictions are <strong>AI-generated estimates</strong> based on your self-reported data. They may not always be accurate.</span>
                                </li>
                                <li>
                                    <span className="consent-ai-dot"></span>
                                    <span>This app <strong>does not provide medical diagnosis</strong>. AI insights are for <strong>informational and educational purposes only</strong>.</span>
                                </li>
                                <li>
                                    <span className="consent-ai-dot"></span>
                                    <span>AI recommendations are <strong style={{ color: "var(--error)" }}>not a substitute for professional medical, psychological, or therapeutic advice</strong>.</span>
                                </li>
                                <li>
                                    <span className="consent-ai-dot"></span>
                                    <span>Please <strong>consult a healthcare professional</strong> for any medical concerns or before making health-related decisions.</span>
                                </li>
                                <li>
                                    <span className="consent-ai-dot"></span>
                                    <span>Your data used for AI processing is <strong>not shared with external AI providers</strong>. All processing happens within our secure infrastructure.</span>
                                </li>
                            </ul>
                            <div className="consent-emergency">
                                <p>🆘 <strong>In a crisis? Get help now:</strong></p>
                                <p>National Crisis Helpline: <strong>988</strong> (US) | iCall: <strong>9152987821</strong> (India) | Vandrevala Foundation: <strong>1860-2662-345</strong></p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Your Rights Section */}
                <div className="consent-rights">
                    <h3>⚖️ Your Rights</h3>
                    <ul>
                        <li>
                            <span className="consent-rights-icon">↩️</span>
                            <span>You can <strong>withdraw your consent</strong> at any time from Settings</span>
                        </li>
                        <li>
                            <span className="consent-rights-icon">🗑️</span>
                            <span>You can <strong>delete your account</strong> and all associated data permanently</span>
                        </li>
                        <li>
                            <span className="consent-rights-icon">🚫</span>
                            <span>You can <strong>disable AI predictions</strong> and use the app without AI features</span>
                        </li>
                        <li>
                            <span className="consent-rights-icon">📥</span>
                            <span>You can <strong>request a copy</strong> of all your stored data at any time</span>
                        </li>
                    </ul>
                </div>

                {/* Explicit Consent Checkboxes */}
                <div className="consent-checkboxes">
                    <h3>Your Consent</h3>

                    {/* Required */}
                    <div className="consent-checkbox-group">
                        <span className="consent-checkbox-label-tag required">Required</span>

                        <label className="consent-checkbox" htmlFor="consent-data">
                            <input
                                type="checkbox"
                                id="consent-data"
                                checked={consentDataStorage}
                                onChange={(e) => setConsentDataStorage(e.target.checked)}
                            />
                            <span className="consent-checkbox-custom"></span>
                            <span className="consent-checkbox-text">
                                I agree to the <strong>collection and secure storage</strong> of my health and well-being data as described above.
                            </span>
                        </label>

                        <label className="consent-checkbox" htmlFor="consent-ai">
                            <input
                                type="checkbox"
                                id="consent-ai"
                                checked={consentAiPrediction}
                                onChange={(e) => setConsentAiPrediction(e.target.checked)}
                            />
                            <span className="consent-checkbox-custom"></span>
                            <span className="consent-checkbox-text">
                                I understand that AI predictions are <strong>not medical advice</strong> and should not replace professional consultation.
                            </span>
                        </label>
                    </div>

                    {/* Optional */}
                    <div className="consent-checkbox-group">
                        <span className="consent-checkbox-label-tag optional">Optional</span>

                        <label className="consent-checkbox" htmlFor="consent-notifications">
                            <input
                                type="checkbox"
                                id="consent-notifications"
                                checked={consentNotifications}
                                onChange={(e) => setConsentNotifications(e.target.checked)}
                            />
                            <span className="consent-checkbox-custom"></span>
                            <span className="consent-checkbox-text">
                                I agree to receive <strong>health reminders and wellness tips</strong> via notifications.
                            </span>
                        </label>

                        <label className="consent-checkbox" htmlFor="consent-partner">
                            <input
                                type="checkbox"
                                id="consent-partner"
                                checked={consentPartnerSharing}
                                onChange={(e) => setConsentPartnerSharing(e.target.checked)}
                            />
                            <span className="consent-checkbox-custom"></span>
                            <span className="consent-checkbox-text">
                                I allow <strong>partner/caregiver support features</strong> to share selected wellness summaries.
                            </span>
                        </label>
                    </div>
                </div>

                {/* Action Buttons */}
                <div className="consent-actions">
                    <button
                        className={`btn-primary consent-agree-btn ${!allRequiredChecked ? "consent-btn-disabled" : ""}`}
                        onClick={handleAgree}
                        disabled={!allRequiredChecked || isAgreeing}
                        title={!allRequiredChecked ? "Please check all required consent boxes above" : ""}
                    >
                        {isAgreeing ? <span className="spinner" /> : (
                            <>
                                <span>✓</span> I Understand &amp; Agree
                            </>
                        )}
                    </button>

                    {!allRequiredChecked && (
                        <p className="consent-hint">
                            ☝️ Please check both required consent boxes above to continue
                        </p>
                    )}

                    <button
                        className="consent-disagree-btn"
                        onClick={() => setShowDeleteConfirm(true)}
                    >
                        Decline &amp; Delete My Account
                    </button>
                </div>

                {/* Footer */}
                <p className="consent-footer">
                    By clicking &ldquo;I Understand &amp; Agree&rdquo;, you consent to our data collection
                    and AI usage practices as described above. Your consent will be recorded with a timestamp.
                    You can withdraw your consent and delete your account at any time from your profile settings.
                </p>
            </div>

            {/* Delete Confirmation Modal */}
            {showDeleteConfirm && (
                <div className="consent-modal-overlay" onClick={() => setShowDeleteConfirm(false)}>
                    <div className="consent-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="consent-modal-icon">⚠️</div>
                        <h2>Decline &amp; Delete Account?</h2>
                        <p>
                            Since you do not agree to our data practices, your temporary account
                            and all associated data will be <strong>permanently deleted</strong>.
                            This action <strong>cannot be undone</strong>.
                        </p>
                        <p style={{ fontSize: "0.825rem", color: "var(--text-muted)", marginBottom: "1.5rem" }}>
                            You can always create a new account later if you change your mind.
                        </p>
                        <div className="consent-modal-actions">
                            <button
                                className="consent-modal-cancel"
                                onClick={() => setShowDeleteConfirm(false)}
                            >
                                Go Back
                            </button>
                            <button
                                className="consent-modal-delete"
                                onClick={handleDeleteAccount}
                                disabled={isDeleting}
                            >
                                {isDeleting ? <span className="spinner" /> : "Yes, Delete My Account"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
