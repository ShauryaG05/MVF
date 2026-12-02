import React, { useState, useEffect } from "react";

const DEFAULT_STAGES = [
    "Fetching cast & metadata",
    "Reading opening weekend data",
    "Computing box office multipliers",
    "Scoring the Hype Index",
    "Loading trailers & backdrops",
];

const TICKS = Array.from({ length: 60 }, (_, i) => i);

// Scoped CSS: keyframes + reduced-motion. Compositor-only properties (transform, opacity, filter).
const CSS = `
@keyframes mvf-sweep { to { transform: rotate(360deg); } }
@keyframes mvf-in {
  from { opacity: 0; transform: translateY(6px); filter: blur(4px); }
  to   { opacity: 1; transform: translateY(0);   filter: blur(0); }
}
@keyframes mvf-shim { to { transform: translateX(100%); } }

.mvf-sweep { animation: mvf-sweep 1.6s linear infinite; }
.mvf-in    { animation: mvf-in 500ms cubic-bezier(0.2, 0, 0, 1) both; }
.mvf-shim  { position: relative; overflow: hidden; }
.mvf-shim::after {
  content: ""; position: absolute; inset: 0;
  transform: translateX(-100%);
  background: linear-gradient(90deg, transparent, rgba(255,255,255,0.05), transparent);
  animation: mvf-shim 1.8s ease-in-out infinite;
}
@media (prefers-reduced-motion: reduce) {
  .mvf-sweep, .mvf-in, .mvf-shim::after { animation: none; }
}
`;

/**
 * Film-leader countdown loader.
 * Props:
 *  - progress: optional 0-100. If given, UI is controlled by real progress.
 *              If omitted, progress eases toward ~94% and never fakes completion.
 *  - stages:   optional array of status strings, one per progress band.
 */
function LeaderDial({ value }) {
    return (
        <div className="relative size-36">
            {/* Sweeping wedge, clipped to a circle */}
            <div className="absolute inset-[6%] overflow-hidden rounded-full">
                <div
                    className="mvf-sweep size-full"
                    style={{
                        background:
                            "conic-gradient(from 0deg, rgba(251,191,36,0) 0deg, rgba(251,191,36,0) 210deg, rgba(251,191,36,0.22) 355deg, rgba(251,191,36,0.85) 360deg)",
                    }}
                />
            </div>

            {/* Reticle: ticks, inner ring, crosshair */}
            <svg viewBox="0 0 120 120" className="absolute inset-0 size-full" aria-hidden="true">
                {TICKS.map((i) => {
                    const major = i % 5 === 0;
                    return (
                        <line
                            key={i}
                            x1="60"
                            y1="3"
                            x2="60"
                            y2={major ? 11 : 8}
                            transform={`rotate(${i * 6} 60 60)`}
                            stroke="currentColor"
                            strokeWidth={major ? 1.25 : 0.75}
                            className={major ? "text-white/45" : "text-white/15"}
                        />
                    );
                })}
                <circle cx="60" cy="60" r="46" fill="none" stroke="currentColor" strokeWidth="1" className="text-white/10" />
                <line x1="60" y1="14" x2="60" y2="106" stroke="currentColor" strokeWidth="0.75" className="text-white/10" />
                <line x1="14" y1="60" x2="106" y2="60" stroke="currentColor" strokeWidth="0.75" className="text-white/10" />
            </svg>

            {/* Center disc covers the wedge's pointy end and holds the number */}
            <div className="absolute inset-[26%] flex items-center justify-center rounded-full bg-[#0b0b0c] shadow-[0_0_0_1px_rgba(255,255,255,0.08),0_8px_24px_-6px_rgba(0,0,0,0.8)]">
                <span className="flex items-baseline gap-0.5 font-semibold text-white tabular-nums">
                    <span className="text-[28px] leading-none">{Math.round(value)}</span>
                    <span className="text-[11px] text-white/40">%</span>
                </span>
            </div>
        </div>
    );
}

