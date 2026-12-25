import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade } from "swiper/modules";
import LoadingScreen from "../components/loadingScreen";

import "swiper/css";
import "swiper/css/effect-fade";

const GENRE_CATEGORIES = [
    { id: "all", name: "All Featured" },
    { id: "28", name: "Action" },
    { id: "878", name: "Sci-Fi" },
    { id: "12", name: "Adventure" },
    { id: "16", name: "Animation" },
    { id: "18", name: "Drama" },
    { id: "53", name: "Thriller" },
    { id: "80", name: "Crime" },
    { id: "35", name: "Comedy" },
];

const EXPLORE_GENRES = [
    { id: 28, name: "Action", count: "120+ FILMS", desc: "High-velocity theatrical tentpoles and kinetic stunt cinema." },
    { id: 878, name: "Sci-Fi", count: "95+ FILMS", desc: "Speculative futures, orbital epics, and hard science fiction." },
    { id: 18, name: "Drama", count: "150+ FILMS", desc: "Character-driven studies and prestige awards contenders." },
    { id: 53, name: "Thriller", count: "110+ FILMS", desc: "Precision suspense, mystery, and psychological tension." },
];

const EDITORIAL_NOTES = [
    {
        source: "THEATRICAL INDEX",
        quote: "Opening-weekend velocity remains the single strongest leading indicator of long-tail word-of-mouth performance across international markets.",
        author: "Box Office Research Desk",
        role: "Weekly Forecast Brief",
    },
    {
        source: "AUDIENCE SENTIMENT",
        quote: "Genre cross-pollination in mid-budget originals has outperformed franchise sequels in viewer retention throughout the current quarter.",
        author: "Editorial Analysis Group",
        role: "Quarterly Cinema Report",
    },
    {
        source: "PREMIERE CALENDAR",
        quote: "Staggered festival rollouts continue to build measurable pre-release awareness three weeks ahead of wide domestic distribution.",
        author: "Distribution Tracking",
        role: "Release Strategy Note",
    },
];

