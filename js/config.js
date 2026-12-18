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
        name: "NexStream",
        badge: "Alternate",
        movie: "https://api.codespecters.com/embed/movie/{id}?apikey={apikey}",
        tv: "https://api.codespecters.com/embed/tv/{id}/{season}/{episode}?apikey={apikey}"
      },
      {
        name: "VidPlay",
        badge: "VidSrc embed",
        movie: "https://vidsrc.to/embed/movie/{id}",
        tv: "https://vidsrc.to/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidNext",
        badge: "Multi-Source",
        movie: "https://vidnext.pro/movie/{id}",
        tv: "https://vidnext.pro/tv/{id}/{season}/{episode}"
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
      },
      {
        name: "Anthra",
        badge: "Embed",
        movie: "https://anthra.to/embed/movie/{id}",
        tv: "https://anthra.to/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Atlantic API",
        badge: "Embed",
        movie: "http://embed.atlantic.st/movie/{id}",
        tv: "http://embed.atlantic.st/tv/{id}/{season}/{episode}"
      },
      {
        name: "Cinemaos",
        badge: "Embed",
        movie: "https://cinemaos.tech/embed/movie/{id}",
        tv: "https://cinemaos.tech/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "CineSRC",
        badge: "Embed",
        movie: "https://cinesrc.st/embed/movie/{id}",
        tv: "https://cinesrc.st/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Cinextream API",
        badge: "Embed",
        movie: "https://cinextream.cc/embed/movie/{id}",
        tv: "https://cinextream.cc/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Cinezo API",
        badge: "Embed",
        movie: "https://cinezo.live/embed/movie/{id}",
        tv: "https://cinezo.live/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Fmov",
        badge: "Embed",
        movie: "https://fmov.my/embed/movie/{id}",
        tv: "https://fmov.my/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "frameXTV",
        badge: "Embed",
        movie: "https://framextv.fun/embed/movie/{id}",
        tv: "https://framextv.fun/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "FlaxMovies",
        badge: "Embed",
        movie: "https://flaxmovies.xyz/embed/movie/{id}",
        tv: "https://flaxmovies.xyz/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Kuroko",
        badge: "Embed",
        movie: "https://kuroko.cc/embed/movie/{id}",
        tv: "https://kuroko.cc/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Mapple Player",
        badge: "Embed",
        movie: "https://mappletv.uk/watch/movie/{id}",
        tv: "https://mappletv.uk/watch/tv/{id}-{season}-{episode}"
      },
      {
        name: "Nxsha Embed",
        badge: "Embed",
        movie: "https://web.nxsha.app/embed/movie/{id}",
        tv: "https://web.nxsha.app/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "PrimeSRC",
        badge: "Embed",
        movie: "https://primesrc.me/embed/movie?tmdb={id}",
        tv: "https://primesrc.me/embed/tv?tmdb={id}&season={season}&episode={episode}"
      },
      {
        name: "SuperEmbed",
        badge: "Multi-Source",
        movie: "https://www.superembed.stream/movie/{id}",
        tv: "https://www.superembed.stream/tv/{id}/{season}/{episode}"
      },
      {
        name: "Stellar API",
        badge: "Embed",
        movie: "https://stellar.rip/embed/movie/{id}",
        tv: "https://stellar.rip/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Streamflix Embed",
        badge: "Embed",
        movie: "https://embed.streamflix.one/movie/{id}",
        tv: "https://embed.streamflix.one/tv/{id}/{season}/{episode}"
      },
      {
        name: "TryEmbed",
        badge: "Embed",
        movie: "https://tryembed.us.cc/embed/movie/{id}",
        tv: "https://tryembed.us.cc/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Velarium",
        badge: "Embed",
        movie: "https://velarium.cc/embed/movie/{id}",
        tv: "https://velarium.cc/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidBolt",
        badge: "Embed",
        movie: "https://vidbolt.pro/embed/movie/{id}",
        tv: "https://vidbolt.pro/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidCine",
        badge: "Embed",
        movie: "https://vidcine.net/embed/movie/{id}",
        tv: "https://vidcine.net/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidCore",
        badge: "Embed",
        movie: "https://vidcore.net/movie/{id}",
        tv: "https://vidcore.net/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidCore.org",
        badge: "Embed",
        movie: "https://www.vidcore.org/movie/{id}",
        tv: "https://www.vidcore.org/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidFast VC",
        badge: "Fast",
        movie: "https://vidfast.vc/movie/{id}?autoPlay=true&theme=e50914",
        tv: "https://vidfast.vc/tv/{id}/{season}/{episode}?autoPlay=true&theme=e50914"
      },
      {
        name: "VidFlix",
        badge: "Embed",
        movie: "https://vidflix.club/movie/{id}",
        tv: "https://vidflix.club/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidGold",
        badge: "Embed",
        movie: "https://vidgold.net/embed/movie/{id}",
        tv: "https://vidgold.net/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidHawk",
        badge: "Embed",
        movie: "https://vidhawk.buzz/embed/movie/{id}",
        tv: "https://vidhawk.buzz/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidRift",
        badge: "Embed",
        movie: "https://vidrift.net/embed/movie/{id}",
        tv: "https://vidrift.net/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VixSrc",
        badge: "HD",
        movie: "https://vixsrc.to/movie/{id}",
        tv: "https://vixsrc.to/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidSrc.sh",
        badge: "Embed",
        movie: "https://vidsrc.sh/embed/movie/{id}",
        tv: "https://vidsrc.sh/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidSrc.to",
        badge: "Embed",
        movie: "https://vidsrc.to/embed/movie/{id}",
        tv: "https://vidsrc.to/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "VidUP",
        badge: "Embed",
        movie: "https://vidup.to/movie/{id}",
        tv: "https://vidup.to/tv/{id}/{season}/{episode}"
      },
      {
        name: "Viduki",
        badge: "Embed",
        movie: "https://www.viduki.net/embed/movie/{id}",
        tv: "https://www.viduki.net/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Vidy",
        badge: "Embed",
        movie: "https://www.vidy.st/embed/movie/{id}",
        tv: "https://www.vidy.st/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Vidly",
        badge: "Embed",
        movie: "https://vidly.pro/embed/movie/{id}",
        tv: "https://vidly.pro/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Vidzee",
        badge: "Multi-Source",
        movie: "https://player.vidzee.wtf/embed/movie/{id}",
        tv: "https://player.vidzee.wtf/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Vidzen",
        badge: "Embed",
        movie: "https://vidzen.fun/embed/movie/{id}",
        tv: "https://vidzen.fun/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Vumeto",
        badge: "Embed",
        movie: "https://vumeto.xyz/embed/movie/{id}",
        tv: "https://vumeto.xyz/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Vyla API",
        badge: "Embed",
        movie: "https://vyla.cc/embed/movie/{id}",
        tv: "https://vyla.cc/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "Yenime API",
        badge: "Embed",
        movie: "https://api.yenime.net/embed/movie/{id}",
        tv: "https://api.yenime.net/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "ZoryvaX API",
        badge: "Embed",
        movie: "https://zoryva.me/embed/movie/{id}",
        tv: "https://zoryva.me/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "0VIDADS",
        badge: "Ad-Free",
        movie: "https://0vidads.top/embed/movie/{id}",
        tv: "https://0vidads.top/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "1embed",
        badge: "Embed",
        movie: "https://1embed.lol/embed/movie/{id}",
        tv: "https://1embed.lol/embed/tv/{id}/{season}/{episode}"
      },
      {
        name: "2embed",
        badge: "Multi-Source",
        movie: "https://www.2embed.cc/embed/{id}",
        tv: "https://www.2embed.cc/embedtv/{id}&s={season}&e={episode}"
      },
      {
        name: "2embed.stream",
        badge: "Multi-Source",
        movie: "https://2embed.stream/embed/movie/{id}",
        tv: "https://2embed.stream/embed/tv/{id}/{season}/{episode}"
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
