import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import GoogleLogin from "../components/GoogleLogin";
import Logo from "../components/Logo";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [rememberMe, setRememberMe] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!email.trim() || !password.trim()) {
            setError("Please fill in both email and password.");
            return;
        }

        setLoading(true);
        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4400";
            const res = await fetch(`${backendUrl}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({ email, password }),
            });

            const data = await res.json();
            if ((res.ok || res.status === 201 || res.status === 200) && data.success === true) {
                if (data.token) {
                    localStorage.setItem("token", data.token);
                }
                window.dispatchEvent(new Event("auth_state_changed"));
                setSuccess(data.message || "Login successful! Redirecting...");
                setTimeout(() => {
                    navigate("/");
                }, 1200);
            } else {
                setError(data.message || data.error || "Login failed. Invalid credentials.");
            }
        } catch (err) {
            console.error("Login error:", err);
            setError("Unable to connect to authentication server.");
        } finally {
            setLoading(false);
        }
    };

    const IsLoggedIn = async () => {
        try {
            const token = localStorage.getItem("token");
            const headers = { "Content-Type": "application/json" };
            if (token) headers["Authorization"] = `Bearer ${token}`;
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/isloggedin`, {
                method: "POST",
                headers,
                credentials: "include",
            });
            await res.json();
        } catch (err) {
            console.error("IsLoggedIn error:", err);
        }
    };

    useEffect(() => {
        IsLoggedIn();
    }, []);

    return (
        <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center items-center p-4 sm:p-8 font-sans">
            <div className="w-full max-w-md space-y-8 animate-fadeIn">
                {/* Brand Header */}
                <div className="flex flex-col items-center text-center">
                    <Logo size="lg" subtitle="Editorial Film Research" />
                </div>

                {/* Oat Card */}
                <div className="rounded-[16px] bg-surface-card border border-hairline p-8 space-y-6">
                    <div className="space-y-1.5">
                        <h1 className="type-heading-md text-ink">Welcome back</h1>
                        <p className="type-body-sm text-ink-muted">
                            Sign in to access your film forecasts and watchlist.
                        </p>
                    </div>

                    {error && (
                        <div className="p-3 rounded-[8px] bg-surface-strong border border-hairline-strong text-ink text-xs flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-ink">error</span>
                            <span>{error}</span>
                        </div>
                    )}

                    {success && (
                        <div className="p-3 rounded-[8px] bg-surface-strong border border-hairline-strong text-ink text-xs flex items-center gap-2">
                            <span className="material-symbols-outlined text-[16px] text-ink">check_circle</span>
                            <span>{success}</span>
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="block type-mono-xs text-ink-muted" htmlFor="email">
                                Email Address
                            </label>
                            <input
                                id="email"
                                type="email"
                                placeholder="name@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="w-full h-10 bg-canvas border border-hairline rounded-[8px] px-3.5 text-ink text-sm placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <div className="flex items-center justify-between">
                                <label className="block type-mono-xs text-ink-muted" htmlFor="password">
                                    Password
                                </label>
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        alert("Password reset link will be sent to your email.");
                                    }}
                                    className="type-caption text-ink-muted hover:text-ink underline underline-offset-2"
                                >
                                    Forgot password?
                                </a>
                            </div>
                            <input
                                id="password"
                                type="password"
                                placeholder="••••••••"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                required
                                className="w-full h-10 bg-canvas border border-hairline rounded-[8px] px-3.5 text-ink text-sm placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                            />
                        </div>

                        <div className="flex items-center pt-1">
                            <label className="flex items-center gap-2 cursor-pointer type-caption text-ink-muted select-none">
                                <input
                                    type="checkbox"
                                    checked={rememberMe}
                                    onChange={(e) => setRememberMe(e.target.checked)}
                                    className="w-4 h-4 rounded-[4px] border-hairline-strong accent-primary cursor-pointer"
                                />
                                <span>Remember me on this device</span>
                            </label>
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full disabled:opacity-50"
                            >
                                {loading ? "Signing in..." : "Sign in"}
                            </button>
                        </div>
                    </form>

                    <div className="relative my-2">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-hairline" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="px-3 bg-surface-card type-mono-xs text-ink-subtle">
                                Or continue with
                            </span>
                        </div>
                    </div>

                    <GoogleLogin
                        onSuccess={(data) => {
                            if (data.success) {
                                setSuccess("Google authentication successful! Redirecting...");
                                setTimeout(() => navigate("/"), 1200);
                            } else {
                                setError(data.message || "Google authentication failed.");
                            }
                        }}
                    />

                    <div className="text-center pt-4 border-t border-hairline">
                        <p className="type-caption text-ink-muted">
                            Don&apos;t have an account?{" "}
                            <Link to="/auth/signup" className="text-ink font-semibold underline underline-offset-2">
                                Create one here
                            </Link>
                        </p>
                    </div>
                </div>

                <div className="text-center type-micro text-ink-subtle">
                    © {new Date().getFullYear()} MovieForecasts (MVF). All rights reserved.
                </div>
            </div>
        </div>
    );
}
