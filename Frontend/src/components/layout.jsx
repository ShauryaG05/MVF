import Header from "./header";
import Footer from "./footer";
import { Outlet } from "react-router-dom";

function Layout({ children }) {
    return (
        <div className="flex min-h-screen flex-col bg-canvas text-ink font-sans antialiased selection:bg-surface-strong selection:text-ink">
            <Header />
            <main className="grow">
                {children || <Outlet />}
            </main>
            <Footer />
        </div>
    );
}

export default Layout;
