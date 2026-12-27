import React from 'react';
import { Link } from 'react-router-dom';
import WhatWeDoCards from '../components/about/WhatWeDoCards';
import usePageSEO from '../hooks/usePageSEO';

const TRACKS = [
    {
        title: 'Modern Web & Full-Stack Engineering',
        accent: 'border-google-blue/30 bg-google-blue/5 text-google-blue',
        summary: 'Students build production web apps with React, Next.js, Node.js, REST APIs, databases, accessibility best practices, and Core Web Vitals optimization.',
    },
    {
        title: 'Google Cloud, Containers & DevOps',
        accent: 'border-google-green/30 bg-google-green/5 text-google-green',
        summary: 'Hands-on labs in Google Cloud Skills Boost, Firebase, Docker containerization, CI/CD pipelines, and scalable serverless deployments.',
    },
    {
        title: 'Generative AI, Gemini API & ML',
        accent: 'border-google-red/30 bg-google-red/5 text-google-red',
        summary: 'Practical workshops exploring Vertex AI, Gemini multimodal APIs, RAG architectures, prompt engineering, computer vision, and applied data science.',
    },
    {
        title: 'Android, Kotlin & Cross-Platform Mobile',
        accent: 'border-google-yellow/30 bg-google-yellow/5 text-google-yellow',
        summary: 'Native Android engineering with Kotlin, Jetpack Compose, Material Design 3, state management, and user-centric mobile prototyping.',
    },
];

const About = () => {
    usePageSEO({
        title: 'About Our Chapter',
        description: 'Learn about Google Developer Groups on Campus at Samrat Ashok Technological Institute (SATI) Vidisha, our mission, legacy since 1960, and community initiatives.',
        path: '/about',
    });

    return (
        <div className="min-h-screen py-20 bg-slate-50 dark:bg-slate-900/50">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

                {/* Intro Section */}
                <div className="max-w-6xl mx-auto text-center mb-16">
                    <span className="inline-flex items-center px-3.5 py-1 rounded-full bg-google-blue/10 text-google-blue border border-google-blue/20 text-xs font-bold uppercase tracking-wider mb-4">
                        Est. 1960 · SATI Vidisha
                    </span>
                    <h1 className="text-4xl md:text-5xl font-bold mb-8 dark:text-white">
                        About <span className="text-google-blue">Us</span>
                    </h1>
                    <div className="prose dark:prose-invert max-w-none text-lg  text-slate-600 dark:text-slate-300 leading-relaxed ">
                        <p className="mb-6">
                            Established in 1960, <strong className="text-slate-900 dark:text-white">Samrat Ashok Technological Institute (SATI)</strong> is a premier autonomous engineering institution in Vidisha, Madhya Pradesh.
                            <strong className="text-slate-900 dark:text-white"> Google Developer Groups on Campus (GDGoC) SATI</strong> extends this decades-long academic legacy by fostering a student-led culture of peer-to-peer learning, software craftsmanship, and open innovation.
                        </p>
                        <p className="mb-6">
                            We believe technology becomes transformative when learners collaborate across disciplines. By bringing together students from Computer Science, AI &amp; Data Science, Electronics, and allied branches, we create an open sandbox where ideas evolve into real-world applications through guided workshops, study jams, code reviews, and regional hackathons.
                        </p>
                        <p>
                            Our chapter operates on four core operational pillars—<strong>Technical</strong>, <strong>Events</strong>, <strong>Media</strong>, and <strong>Management</strong>—ensuring that every workshop, campaign, and community project is accessible to first-year beginners and final-year builders alike.
                        </p>
                    </div>
                </div>

                {/* What We Do Section */}
                <div className="text-center mb-10">
                    <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                        What <span className="text-google-red">We Do</span>
                    </h2>
                    <p className="text-lg text-slate-600 dark:text-slate-400">
                        We organize hands-on technical programs throughout the academic year
                    </p>
                </div>

                <WhatWeDoCards />

                {/* Technical Learning Tracks */}
                <section className="mt-20">
                    <div className="max-w-3xl mx-auto text-center mb-12">
                        <h2 className="text-3xl md:text-4xl font-bold text-slate-900 dark:text-white mb-4">
                            Core Engineering <span className="text-google-green">Tracks</span>
                        </h2>
                        <p className="text-base sm:text-lg text-slate-600 dark:text-slate-400">
                            Our curriculum bridges classroom computer science fundamentals with modern cloud, web, mobile, and AI toolchains.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {TRACKS.map((track) => (
                            <article
                                key={track.title}
                                className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm"
                            >
                                <span className={`inline-block px-3 py-1 rounded-full text-xs font-bold border mb-4 ${track.accent}`}>
                                    Learning Track
                                </span>
                                <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                                    {track.title}
                                </h3>
                                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                                    {track.summary}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

                {/* Chapter Ecosystem & Participation Guide */}
                <section className="mt-20 bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-10 border border-slate-200/80 dark:border-slate-800 shadow-sm">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
                        <div>
                            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white mb-4">
                                How Students Grow With <span className="text-google-yellow">GDGoC SATI</span>
                            </h2>
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed mb-4">
                                Participation in GDGoC SATI requires no prior industry experience—only curiosity and commitment to build. Throughout each semester, members complete self-paced Cloud Study Jam skill badges, collaborate on open-source campus tools, and form interdisciplinary teams for national challenges like the Google Solution Challenge.
                            </p>
                            <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
                                Graduating leads and core members transition into our active <Link to="/alumni" className="text-google-blue font-semibold hover:underline">Alumni Network</Link>, providing ongoing resume reviews, engineering mentorship, and placement guidance back to the campus community.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <Link to="/events" className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 hover:border-google-blue transition-colors">
                                <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Events &amp; Study Jams</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Browse hackathons, workshops, and upcoming chapter timelines.</p>
                            </Link>
                            <Link to="/projects" className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 hover:border-google-green transition-colors">
                                <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Open-Source Projects</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Inspect live community codebases or submit your team project.</p>
                            </Link>
                            <Link to="/team" className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 hover:border-google-red transition-colors">
                                <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Core Team &amp; Leads</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Meet the organizers coordinating each technical and creative domain.</p>
                            </Link>
                            <Link to="/contact" className="p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/70 dark:border-slate-700/70 hover:border-google-yellow transition-colors">
                                <h3 className="font-bold text-slate-900 dark:text-white text-base mb-1">Partner &amp; Collaborate</h3>
                                <p className="text-xs text-slate-500 dark:text-slate-400">Reach out for inter-college hackathons, speakers, or sponsorships.</p>
                            </Link>
                        </div>
                    </div>
                </section>

            </div>
        </div>
    );
};

export default About;
