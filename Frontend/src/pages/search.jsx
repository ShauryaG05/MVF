import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import LoadingScreen from "../components/loadingScreen";

function Search() {
    const [searchParams] = useSearchParams();
    const query = searchParams.get("q") || "";
    const [localQuery, setLocalQuery] = useState(query);
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        setLocalQuery(query);
    }, [query]);

    const fetchSearchResults = async () => {
        setLoading(true);
        setError(false);
        try {
            const endpoint = query.trim()
                ? `${import.meta.env.VITE_BACKEND_URL}/search?query=${encodeURIComponent(query)}`
                : `${import.meta.env.VITE_BACKEND_URL}/trending`;

            const res = await fetch(endpoint, { credentials: "include" });
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.data?.results) {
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
        fetchSearchResults();
    }, [query]);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (localQuery.trim()) {
            navigate(`/search?q=${encodeURIComponent(localQuery.trim())}`);
        } else {
            navigate("/search");
        }
    };

    return (
        <div className="bg-canvas text-ink pb-24">
            <section className="editorial-container pt-12 pb-10 md:pt-16 md:pb-12">
                <h1 className="type-statement max-w-4xl text-ink">
                    <span className="type-statement-sans">
                        {query ? `Results for “${query}” ` : "Global film catalog "}
                    </span>
                    <span className="type-statement-serif">
                        indexed across titles, cast credits, and theatrical releases.
                    </span>
                </h1>
            </section>

            <section className="editorial-container">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 py-6 border-y border-hairline">
                    <div className="type-label-mono">
                        <span className="text-ink">{loading ? "—" : movies.length}</span>{" "}
                        <span className="text-ink-subtle">MATCHING TITLES</span>
                    </div>

                    <form onSubmit={handleSearchSubmit} className="relative w-full sm:w-[240px]">
                        <span className="material-symbols-outlined pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[16px] text-ink-muted">
                            search
                        </span>
                        <input
                            type="text"
                            value={localQuery}
                            onChange={(e) => setLocalQuery(e.target.value)}
                            placeholder="Enter search..."
                            className="h-[30px] w-full rounded-[8px] border border-surface-strong bg-surface-card pl-8 pr-4 text-[13px] text-ink placeholder:text-ink-subtle focus:border-hairline-strong focus:outline-none"
                        />
                    </form>
                </div>

                {loading ? (
                    <div className="py-12">
                        <LoadingScreen
                            message={`Searching ${query ? `"${query}"` : "global film catalog"}...`}
                            subtext="Querying live TMDB database"
                            showSkeleton={false}
                        />
                    </div>
                ) : error ? (
                    <div className="flex items-center justify-center py-16">
                        <div className="w-full max-w-lg rounded-[16px] bg-surface-card border border-hairline p-8 text-center space-y-5">
                            <span className="material-symbols-outlined text-3xl text-ink-muted">cloud_off</span>
                            <div className="space-y-2">
                                <h2 className="type-heading-sm text-ink">Unable to fetch search results</h2>
                                <p className="type-body-sm text-ink-muted max-w-md mx-auto">
                                    Could not retrieve search data from the server. Please check your connection or try again.
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                                <button type="button" onClick={fetchSearchResults} className="btn-primary">
                                    Try again
                                </button>
                                <button type="button" onClick={() => navigate("/")} className="btn-secondary">
                                    Back to home
                                </button>
                            </div>
                        </div>
                    </div>
                ) : movies.length === 0 ? (
                    <div className="text-center py-24 space-y-3">
                        <span className="material-symbols-outlined text-4xl text-ink-subtle">search_off</span>
                        <h3 className="type-heading-sm text-ink">No titles matched your query</h3>
                        <p className="type-body-sm text-ink-muted">
                            Try searching for different keywords, actor names, or genres.
                        </p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 pt-8">
                        {movies.map((movie) => {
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
                                            <span className="type-caption text-ink-muted">{year}</span>
                                        </div>
                                        {rating !== "—" && (
                                            <span className="font-mono text-[11px] text-ink-muted">{rating}★</span>
                                        )}
                                    </div>

                                    <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] bg-surface-card">
                                        <img
                                            src={posterUrl}
                                            alt={movie.title}
                                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                            loading="lazy"
                                        />
                                    </div>

                                    <h3 className="type-title-sm text-ink group-hover:text-ink-muted transition-colors">
                                        {movie.title}
                                    </h3>
                                </article>
                            );
                        })}
                    </div>
                )}
            </section>
        </div>
    );
}

export default Search;
