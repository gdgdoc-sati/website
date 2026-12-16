import { api } from '../services/api';

const GSI_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
let cachedClientId =
  (typeof import.meta !== 'undefined' && import.meta.env?.VITE_GOOGLE_CLIENT_ID) || '';
let clientIdPromise = null;

/**
 * Decodes a Google ID token JWT payload safely in the browser.
 */
export function decodeGoogleJwt(token) {
  try {
    const base64Url = token?.split('.')[1];
    if (!base64Url) return null;
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
        .join('')
    );
    return JSON.parse(jsonPayload);
  } catch {
    return null;
  }
}

/**
 * Ensures the Google Identity Services script tag is injected in document head.
 */
export function ensureGsiScript() {
  if (typeof document === 'undefined') return;
  if (!window.google?.accounts?.id && !window.google?.accounts?.oauth2) {
    const existing = document.querySelector(`script[src="${GSI_SCRIPT_SRC}"]`);
    if (!existing) {
      const script = document.createElement('script');
      script.src = GSI_SCRIPT_SRC;
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
  }
}

/**
 * Resolves the Google OAuth Client ID from Vite env or backend /auth/google-client-id.
 */
export async function resolveGoogleClientId() {
  if (cachedClientId) return cachedClientId;
  if (!clientIdPromise) {
    clientIdPromise = api.auth
      .getGoogleClientId()
      .then((res) => {
        if (res?.clientId) {
          cachedClientId = res.clientId;
        }
        return cachedClientId;
      })
      .catch(() => cachedClientId)
      .finally(() => {
        clientIdPromise = null;
      });
  }
  return clientIdPromise;
}
