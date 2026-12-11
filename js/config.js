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

  // Hosted embed servers & fallback configuration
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
        name: "VidLink",
        badge: "13+ Sources",
        movie: "https://vidlink.pro/movie/{id}?primaryColor=e50914&secondaryColor=0a0a0d&autoplay=true",
        tv: "https://vidlink.pro/tv/{id}/{season}/{episode}?primaryColor=e50914&secondaryColor=0a0a0d&autoplay=true&nextbutton=true"
      },
      {
        name: "VidNest",
        badge: "Ad-Free Multi",
        movie: "https://vidnest.fun/movie/{id}",
        tv: "https://vidnest.fun/tv/{id}/{season}/{episode}"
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
        name: "SuperEmbed",
        badge: "16 Servers",
        movie: "https://multiembed.mov/?video_id={id}&tmdb=1",
        tv: "https://multiembed.mov/?video_id={id}&tmdb=1&s={season}&e={episode}"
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
        name: "SmashyStream",
        badge: "Aggregator",
        movie: "https://player.smashystream.com/playere.php?tmdb={id}",
        tv: "https://player.smashystream.com/playere.php?tmdb={id}&season={season}&episode={episode}"
      },
      {
        name: "2Embed",
        badge: "Mirror",
        movie: "https://www.2embed.cc/embed/{id}",
        tv: "https://www.2embed.cc/embedtv/{id}&s={season}&e={episode}"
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
      },
      {
        name: "VidSrc CC",
        badge: "Mirror",
        movie: "https://vidsrc.cc/v2/embed/movie/{id}",
        tv: "https://vidsrc.cc/v2/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidSrc TO",
        badge: "Mirror",
        movie: "https://vidsrc.to/embed/movie/{id}",
        tv: "https://vidsrc.to/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "2Embed Skin",
        badge: "Mirror",
        movie: "https://www.2embed.skin/embed/{id}",
        tv: "https://www.2embed.skin/embedtv/{id}&s={season}&e={episode}"
      }
    ]
  }
};
