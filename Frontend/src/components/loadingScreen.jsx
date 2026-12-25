import React, { useState, useEffect } from "react";

const DEFAULT_STAGES = [
    "Fetching cast & metadata",
    "Reading opening weekend data",
    "Computing box office multipliers",
    "Scoring the Hype Index",
    "Loading trailers & backdrops",
];

function LoadingScreen({
    message = "Loading box office forecasts",
    subtext = "Calibrating real-time theatrical data",
    showSkeleton = true,
    progress,
    stages = DEFAULT_STAGES,
}) {
    const controlled = typeof progress === "number";
    const [sim, setSim] = useState(12);

    useEffect(() => {
        if (controlled) return;
        const id = setInterval(() => setSim((p) => p + (94 - p) * 0.06), 250);
        return () => clearInterval(id);
    }, [controlled]);

    const value = Math.min(100, Math.max(0, controlled ? progress : sim));
    const band = 100 / stages.length;
    const stageIdx = Math.min(stages.length - 1, Math.floor(value / band));

    return (
        <div
            role="status"
            aria-live="polite"
            aria-busy="true"
            className="flex min-h-[72vh] w-full select-none items-center justify-center bg-canvas px-4 py-12 text-ink antialiased"
        >
            <div className="w-full max-w-md space-y-6">
                <div className="rounded-[16px] bg-surface-card border border-hairline p-8 space-y-6">
                    <div className="flex items-center justify-between">
                        <span className="type-mono-xs text-ink-muted">MVF INDEX</span>
                        <span className="font-mono text-[12px] text-ink tabular-nums">
                            {Math.round(value)}%
                        </span>
                    </div>

                    <div className="space-y-1.5">
                        <h2 className="type-heading-sm text-ink">{message}</h2>
                        <p className="type-body-sm text-ink-muted">{subtext}</p>
                    </div>

                    {/* Segmented progress bar */}
                    <div className="flex w-full gap-1.5">
                        {stages.map((_, i) => {
                            const fill = Math.min(1, Math.max(0, (value - i * band) / band));
                            return (
                                <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-surface-strong">
                                    <div
                                        className="h-full origin-left rounded-full bg-primary transition-transform duration-500 ease-out"
                                        style={{ transform: `scaleX(${fill})` }}
                                    />
                                </div>
                            );
                        })}
                    </div>

                    <div className="flex items-center justify-between gap-4 pt-2 border-t border-hairline">
                        <span className="type-caption text-ink-muted truncate">
                            {stages[stageIdx]}
                        </span>
                        <span className="type-mono-xs text-ink-subtle tabular-nums">
                            0{stageIdx + 1} / 0{stages.length}
                        </span>
                    </div>
                </div>

                {showSkeleton && (
                    <div className="grid grid-cols-3 gap-3" aria-hidden="true">
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className="aspect-[2/3] rounded-[4px] bg-surface-card border border-hairline animate-pulse"
                            />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default LoadingScreen;
