import React from 'react';
import { useLocation } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

const Layout = ({ children }) => {
    const location = useLocation();
    const isLeaderboardPage =
        location.pathname === '/leaderboard' ||
        /^\/events\/[^/]+\/leaderboard\/?$/i.test(location.pathname);

    return (
        <div className="min-h-screen flex flex-col font-body transition-colors duration-300 relative">
            {/* Background Layer (Solid Color) */}
            <div className="fixed inset-0 bg-white dark:bg-slate-950 -z-20 transition-colors duration-300"></div>

            <Navbar />
            <main className={isLeaderboardPage ? 'flex-grow' : 'flex-grow pt-20'}>
                {children}
            </main>
            {!isLeaderboardPage && <Footer />}
        </div>
    );
};

export default Layout;
