// The default artwork ships inside the bundle (hashed, served from /assets), so it
// shows up wherever the app is hosted and never depends on a /static route.
import defaultCoverUrl from '../assets/hero_image.png';

export const DEFAULT_COVER = defaultCoverUrl;

/**
 * The value stored in the database for "use the default artwork". Playlists
 * created by the legacy pages have this exact path, so it is kept stable
 * instead of storing the hashed bundle URL.
 */
export const DEFAULT_COVER_REF = 'static/hero_image.png';

const isDefaultRef = (url) => url.replace(/^\//, '') === DEFAULT_COVER_REF;

/**
 * Cover art URL with fallbacks. Missing values, placeholder hosts and the legacy
 * default path all resolve to the bundled default artwork; other site-relative
 * `static/...` paths are made absolute so they work on nested routes.
 */
export function resolveCover(url) {
  if (
    !url ||
    typeof url !== 'string' ||
    url.includes('googleusercontent.com') ||
    url.includes('example.com') ||
    isDefaultRef(url)
  ) {
    return DEFAULT_COVER;
  }
  if (/^static\//.test(url)) return `/${url}`;
  return url;
}
