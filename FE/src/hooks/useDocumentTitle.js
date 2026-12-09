import { useEffect } from 'react';

/** Sets document.title while the calling page is mounted (the old pages each had their own <title>). */
export default function useDocumentTitle(title) {
  useEffect(() => {
    const previous = document.title;
    document.title = title;
    return () => {
      document.title = previous;
    };
  }, [title]);
}
