"use client";

import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
    { id: "hub", path: "/dashboard", label: "Home", icon: "🏠" },
    { id: "horoscope", path: "/dashboard/horoscope", label: "Hormone Horoscope", icon: "🔮" },
    { id: "trackloop", path: "/dashboard/trackloop", label: "TrackLoop", icon: "📊" },
    { id: "digital-twin", path: "/dashboard/digital-twin", label: "Digital Twin", icon: "🪞" },
    { id: "care-corner", path: "/dashboard/care-corner", label: "Care Corner", icon: "💚" },
    { id: "rewards", path: "/dashboard/rewards", label: "Rewards", icon: "🏆" },
];

export default function DashboardLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const pathname = usePathname();
    const router = useRouter();

    return (
        <div className="dash-layout">
            {/* ─── Sidebar ─── */}
            <aside className="dash-sidebar">
                <div className="dash-sidebar-logo" onClick={() => router.push("/dashboard")}>
                    <div className="auth-logo-icon">🌿</div>
                    <span className="dash-sidebar-title">Well Being</span>
                </div>

                <nav className="dash-sidebar-nav">
                    {NAV_ITEMS.map((item) => (
                        <button
                            key={item.id}
                            className={`dash-sidebar-link ${pathname === item.path ? "dash-sidebar-active" : ""}`}
                            onClick={() => router.push(item.path)}
                        >
                            <span className="dash-sidebar-link-icon">{item.icon}</span>
                            <span className="dash-sidebar-link-label">{item.label}</span>
                        </button>
                    ))}
                </nav>

                <div className="dash-sidebar-footer">
                    <button
                        className="dash-sidebar-link"
                        onClick={() => router.push("/dashboard/settings")}
                    >
                        <span className="dash-sidebar-link-icon">⚙️</span>
                        <span className="dash-sidebar-link-label">Settings</span>
                    </button>
                    <button
                        className="dash-sidebar-link"
                        onClick={() => router.push("/onboarding/profile")}
                    >
                        <span className="dash-sidebar-link-icon">👤</span>
                        <span className="dash-sidebar-link-label">Edit Profile</span>
                    </button>
                    <button
                        className="dash-sidebar-link"
                        onClick={() => router.push("/auth/login")}
                    >
                        <span className="dash-sidebar-link-icon">🚪</span>
                        <span className="dash-sidebar-link-label">Sign Out</span>
                    </button>
                </div>
            </aside>

            {/* ─── Main Content ─── */}
            <main className="dash-main">{children}</main>
        </div>
    );
}
