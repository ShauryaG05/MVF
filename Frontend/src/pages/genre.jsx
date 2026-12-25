import { useState, useEffect } from "react";
import { useParams, useSearchParams, useNavigate } from "react-router-dom";
import LoadingScreen from "../components/loadingScreen";

const GENRE_NAME_MAP = {
    878: "Sci-Fi",
    28: "Action",
    53: "Thriller",
    18: "Drama",
    27: "Horror",
    80: "Crime",
    16: "Animation",
    99: "Documentary",
    12: "Adventure",
    35: "Comedy",
    9648: "Mystery",
};

function Genre() {
    const { genreId } = useParams();
    const [searchParams] = useSearchParams();
    const rawGenreName = searchParams.get("name");
    const genreName = rawGenreName || GENRE_NAME_MAP[genreId] || "Curated Genre";
    const [movies, setMovies] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);
    const navigate = useNavigate();

    const fetchGenreMovies = async () => {
        setLoading(true);
        setError(false);
        try {
            const res = await fetch(`${import.meta.env.VITE_BACKEND_URL}/genre/${genreId}`, {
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
        fetchGenreMovies();
    }, [genreId]);

    if (loading) {
        return <LoadingScreen message={`Exploring ${genreName} archive...`} subtext={`Retrieving curated ${genreName} films`} />;
    }

    if (error) {
        return (
            <div className="min-h-[70vh] bg-canvas text-ink flex items-center justify-center p-6">
                <div className="w-full max-w-lg rounded-[16px] bg-surface-card border border-hairline p-8 text-center space-y-5">
                    <span className="material-symbols-outlined text-3xl text-ink-muted">cloud_off</span>
                    <div className="space-y-2">
                        <h2 className="type-heading-sm text-ink">Unable to fetch {genreName} cinema</h2>
                        <p className="type-body-sm text-ink-muted max-w-md mx-auto">
                            Could not retrieve the genre archive from the server. Please verify your connection or try again.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button type="button" onClick={fetchGenreMovies} className="btn-primary">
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
            <section className="editorial-container pt-12 pb-10 md:pt-16 md:pb-12">
                <h1 className="type-statement max-w-4xl text-ink">
                    <span className="type-statement-sans">{genreName} cinema </span>
                    <span className="type-statement-serif">
                        curated from theatrical archives, audience ratings, and forecast telemetry.
                    </span>
                </h1>
            </section>

            <section className="editorial-container">
                <div className="flex flex-wrap items-center justify-between gap-4 py-6 border-y border-hairline">
                    <div className="type-label-mono">
                        <span className="text-ink">{movies.length}</span>{" "}
                        <span className="text-ink-subtle">{genreName.toUpperCase()} TITLES</span>
                    </div>
                    <button type="button" onClick={() => navigate(-1)} className="btn-small">
                        <span>← Back</span>
                    </button>
                </div>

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
            </section>
        </div>
    );
}

export default Genre;
