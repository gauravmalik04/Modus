/**
 * Centralized REST client for the Modus API (ported from js/api.js).
 *
 * Differences from the legacy module:
 *   - No window globals and no hard redirects. When the server returns 401 the
 *     client clears the stored credentials and calls the handler registered via
 *     setUnauthorizedHandler(); AuthContext uses that to navigate with the router.
 *   - Base URL can be set with VITE_API_BASE.
 */

// Deployed Modus API (CE2 on Vercel).
export const DEFAULT_API_BASE = 'https://modus-ygx3.vercel.app';

function resolveApiBase() {
    // Override with VITE_API_BASE (e.g. http://localhost:5000 to use a local CE2).
    const fromEnv = import.meta.env.VITE_API_BASE;
    if (fromEnv) return fromEnv.replace(/\/+$/, '');

    // Unified deploy: frontend and API share a domain, use relative paths.
    if (window.location.hostname.includes('modus-ygx3')) return '';

    return DEFAULT_API_BASE;
}

export const API_BASE = resolveApiBase();

const TOKEN_KEY = 'modus_token';
const USER_KEY = 'modus_user';

// ── Credential storage ───────────────────────────────────────────────────────

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
}

export function getStoredUser() {
    try {
        const raw = sessionStorage.getItem(USER_KEY) || localStorage.getItem(USER_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

export function setStoredUser(user) {
    if (user) {
        const serialized = JSON.stringify(user);
        sessionStorage.setItem(USER_KEY, serialized);
        localStorage.setItem(USER_KEY, serialized);
    } else {
        sessionStorage.removeItem(USER_KEY);
        localStorage.removeItem(USER_KEY);
    }
}

/** Removes every credential and cached session value (token, user, legacy keys). */
export function clearSession() {
    setToken(null);
    setStoredUser(null);
    sessionStorage.removeItem('modus_session');
    sessionStorage.removeItem('modus_selected_playlist');
    sessionStorage.removeItem('modus_player_queue');
}

// ── 401 handling ─────────────────────────────────────────────────────────────

let unauthorizedHandler = null;

export function setUnauthorizedHandler(handler) {
    unauthorizedHandler = handler;
}

// ── Transport ────────────────────────────────────────────────────────────────

async function request(method, path, body = null) {
    const headers = {};
    if (body !== null) headers['Content-Type'] = 'application/json';

    const token = getToken();
    if (token) headers.Authorization = `Bearer ${token}`;

    const url = `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;

    let res;
    try {
        res = await fetch(url, {
            method,
            headers,
            body: body !== null ? JSON.stringify(body) : null,
        });
    } catch (networkErr) {
        console.error('[Modus API] Connection failed:', networkErr, 'URL:', url);
        const err = new Error('Unable to connect to Modus server. Please ensure the backend is running.');
        err.status = 0;
        err.network = true;
        throw err;
    }

    let data;
    try {
        data = await res.json();
    } catch {
        data = { message: res.statusText || 'Unexpected server response.' };
    }

    if (!res.ok) {
        const isCredentialCall = path.includes('/auth/login') || path.includes('/auth/signup');
        if (res.status === 401 && !isCredentialCall) {
            clearSession();
            if (unauthorizedHandler) unauthorizedHandler();
        }

        const error = new Error(data.message || `Request failed with status ${res.status}`);
        error.status = res.status;
        error.details = data.details || null;
        error.data = data;
        throw error;
    }

    return data;
}

export const http = {
    get: (path) => request('GET', path),
    post: (path, body) => request('POST', path, body),
    put: (path, body) => request('PUT', path, body),
    delete: (path) => request('DELETE', path),
};
