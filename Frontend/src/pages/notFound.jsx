import { Link, useLocation } from "react-router-dom";

export default function NotFound() {
    const location = useLocation();

    return (
        <div className="not-found-page">
            <div className="archive-stage">
                <div className="archive-header">
                    <span>MVF ARCHIVE RECORD</span>
                    <span>STATUS 404 · REEL NOT FOUND</span>
                </div>

                <div className="archive-layout">
                    <div className="archive-copy">
                        <p className="archive-kicker">INDEX ERROR 404</p>
                        <h1 className="archive-title">
                            Missing <span>reel.</span>
                        </h1>
                        <p className="archive-description">
                            This page is not in our archive. The link may be outdated, or the film record has moved.
                        </p>
                        <div className="archive-actions">
                            <Link to="/" className="btn-primary">
                                Back to home
                            </Link>
                            <Link to="/trending" className="btn-secondary">
                                Browse trending
                            </Link>
                        </div>
                    </div>

                    <div className="archive-poster" aria-hidden="true">
                        <div className="archive-poster-header">
                            <span>MOVIEFORECASTS</span>
                            <span>REF · 404</span>
                        </div>
                        <div className="archive-poster-title">
                            <span>ARCHIVE</span>
                            <strong>404</strong>
                        </div>
                        <div className="archive-poster-rule" />
                        <div className="archive-poster-frame">
                            <span className="archive-poster-frame-corner archive-poster-frame-corner-top" />
                            <span className="archive-poster-frame-corner archive-poster-frame-corner-bottom" />
                            <span className="archive-poster-frame-mark">NO RECORD FOUND</span>
                        </div>
                        <div className="archive-poster-caption">
                            <span>THEATRICAL INDEX</span>
                            <span>UNCATALOGUED</span>
                        </div>
                        <div className="archive-poster-footer">
                            <span>PATH</span>
                            <code>{location.pathname}</code>
                        </div>
                    </div>
                </div>

                <div className="archive-index-note">
                    <span className="archive-index-line" />
                    <span>REQUESTED ROUTE</span>
                    <code>{location.pathname}</code>
                </div>
            </div>
        </div>
    );
}
