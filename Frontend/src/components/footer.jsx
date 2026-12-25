import { useState } from "react";
import { Link } from "react-router-dom";
import Logo from "./Logo";

const FOOTER_SECTIONS = [
    {
        title: "Explore",
        links: [
            { label: "Home Spotlight", to: "/" },
            { label: "Trending Box Office", to: "/trending" },
            { label: "Premiere Calendar", to: "/upcoming" },
            { label: "Search Archive", to: "/search?q=cinema" },
        ],
    },
    {
        title: "Genres",
        links: [
            { label: "Science Fiction", to: "/genre/878?name=Sci-Fi" },
            { label: "Drama", to: "/genre/18?name=Drama" },
            { label: "Thriller", to: "/genre/53?name=Thriller" },
            { label: "Action", to: "/genre/28?name=Action" },
        ],
    },
    {
        title: "Methodology",
        links: [
            { label: "Forecasting Index", to: "/trending" },
            { label: "Release Tracking", to: "/upcoming" },
            { label: "Editorial Reviews", to: "/" },
        ],
    },
    {
        title: "Account",
        links: [
            { label: "Sign In", to: "/auth/login" },
            { label: "Create Account", to: "/auth/signup" },
        ],
    },
    {
        title: "Terms and policies",
        links: [
            { label: "Privacy Policy", to: "/" },
            { label: "Terms of Service", to: "/" },
        ],
    },
];

function Footer() {
    const [openSection, setOpenSection] = useState(null);

    const toggleSection = (title) => {
        setOpenSection((prev) => (prev === title ? null : title));
    };

    return (
        <footer className="bg-surface-dark text-ink-subtle w-full py-16 md:py-24 mt-auto">
            <div className="editorial-container">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 pb-16">
                    {/* Left column: Brand & Mission */}
                    <div className="lg:col-span-5 flex flex-col justify-between gap-8">
                        <div className="space-y-5">
                            <Logo size="md" variant="dark" />
                            <p className="font-serif text-[17px] leading-[25.5px] text-on-primary max-w-md">
                                Film intelligence and box office forecasting that put editorial clarity at the center.
                            </p>
                            <p className="type-caption text-ink-subtle max-w-md">
                                Real-time theatrical tracking, curated critiques, and audience sentiment analysis.
                            </p>
                        </div>

                        <div className="flex items-center gap-2.5">
                            <span className="h-1.5 w-1.5 rounded-full bg-on-primary" />
                            <span className="type-mono-xs text-ink-faint">
                                Systems Operational • Live TMDB Sync
                            </span>
                        </div>
                    </div>

                    {/* Right column: Accordion rows (52px tall, 1px hairline-dark top rule) */}
                    <div className="lg:col-span-7 border-b border-hairline-dark">
                        {FOOTER_SECTIONS.map((section) => {
                            const isOpen = openSection === section.title;
                            return (
                                <div key={section.title} className="border-t border-hairline-dark">
                                    <button
                                        type="button"
                                        onClick={() => toggleSection(section.title)}
                                        aria-expanded={isOpen}
                                        className="flex h-[52px] w-full items-center justify-between py-3 text-left text-[17px] text-ink-subtle hover:text-on-primary transition-colors cursor-pointer"
                                    >
                                        <span>{section.title}</span>
                                        <span
                                            className={`material-symbols-outlined text-[18px] transition-transform duration-200 ${
                                                isOpen ? "rotate-180 text-on-primary" : ""
                                            }`}
                                        >
                                            expand_more
                                        </span>
                                    </button>

                                    {isOpen && (
                                        <ul className="pb-4 pt-1 flex flex-wrap gap-x-6 gap-y-2">
                                            {section.links.map((item) => (
                                                <li key={item.label}>
                                                    <Link
                                                        to={item.to}
                                                        className="type-caption text-on-primary/80 hover:text-on-primary transition-colors"
                                                    >
                                                        {item.label}
                                                    </Link>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>

                {/* Bottom bar */}
                <div className="pt-8 border-t border-hairline-dark flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-6">
                        <span className="type-micro text-ink-subtle">
                            © {new Date().getFullYear()} MovieForecasts (MVF). All rights reserved.
                        </span>
                    </div>
                    <span className="type-mono-xs text-ink-faint">
                        EDITORIAL FILM RESEARCH ARCHIVE
                    </span>
                </div>
            </div>
        </footer>
    );
}

export default Footer;
