/* Inside4ndroid/TMDB-Embed-API Client & Direct Download Helper */
const EMBED_API_STORAGE_KEY = "ap_tmdb_embed_api_url_v1";

function normalizeApiOrigin(raw) {
  return String(raw || "").trim().replace(/\/+$/, "");
}

function getTmdbEmbedApiBase() {
  try {
    const saved = localStorage.getItem(EMBED_API_STORAGE_KEY);
    if (saved !== null) return normalizeApiOrigin(saved);
  } catch {}
  return normalizeApiOrigin(CONFIG.TMDB_EMBED_API?.BASE_URL || "");
}

function saveTmdbEmbedApiBase(url) {
  const clean = normalizeApiOrigin(url);
  try {
    if (!clean) localStorage.removeItem(EMBED_API_STORAGE_KEY);
    else localStorage.setItem(EMBED_API_STORAGE_KEY, clean);
  } catch {}
  return clean;
}

function getTmdbEmbedProvidersList() {
  return Array.isArray(CONFIG.TMDB_EMBED_API?.PROVIDERS) ? CONFIG.TMDB_EMBED_API.PROVIDERS : [];
}

function detectDirectStreamKind(url, headers = {}) {
  const clean = String(url || "").split("?")[0].toLowerCase();
  if (clean.includes("/m3u8-proxy") || clean.endsWith(".m3u8")) return "hls";
  if (clean.includes("/ts-proxy") || /\.(mp4|mkv|webm|mov|avi)$/.test(clean)) return "video";
  if (headers && Object.keys(headers).length && !clean.includes("-proxy")) return "hls";
  return "video";
}

function isDirectlyDownloadableUrl(url) {
  const lower = String(url || "").toLowerCase();
  const clean = lower.split("?")[0];
  if (clean.endsWith(".m3u8") || lower.includes("/m3u8-proxy")) return false;
  return true;
}

function normalizeTmdbEmbedStreams(payload) {
  const rawList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.streams)
      ? payload.streams
      : Array.isArray(payload?.data)
        ? payload.data
        : [];

  return rawList
    .filter((item) => item && item.url)
    .map((item, idx) => {
      const mode = detectDirectStreamKind(item.url, item.headers);
      const subtitles = Array.isArray(item.subtitles)
        ? item.subtitles
            .filter((s) => s && s.url)
            .map((s, sIdx) => ({
              id: `sub-${idx}-${sIdx}`,
              src: s.url,
              lang: String(s.lang || "en").slice(0, 8),
              label: s.lang || `Sub ${sIdx + 1}`,
              needsConvert: /\.srt(\?|$)/i.test(s.url)
            }))
        : [];
      return {
        index: idx,
        name: item.name || item.provider || `Stream ${idx + 1}`,
        title: item.title || item.name || `Stream ${idx + 1}`,
        quality: String(item.quality || "Auto"),
        provider: String(item.provider || "api"),
        url: item.url,
        mode,
        downloadable: isDirectlyDownloadableUrl(item.url),
        subtitles
      };
    });
}

async function fetchTmdbEmbedStreams({ baseUrl, type, tmdbId, season, episode, providerId, signal }) {
  const cleanBase = normalizeApiOrigin(baseUrl);
  if (!cleanBase) throw new Error("Add your TMDB-Embed-API URL to load direct streams & MP4 downloads.");

  const apiType = type === "tv" ? "series" : "movie";
  const prefix = providerId && providerId !== "all"
    ? `${cleanBase}/api/streams/${encodeURIComponent(providerId)}/${apiType}/${encodeURIComponent(tmdbId)}`
    : `${cleanBase}/api/streams/${apiType}/${encodeURIComponent(tmdbId)}`;

  const url = new URL(prefix);
  if (apiType === "series") {
    url.searchParams.set("season", String(season || 1));
    url.searchParams.set("episode", String(episode || 1));
  }

  const res = await fetch(url.toString(), { signal });
  if (!res.ok) throw new Error(`TMDB-Embed-API HTTP ${res.status}`);
  const data = await res.json();
  return normalizeTmdbEmbedStreams(data);
}

async function fetchTmdbEmbedProvidersHealth(baseUrl) {
  const cleanBase = normalizeApiOrigin(baseUrl);
  if (!cleanBase) return null;
  const res = await fetch(`${cleanBase}/api/providers`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

function convertSrtToVtt(srtText) {
  const normalized = String(srtText || "")
    .replace(/^\uFEFF/, "")
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n");
  const body = normalized.replace(
    /(\d{2}:\d{2}:\d{2}),(\d{3})\s*-->\s*(\d{2}:\d{2}:\d{2}),(\d{3})/g,
    "$1.$2 --> $3.$4"
  );
  return `WEBVTT\n\n${body}`;
}
