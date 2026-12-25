import { useState, useEffect } from "react";

function AuthModal({ isOpen, onClose, initialMode = "signin" }) {
  const [mode, setMode] = useState(initialMode);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!email || !password) return;
    setIsSubmitted(true);
    setTimeout(() => {
      onClose();
      setIsSubmitted(false);
    }, 1200);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/65 p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-canvas border border-hairline rounded-[16px] p-6 sm:p-8 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline pb-4 mb-6">
          <div>
            <span className="type-mono-xs text-ink-muted">MVF ACCOUNT PASS</span>
            <h2 className="type-heading-sm text-ink mt-0.5">
              {mode === "signin" ? "Sign in to MVF" : "Create account"}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="btn-icon"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {isSubmitted ? (
          <div className="py-10 flex flex-col items-center text-center space-y-3">
            <span className="material-symbols-outlined text-4xl text-ink">check_circle</span>
            <h3 className="type-heading-sm text-ink">
              {mode === "signin" ? "Welcome back" : "Account created"}
            </h3>
            <p className="type-caption text-ink-muted">
              Redirecting to your film research portal...
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === "signup" && (
              <div>
                <label className="block type-mono-xs text-ink-muted mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  placeholder="Elena Rostova"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full h-10 bg-surface-card text-ink text-sm rounded-[8px] px-3.5 border border-hairline focus:border-hairline-strong focus:outline-none"
                />
              </div>
            )}

            <div>
              <label className="block type-mono-xs text-ink-muted mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="cinematographer@domain.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full h-10 bg-surface-card text-ink text-sm rounded-[8px] px-3.5 border border-hairline focus:border-hairline-strong focus:outline-none"
              />
            </div>

            <div>
              <label className="block type-mono-xs text-ink-muted mb-1.5">
                Password
              </label>
              <input
                type="password"
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-10 bg-surface-card text-ink text-sm rounded-[8px] px-3.5 border border-hairline focus:border-hairline-strong focus:outline-none"
              />
            </div>

            <button type="submit" className="btn-primary w-full mt-2">
              {mode === "signin" ? "Sign in" : "Register pass"}
            </button>

            <div className="pt-4 border-t border-hairline text-center type-caption text-ink-muted">
              {mode === "signin" ? (
                <p>
                  Don&apos;t have an MVF Pass?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("signup")}
                    className="text-ink font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    Register now
                  </button>
                </p>
              ) : (
                <p>
                  Already registered?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("signin")}
                    className="text-ink font-semibold underline underline-offset-2 cursor-pointer"
                  >
                    Sign in
                  </button>
                </p>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
