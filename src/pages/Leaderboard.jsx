import React, { useState, useMemo, useEffect } from 'react';
import { FaTrophy, FaSpinner } from 'react-icons/fa';
import { useParams } from 'react-router-dom';
import { getEventById, saveOrUpdateEvent } from '../data/eventsData';
import { api } from '../services/api';
import usePageSEO from '../hooks/usePageSEO';
import { getLeaderboardEmbedUrl, normalizeEmbedUrl } from '../utils/formHelpers';

// --- Full-Window Study Jam Embedded Leaderboard Page ---
const Leaderboard = () => {
  const { id } = useParams();
  const eventSlug = id || 'google-cloud-study-learn-2026';

  const [event, setEvent] = useState(() => getEventById(id) || getEventById(eventSlug));
  const [loadingEvent, setLoadingEvent] = useState(!event);
  const [iframeLoading, setIframeLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadEvent = async () => {
      const local = getEventById(eventSlug);
      if (local && isMounted) {
        setEvent(local);
        setLoadingEvent(false);
      }

      try {
        const res = await api.events.getBySlug(eventSlug);
        if (res?.success && res?.data && isMounted) {
          const apiEvt = {
            ...res.data,
            id: res.data.slug || res.data.id || res.data._id,
          };
          setEvent(apiEvt);
          saveOrUpdateEvent(apiEvt);
        }
      } catch (err) {
        console.warn('API event fetch notice:', err.message);
      } finally {
        if (isMounted) setLoadingEvent(false);
      }
    };

    loadEvent();
    return () => {
      isMounted = false;
    };
  }, [eventSlug]);

  const embedUrl = useMemo(() => {
    const direct = getLeaderboardEmbedUrl(event);
    if (direct) return direct;
    if (typeof window !== 'undefined' && eventSlug) {
      try {
        const cached = localStorage.getItem(`gdg_leaderboard_embed_${eventSlug}`);
        if (cached) return normalizeEmbedUrl(cached);
      } catch {}
    }
    return '';
  }, [event, eventSlug]);

  useEffect(() => {
    setIframeLoading(Boolean(embedUrl));
  }, [embedUrl]);

  usePageSEO({
    title: event ? `${event.title} - Leaderboard` : 'Study Jam Leaderboard',
    description: `Official leaderboard and participant progress for ${event?.title || 'Study Jams'} at GDG on Campus SATI Vidisha.`,
    path: `/events/${id || eventSlug}/leaderboard`,
    noindex: true,
  });

  const eventTitle = event?.title || 'Google Cloud Study Learn 2026';

  if (loadingEvent && !embedUrl) {
    return (
      <div className="w-full h-[100dvh] flex flex-col items-center justify-center bg-white dark:bg-slate-950">
        <FaSpinner className="animate-spin text-google-blue text-3xl mb-3" />
        <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
          Loading leaderboard...
        </p>
      </div>
    );
  }

  if (!embedUrl) {
    return (
      <div className="w-full h-[100dvh] flex flex-col items-center justify-center px-4 text-center bg-slate-50 dark:bg-slate-950">
        <div className="w-14 h-14 rounded-2xl bg-google-blue/10 text-google-blue flex items-center justify-center mb-3">
          <FaTrophy size={24} className="text-google-yellow" />
        </div>
        <h1 className="text-lg sm:text-xl font-bold text-slate-900 dark:text-white mb-2">
          Leaderboard URL Not Configured Yet
        </h1>
        {/* <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 max-w-md leading-relaxed">
          The leaderboard embed URL for this Study Jam event has not been added yet. Configure it from the event&apos;s Edit modal.
        </p> */}
      </div>
    );
  }

  return (
    <div className="relative w-full h-[100dvh] overflow-hidden bg-white dark:bg-slate-950">
      {iframeLoading && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/95 dark:bg-slate-950/95">
          <FaSpinner className="animate-spin text-google-blue text-3xl mb-3" />
          <p className="text-xs sm:text-sm font-semibold text-slate-600 dark:text-slate-300">
            Loading leaderboard...
          </p>
        </div>
      )}

      <iframe
        key={embedUrl}
        src={embedUrl}
        title={`${eventTitle} Leaderboard`}
        onLoad={() => setIframeLoading(false)}
        className="w-full h-full border-0 block"
        allow="clipboard-read; clipboard-write; fullscreen"
        referrerPolicy="no-referrer-when-downgrade"
      />
    </div>
  );
};

export default Leaderboard;