function LoadingScreen({
    message = "Loading box office forecasts",
    subtext = "Calibrating real-time theatrical data",
    showSkeleton = true,
    progress,
    stages = DEFAULT_STAGES,
}) {
    const controlled = typeof progress === "number";
    const [sim, setSim] = useState(8);

    useEffect(() => {
        if (controlled) return;
        // Ease toward 94. Slows down naturally, never reaches 100 on its own.
        const id = setInterval(() => setSim((p) => p + (94 - p) * 0.05), 250);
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
            className="flex min-h-[82vh] w-full select-none items-center justify-center bg-[#09090a] px-4 py-12 text-white antialiased"
        >
            <style>{CSS}</style>

            <div className="w-full max-w-sm">
                {/* Outer radius 20 = inner radius 12 + 8 padding */}
                <div className="rounded-[20px] bg-[#111113] p-2 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_2px_4px_rgba(0,0,0,0.4),0_24px_48px_-12px_rgba(0,0,0,0.7)]">
                    <div className="flex flex-col items-center rounded-xl bg-[#0b0b0c] px-6 pb-6 pt-7 shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
                        {/* 1. Dial */}
                        <div className="mvf-in" style={{ animationDelay: "0ms" }}>
                            <LeaderDial value={value} />
                        </div>

                        {/* 2. Title */}
                        <div className="mvf-in mt-6 text-center" style={{ animationDelay: "90ms" }}>
                            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-amber-400">
                                MVF Cinema
                            </p>
                            <h2 className="mt-1.5 text-balance text-lg font-semibold tracking-tight text-white">
                                {message}
                            </h2>
                            <p className="mt-1 text-pretty text-[13px] text-white/45">{subtext}</p>
                        </div>

                        {/* 3. Segmented progress, one segment per stage */}
                        <div className="mvf-in mt-6 flex w-full gap-1.5" style={{ animationDelay: "180ms" }}>
                            {stages.map((_, i) => {
                                const fill = Math.min(1, Math.max(0, (value - i * band) / band));
                                return (
                                    <div key={i} className="h-[3px] flex-1 overflow-hidden rounded-full bg-white/10">
                                        <div
                                            className="h-full origin-left rounded-full bg-amber-400 transition-transform duration-500 ease-out"
                                            style={{ transform: `scaleX(${fill})` }}
                                        />
                                    </div>
                                );
                            })}
                        </div>

                        {/* 4. Stage label (stacked cross-fade) + step count */}
                        <div className="mvf-in mt-3 flex w-full items-center justify-between gap-4" style={{ animationDelay: "270ms" }}>
                            <div className="relative h-5 flex-1 overflow-hidden text-[13px] text-white/70">
                                {stages.map((s, i) => {
                                    const state = i === stageIdx ? "active" : i < stageIdx ? "past" : "future";
                                    return (
                                        <span
                                            key={s}
                                            aria-hidden={state !== "active"}
                                            className={
                                                "absolute inset-0 truncate transition-[opacity,transform,filter] duration-300 ease-[cubic-bezier(0.2,0,0,1)] " +
                                                (state === "active"
                                                    ? "translate-y-0 opacity-100 blur-0"
                                                    : state === "past"
                                                      ? "-translate-y-1 opacity-0 blur-[2px]"
                                                      : "translate-y-1 opacity-0 blur-[2px]")
                                            }
                                        >
                                            {s}
                                        </span>
                                    );
                                })}
                            </div>
                            <span className="text-xs text-white/35 tabular-nums">
                                {stageIdx + 1}/{stages.length}
                            </span>
                        </div>
                    </div>
                </div>

                {/* Poster placeholders */}
                {showSkeleton && (
                    <div className="mvf-in mt-5 grid grid-cols-3 gap-3 opacity-60" style={{ animationDelay: "360ms" }} aria-hidden="true">
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="mvf-shim aspect-[2/3] rounded-xl bg-white/[0.04] shadow-[0_0_0_1px_rgba(255,255,255,0.04)]" />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default LoadingScreen;
