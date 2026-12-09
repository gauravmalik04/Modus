import { useState } from 'react';
import { DEFAULT_COVER, resolveCover } from '../../lib/cover.js';

/**
 * A playlist's cover art. Resolves the stored value (see resolveCover) and, if
 * the image fails to load, falls back to the bundled default so a card never
 * shows an empty box. Pass `alt=""` when the image is decorative.
 */
export default function CoverImage({ src, alt = '', className, ...rest }) {
  const resolved = resolveCover(src);
  const [failed, setFailed] = useState(null);

  return (
    <img
      src={failed === resolved ? DEFAULT_COVER : resolved}
      alt={alt}
      onError={() => setFailed(resolved)}
      className={className}
      {...rest}
    />
  );
}
