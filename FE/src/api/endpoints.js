/**
 * Typed-by-convention wrappers for every Modus REST endpoint
 * (ported 1:1 from the `api` object in js/api.js).
 */

import { http } from './client.js';

// ── Auth ─────────────────────────────────────────────────────────────────────
export const signup = (body) => http.post('/api/auth/signup', body);
export const login = (body) => http.post('/api/auth/login', body);
export const me = () => http.get('/api/auth/me');
export const forgotPassword = (body) => http.post('/api/auth/forgot-password', body);

// ── Songs ────────────────────────────────────────────────────────────────────
export const getSongs = (q = '', limit = 20) =>
    http.get(`/api/songs?q=${encodeURIComponent(q)}&limit=${limit}`);
export const getSong = (id) => http.get(`/api/songs/${id}`);
export const searchSong = (body) => http.post('/api/songs/search', body);
export const bulkSongs = (tracks) => http.post('/api/songs/bulk', { tracks });

// ── Playlists ────────────────────────────────────────────────────────────────
export const getPlaylists = () => http.get('/api/playlists');
export const getPlaylist = (id) => http.get(`/api/playlists/${id}`);
export const createPlaylist = (body) => http.post('/api/playlists', body);
export const updatePlaylist = (id, body) => http.put(`/api/playlists/${id}`, body);
export const deletePlaylist = (id) => http.delete(`/api/playlists/${id}`);

export const addSong = (playlistId, songId) =>
    http.post(`/api/playlists/${playlistId}/songs`, { songId });
export const removeSong = (playlistId, songId) =>
    http.delete(`/api/playlists/${playlistId}/songs/${songId}`);

export const resequence = (id, algorithm) =>
    http.post(`/api/playlists/${id}/resequence`, { algorithm });

/**
 * Save a sequence as a playlist.
 * exportSequence(body)            -> POST /api/playlists/export
 * exportSequence(playlistId, body) -> POST /api/playlists/:id/export
 */
export function exportSequence(idOrBody, maybeBody) {
    if (typeof idOrBody === 'string' && idOrBody.trim().length > 0 && maybeBody) {
        return http.post(`/api/playlists/${idOrBody.trim()}/export`, maybeBody);
    }
    return http.post('/api/playlists/export', maybeBody || idOrBody);
}
