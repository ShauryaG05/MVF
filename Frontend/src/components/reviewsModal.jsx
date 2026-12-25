function ReviewsModal({ isOpen, onClose }) {
  if (!isOpen) return null;

  const reviews = [
    {
      id: 1,
      movieTitle: "Neon Horizon",
      reviewer: "Elena Rostova",
      role: "Senior Film Critic",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=120&q=80",
      rating: "4.9",
      date: "August 14, 2026",
      quote: "A staggering work of modern sci-fi noir. The atmospheric world-building and measured pacing set a new benchmark for visual storytelling.",
    },
    {
      id: 2,
      movieTitle: "Midnight Broadcast",
      reviewer: "Marcus Vance",
      role: "Editorial Director",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=120&q=80",
      rating: "4.8",
      date: "August 10, 2026",
      quote: "Restrained performances paired with immaculate monochrome cinematography. The tension built through sound design alone is remarkable.",
    },
    {
      id: 3,
      movieTitle: "The Crimson Void",
      reviewer: "Sophia Chen",
      role: "Feature Contributor",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=120&q=80",
      rating: "4.7",
      date: "August 02, 2026",
      quote: "Unforgiving psychological drama that lingers long after the credits roll. Minimalist framing executed with complete precision.",
    },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-surface-dark/65 p-4 animate-fadeIn"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-canvas border border-hairline rounded-[16px] p-6 sm:p-8 flex flex-col max-h-[85vh] relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline pb-4 mb-6">
          <div>
            <span className="type-mono-xs text-ink-muted">EDITORIAL DISPATCH</span>
            <h2 className="type-heading-sm text-ink mt-0.5">Cinéaste Reviews</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close reviews"
            className="btn-icon"
          >
            <span className="material-symbols-outlined text-[16px]">close</span>
          </button>
        </div>

        {/* List of Reviews */}
        <div className="flex-1 overflow-y-auto space-y-4 pr-1 hide-scrollbar">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="p-6 rounded-[12px] bg-surface-card border border-hairline space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <img
                    src={rev.avatar}
                    alt={rev.reviewer}
                    className="w-9 h-9 rounded-full object-cover border border-hairline"
                  />
                  <div>
                    <h4 className="type-caption-strong text-ink">{rev.reviewer}</h4>
                    <p className="type-caption text-ink-muted">{rev.role}</p>
                  </div>
                </div>
                <span className="font-mono text-[11px] px-2.5 py-1 rounded-[4px] bg-surface-strong text-charcoal border border-hairline">
                  {rev.rating} / 5.0
                </span>
              </div>

              <div className="pt-2 border-t border-hairline">
                <span className="type-mono-xs text-ink-muted">{rev.movieTitle}</span>
                <p className="type-body-serif text-ink mt-1.5">
                  “{rev.quote}”
                </p>
              </div>

              <div className="type-caption text-ink-subtle text-right">{rev.date}</div>
            </article>
          ))}
        </div>

        {/* Footer */}
        <div className="pt-4 border-t border-hairline mt-4 flex justify-end">
          <button type="button" onClick={onClose} className="btn-secondary">
            Close reviews
          </button>
        </div>
      </div>
    </div>
  );
}

export default ReviewsModal;
