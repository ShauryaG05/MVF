import React from "react";
import { Link } from "react-router-dom";

/**
 * Editorial MVF Brand Mark
 * Uses ivory/ink tones with zero chromatic clutter.
 */
export function LogoIcon({
    className = "w-7 h-7",
    rounded = "rounded-[6px]",
    variant = "light",
}) {
    const isDark = variant === "dark";
    return (
        <div
            className={`relative flex items-center justify-center select-none shrink-0 font-mono text-[10px] font-medium tracking-tighter ${
                isDark
                    ? "bg-on-primary text-ink"
                    : "bg-primary text-on-primary"
            } ${rounded} ${className}`}
        >
            MVF
        </div>
    );
}

export default function Logo({
    to = "/",
    showText = true,
    subtitle = "",
    size = "md",
    variant = "light",
    className = "",
    asLink = true,
}) {
    const isDark = variant === "dark";
    const sizeClasses = {
        sm: { icon: "w-6 h-6", title: "text-[13px]", sub: "text-[10px]" },
        md: { icon: "w-7 h-7", title: "text-[15px]", sub: "text-[11px]" },
        lg: { icon: "w-8 h-8", title: "text-[17px]", sub: "text-[11px]" },
        xl: { icon: "w-10 h-10", title: "text-[20px]", sub: "text-[12px]" },
    };

    const currentSize = sizeClasses[size] || sizeClasses.md;

    const content = (
        <div className={`inline-flex items-center gap-2.5 group shrink-0 ${className}`}>
            <LogoIcon className={currentSize.icon} variant={variant} />
            {showText && (
                <div className="flex flex-col text-left">
                    <span
                        className={`font-sans font-bold uppercase tracking-[0.12em] leading-none ${currentSize.title} ${
                            isDark ? "text-on-primary" : "text-ink"
                        }`}
                    >
                        MovieForecasts
                    </span>
                    {subtitle && (
                        <span
                            className={`font-mono uppercase tracking-[0.14em] mt-1 ${currentSize.sub} ${
                                isDark ? "text-ink-subtle" : "text-ink-muted"
                            }`}
                        >
                            {subtitle}
                        </span>
                    )}
                </div>
            )}
        </div>
    );

    if (!asLink) return content;

    return (
        <Link to={to} className="inline-flex items-center">
            {content}
        </Link>
    );
}
