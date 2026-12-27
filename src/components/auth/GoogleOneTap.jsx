import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import {
  decodeGoogleJwt,
  ensureGsiScript,
  resolveGoogleClientId,
} from '../../utils/googleAuthHelper';

/**
 * Headless Google One Tap + FedCM Auto-Sign-In integration.
 * Uses Chrome / Google Identity Services' built-in top-right verifier prompt
 * with zero custom UI cards rendered by the app.
 */
const GoogleOneTap = () => {
  const { isAuthenticated, loading, googleAuth, justLoggedOut, clearJustLoggedOut } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const navigate = useNavigate();
  const prevPathRef = useRef(location.pathname);

  const [clientId, setClientId] = useState(
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID) || ''
  );

  const hasPromptedRef = useRef(false);
  const isAuthenticatingRef = useRef(false);

  // Clear in-memory logout guard when navigating away from /login back into the website
  useEffect(() => {
    const prevPath = prevPathRef.current;
    prevPathRef.current = location.pathname;
    if (justLoggedOut && prevPath === '/login' && location.pathname !== '/login') {
      clearJustLoggedOut?.();
    }
  }, [location.pathname, justLoggedOut, clearJustLoggedOut]);

  // Ensure Google Identity Services script and Client ID are available
  useEffect(() => {
    ensureGsiScript();
    if (!clientId) {
      resolveGoogleClientId().then((id) => {
        if (id) setClientId(id);
      });
    }
  }, [clientId]);

  // Cancel any active One Tap prompt if user becomes authenticated
  useEffect(() => {
    if (isAuthenticated) {
      hasPromptedRef.current = false;
      try {
        window.google?.accounts?.id?.cancel?.();
      } catch {}
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (loading || isAuthenticated || !clientId || justLoggedOut) return;
    if (hasPromptedRef.current || isAuthenticatingRef.current) return;

    // Skip One Tap / FedCM prompts for automated crawlers & headless browsers
    const isAutomatedCrawler =
      typeof navigator !== 'undefined' &&
      (navigator.webdriver ||
        /bot|crawl|spider|googlebot|inspection|mediapartners|adsbot|lighthouse|headless/i.test(
          navigator.userAgent || ''
        ));
    if (isAutomatedCrawler) return;

    let cancelled = false;
    let intervalId = null;
    let attempts = 0;

    const triggerOneTap = () => {
      attempts += 1;
      if (cancelled) return;

      if (window.google?.accounts?.id) {
        if (intervalId) clearInterval(intervalId);
        if (hasPromptedRef.current) return;
        hasPromptedRef.current = true;

        try {
          window.google.accounts.id.initialize({
            client_id: clientId,
            auto_select: true,
            cancel_on_tap_outside: true,
            context: 'signin',
            itp_support: true,
            use_fedcm_for_prompt: true,
            callback: async (response) => {
              if (!response?.credential || isAuthenticatingRef.current) return;
              isAuthenticatingRef.current = true;
              try {
                const decoded = decodeGoogleJwt(response.credential);
                const res = await googleAuth({
                  credential: response.credential,
                  email: decoded?.email,
                  name: decoded?.name,
                  avatar: decoded?.picture,
                  googleId: decoded?.sub,
                });

                if (res?.success) {
                  toast?.success?.(
                    `Signed in as ${res.user?.name || decoded?.name || 'Member'}`,
                    'Welcome back'
                  );
                  if (location.pathname === '/login' || location.pathname === '/signup') {
                    navigate(res.user?.role === 'admin' ? '/admin' : '/', { replace: true });
                  }
                }
              } catch (err) {
                console.warn('Google One Tap auth failed:', err.message);
              } finally {
                isAuthenticatingRef.current = false;
              }
            },
          });

          window.google.accounts.id.prompt();
        } catch (err) {
          console.warn('Google One Tap initialization notice:', err);
        }
      } else if (attempts > 40 && intervalId) {
        clearInterval(intervalId);
      }
    };

    triggerOneTap();
    if (!window.google?.accounts?.id) {
      intervalId = setInterval(triggerOneTap, 250);
    }

    return () => {
      cancelled = true;
      if (intervalId) clearInterval(intervalId);
    };
  }, [loading, isAuthenticated, clientId, justLoggedOut, googleAuth, toast, location.pathname, navigate]);

  return null;
};

export default GoogleOneTap;
