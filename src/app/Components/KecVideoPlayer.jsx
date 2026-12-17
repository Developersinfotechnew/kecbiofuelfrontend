"use client";

import { useEffect, useRef } from "react";
import { kecVideoEmbedUrl } from "@/lib/kecVideoEmbed";

/**
 * Load YouTube's IFrame Player API exactly once per page load.
 * Cached so the homepage and /videos modal share a single loader.
 */
let ytApiPromise = null;
function loadYouTubeIframeAPI() {
  if (ytApiPromise) return ytApiPromise;
  ytApiPromise = new Promise((resolve, reject) => {
    if (window.YT && window.YT.Player) {
      resolve(window.YT);
      return;
    }
    const tag = document.createElement("script");
    tag.src = "https://www.youtube.com/iframe_api";
    tag.async = true;
    tag.onerror = () => reject(new Error("Failed to load YouTube IFrame API"));
    tag.onload = () => {
      if (window.YT && window.YT.Player) resolve(window.YT);
      else {
        let tries = 0;
        const poll = () => {
          if (window.YT && window.YT.Player) resolve(window.YT);
          else if (tries++ < 30) setTimeout(poll, 100);
          else reject(new Error("YouTube IFrame API did not become ready"));
        };
        poll();
      }
    };
    document.head.appendChild(tag);
  });
  return ytApiPromise;
}

/**
 * KEC video player — the ONLY player used for KEC videos on this site.
 *
 * "Up next / More videos" strategy:
 *
 *   cuePlaylist({ listType: "playlist", list: "UUJ_OCz..." }) loads the
 *   KEC channel's full uploads playlist. YouTube uses that playlist as the
 *   sole source for the "Up next" panel — so only KEC videos appear there.
 *
 *   rel=0 additionally suppresses off-channel recommendations.
 */
export default function KecVideoPlayer({
  videoId,
  autoplay = true,
  className = "",
}) {
  const hostRef = useRef(null);

  useEffect(() => {
    let cancelled = false;
    let player = null;
    let fallbackIframe = null;

    loadYouTubeIframeAPI()
      .then((YT) => {
        if (cancelled || !hostRef.current) return;

        player = new YT.Player(hostRef.current, {
          width: "100%",
          height: "100%",
          playerVars: {
            rel: 0,
            autoplay: autoplay ? 1 : 0,
          },
          events: {
            onReady() {
              if (cancelled || !videoId) return;
              try {
                // Load the KEC uploads playlist — this pins "Up next"
                // to all KEC channel videos (not a hand-picked subset).
                player.cuePlaylist({
                  listType: "playlist",
                  list: "UUJ_OCzqATRZf1RCdGcmT1Vw",
                });

                // Jump to the user's chosen video once the playlist is loaded.
                // getPlaylist() is synchronous (returns an array of video IDs).
                // We poll with a small delay because the playlist needs a
                // moment to load after cuePlaylist.
                let attempts = 0;
                const jump = () => {
                  if (cancelled || !player) return;
                  try {
                    const ids = player.getPlaylist();
                    const idx = ids.indexOf(videoId);
                    if (idx >= 0) {
                      player.playVideoAt(idx);
                    } else if (attempts++ < 20) {
                      setTimeout(jump, 150);
                    }
                  } catch {
                    if (attempts++ < 20) setTimeout(jump, 150);
                  }
                };
                jump();
              } catch {
                // cuePlaylist failed; fallback iframe path handles playback.
              }
            },
          },
        });
      })
      .catch(() => {
        if (cancelled || !hostRef.current || !videoId) return;
        if (hostRef.current.querySelector("iframe")) return;
        const f = document.createElement("iframe");
        f.src = kecVideoEmbedUrl(videoId, [], autoplay);
        f.className = "w-full h-full";
        f.style.cssText = "width:100%;height:100%;border:0;";
        f.title = "YouTube video";
        f.allow =
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture";
        f.allowFullscreen = true;
        hostRef.current.appendChild(f);
        fallbackIframe = f;
      });

    return () => {
      cancelled = true;
      try {
        if (player && player.destroy) player.destroy();
      } catch {
        // ignore
      }
      try {
        if (fallbackIframe && fallbackIframe.parentNode) {
          fallbackIframe.parentNode.removeChild(fallbackIframe);
        }
      } catch {
        // ignore
      }
    };
  }, [videoId, autoplay]);

  return <div ref={hostRef} className={`yt-player-host w-full h-full ${className}`} />;
}
