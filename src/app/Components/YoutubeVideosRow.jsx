"use client";

import { useState } from "react";
import VideoCard, { VideoCardSkeleton } from "@/app/Components/VideoCard";
import KecVideoPlayer from "@/app/Components/KecVideoPlayer";
import ShareMenu from "@/app/Components/ShareMenu";
import useVideos from "@/lib/useVideos";
import { Share2 } from "lucide-react";

const ORANGE = "#FF7D44";

export default function YoutubeVideosRow() {
  const { videos, loading, error, retry } = useVideos({ limit: 12 });
  const [playing, setPlaying] = useState(null);
  const [sharing, setSharing] = useState(null);

  // Genuinely no videos → nothing to show, hide the shelf.
  if (!loading && !error && videos.length === 0) return null;

  // Failed to load (Render cold start, 404, etc.) → surface it with a retry
  // button instead of silently deleting the whole section.
  if (!loading && error) {
    return (
      <section className="w-full py-16 bg-gradient-to-br from-slate-50 to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-2xl lg:text-4xl font-bold text-transparent bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 bg-clip-text mb-3">
            Our <span className="text-green-600">YouTube Videos</span>
          </h2>
          <p className="text-gray-500 mb-4">
            We couldn&rsquo;t load our videos right now. Please check back in a moment.
          </p>
          <button
            onClick={retry}
            className="px-5 py-2 rounded-full bg-green-600 hover:bg-green-700 text-white text-sm font-semibold transition-colors"
          >
            Try again
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="w-full py-16 bg-gradient-to-br from-slate-50 to-green-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12 space-y-3">
          <h2 className="text-3xl lg:text-[42px] font-bold leading-tight text-transparent bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 bg-clip-text">
            Our <span className="text-green-600">YouTube Videos</span>
          </h2>
          <p className="text-base text-gray-600 max-w-2xl mx-auto">
            Watch our latest videos on CBG plants, biofuel technology and sustainable energy solutions
          </p>
        </div>

        <div className="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4 snap-x snap-mandatory scroll-smooth items-start [&::-webkit-scrollbar]:h-2 [&::-webkit-scrollbar-thumb]:bg-green-600 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-track]:bg-gray-100">
          {(loading ? Array.from({ length: 4 }) : videos).map((video, i) => (
            <div key={video?._id || i} className="shrink-0 w-[85%] sm:w-[45%] lg:w-[23%] snap-start">
              {loading ? <VideoCardSkeleton /> : <VideoCard video={video} onPlay={setPlaying} />}
            </div>
          ))}
        </div>
      </div>

      {playing && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
          onClick={() => setPlaying(null)}
        >
          <div className="w-full max-w-3xl aspect-video" onContextMenu={(e) => e.preventDefault()} onClick={(e) => e.stopPropagation()}>
            <KecVideoPlayer
              videoId={playing}
              autoplay
            />
          </div>
          <button
            className="absolute top-6 right-6 text-white text-3xl leading-none"
            onClick={() => setPlaying(null)}
          >
            &times;
          </button>

          {(() => {
            const current = videos.find((v) => v.youtubeVideoId === playing);
            if (!current) return null;
            const shareItem = {
              title: current.title || "KEC Biofuel Video",
              subtitle: current.shortDescription || "",
              img: current.thumbnail?.url ? (current.thumbnail.url.startsWith("http") ? current.thumbnail.url : `${process.env.NEXT_PUBLIC_API_URL?.replace(/\/api\/?$/, "") || "http://localhost:5000"}${current.thumbnail.url}`) : "",
              url: `https://www.youtube.com/watch?v=${current.youtubeVideoId}`,
              text: `${current.title || "KEC Biofuel Video"} — KEC Biofuel`,
              shareLabel: "Share this video",
              type: "video",
            };
            return (
              <button
                onClick={() => setSharing(shareItem)}
                className="absolute bottom-6 left-6 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-[13px] font-semibold text-white transition-all hover:opacity-90"
                style={{ background: ORANGE }}
              >
                <Share2 className="h-4 w-4" />
                Share
              </button>
            );
          })()}

          <ShareMenu item={sharing} onClose={() => setSharing(null)} />
        </div>
      )}
    </section>
  );
}