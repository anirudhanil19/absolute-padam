// Paste your TMDB key here (either the "API Key" or the "API Read Access Token").
// Get one free at https://www.themoviedb.org/settings/api
const CONFIG = {
  TMDB_KEY: "7b4a19bf6558f129febeb993fd5fd36f",
  REGION: "IN",     // country code used for "Where to watch" (e.g. US, GB, IN)
  LANG: "en-US",

  // NexStream API & stream source configuration
  NEXTSTREAM: {
    API_BASE: "",
    API_KEY: "nx_0dcbc23d87003e12f292551bf00e325c",
    MOVIE_URL: "https://api.codespecters.com/embed/movie/{id}?apikey={apikey}",
    TV_URL: "https://api.codespecters.com/embed/tv/{id}/{season}/{episode}?apikey={apikey}",
    SOURCES: [
      {
        name: "NexStream",
        movie: "https://api.codespecters.com/embed/movie/{id}?apikey={apikey}",
        tv: "https://api.codespecters.com/embed/tv/{id}/{season}/{episode}?apikey={apikey}"
      }
    ]
  }
};
