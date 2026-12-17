"use client";

import { useCallback, useEffect, useRef, useState } from "react";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

/**
 * Fetch KEC videos with retry + backoff.
 *
 * Before, the YouTube section did `if (videos.length === 0) return null`,
 * which meant ANY failed fetch (Render cold start, 404, brief network blip)
 * silently deleted the whole section. This hook retries, so a transient
 * failure no longer hides the UI, and it exposes an `error` flag so callers
 * can show a visible "couldn't load / retry" state instead of vanishing.
 *
 * - A truly empty result (success, 0 videos) is NOT an error: the caller can
 *   still choose to hide a genuinely empty shelf.
 */
export default function useVideos({ limit = 12, retries = 3, baseDelayMs = 1200 } = {}) {
  const [videos, setVideos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const retryRef = useRef(0);

  const fetchOnce = useCallback(async () => {
    const res = await fetch(`${API_URL}/videos?limit=${limit}&sort=-order,-publishedAt`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();
    if (json.success) {
      setVideos(json.data || []);
      setError(null);
      return true;
    }
    throw new Error("API reported success:false");
  }, [limit]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    retryRef.current = 0;
    while (true) {
      try {
        await fetchOnce();
        setLoading(false);
        return;
      } catch (e) {
        if (retryRef.current >= retries) {
          setError(e.message || String(e));
          setLoading(false);
          return;
        }
        retryRef.current += 1;
        // Backoff: 1.2s, 2.4s, 3.6s…
        await new Promise((r) => setTimeout(r, baseDelayMs * retryRef.current));
      }
    }
  }, [fetchOnce, retries, baseDelayMs]);

  useEffect(() => {
    load();
  }, [load]);

  return { videos, loading, error, retry: load };
}
