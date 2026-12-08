'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Sends a visitor whose URL fragment names a heading that moved to another page on to that page.
 * `moved` maps the old heading id to the new path, without the base path.
 */
export function MovedAnchors({ moved }: { moved: Record<string, string> }) {
  const router = useRouter();

  useEffect(() => {
    const target = moved[decodeURIComponent(window.location.hash.slice(1))];
    if (target) router.replace(target);
  }, [moved, router]);

  return null;
}
