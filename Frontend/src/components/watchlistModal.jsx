import { useNavigate } from "react-router-dom";

function WatchlistModal({ isOpen, onClose, watchlistMovies, onRemoveFromWatchlist }) {
  const navigate = useNavigate();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-surface-dark/60 transition-opacity duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-canvas border-l border-hairline h-full p-6 flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between border-b border-hairline pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="type-mono-xs text-ink-muted">ARCHIVE</span>
            <h2 className="type-heading-sm text-ink">Your Watchlist</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close watchlist"
            className="btn-icon"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* Watchlist Items */}
        <div className="flex-1 overflow-y-auto space-y-3 pr-1 hide-scrollbar">
          {watchlistMovies.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center text-ink-muted px-4">
              <span className="material-symbols-outlined text-4xl mb-3 text-ink-faint">bookmark_border</span>
              <p className="type-title-sm text-ink">Your watchlist is empty</p>
              <p className="type-caption text-ink-muted mt-1">
                Explore films and save titles to track them here.
              </p>
            </div>
          ) : (
            watchlistMovies.map((movie) => (
              <div
                key={movie.id}
                onClick={() => {
                  navigate(`/movie/${movie.id}`);
                  onClose();
                }}
                className="flex items-center gap-4 p-3 rounded-[12px] bg-surface-card border border-hairline hover:border-hairline-strong cursor-pointer transition-colors group"
              >
                <img
                  src={
                    movie.poster_path
                      ? movie.poster_path.startsWith("http")
                        ? movie.poster_path
                        : `https://image.tmdb.org/t/p/w200${movie.poster_path}`
                      : "https://images.unsplash.com/photo-1536440136628-849c177e76a1?auto=format&fit=crop&w=200&q=80"
                  }
                  alt={movie.title}
                  className="w-14 h-20 object-cover rounded-[4px] bg-surface-strong shrink-0"
                />
                <div className="flex-1 min-w-0">
                  <h3 className="type-title-sm text-ink truncate group-hover:text-ink-muted transition-colors">
                    {movie.title}
                  </h3>
                  <p className="type-caption text-ink-muted mt-0.5 truncate">
                    {movie.release_date ? movie.release_date.split("-")[0] : "2025"} · {movie.genre || "Cinema"}
                  </p>
                  <div className="mt-1.5 font-mono text-[11px] text-ink-muted">
                    SCORE {movie.vote_average ? Number(movie.vote_average).toFixed(1) : "8.5"}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onRemoveFromWatchlist(movie.id);
                  }}
                  className="btn-icon shrink-0"
                  title="Remove from watchlist"
                  aria-label={`Remove ${movie.title} from watchlist`}
                >
                  <span className="material-symbols-outlined text-[16px]">delete</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Footer info */}
        {watchlistMovies.length > 0 && (
          <div className="border-t border-hairline pt-4 mt-4 flex items-center justify-between">
            <span className="type-mono-xs text-ink-muted">
              {watchlistMovies.length} SAVED {watchlistMovies.length === 1 ? "FILM" : "FILMS"}
            </span>
            <button
              type="button"
              onClick={() => {
                navigate("/trending");
                onClose();
              }}
              className="btn-small"
            >
              <span>Browse more</span>
              <span>→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default WatchlistModal;
