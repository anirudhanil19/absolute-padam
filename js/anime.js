/* Anime Catalog (AniList GraphQL v2 + Jikan API v4) & HiAnime Stream Client */
(() => {
  const ANILIST_URL = CONFIG.ANIME?.ANILIST_URL || "https://graphql.anilist.co";
  const JIKAN_URL = CONFIG.ANIME?.JIKAN_URL || "https://api.jikan.moe/v4";
  const animeCache = new Map();

  async function anilistQuery(query, variables = {}) {
    const res = await fetch(ANILIST_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify({ query, variables })
    });
    if (!res.ok) throw new Error(`AniList HTTP ${res.status}`);
    const json = await res.json();
    if (json.errors?.length) throw new Error(json.errors[0].message || "AniList error");
    return json.data;
  }

  async function jikanGet(path, params = {}) {
    const url = new URL(JIKAN_URL + path);
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== "") url.searchParams.set(k, String(v));
    }
    const res = await fetch(url.toString());
    if (!res.ok) throw new Error(`Jikan HTTP ${res.status}`);
    return res.json();
  }

  function stripHtmlTags(str) {
    return String(str || "")
      .replace(/<br\s*\/?>/gi, " ")
      .replace(/<[^>]+>/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  function normalizeAniListMedia(m) {
    if (!m) return null;
    const title = m.title?.english || m.title?.romaji || m.title?.native || "Untitled Anime";
    const poster = m.coverImage?.extraLarge || m.coverImage?.large || m.coverImage?.medium || "";
    const banner = m.bannerImage || poster;
    const year = m.seasonYear || m.startDate?.year || "";
    const month = m.startDate?.month ? String(m.startDate.month).padStart(2, "0") : "01";
    const day = m.startDate?.day ? String(m.startDate.day).padStart(2, "0") : "01";
    const releaseDate = year ? `${year}-${month}-${day}` : "";
    const score = m.averageScore ? Number((m.averageScore / 10).toFixed(1)) : 0;

    return {
      id: m.id,
      malId: m.idMal || "",
      _type: "anime",
      _title: title,
      _year: year ? String(year) : "",
      _releaseDate: releaseDate,
      poster_path: poster,
      backdrop_path: banner,
      vote_average: score,
      popularity: m.popularity || 1,
      overview: stripHtmlTags(m.description),
      episodes: m.episodes || m.nextAiringEpisode?.episode || 12,
      format: m.format || "TV",
      genres: (m.genres || []).map((g) => ({ id: g, name: g })),
      trailer: m.trailer || null,
      original_language: "ja"
    };
  }

  function normalizeJikanMedia(item) {
    if (!item) return null;
    const title = item.title_english || item.title || "Untitled Anime";
    const poster = item.images?.jpg?.large_image_url || item.images?.jpg?.image_url || "";
    const year = item.year || (item.aired?.from ? item.aired.from.slice(0, 4) : "");
    return {
      id: item.mal_id,
      malId: item.mal_id,
      _isMalIdOnly: true,
      _type: "anime",
      _title: title,
      _year: year ? String(year) : "",
      _releaseDate: item.aired?.from ? item.aired.from.slice(0, 10) : "",
      poster_path: poster,
      backdrop_path: item.trailer?.images?.maximum_image_url || poster,
      vote_average: item.score ? Number(Number(item.score).toFixed(1)) : 0,
      popularity: item.members || 1,
      overview: stripHtmlTags(item.synopsis),
      episodes: item.episodes || 12,
      format: item.type || "TV",
      genres: (item.genres || []).map((g) => ({ id: g.name, name: g.name })),
      trailer: item.trailer?.youtube_id ? { site: "youtube", id: item.trailer.youtube_id } : null,
      original_language: "ja"
    };
  }

  const ANIME_LIST_FIELDS = `
    id
    idMal
    title { romaji english native }
    coverImage { extraLarge large }
    bannerImage
    seasonYear
    startDate { year month day }
    averageScore
    popularity
    episodes
    nextAiringEpisode { episode }
    format
    genres
    description(asHtml: false)
    trailer { id site }
  `;

  async function fetchAnimeCatalog() {
    const query = `
      query {
        trending: Page(page: 1, perPage: 20) {
          media(type: ANIME, sort: TRENDING_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        popular: Page(page: 1, perPage: 20) {
          media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        top10: Page(page: 1, perPage: 10) {
          media(type: ANIME, sort: SCORE_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        airing: Page(page: 1, perPage: 18) {
          media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        upcoming: Page(page: 1, perPage: 16) {
          media(type: ANIME, status: NOT_YET_RELEASED, sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        action: Page(page: 1, perPage: 18) {
          media(type: ANIME, genre: "Action", sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        fantasy: Page(page: 1, perPage: 18) {
          media(type: ANIME, genre: "Fantasy", sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        scifi: Page(page: 1, perPage: 18) {
          media(type: ANIME, genre: "Sci-Fi", sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        romance: Page(page: 1, perPage: 18) {
          media(type: ANIME, genre: "Romance", sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
        thriller: Page(page: 1, perPage: 18) {
          media(type: ANIME, genre: "Thriller", sort: POPULARITY_DESC, isAdult: false) { ${ANIME_LIST_FIELDS} }
        }
      }
    `;

    try {
      const data = await anilistQuery(query);
      const mapList = (arr) => (arr || []).map(normalizeAniListMedia).filter((x) => x && x.poster_path);
      return {
        trending: mapList(data.trending?.media),
        popular: mapList(data.popular?.media),
        top10: mapList(data.top10?.media),
        airing: mapList(data.airing?.media),
        upcoming: mapList(data.upcoming?.media),
        action: mapList(data.action?.media),
        fantasy: mapList(data.fantasy?.media),
        scifi: mapList(data.scifi?.media),
        romance: mapList(data.romance?.media),
        thriller: mapList(data.thriller?.media)
      };
    } catch {
      // Fallback to Jikan API v4 if AniList is unavailable
      const [topRes, nowRes, upRes] = await Promise.allSettled([
        jikanGet("/top/anime", { filter: "bypopularity", sfw: true, limit: 20 }),
        jikanGet("/seasons/now", { sfw: true, limit: 18 }),
        jikanGet("/seasons/upcoming", { sfw: true, limit: 16 })
      ]);
      const mapJikan = (r) => (r.status === "fulfilled" ? (r.value.data || []).map(normalizeJikanMedia).filter((x) => x?.poster_path) : []);
      const top = mapJikan(topRes);
      const now = mapJikan(nowRes);
      const up = mapJikan(upRes);
      return {
        trending: now.length ? now : top,
        popular: top,
        top10: top.slice(0, 10),
        airing: now,
        upcoming: up,
        action: top,
        fantasy: now,
        scifi: [],
        romance: [],
        thriller: []
      };
    }
  }

  async function searchAnime(q) {
    const clean = String(q || "").trim();
    if (!clean) return [];
    const query = `
      query ($search: String) {
        Page(page: 1, perPage: 24) {
          media(type: ANIME, search: $search, isAdult: false, sort: SEARCH_MATCH) {
            ${ANIME_LIST_FIELDS}
          }
        }
      }
    `;
    try {
      const data = await anilistQuery(query, { search: clean });
      const items = (data.Page?.media || []).map(normalizeAniListMedia).filter((x) => x && x.poster_path);
      if (items.length) return items;
    } catch {}

    try {
      const j = await jikanGet("/anime", { q: clean, sfw: true, limit: 24 });
      return (j.data || []).map(normalizeJikanMedia).filter((x) => x && x.poster_path);
    } catch {
      return [];
    }
  }

  async function fetchAnimeDetails(id) {
    const key = String(id);
    if (animeCache.has(key)) return animeCache.get(key);

    const query = `
      query ($id: Int) {
        Media(id: $id, type: ANIME) {
          ${ANIME_LIST_FIELDS}
          status
          duration
          studios(isMain: true) { nodes { name } }
          characters(sort: [ROLE, RELEVANCE], perPage: 8) {
            edges {
              node {
                name { full }
                image { medium }
              }
            }
          }
          recommendations(sort: RATING_DESC, perPage: 16) {
            nodes {
              mediaRecommendation {
                ${ANIME_LIST_FIELDS}
              }
            }
          }
        }
      }
    `;

    const data = await anilistQuery(query, { id: Number(id) });
    const m = data.Media;
    if (!m) throw new Error("Anime not found");
    const norm = normalizeAniListMedia(m);
    const ytTrailer = m.trailer?.site === "youtube" && m.trailer?.id ? [{ site: "YouTube", type: "Trailer", key: m.trailer.id, name: "Official Trailer" }] : [];
    const detail = {
      id: norm.id,
      malId: norm.malId,
      title: norm._title,
      name: norm._title,
      overview: norm.overview,
      backdrop_path: norm.backdrop_path,
      poster_path: norm.poster_path,
      release_date: norm._releaseDate,
      vote_average: norm.vote_average,
      runtime: m.duration || 24,
      episodes: norm.episodes || 12,
      format: norm.format,
      status: m.status || "",
      genres: norm.genres,
      credits: {
        cast: (m.characters?.edges || []).map((e) => ({
          name: e.node?.name?.full || "Character",
          profile_path: e.node?.image?.medium || ""
        }))
      },
      videos: { results: ytTrailer },
      recommendations: {
        results: (m.recommendations?.nodes || [])
          .map((n) => normalizeAniListMedia(n.mediaRecommendation))
          .filter((x) => x && x.poster_path)
      },
      similar: { results: [] }
    };
    animeCache.set(key, detail);
    return detail;
  }

  async function fetchHiAnimeStream(title, episode = 1, category = "sub") {
    const base = String(CONFIG.ANIME?.HIANIME_API_BASE || "").trim().replace(/\/+$/, "");
    if (!base || !title) return null;

    // Supports ryanwtf7/hianime-api REST endpoints
    const searchRes = await fetch(`${base}/api/v2/hianime/search?q=${encodeURIComponent(title)}`);
    if (!searchRes.ok) return null;
    const searchJson = await searchRes.json();
    const firstAnime = searchJson?.data?.animes?.[0] || searchJson?.animes?.[0];
    if (!firstAnime?.id) return null;

    const epRes = await fetch(`${base}/api/v2/hianime/anime/${encodeURIComponent(firstAnime.id)}/episodes`);
    if (!epRes.ok) return null;
    const epJson = await epRes.json();
    const episodes = epJson?.data?.episodes || epJson?.episodes || [];
    const targetEp = episodes.find((e) => Number(e.number) === Number(episode)) || episodes[Number(episode) - 1] || episodes[0];
    if (!targetEp?.episodeId) return null;

    const srcRes = await fetch(
      `${base}/api/v2/hianime/episode/sources?animeEpisodeId=${encodeURIComponent(targetEp.episodeId)}&category=${encodeURIComponent(category)}`
    );
    if (!srcRes.ok) return null;
    const srcJson = await srcRes.json();
    const sources = srcJson?.data?.sources || srcJson?.sources || [];
    const hlsSource = sources.find((s) => String(s.url || "").includes(".m3u8")) || sources[0];
    if (!hlsSource?.url) return null;

    const tracks = (srcJson?.data?.tracks || srcJson?.tracks || [])
      .filter((t) => t.kind === "captions" || t.kind === "subtitles")
      .map((t) => ({ label: t.label || "Sub", lang: "en", src: t.file || t.url || "" }));

    return {
      url: hlsSource.url,
      mode: String(hlsSource.url).includes(".m3u8") ? "hls" : "video",
      subtitles: tracks
    };
  }

  window.APAnime = {
    fetchAnimeCatalog,
    searchAnime,
    fetchAnimeDetails,
    fetchHiAnimeStream
  };
})();
