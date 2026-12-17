// Paste your TMDB key here (either the "API Key" or the "API Read Access Token").
// Get one free at https://www.themoviedb.org/settings/api
const CONFIG = {
  TMDB_KEY: "7b4a19bf6558f129febeb993fd5fd36f",
  REGION: "IN",     // country code used for "Where to watch" (e.g. US, GB, IN)
  LANG: "en-US",

  // Self-hosted Inside4ndroid/TMDB-Embed-API (returns direct JSON MP4/HLS streams for playing & downloading)
  // Set BASE_URL (e.g. "http://localhost:8787") here or directly inside watch.html's Downloads / API panel.
  TMDB_EMBED_API: {
    BASE_URL: "",
    PROVIDERS: [
      { id: "showbox", name: "Showbox / FebBox" },
      { id: "4khdhub", name: "4KHDHub" },
      { id: "vixsrc", name: "VixSrc" },
      { id: "videasy", name: "Videasy" },
      { id: "vidlink", name: "VidLink Direct" },
      { id: "dahmermovies", name: "DahmerMovies" },
      { id: "streamflix", name: "StreamFlix" },
      { id: "vaplayer", name: "VaPlayer" },
      { id: "castletv", name: "CastleTV" },
      { id: "hdghartv", name: "HDGharTV" },
      { id: "netmirror", name: "NetMirror" },
      { id: "onetouchtv", name: "OneTouchTV" },
      { id: "zxcstreams", name: "ZXCStreams" }
    ]
  },

  // Hosted ad-clean embed servers & fallback configuration
  NEXTSTREAM: {
    API_BASE: "",
    API_KEY: "nx_0dcbc23d87003e12f292551bf00e325c",
    MOVIE_URL: "https://api.codespecters.com/embed/movie/{id}?apikey={apikey}",
    TV_URL: "https://api.codespecters.com/embed/tv/{id}/{season}/{episode}?apikey={apikey}",
    SOURCES: [
      {
        name: "Player",
        badge: "Default",
        movie: "https://api.codespecters.com/embed/movie/{id}?apikey={apikey}",
        tv: "https://api.codespecters.com/embed/tv/{id}/{season}/{episode}?apikey={apikey}"
      },
      {
        name: "VidNest",
        badge: "Ad-Free Multi",
        movie: "https://vidnest.fun/movie/{id}",
        tv: "https://vidnest.fun/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidLink",
        badge: "13+ Sources",
        movie: "https://vidlink.pro/movie/{id}?primaryColor=e50914&secondaryColor=0a0a0d&autoplay=true",
        tv: "https://vidlink.pro/tv/{id}/{season}/{episode}?primaryColor=e50914&secondaryColor=0a0a0d&autoplay=true&nextbutton=true"
      },
      {
        name: "VidFast",
        badge: "Fast",
        movie: "https://vidfast.pro/movie/{id}?autoPlay=true&theme=e50914",
        tv: "https://vidfast.pro/tv/{id}/{season}/{episode}?autoPlay=true&theme=e50914"
      },
      {
        name: "VidRock",
        badge: "Multi-Server",
        movie: "https://vidrock.net/movie/{id}",
        tv: "https://vidrock.net/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidSrc PM",
        badge: "Multi-Sub",
        movie: "https://vidsrc.pm/embed/movie/{id}",
        tv: "https://vidsrc.pm/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "AutoEmbed",
        badge: "Multi-Sub",
        movie: "https://autoembed.co/movie/tmdb/{id}",
        tv: "https://autoembed.co/tv/tmdb/{id}-{season}-{episode}"
      },
      {
        name: "MoviesAPI",
        badge: "HD",
        movie: "https://moviesapi.to/movie/{id}",
        tv: "https://moviesapi.to/tv/{id}-{season}-{episode}"
      },
      {
        name: "Nontongo",
        badge: "Asian / Multi",
        movie: "https://www.nontongo.win/embed/movie/{id}",
        tv: "https://www.nontongo.win/embed/tv/{id}/{season}/{episode}"
      }
    ]
  },

  // Anime catalog (AniList + Jikan) and streaming sources (Hosted Embeds + ryanwtf7/hianime-api)
  ANIME: {
    ANILIST_URL: "https://graphql.anilist.co",
    JIKAN_URL: "https://api.jikan.moe/v4",
    HIANIME_API_BASE: "", // Optional self-hosted https://github.com/ryanwtf7/hianime-api URL (e.g. "http://localhost:4000")
    SOURCES: [
      {
        name: "VidNest Anime (Sub)",
        badge: "AniList · Sub",
        url: "https://vidnest.fun/anime/{anilistId}/{episode}/sub"
      },
      {
        name: "VidNest Anime (Dub)",
        badge: "AniList · Dub",
        url: "https://vidnest.fun/anime/{anilistId}/{episode}/dub"
      },
      {
        name: "VidLink Anime (Sub)",
        badge: "Multi-Source",
        url: "https://vidlink.pro/anime/{malId}/{episode}/sub?primaryColor=e50914&secondaryColor=0a0a0d&autoplay=true"
      },
      {
        name: "VidLink Anime (Dub)",
        badge: "Multi-Source",
        url: "https://vidlink.pro/anime/{malId}/{episode}/dub?primaryColor=e50914&secondaryColor=0a0a0d&autoplay=true"
      },
      {
        name: "VidSrc Anime",
        badge: "Mirror",
        url: "https://vidsrc.icu/embed/anime/{anilistId}/{episode}/0"
      },
      {
        name: "AutoEmbed Anime",
        badge: "Mirror",
        url: "https://player.autoembed.cc/embed/anime/{anilistId}/{episode}"
      }
    ]
  },

  SUPABASE: {
    URL: "https://ifejtbxgbroetcjwzmws.supabase.co",
    KEY: "sb_publishable_B3X-SsCs3DAOyo_7phOJAA_Qvpz7uYn"
  }
};
