import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import LoadingScreen from "../components/loadingScreen";

function MovieDetail() {
    const { movieId } = useParams();
    const [movie, setMovie] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const [isSaved, setIsSaved] = useState(false);
    const [showTrailer, setShowTrailer] = useState(false);

    const castRef = useRef(null);
    const navigate = useNavigate();

    const scrollCast = (direction) => {
        if (castRef.current) {
            const scrollAmount = direction === "left" ? -320 : 320;
            castRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
        }
    };

    const checkWatchlist = (mId) => {
        try {
            const list = JSON.parse(localStorage.getItem("cineaste_watchlist") || "[]");
            setIsSaved(list.some((item) => String(item.id) === String(mId)));
        } catch {
            setIsSaved(false);
        }
    };

    const toggleWatchlist = () => {
        if (!movie) return;
        try {
            const list = JSON.parse(localStorage.getItem("cineaste_watchlist") || "[]");
            const exists = list.some((item) => String(item.id) === String(movie.id));
            let updated;
            if (exists) {
                updated = list.filter((item) => String(item.id) !== String(movie.id));
            } else {
                updated = [
                    ...list,
                    {
                        id: movie.id,
                        title: movie.title,
                        poster_path: movie.poster_path,
                        vote_average: movie.vote_average,
                        release_date: movie.release_date,
                        genre: movie.genres ? movie.genres.map((g) => g.name).join(" • ") : "Cinema",
                    },
                ];
            }
            localStorage.setItem("cineaste_watchlist", JSON.stringify(updated));
            setIsSaved(!exists);
            window.dispatchEvent(new Event("watchlist_updated"));
        } catch (err) {
            console.error("Watchlist error", err);
        }
    };

    const fetchMovie = async () => {
        setLoading(true);
        setError(false);
        try {
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/movie/${movieId}`, {
                credentials: "include",
            });
            if (res.ok) {
                const data = await res.json();
                if (data.success && data.data && data.data.id) {
                    setMovie(data.data);
                    checkWatchlist(data.data.id);
                    setLoading(false);
                    return;
                }
            }
            setError(true);
            setMovie(null);
        } catch {
            setError(true);
            setMovie(null);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchMovie();
        window.scrollTo(0, 0);
    }, [movieId]);

    useEffect(() => {
        const sync = () => checkWatchlist(movieId);
        window.addEventListener("storage", sync);
        window.addEventListener("watchlist_updated", sync);
        return () => {
            window.removeEventListener("storage", sync);
            window.removeEventListener("watchlist_updated", sync);
        };
    }, [movieId]);

    if (loading) {
        return <LoadingScreen message="Fetching MVF cinema file..." subtext="Accessing TMDB archival record" />;
    }

    if (error || !movie) {
        return (
            <div className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center p-6">
                <div className="w-full max-w-lg rounded-[16px] bg-surface-card border border-hairline p-8 text-center space-y-5">
                    <span className="material-symbols-outlined text-3xl text-ink-muted">cloud_off</span>
                    <div className="space-y-2">
                        <h2 className="type-heading-sm text-ink">Unable to fetch film record</h2>
                        <p className="type-body-sm text-ink-muted max-w-md mx-auto">
                            Could not retrieve the movie profile from the server. The requested title ID may be unavailable.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button type="button" onClick={fetchMovie} className="btn-primary">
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

    const backdropUrl = movie.backdrop_path
        ? movie.backdrop_path.startsWith("http")
            ? movie.backdrop_path
            : `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
        : null;

    const posterUrl = movie.poster_path
        ? movie.poster_path.startsWith("http")
            ? movie.poster_path
            : `https://image.tmdb.org/t/p/w500${movie.poster_path}`
        : "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=500&q=80";

    const releaseYear = movie.release_date ? movie.release_date.split("-")[0] : "—";
    const rating = typeof movie.vote_average === "number" && movie.vote_average > 0 ? movie.vote_average.toFixed(1) : "—";
    const runtimeStr = movie.runtime ? `${Math.floor(movie.runtime / 60)}h ${movie.runtime % 60}m` : "—";
    const genresList = movie.genres && movie.genres.length > 0 ? movie.genres.map((g) => g.name).join(" · ") : "Cinema";

    const getTrailerKey = (movieData) => {
        if (!movieData) return null;
        if (movieData.trailer_key) return movieData.trailer_key;
        const videos = movieData.videos?.results || [];
        const officialTrailer = videos.find((v) => v.site === "YouTube" && v.type === "Trailer" && v.official);
        if (officialTrailer?.key) return officialTrailer.key;
        const anyTrailer = videos.find((v) => v.site === "YouTube" && v.type === "Trailer");
        if (anyTrailer?.key) return anyTrailer.key;
        const teaser = videos.find((v) => v.site === "YouTube" && (v.type === "Teaser" || v.type === "Clip"));
        if (teaser?.key) return teaser.key;
        const anyYoutube = videos.find((v) => v.site === "YouTube" && v.key);
        return anyYoutube?.key || null;
    };

    const trailerKey = getTrailerKey(movie);
    const director = movie.credits?.crew?.find((c) => c.job === "Director")?.name || "Not available";
    const budgetStr =
        typeof movie.budget === "number" && movie.budget > 0 ? `$${movie.budget.toLocaleString()}` : "Not disclosed";
    const revenueStr =
        typeof movie.revenue === "number" && movie.revenue > 0 ? `$${movie.revenue.toLocaleString()}` : "Not disclosed";

    let castList = [];
    if (movie.credits?.cast?.length > 0) {
        castList = movie.credits.cast.slice(0, 12).map((c) => ({
            name: c.name,
            character: c.character || "Lead Cast",
            profile_path: c.profile_path,
        }));
    } else if (Array.isArray(movie.cast)) {
        castList = movie.cast.map((c) => (typeof c === "string" ? { name: c, character: "Lead Cast" } : c));
    }

    return (
        <div className="bg-canvas text-ink pb-24">
            {/* Editorial Header Band */}
            <section className="editorial-container pt-10 pb-12 md:pt-14 md:pb-16">
                <div className="mb-8">
                    <button type="button" onClick={() => navigate(-1)} className="btn-small">
                        <span>← Back</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
                    {/* Left: Editorial Model-Page Prose Column */}
                    <div className="lg:col-span-7 space-y-6">
                        <div className="flex flex-wrap items-center gap-2.5">
                            <span className="btn-related" aria-hidden="true">···</span>
                            <span className="type-caption text-ink-muted">{genresList}</span>
                            <span className="type-caption text-ink-subtle">·</span>
                            <span className="type-caption text-ink-muted">{releaseYear}</span>
                            <span className="type-caption text-ink-subtle">·</span>
                            <span className="type-caption text-ink-muted">{runtimeStr}</span>
                        </div>

                        <h1 className="type-display-sans text-ink">{movie.title}</h1>

                        {movie.tagline && (
                            <p className="type-lead-serif text-ink-muted">{movie.tagline}</p>
                        )}

                        <div className="flex flex-wrap items-center gap-3 pt-1">
                            <button
                                type="button"
                                onClick={() => setShowTrailer(true)}
                                className="btn-primary"
                            >
                                {trailerKey ? "Play trailer" : "Trailer unavailable"}
                            </button>

                            <button
                                type="button"
                                onClick={toggleWatchlist}
                                className="btn-secondary"
                            >
                                {isSaved ? "Saved in watchlist" : "Add to watchlist"}
                            </button>
                        </div>

                        {/* Long-form Serif Synopsis */}
                        <div className="pt-6 border-t border-hairline space-y-4 max-w-[632px]">
                            <h2 className="type-heading-md text-ink">Synopsis &amp; overview</h2>
                            <p className="type-body-serif text-ink">
                                {movie.overview || "No synopsis available for this title."}
                            </p>
                            <p className="type-body-serif text-ink-muted">
                                Indexed under archival identifier <code className="code-chip">tmdb-{movie.id}</code>
                                {rating !== "—" ? ` with a recorded audience score of ${rating} / 10.` : "."}
                            </p>
                        </div>

                        {/* Hairline-ruled Spec Rows */}
                        <div className="pt-4 max-w-[632px]">
                            <h2 className="type-heading-md text-ink mb-4">Production &amp; box office</h2>
                            <div className="border-b border-hairline">
                                <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                    <span className="text-ink-muted">Director</span>
                                    <span className="text-ink font-medium">{director}</span>
                                </div>
                                <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                    <span className="text-ink-muted">Runtime</span>
                                    <span className="font-mono text-[13px] text-ink">{runtimeStr}</span>
                                </div>
                                <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                    <span className="text-ink-muted">Audience Score</span>
                                    <span className="font-mono text-[13px] text-ink">
                                        {rating !== "—" ? `${rating} / 10` : "—"}
                                    </span>
                                </div>
                                <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                    <span className="text-ink-muted">Production Budget</span>
                                    <span className="font-mono text-[13px] text-ink">{budgetStr}</span>
                                </div>
                                <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                    <span className="text-ink-muted">Box Office Revenue</span>
                                    <span className="font-mono text-[13px] text-ink">{revenueStr}</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Right: Poster & Backdrop Artwork (rounded-xs = 4px) */}
                    <div className="lg:col-span-5 space-y-6">
                        <div className="overflow-hidden rounded-[4px] bg-surface-card border border-hairline">
                            <img
                                src={posterUrl}
                                alt={movie.title}
                                className="w-full h-auto object-cover"
                            />
                        </div>

                        {backdropUrl && (
                            <div className="overflow-hidden rounded-[4px] bg-surface-card border border-hairline">
                                <img
                                    src={backdropUrl}
                                    alt={`${movie.title} still`}
                                    className="w-full aspect-video object-cover"
                                />
                            </div>
                        )}
                    </div>
                </div>
            </section>

            {/* Featured Cast Section */}
            {castList.length > 0 && (
                <section className="editorial-container pt-8">
                    <div className="flex items-center justify-between py-6 border-y border-hairline mb-8">
                        <div className="type-label-mono">
                            <span className="text-ink">{castList.length}</span>{" "}
                            <span className="text-ink-subtle">FEATURED CAST</span>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => scrollCast("left")}
                                aria-label="Scroll cast left"
                                className="btn-icon"
                            >
                                <span className="material-symbols-outlined text-[16px]">chevron_left</span>
                            </button>
                            <button
                                type="button"
                                onClick={() => scrollCast("right")}
                                aria-label="Scroll cast right"
                                className="btn-icon"
                            >
                                <span className="material-symbols-outlined text-[16px]">chevron_right</span>
                            </button>
                        </div>
                    </div>

                    <div
                        ref={castRef}
                        className="flex overflow-x-auto gap-6 pb-4 hide-scrollbar"
                    >
                        {castList.map((actor, idx) => {
                            const profileImg = actor.profile_path
                                ? actor.profile_path.startsWith("http")
                                    ? actor.profile_path
                                    : `https://image.tmdb.org/t/p/w300${actor.profile_path}`
                                : "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80";

                            return (
                                <div key={idx} className="flex-none w-40 sm:w-44 flex flex-col gap-2.5">
                                    <div className="aspect-[4/5] w-full overflow-hidden rounded-[4px] bg-surface-card">
                                        <img
                                            src={profileImg}
                                            alt={actor.name}
                                            className="h-full w-full object-cover"
                                            loading="lazy"
                                        />
                                    </div>
                                    <div>
                                        <h4 className="type-title-sm text-ink truncate">{actor.name}</h4>
                                        <p className="type-caption text-ink-muted truncate">{actor.character}</p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </section>
            )}

            {/* Trailer Modal */}
            {showTrailer && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-4 animate-fadeIn"
                    onClick={() => setShowTrailer(false)}
                >
                    <div
                        className="w-full max-w-4xl bg-canvas rounded-[16px] border border-hairline overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline">
                            <h3 className="type-title-sm text-ink">
                                {movie.title} — Official Trailer
                            </h3>
                            <button
                                type="button"
                                onClick={() => setShowTrailer(false)}
                                aria-label="Close trailer"
                                className="btn-icon"
                            >
                                <span className="material-symbols-outlined text-[16px]">close</span>
                            </button>
                        </div>
                        <div className="aspect-video w-full bg-surface-dark flex items-center justify-center">
                            {trailerKey ? (
                                <iframe
                                    className="w-full h-full"
                                    src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1`}
                                    title={`${movie.title} Trailer`}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <p className="p-8 text-center type-body-sm text-on-primary/80">
                                    No official trailer available for this film.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default MovieDetail;
