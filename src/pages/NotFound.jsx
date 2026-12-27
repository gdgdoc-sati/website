import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaHome, FaEnvelope } from 'react-icons/fa';
import { usePageSEO } from '../hooks/usePageSEO';

const DESKTOP_VIDEO_URL =
    'https://res.cloudinary.com/lydk5lda/video/upload/v1797446813/404_page.mp4';
const MOBILE_VIDEO_URL =
    'https://res.cloudinary.com/lydk5lda/video/upload/v1797446889/404_page_phone.mp4';
const DESKTOP_LOOP_START = 5.04;
const MOBILE_LOOP_START = 4.21;

const NotFound = () => {
    const videoRef = useRef(null);
    const [isMobile, setIsMobile] = useState(() =>
        typeof window !== 'undefined'
            ? window.matchMedia('(max-width: 767px)').matches
            : false
    );

    usePageSEO({
        title: '404 - Page Not Found',
        description:
            "Oops, I think we're lost... The page you are looking for doesn't exist, has been moved, or is still being compiled.",
        path: '/404',
        noindex: true,
    });

    useEffect(() => {
        window.scrollTo(0, 0);
        const prevBodyOverflow = document.body.style.overflow;
        const prevHtmlOverflow = document.documentElement.style.overflow;
        document.body.style.overflow = 'hidden';
        document.documentElement.style.overflow = 'hidden';

        return () => {
            document.body.style.overflow = prevBodyOverflow;
            document.documentElement.style.overflow = prevHtmlOverflow;
        };
    }, []);

    useEffect(() => {
        const mediaQuery = window.matchMedia('(max-width: 767px)');
        const handleChange = (event) => setIsMobile(event.matches);

        setIsMobile(mediaQuery.matches);
        mediaQuery.addEventListener('change', handleChange);
        return () => mediaQuery.removeEventListener('change', handleChange);
    }, []);

    const videoSrc = isMobile ? MOBILE_VIDEO_URL : DESKTOP_VIDEO_URL;
    const loopStart = isMobile ? MOBILE_LOOP_START : DESKTOP_LOOP_START;

    const handleVideoEnded = () => {
        const video = videoRef.current;
        if (!video) return;
        video.currentTime = loopStart;
        video.play().catch(() => {});
    };

    return (
        <section className="relative h-[100dvh] overflow-hidden">
            {/* Fixed Full-Screen Background Video */}
            <video
                key={videoSrc}
                ref={videoRef}
                src={videoSrc}
                autoPlay
                muted
                playsInline
                preload="auto"
                onEnded={handleVideoEnded}
                className="fixed inset-0 z-0 h-[100dvh] w-full bg-slate-950 object-cover pointer-events-none select-none"
            />

            {/* Bottom Overlay Elements */}
            <div className="relative z-10 flex h-full flex-col justify-end">
                <div className="w-full bg-gradient-to-t from-slate-950/90 via-slate-950/65 to-transparent px-4 pt-12 pb-6 sm:px-6 sm:pt-16 sm:pb-10">
                    <motion.div
                        initial={{ opacity: 0, y: 18 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="mx-auto max-w-2xl text-center"
                    >
                        <h1 className="font-heading text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl drop-shadow-md">
                            Oops, I think we&apos;re lost...
                        </h1>

                        <p className="mt-3 text-sm font-medium leading-relaxed text-slate-200 sm:mt-4 sm:text-base md:text-lg drop-shadow">
                            The page you are looking for doesn&apos;t exist, has been moved, or is
                            still being compiled.
                        </p>

                        <div className="mt-6 flex flex-row items-center justify-center gap-3 sm:mt-8 sm:flex-row sm:gap-4">
                            <Link
                                to="/"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-google-blue px-7 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition-all hover:-translate-y-0.5 hover:bg-blue-600 sm:w-auto sm:text-base"
                            >
                                <FaHome />
                                Home
                            </Link>
                            <Link
                                to="/contact"
                                className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 bg-white/15 px-7 py-3 text-sm font-bold text-white backdrop-blur-md transition-all hover:-translate-y-0.5 hover:bg-white/25 sm:w-auto sm:text-base"
                            >
                                <FaEnvelope />
                                Contact Us
                            </Link>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    );
};

export default NotFound;
