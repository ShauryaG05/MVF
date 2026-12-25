import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import LoadingScreen from "../components/loadingScreen";

function TrendingMovies() {
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [trendTab, setTrendTab] = useState("popular");
    const navigate = useNavigate();

    const fetchTrendingMovies = async () => {
        setLoading(true);
        setError(false);
        try {
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/trending`, {
                credentials: "include",
            });
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.data?.results?.length > 0) {
                    setMovies(data.data.results);
                    setLoading(false);
                    return;
                }
            }
            setError(true);
            setMovies([]);
        } catch {
            setError(true);
            setMovies([]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTrendingMovies();
    }, []);

    const sortedMovies = [...movies].sort((a, b) => {
        if (trendTab === "recent") {
            return new Date(b.release_date || 0) - new Date(a.release_date || 0);
        }
        return (b.vote_average || 0) - (a.vote_average || 0);
    });

    if (loading) {
        return <LoadingScreen message="Fetching real-time box office trends..." subtext="Analyzing global theatrical momentum" />;
    }

    if (error) {
        return (
            <div className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center p-6">
                <div className="w-full max-w-lg rounded-[16px] bg-surface-card border border-hairline p-8 text-center space-y-5">
                    <span className="material-symbols-outlined text-3xl text-ink-muted">cloud_off</span>
                    <div className="space-y-2">
                        <h2 className="type-heading-sm text-ink">Unable to fetch trending films</h2>
                        <p className="type-body-sm text-ink-muted max-w-md mx-auto">
                            Could not load the latest trending cinema feed from the server. Please verify your connection or try again.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button type="button" onClick={fetchTrendingMovies} className="btn-primary">
                            Try again
                        </button>
                        <button type="button" onClick={() => navigate("/")} className="btn-secondary">
                            Back to home
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-canvas text-ink pb-24">
            {/* Hero Statement */}
            <section className="editorial-container pt-12 pb-10 md:pt-16 md:pb-12">
                <h1 className="type-statement max-w-4xl text-ink">
                    <span className="type-statement-sans">Trending cinema </span>
                    <span className="type-statement-serif">
                        ranked by live theatrical momentum, audience scores, and release velocity.
                    </span>
                </h1>
            </section>

            {/* Section Count Bar & Controls */}
            <section className="editorial-container">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6 border-y border-hairline">
                    <div className="type-label-mono">
                        <span className="text-ink">{sortedMovies.length}</span>{" "}
                        <span className="text-ink-subtle">TRENDING FILMS</span>
                    </div>

                    <div className="flex items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setTrendTab("popular")}
                            className={trendTab === "popular" ? "nav-pill-active" : "nav-pill"}
                        >
                            Most popular
                        </button>
                        <button
                            type="button"
                            onClick={() => setTrendTab("recent")}
                            className={trendTab === "recent" ? "nav-pill-active" : "nav-pill"}
                        >
                            Recently released
                        </button>
                    </div>
                </div>

                {/* 4-column editorial grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 pt-8">
                    {sortedMovies.map((movie, index) => {
                        const posterUrl = movie.poster_path
                            ? movie.poster_path.startsWith("http")
                                ? movie.poster_path
                                : `https://image.tmdb.org/t/p/w500${movie.poster_path}`
                            : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80";
                        const rating =
                            typeof movie.vote_average === "number" && movie.vote_average > 0
                                ? movie.vote_average.toFixed(1)
                                : "—";
                        const year = movie.release_date ? movie.release_date.split("-")[0] : "—";

                        return (
                            <article
                                key={movie.id}
                                onClick={() => navigate(`/movie/${movie.id}`)}
                                className="group cursor-pointer flex flex-col gap-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="btn-related" aria-hidden="true">···</span>
                                        <span className="type-caption text-ink-muted">
                                            #{String(index + 1).padStart(2, "0")} · {year}
                                        </span>
                                    </div>
                                    <span className="font-mono text-[11px] text-ink-muted">
                                        {rating !== "—" ? `${rating}★` : ""}
                                    </span>
                                </div>

                                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] bg-surface-card">
                                    <img
                                        src={posterUrl}
                                        alt={movie.title}
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                        loading="lazy"
                                    />
                                </div>

                                <div>
                                    <h3 className="type-title-sm text-ink group-hover:text-ink-muted transition-colors">
                                        {movie.title}
                                    </h3>
                                    <p className="type-caption text-ink-muted mt-0.5">
                                        {movie.genre_name || "Feature"}
                                    </p>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>
        </div>
    );
}

export default TrendingMovies;
