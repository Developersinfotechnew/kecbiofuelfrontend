/**
 * KEC Biofuel YouTube channel — KisanExperienceCentre (@KisanExperienceCentre)
 *   Channel ID:      UCJ_OCzqATRZf1RCdGcmT1Vw
 *   Uploads playlist: UUJ_OCzqATRZf1RCdGcmT1Vw   ("Uploads from KisanExperienceCentre")
 *
 * Driving "More videos" from the channel's Uploads playlist guarantees the
 * panel only ever shows this channel's own uploads, in newest-first order —
 * never a third-party channel.
 */
export const KEC_UPLOADS_PLAYLIST = "UUJ_OCzqATRZf1RCdGcmT1Vw";

/**
 * Build a YouTube embed URL for a KEC Biofuel video whose "More videos" /
 * related panel only shows KEC-channel uploads.
 *
 *  - `list=<uploads playlist>` makes the player treat that playlist as its
 *    "Up next" source, so the "More videos" panel can only ever surface
 *    KEC-channel uploads — never a third-party channel. This is more
 *    reliable than `listType=channel`, which YouTube sometimes ignores.
 *  - `rel=0` additionally blocks off-channel recommendations.
 *
 * @param {string}   videoId          The 11-char YouTube ID to play.
 * @param {string[]} [_kcecVideoIds]  (kept for call-site compatibility; the
 *                                      KEC uploads playlist is authoritative)
 * @param {boolean}  [autoplay]
 * @returns {string} An embed URL.
 */
export function kecVideoEmbedUrl(videoId, _kecVideoIds = [], autoplay = false) {
  if (!videoId) return "";

  const params = new URLSearchParams();
  params.set("list", KEC_UPLOADS_PLAYLIST);
  params.set("rel", "0");
  params.set("modestbranding", "1");
  params.set("web-share", "0");
  if (autoplay) params.set("autoplay", "1");

  return `https://www.youtube.com/embed/${videoId}?${params.toString()}`;
}
