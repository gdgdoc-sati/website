import React from 'react';
import { matchPath, useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const KNOWN_ROUTES = [
    '/',
    '/events',
    '/events/:id',
    '/events/:id/leaderboard',
    '/projects',
    '/team',
    '/alumni',
    '/admin',
    '/about',
    '/gallery',
    '/contact',
    '/login',
    '/signup',
    '/profile',
    '/profile/:username',
    '/settings',
    '/notifications',
    '/privacy',
    '/terms',
    '/brand',
    '/leaderboard',
];

const Layout = ({ children }) => {
    const location = useLocation();
    const isLeaderboardPage =
        location.pathname === '/leaderboard' ||
        /^\/events\/[^/]+\/leaderboard\/?$/i.test(location.pathname);
    const isNotFoundPage = !KNOWN_ROUTES.some((pattern) =>
        matchPath(pattern, location.pathname)
    );
    const hideChromeSpacing = isLeaderboardPage || isNotFoundPage;

    return (
        <div className="min-h-screen flex flex-col font-body transition-colors duration-300 relative">
            {/* Background Layer (Solid Color) */}
            <div className="fixed inset-0 bg-white dark:bg-slate-950 -z-20 transition-colors duration-300"></div>

            <Navbar />
            <main className={hideChromeSpacing ? 'flex-grow' : 'flex-grow pt-20'}>
                {children}
            </main>
            {!hideChromeSpacing && <Footer />}
        </div>
    );
};

export default Layout;
