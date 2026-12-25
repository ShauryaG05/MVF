import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import GoogleLogin from "../components/GoogleLogin";
import Logo from "../components/Logo";

export default function Signup() {
    const [name, setName] = useState("");
    const [username, setUsername] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    const navigate = useNavigate();

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (password !== confirmPassword) {
            setError("Passwords do not match.");
            return;
        }

        if (password.length < 6) {
            setError("Password must be at least 6 characters.");
            return;
        }

        setLoading(true);
        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4400";
            const res = await fetch(`${backendUrl}/auth/signup`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify({
                    name,
                    username,
                    email,
                    password,
                    conpass: confirmPassword,
                }),
            });

            const data = await res.json();
            if ((res.ok || res.status === 201) && data.success) {
                if (data.token) {
                    localStorage.setItem("token", data.token);
                }
                window.dispatchEvent(new Event("auth_state_changed"));
                setSuccess(data.message || "Account created successfully! Redirecting...");
                setTimeout(() => {
                    navigate("/");
                }, 1500);
            } else {
                setError(data.message || data.error || "Failed to create account. Please try again.");
            }
        } catch (err) {
            console.error("Signup error:", err);
            setError("Unable to connect to authentication server.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-canvas text-ink flex flex-col justify-center items-center p-4 sm:p-8 font-sans">
            <div className="w-full max-w-md space-y-8 animate-fadeIn">
                <div className="flex flex-col items-center text-center">
                    <Logo size="lg" subtitle="Editorial Film Research" />
                </div>

                <div className="rounded-[16px] bg-surface-card border border-hairline p-8 space-y-6">
                    <div className="space-y-1.5">
                        <h1 className="type-heading-md text-ink">Create your account</h1>
                        <p className="type-body-sm text-ink-muted">
                            Join MovieForecasts to track theatrical predictions and curated watchlists.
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

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-1.5">
                            <label className="block type-mono-xs text-ink-muted" htmlFor="name">
                                Full Name
                            </label>
                            <input
                                id="name"
                                type="text"
                                placeholder="John Doe"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                required
                                className="w-full h-10 bg-canvas border border-hairline rounded-[8px] px-3.5 text-ink text-sm placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                            />
                        </div>

                        <div className="space-y-1.5">
                            <label className="block type-mono-xs text-ink-muted" htmlFor="username">
                                Username
                            </label>
                            <input
                                id="username"
                                type="text"
                                placeholder="johndoe"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                required
                                className="w-full h-10 bg-canvas border border-hairline rounded-[8px] px-3.5 text-ink text-sm placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                            />
                        </div>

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
                            <label className="block type-mono-xs text-ink-muted" htmlFor="password">
                                Password
                            </label>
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

                        <div className="space-y-1.5">
                            <label className="block type-mono-xs text-ink-muted" htmlFor="confirmPassword">
                                Confirm Password
                            </label>
                            <input
                                id="confirmPassword"
                                type="password"
                                placeholder="••••••••"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                required
                                className="w-full h-10 bg-canvas border border-hairline rounded-[8px] px-3.5 text-ink text-sm placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                            />
                        </div>

                        <div className="pt-2">
                            <button
                                type="submit"
                                disabled={loading}
                                className="btn-primary w-full disabled:opacity-50"
                            >
                                {loading ? "Creating account..." : "Create account"}
                            </button>
                        </div>
                    </form>

                    <div className="relative my-2">
                        <div className="absolute inset-0 flex items-center">
                            <div className="w-full border-t border-hairline" />
                        </div>
                        <div className="relative flex justify-center">
                            <span className="px-3 bg-surface-card type-mono-xs text-ink-subtle">
                                Or register with
                            </span>
                        </div>
                    </div>

                    <div className="w-full flex justify-center">
                        <GoogleLogin
                            onSuccess={(data) => {
                                if (data.success) {
                                    setSuccess("Google authentication successful! Redirecting...");
                                    setTimeout(() => navigate("/"), 1200);
                                }
                            }}
                        />
                    </div>

                    <div className="text-center pt-4 border-t border-hairline">
                        <p className="type-caption text-ink-muted">
                            Already have an account?{" "}
                            <Link to="/auth/login" className="text-ink font-semibold underline underline-offset-2">
                                Log in here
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