function Home() {
    const [movies, setMovies] = useState([]);
    const [trendingMovies, setTrendingMovies] = useState([]);
    const [upcomingMovies, setUpcomingMovies] = useState([]);
    const [state, setState] = useState("loading");
    const [selectedGenre, setSelectedGenre] = useState("all");
    const [activeSlideIndex, setActiveSlideIndex] = useState(0);
    const [isHeroPaused, setIsHeroPaused] = useState(false);
    const [activeTrailerKey, setActiveTrailerKey] = useState(null);
    const [activeTrailerTitle, setActiveTrailerTitle] = useState("");

    const heroSwiperRef = useRef(null);
    const navigate = useNavigate();

    const [watchlist, setWatchlist] = useState(() => {
        try {
            const list = JSON.parse(localStorage.getItem("cineaste_watchlist") || "[]");
            return list.map((m) => m.id);
        } catch {
            return [];
        }
    });

    const getTrendingMovies = async () => {
        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4400";
            const res = await fetch(`${backendUrl}/trending`, { credentials: "include" });
            if (res.ok) {
                const resData = await res.json();
                if ((resData.success === true || resData.success === "success") && resData.data?.results?.length > 0) {
                    const results = resData.data.results;
                    setTrendingMovies(results);
                    setMovies(results.slice(0, 8));
                    setState("found");
                    return;
                }
            }
            setState("error");
        } catch {
            setState("error");
        }
    };

    const getUpcomingMovies = async () => {
        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4400";
            const res = await fetch(`${backendUrl}/upcoming`, { credentials: "include" });
            if (res.ok) {
                const resData = await res.json();
                if ((resData.success === true || resData.success === "success") && resData.data?.results?.length > 0) {
                    setUpcomingMovies(resData.data.results);
                }
            }
        } catch (err) {
            console.error("Failed to fetch upcoming movies:", err);
        }
    };

    const getImageUrl = (path, size = "original") => {
        if (!path) return "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=1200&q=80";
        if (path.startsWith("http")) return path;
        const base = size === "original" ? "https://image.tmdb.org/t/p/original" : "https://image.tmdb.org/t/p/w500";
        return `${base}${path}`;
    };

    const syncWatchlist = () => {
        try {
            const list = JSON.parse(localStorage.getItem("cineaste_watchlist") || "[]");
            setWatchlist(list.map((m) => m.id));
        } catch {
            setWatchlist([]);
        }
    };

    const toggleWatchlist = (movie, e) => {
        if (e) e.stopPropagation();
        try {
            const currentList = JSON.parse(localStorage.getItem("cineaste_watchlist") || "[]");
            const exists = currentList.some((item) => item.id === movie.id);
            let updated;
            if (exists) {
                updated = currentList.filter((item) => item.id !== movie.id);
            } else {
                updated = [
                    ...currentList,
                    {
                        id: movie.id,
                        title: movie.title,
                        poster_path: movie.poster_path,
                        vote_average: movie.vote_average,
                        release_date: movie.release_date,
                        genre: movie.genre_name || "Cinema",
                    },
                ];
            }
            localStorage.setItem("cineaste_watchlist", JSON.stringify(updated));
            setWatchlist(updated.map((m) => m.id));
            window.dispatchEvent(new Event("watchlist_updated"));
        } catch (err) {
            console.error("Failed to update watchlist:", err);
        }
    };

    useEffect(() => {
        window.addEventListener("storage", syncWatchlist);
        window.addEventListener("watchlist_updated", syncWatchlist);
        return () => {
            window.removeEventListener("storage", syncWatchlist);
            window.removeEventListener("watchlist_updated", syncWatchlist);
        };
    }, []);

    useEffect(() => {
        getTrendingMovies();
        getUpcomingMovies();
    }, []);

    const openTrailer = async (movie, e) => {
        if (e) e.stopPropagation();
        if (movie.trailer_key) {
            setActiveTrailerKey(movie.trailer_key);
            setActiveTrailerTitle(movie.title);
            return;
        }
        try {
            const backendUrl = import.meta.env.VITE_BACKEND_URL || "http://localhost:4400";
            const res = await fetch(`${backendUrl}/movie/${movie.id}`, { credentials: "include" });
            if (res.ok) {
                const data = await res.json();
                const videos = data.data?.videos?.results || [];
                const official = videos.find(
                    (v) => v.site === "YouTube" && (v.type === "Trailer" || v.type === "Teaser")
                );
                if (official?.key) {
                    setActiveTrailerKey(official.key);
                    setActiveTrailerTitle(movie.title);
                    return;
                }
            }
        } catch (err) {
            console.error("Trailer fetch error:", err);
        }
        setActiveTrailerKey(null);
        setActiveTrailerTitle(movie.title);
    };

    const closeTrailer = () => {
        setActiveTrailerKey(null);
        setActiveTrailerTitle("");
    };

    const toggleHeroAutoplay = () => {
        if (!heroSwiperRef.current) return;
        if (isHeroPaused) {
            heroSwiperRef.current.autoplay?.start();
            setIsHeroPaused(false);
        } else {
            heroSwiperRef.current.autoplay?.stop();
            setIsHeroPaused(true);
        }
    };

    const selectedGenreName = GENRE_CATEGORIES.find((g) => g.id === selectedGenre)?.name;
    const filteredTrending = trendingMovies.filter((movie) => {
        if (selectedGenre === "all") return true;
        if (movie.genre_ids && Array.isArray(movie.genre_ids)) {
            if (movie.genre_ids.includes(Number(selectedGenre))) return true;
        }
        const target = GENRE_CATEGORIES.find((g) => g.id === selectedGenre);
        if (target && movie.genre_name) {
            return movie.genre_name.toLowerCase().includes(target.name.toLowerCase());
        }
        return false;
    });

    const displayedTrending = filteredTrending.slice(0, 8);
    const spotlightMovies = movies.slice(0, 3);
    const displayedUpcoming = upcomingMovies.slice(0, 8);

    if (state === "loading") {
        return <LoadingScreen message="Loading box office forecasts..." subtext="Calibrating live theatrical index" />;
    }

    if (state === "error") {
        return (
            <div className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center p-6">
                <div className="w-full max-w-lg rounded-[16px] bg-surface-card border border-hairline p-8 text-center space-y-5">
                    <span className="material-symbols-outlined text-3xl text-ink-muted">cloud_off</span>
                    <div className="space-y-2">
                        <h2 className="type-heading-sm text-ink">Unable to fetch film index</h2>
                        <p className="type-body-sm text-ink-muted max-w-md mx-auto">
                            Could not retrieve live cinema forecasts from the server. Please check your connection and try again.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setState("loading");
                            getTrendingMovies();
                            getUpcomingMovies();
                        }}
                        className="btn-primary"
                    >
                        Try again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-canvas text-ink">
            {/* 1. HERO STATEMENT (Sans-bold lead flowing into Serif sentence) */}
            <section className="editorial-container pt-12 pb-12 md:pt-20 md:pb-16">
                <h1 className="type-statement max-w-4xl text-ink">
                    <span className="type-statement-sans">Film research and forecasts </span>
                    <span className="type-statement-serif">
                        that put box office clarity, audience sentiment, and theatrical timing at the center.
                    </span>
                </h1>
            </section>

            {/* 2. MEDIA HERO (Full-width dark band with display-serif title & light/graphite controls) */}
            <section className="relative w-full bg-surface-dark text-on-primary overflow-hidden">
                <Swiper
                    modules={[Autoplay, EffectFade]}
                    effect="fade"
                    speed={700}
                    autoplay={{
                        delay: 6500,
                        disableOnInteraction: false,
                    }}
                    loop={movies.length > 1}
                    onSwiper={(swiper) => {
                        heroSwiperRef.current = swiper;
                    }}
                    onSlideChange={(swiper) => {
                        setActiveSlideIndex(swiper.realIndex);
                    }}
                    className="w-full h-[68vh] min-h-[480px] max-h-[680px]"
                >
                    {movies.map((movie) => {
                        const backdrop = getImageUrl(movie.backdrop_path, "original");
                        const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : "8.5";
                        const year = movie.release_date ? movie.release_date.split("-")[0] : "2025";
                        const genre =
                            movie.genre_name ||
                            GENRE_CATEGORIES.find((g) => g.id === String(movie.genre_ids?.[0]))?.name ||
                            "Cinema";
                        const isSaved = watchlist.includes(movie.id);

                        return (
                            <SwiperSlide key={movie.id} className="relative w-full h-full bg-surface-dark">
                                <div
                                    className="absolute inset-0 w-full h-full bg-cover bg-center opacity-50"
                                    style={{ backgroundImage: `url('${backdrop}')` }}
                                />
                                <div className="absolute inset-0 bg-gradient-to-t from-surface-dark via-surface-dark/55 to-surface-dark/30" />

                                <div className="relative z-10 editorial-container h-full flex flex-col justify-end pb-14 md:pb-16">
                                    <div className="max-w-3xl space-y-5">
                                        <div className="flex flex-wrap items-center gap-3">
                                            <span className="type-mono-xs text-ink-faint">
                                                FEATURED RELEASE · {genre.toUpperCase()} · {year}
                                            </span>
                                            <span className="type-mono-xs text-on-primary/80">
                                                RATING {rating}
                                            </span>
                                        </div>

                                        <h2 className="type-display-serif text-on-primary">
                                            {movie.title}
                                        </h2>

                                        <p className="type-lead-serif text-on-primary/85 line-clamp-2 max-w-2xl">
                                            {movie.overview}
                                        </p>

                                        <div className="flex flex-wrap items-center gap-3 pt-2">
                                            <button
                                                type="button"
                                                onClick={() => navigate(`/movie/${movie.id}`)}
                                                className="btn-light"
                                            >
                                                Read forecast
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => openTrailer(movie, e)}
                                                className="btn-graphite"
                                            >
                                                Watch trailer
                                            </button>
                                            <button
                                                type="button"
                                                onClick={(e) => toggleWatchlist(movie, e)}
                                                className="btn-graphite"
                                            >
                                                {isSaved ? "In watchlist" : "Save to watchlist"}
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </SwiperSlide>
                        );
                    })}
                </Swiper>

                {/* Bottom-right media controls + 01 / 08 counter */}
                <div className="absolute bottom-4 right-4 md:bottom-6 md:right-8 z-20 flex items-center gap-2">
                    <span className="type-mono-xs text-ink-faint mr-2">
                        {String(activeSlideIndex + 1).padStart(2, "0")} / {String(movies.length).padStart(2, "0")}
                    </span>
                    <button
                        type="button"
                        onClick={() => heroSwiperRef.current?.slidePrev()}
                        aria-label="Previous featured film"
                        className="btn-media-control"
                    >
                        <span className="material-symbols-outlined text-[18px]">chevron_left</span>
                    </button>
                    <button
                        type="button"
                        onClick={toggleHeroAutoplay}
                        aria-label={isHeroPaused ? "Play carousel" : "Pause carousel"}
                        className="btn-media-control"
                    >
                        <span className="material-symbols-outlined text-[18px]">
                            {isHeroPaused ? "play_arrow" : "pause"}
                        </span>
                    </button>
                    <button
                        type="button"
                        onClick={() => heroSwiperRef.current?.slideNext()}
                        aria-label="Next featured film"
                        className="btn-media-control"
                    >
                        <span className="material-symbols-outlined text-[18px]">chevron_right</span>
                    </button>
                </div>
            </section>

            {/* 3. ANNOUNCEMENT CARDS (Top 3 Spotlight Forecast Briefs) */}
            <section className="editorial-container py-16 md:py-24">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {spotlightMovies.map((movie) => {
                        const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : "8.5";
                        const hype = movie.hype_score || `${Math.min(99, Math.round((movie.vote_average || 8) * 10 + 4))}%`;
                        const year = movie.release_date ? movie.release_date.split("-")[0] : "2025";
                        const genre = movie.genre_name || "Cinema";

                        return (
                            <article
                                key={movie.id}
                                className="flex flex-col justify-between rounded-[16px] bg-surface-card p-8"
                            >
                                <div className="space-y-4">
                                    <div className="flex items-center gap-2.5">
                                        <span className="btn-related" aria-hidden="true">···</span>
                                        <span className="type-caption text-ink-muted">
                                            {genre} · {year}
                                        </span>
                                    </div>

                                    <h3 className="type-heading-sm text-ink">
                                        {movie.title}
                                    </h3>

                                    <p className="type-body-sm text-ink-muted line-clamp-3">
                                        {movie.overview}
                                    </p>
                                </div>

                                <div className="mt-8">
                                    <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                        <span className="text-ink-muted">Forecast Index</span>
                                        <span className="font-mono text-[13px] text-ink">{hype}</span>
                                    </div>
                                    <div className="border-t border-hairline h-[51px] flex items-center justify-between px-0.5 type-body">
                                        <span className="text-ink-muted">Audience Score</span>
                                        <span className="font-mono text-[13px] text-ink">{rating} / 10</span>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => navigate(`/movie/${movie.id}`)}
                                        className="btn-wide mt-3"
                                    >
                                        <span>Read forecast</span>
                                        <span>→</span>
                                    </button>
                                </div>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* 4. TRENDING FILMS (section-count-bar + 4-column article-grid-card) */}
            <section className="editorial-container pb-20 md:pb-24">
                <div className="flex flex-col gap-5 pb-6 border-b border-hairline">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="type-label-mono">
                            <span className="text-ink">{displayedTrending.length}</span>{" "}
                            <span className="text-ink-subtle">TRENDING FILMS</span>
                        </div>
                        <button
                            type="button"
                            onClick={() => navigate("/trending")}
                            className="btn-small"
                        >
                            <span>View all</span>
                            <span>→</span>
                        </button>
                    </div>

                    {/* Genre filter pills */}
                    <div className="flex flex-wrap items-center gap-1.5">
                        {GENRE_CATEGORIES.map((genre) => (
                            <button
                                key={genre.id}
                                type="button"
                                onClick={() => setSelectedGenre(genre.id)}
                                className={selectedGenre === genre.id ? "nav-pill-active" : "nav-pill"}
                            >
                                {genre.name}
                            </button>
                        ))}
                    </div>
                </div>

                {displayedTrending.length === 0 && (
                    <p className="type-body-sm text-ink-muted py-16 text-center">
                        No {selectedGenreName} films are trending right now.{" "}
                        <button
                            type="button"
                            onClick={() => navigate(`/genre/${selectedGenre}?name=${encodeURIComponent(selectedGenreName)}`)}
                            className="text-ink font-semibold underline underline-offset-2 cursor-pointer"
                        >
                            Browse all {selectedGenreName}
                        </button>
                    </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 pt-8">
                    {displayedTrending.map((movie) => {
                        const posterUrl = getImageUrl(movie.poster_path, "w500");
                        const rating = movie.vote_average ? Number(movie.vote_average).toFixed(1) : "8.5";
                        const year = movie.release_date ? movie.release_date.split("-")[0] : "2025";
                        const isSaved = watchlist.includes(movie.id);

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
                                            {year} · {rating}★
                                        </span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => toggleWatchlist(movie, e)}
                                        aria-label={isSaved ? "Remove from watchlist" : "Add to watchlist"}
                                        title={isSaved ? "Saved in watchlist" : "Save to watchlist"}
                                        className="btn-icon"
                                    >
                                        <span className="material-symbols-outlined text-[15px]">
                                            {isSaved ? "bookmark_added" : "bookmark_add"}
                                        </span>
                                    </button>
                                </div>

                                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] bg-surface-card">
                                    <img
                                        src={posterUrl}
                                        alt={movie.title}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                    />
                                </div>

                                <h3 className="type-title-sm text-ink group-hover:text-ink-muted transition-colors">
                                    {movie.title}
                                </h3>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* 5. UPCOMING RELEASES (section-count-bar + 4-column grid) */}
            <section className="editorial-container pb-20 md:pb-24">
                <div className="flex flex-wrap items-center justify-between gap-4 py-6 border-y border-hairline">
                    <div className="type-label-mono">
                        <span className="text-ink">{displayedUpcoming.length}</span>{" "}
                        <span className="text-ink-subtle">UPCOMING RELEASES</span>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate("/upcoming")}
                        className="btn-small"
                    >
                        <span>Premiere calendar</span>
                        <span>→</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-12 pt-8">
                    {displayedUpcoming.map((movie, idx) => {
                        const posterUrl = getImageUrl(movie.poster_path, "w500");
                        const releaseDate = movie.release_date || "Coming Soon";
                        const isSaved = watchlist.includes(movie.id);

                        return (
                            <article
                                key={movie.id}
                                onClick={() => navigate(`/movie/${movie.id}`)}
                                className="group cursor-pointer flex flex-col gap-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        {idx === 0 ? (
                                            <span className="badge-new">NEW</span>
                                        ) : (
                                            <span className="btn-related" aria-hidden="true">···</span>
                                        )}
                                        <span className="type-caption text-ink-muted">{releaseDate}</span>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={(e) => toggleWatchlist(movie, e)}
                                        aria-label={isSaved ? "Remove from watchlist" : "Add to watchlist"}
                                        className="btn-icon"
                                    >
                                        <span className="material-symbols-outlined text-[15px]">
                                            {isSaved ? "bookmark_added" : "bookmark_add"}
                                        </span>
                                    </button>
                                </div>

                                <div className="relative aspect-[2/3] w-full overflow-hidden rounded-[4px] bg-surface-card">
                                    <img
                                        src={posterUrl}
                                        alt={movie.title}
                                        loading="lazy"
                                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                                    />
                                </div>

                                <h3 className="type-title-sm text-ink group-hover:text-ink-muted transition-colors">
                                    {movie.title}
                                </h3>
                            </article>
                        );
                    })}
                </div>
            </section>

            {/* 6. EXPLORE WORK ACROSS GENRES (team-card hairline-ruled grid) */}
            <section className="editorial-container pb-20 md:pb-24">
                <h2 className="type-heading-xl text-ink mb-10">
                    Explore work across genres
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {EXPLORE_GENRES.map((genre) => (
                        <button
                            key={genre.id}
                            type="button"
                            onClick={() => navigate(`/genre/${genre.id}?name=${encodeURIComponent(genre.name)}`)}
                            className="group text-left border-t border-hairline pt-6 flex flex-col gap-3 cursor-pointer"
                        >
                            <div className="flex items-center justify-between">
                                <h3 className="type-heading-sm text-ink group-hover:text-ink-muted transition-colors">
                                    {genre.name}
                                </h3>
                                <span className="type-mono-xs text-ink-subtle">{genre.count}</span>
                            </div>
                            <p className="type-body-sm text-ink-muted">{genre.desc}</p>
                        </button>
                    ))}
                </div>
            </section>

            {/* 7. EDITORIAL NOTES (testimonial-card on surface-card) */}
            <section className="editorial-container pb-24">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {EDITORIAL_NOTES.map((note) => (
                        <blockquote
                            key={note.source}
                            className="flex flex-col justify-between rounded-[12px] bg-surface-card p-8"
                        >
                            <div>
                                <div className="pb-4 mb-6 border-b border-hairline type-mono-xs text-ink-muted">
                                    {note.source}
                                </div>
                                <p className="type-body-serif text-ink">
                                    “{note.quote}”
                                </p>
                            </div>
                            <footer className="mt-8 pt-4 border-t border-hairline">
                                <div className="type-caption-strong text-ink">{note.author}</div>
                                <div className="type-caption text-ink-muted">{note.role}</div>
                            </footer>
                        </blockquote>
                    ))}
                </div>
            </section>

            {/* 8. TRAILER MODAL */}
            {activeTrailerTitle && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/80 p-4 animate-fadeIn"
                    onClick={closeTrailer}
                >
                    <div
                        className="w-full max-w-4xl bg-canvas rounded-[16px] border border-hairline overflow-hidden"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between px-6 py-4 border-b border-hairline">
                            <h3 className="type-title-sm text-ink">
                                {activeTrailerTitle} — Official Trailer
                            </h3>
                            <button
                                type="button"
                                onClick={closeTrailer}
                                aria-label="Close trailer"
                                className="btn-icon"
                            >
                                <span className="material-symbols-outlined text-[16px]">close</span>
                            </button>
                        </div>
                        <div className="aspect-video w-full bg-surface-dark">
                            {activeTrailerKey ? (
                                <iframe
                                    className="w-full h-full"
                                    src={`https://www.youtube.com/embed/${activeTrailerKey}?autoplay=1`}
                                    title={`${activeTrailerTitle} Trailer`}
                                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                    allowFullScreen
                                />
                            ) : (
                                <p className="flex h-full items-center justify-center p-8 text-center type-body-sm text-on-primary/80">
                                    No trailer available for this film.
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Home;
