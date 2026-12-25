import { useState, useEffect, useRef } from "react";
import { NavLink, Link, useNavigate } from "react-router-dom";
import WatchlistModal from "./watchlistModal";
import ReviewsModal from "./reviewsModal";

const navPillClass = ({ isActive }) =>
    isActive ? "nav-pill-active" : "nav-pill";

function Header() {
    const [isSearchOpen, setIsSearchOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
    const [isWatchlistOpen, setIsWatchlistOpen] = useState(false);
    const [isReviewsOpen, setIsReviewsOpen] = useState(false);
    const [savedWatchlist, setSavedWatchlist] = useState([]);
    const [loggedin, setLoggedin] = useState(false);

    const searchInputRef = useRef(null);
    const navigate = useNavigate();

    const syncWatchlist = () => {
        try {
            const list = JSON.parse(localStorage.getItem("cineaste_watchlist") || "[]");
            setSavedWatchlist(list);
        } catch {
            setSavedWatchlist([]);
        }
    };

    useEffect(() => {
        syncWatchlist();
        window.addEventListener("storage", syncWatchlist);
        window.addEventListener("watchlist_updated", syncWatchlist);
        return () => {
            window.removeEventListener("storage", syncWatchlist);
            window.removeEventListener("watchlist_updated", syncWatchlist);
        };
    }, []);

    useEffect(() => {
        if (isSearchOpen && searchInputRef.current) {
            searchInputRef.current.focus();
        }
    }, [isSearchOpen]);

    useEffect(() => {
        const onKey = (e) => {
            if (e.key === "Escape") {
                setIsSearchOpen(false);
                setIsMobileMenuOpen(false);
            }
        };
        window.addEventListener("keydown", onKey);
        return () => window.removeEventListener("keydown", onKey);
    }, []);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery("");
            setIsSearchOpen(false);
            setIsMobileMenuOpen(false);
        }
    };

    const handleRemoveFromWatchlist = (id) => {
        const updated = savedWatchlist.filter((item) => item.id !== id);
        setSavedWatchlist(updated);
        localStorage.setItem("cineaste_watchlist", JSON.stringify(updated));
        window.dispatchEvent(new Event("watchlist_updated"));
    };

    async function isloggedin() {
        try {
            const token = localStorage.getItem("token");
            const headers = { "Content-Type": "application/json" };
            if (token) headers["Authorization"] = `Bearer ${token}`;

            const response = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/isloggedin`, {
                method: "POST",
                headers,
                credentials: "include",
                body: JSON.stringify({}),
            });
            const data = await response.json();
            setLoggedin(Boolean(data.loggedin));
        } catch {
            setLoggedin(false);
        }
    }

    useEffect(() => {
        isloggedin();
        window.addEventListener("auth_state_changed", isloggedin);
        return () => window.removeEventListener("auth_state_changed", isloggedin);
    }, []);

    const handleLogout = async () => {
        try {
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/auth/logout`, {
                method: "POST",
                credentials: "include",
            });
            if (!res.ok) return;
            localStorage.removeItem("token");
            window.dispatchEvent(new Event("auth_state_changed"));
        } catch (err) {
            console.error("Logout failed:", err);
        }
    };

    const closeMobile = () => setIsMobileMenuOpen(false);
    const watchlistCount = savedWatchlist.length;

    return (
        <>
            <header className="sticky top-0 z-40 w-full bg-canvas/95 backdrop-blur-sm border-b border-hairline">
                <div className="editorial-container flex h-[84px] items-center justify-between gap-4 lg:grid lg:grid-cols-[1fr_auto_1fr]">
                    {/* Left: 28px nav-pill navigation */}
                    <nav aria-label="Primary" className="hidden items-center gap-1.5 lg:flex">
                        <NavLink to="/" end className={navPillClass}>
                            Home
                        </NavLink>
                        <NavLink to="/trending" className={navPillClass}>
                            Trending
                        </NavLink>
                        <NavLink to="/upcoming" className={navPillClass}>
                            Upcoming
                        </NavLink>
                        <button
                            type="button"
                            onClick={() => setIsWatchlistOpen(true)}
                            className="nav-pill"
                        >
                            <span>Watchlist</span>
                            {watchlistCount > 0 && (
                                <span className="font-mono text-[11px] text-ink">
                                    ({watchlistCount})
                                </span>
                            )}
                        </button>
                        <button
                            type="button"
                            onClick={() => setIsReviewsOpen(true)}
                            className="nav-pill"
                        >
                            Reviews
                        </button>
                    </nav>

                    {/* Center: Editorial wordmark */}
                    <Link
                        to="/"
                        aria-label="MovieForecasts, go to home"
                        className="justify-self-start lg:justify-self-center font-sans text-[15px] font-bold uppercase tracking-[0.14em] text-ink hover:opacity-80 transition-opacity"
                    >
                        MovieForecasts
                    </Link>

                    {/* Right: Search, auth controls, mobile menu */}
                    <div className="flex items-center gap-2 justify-self-end">
                        {/* Desktop expandable search */}
                        <form
                            onSubmit={handleSearchSubmit}
                            role="search"
                            className={`relative hidden lg:flex items-center transition-[width] duration-200 ${
                                isSearchOpen ? "w-[240px]" : "w-[28px]"
                            }`}
                        >
                            {isSearchOpen ? (
                                <div className="relative flex w-full items-center">
                                    <span className="material-symbols-outlined pointer-events-none absolute left-2.5 text-[16px] text-ink-muted">
                                        search
                                    </span>
                                    <input
                                        ref={searchInputRef}
                                        type="text"
                                        placeholder="Enter search..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        className="h-[30px] w-full rounded-[8px] border border-surface-strong bg-surface-card pl-8 pr-8 text-[13px] text-ink placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                                    />
                                    <button
                                        type="button"
                                        aria-label="Close search"
                                        onClick={() => {
                                            setIsSearchOpen(false);
                                            setSearchQuery("");
                                        }}
                                        className="absolute right-1.5 grid h-5 w-5 place-items-center text-ink-muted hover:text-ink cursor-pointer"
                                    >
                                        <span className="material-symbols-outlined text-[15px]">close</span>
                                    </button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    aria-label="Open search"
                                    title="Search"
                                    onClick={() => setIsSearchOpen(true)}
                                    className="btn-icon"
                                >
                                    <span className="material-symbols-outlined text-[16px]">search</span>
                                </button>
                            )}
                        </form>

                        {/* Watchlist icon on mobile/tablet */}
                        <button
                            type="button"
                            aria-label="Open watchlist"
                            title="Watchlist"
                            onClick={() => setIsWatchlistOpen(true)}
                            className="btn-icon relative lg:hidden"
                        >
                            <span className="material-symbols-outlined text-[16px]">bookmark</span>
                            {watchlistCount > 0 && (
                                <span className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-primary" />
                            )}
                        </button>

                        {loggedin ? (
                            <button
                                type="button"
                                onClick={handleLogout}
                                aria-label="Sign out"
                                title="Sign out"
                                className="nav-pill"
                            >
                                <span className="material-symbols-outlined text-[15px]">logout</span>
                                <span className="hidden sm:inline">Sign out</span>
                            </button>
                        ) : (
                            <div className="hidden items-center gap-1.5 sm:flex">
                                <Link to="/auth/login" className="nav-pill">
                                    Sign in
                                </Link>
                                <Link to="/auth/signup" className="btn-small-dark">
                                    Get started
                                </Link>
                            </div>
                        )}

                        {/* Mobile menu toggle */}
                        <button
                            type="button"
                            aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
                            aria-expanded={isMobileMenuOpen}
                            onClick={() => setIsMobileMenuOpen((v) => !v)}
                            className="btn-icon lg:hidden"
                        >
                            <span className="material-symbols-outlined text-[18px]">
                                {isMobileMenuOpen ? "close" : "menu"}
                            </span>
                        </button>
                    </div>
                </div>

                {/* Mobile navigation panel */}
                {isMobileMenuOpen && (
                    <div className="border-t border-hairline bg-canvas px-5 py-4 lg:hidden animate-fadeIn">
                        <form onSubmit={handleSearchSubmit} role="search" className="relative mb-4">
                            <span className="material-symbols-outlined pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-[16px] text-ink-muted">
                                search
                            </span>
                            <input
                                type="text"
                                placeholder="Search films, actors, genres..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="h-[34px] w-full rounded-[8px] border border-surface-strong bg-surface-card pl-9 pr-3 text-[13px] text-ink placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                            />
                        </form>

                        <div className="flex flex-col divide-y divide-hairline">
                            <NavLink
                                to="/"
                                end
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `py-3 text-[15px] ${isActive ? "font-semibold text-ink" : "text-ink-muted"}`
                                }
                            >
                                Home
                            </NavLink>
                            <NavLink
                                to="/trending"
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `py-3 text-[15px] ${isActive ? "font-semibold text-ink" : "text-ink-muted"}`
                                }
                            >
                                Trending
                            </NavLink>
                            <NavLink
                                to="/upcoming"
                                onClick={closeMobile}
                                className={({ isActive }) =>
                                    `py-3 text-[15px] ${isActive ? "font-semibold text-ink" : "text-ink-muted"}`
                                }
                            >
                                Upcoming
                            </NavLink>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsWatchlistOpen(true);
                                    closeMobile();
                                }}
                                className="flex items-center justify-between py-3 text-left text-[15px] text-ink-muted"
                            >
                                <span>Watchlist</span>
                                {watchlistCount > 0 && (
                                    <span className="font-mono text-[12px] text-ink">{watchlistCount}</span>
                                )}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setIsReviewsOpen(true);
                                    closeMobile();
                                }}
                                className="py-3 text-left text-[15px] text-ink-muted"
                            >
                                Editorial Reviews
                            </button>
                        </div>

                        {!loggedin && (
                            <div className="mt-4 flex items-center gap-2 pt-3 border-t border-hairline">
                                <Link
                                    to="/auth/login"
                                    onClick={closeMobile}
                                    className="btn-secondary flex-1 text-center"
                                >
                                    Sign in
                                </Link>
                                <Link
                                    to="/auth/signup"
                                    onClick={closeMobile}
                                    className="btn-primary flex-1 text-center"
                                >
                                    Get started
                                </Link>
                            </div>
                        )}
                    </div>
                )}
            </header>

            <WatchlistModal
                isOpen={isWatchlistOpen}
                onClose={() => setIsWatchlistOpen(false)}
                watchlistMovies={savedWatchlist}
                onRemoveFromWatchlist={handleRemoveFromWatchlist}
            />

            <ReviewsModal
                isOpen={isReviewsOpen}
                onClose={() => setIsReviewsOpen(false)}
            />
        </>
    );
}

export default Header;
