/* Absolute Padam — Discovery Ecosystem Catalog Definitions */
(() => {
  const MAIN_CATEGORIES = [
    {
      slug: "platforms",
      title: "Streaming Platforms",
      subtitle: "Netflix, Prime Video, Disney+, Apple TV+, JioHotstar and more",
      route: "/platforms",
      accent: "#e50914",
      gradient: "linear-gradient(135deg, #2a080d 0%, #140812 55%, #09090d 100%)",
      backdrop: "/56v2KjBlU4XaOv9rVYEQypROD7P.jpg",
      poster: "/ggFHVNu6YYI5L9pCfOacjizRGt.jpg"
    },
    {
      slug: "universes",
      title: "Cinematic Universes & Studios",
      subtitle: "Marvel, DC, Star Wars, Pixar, Studio Ghibli & major franchises",
      route: "/universes",
      accent: "#f59e0b",
      gradient: "linear-gradient(135deg, #291808 0%, #1a1109 55%, #09090d 100%)",
      backdrop: "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
      poster: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg"
    },
    {
      slug: "animation",
      title: "Animation",
      subtitle: "3D, 2D, stop-motion, adult animation, and iconic series",
      route: "/animation",
      accent: "#38bdf8",
      gradient: "linear-gradient(135deg, #082032 0%, #11192e 55%, #09090d 100%)",
      backdrop: "/Ab8uuQKDYltLfw0sjWi2B2K5411.jpg",
      poster: "/iiZZdoQBEYBv6id8su7ImL0oCbD.jpg"
    },
    {
      slug: "documentaries",
      title: "Documentaries",
      subtitle: "Nature, science, true crime, history, space, and biography",
      route: "/documentaries",
      accent: "#10b981",
      gradient: "linear-gradient(135deg, #072419 0%, #0d1d1a 55%, #09090d 100%)",
      backdrop: "/mDfJG3LC3Dqb67AZ52x3Z0jU0uB.jpg",
      poster: "/wV9e2y4myJ4KMFsyFFWYcUOPEK2.jpg"
    },
    {
      slug: "genres",
      title: "Genres",
      subtitle: "18 curated genres with combined year and rating filters",
      route: "/genres",
      accent: "#a855f7",
      gradient: "linear-gradient(135deg, #200b30 0%, #150c21 55%, #09090d 100%)",
      backdrop: "/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg",
      poster: "/qJ2tW6WMUDux911r6m7haRef0WH.jpg"
    },
    {
      slug: "international",
      title: "International Cinema",
      subtitle: "Malayalam, Korean, Japanese, Tamil, French, Iranian & world film",
      route: "/international",
      accent: "#14b8a6",
      gradient: "linear-gradient(135deg, #082424 0%, #0d1b1e 55%, #09090d 100%)",
      backdrop: "/TU9NIjwzjoKPwQHoHshkFcQUCG.jpg",
      poster: "/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg"
    },
    {
      slug: "classics",
      title: "Classics & Cult Cinema",
      subtitle: "Golden age icons, cult favorites, and world cinema masterpieces",
      route: "/classics",
      accent: "#eab308",
      gradient: "linear-gradient(135deg, #261e09 0%, #1a150b 55%, #09090d 100%)",
      backdrop: "/tmU7GeKVybMWFButWEGl2M4GeiP.jpg",
      poster: "/3bhkrj58Vtu7enYsRolD1fZdja1.jpg"
    },
    {
      slug: "upcoming",
      title: "Upcoming & Theatrical",
      subtitle: "In theatres now, upcoming sequels, and release calendar",
      route: "/upcoming",
      accent: "#fb7185",
      gradient: "linear-gradient(135deg, #2b0a17 0%, #1b0c14 55%, #09090d 100%)",
      backdrop: "/xOMo8BRK7PfcJv9JCnx7s5hj0PX.jpg",
      poster: "/1pdfLvkbY9ohJlCjQH2CZjjYVvJ.jpg"
    }
  ];

  const PLATFORMS = [
    {
      slug: "netflix",
      name: "Netflix",
      shortLogo: "N",
      tagline: "Global originals, prestige series, and licensed blockbusters",
      providerId: 8,
      networkId: 213,
      region: "IN",
      accent: "#e50914",
      logoPath: "/pbpMk2JmcoNnQwx5JGpXngfoWtp.jpg",
      gradient: "linear-gradient(160deg, #3b0509 0%, #170608 55%, #09090d 100%)"
    },
    {
      slug: "prime-video",
      name: "Amazon Prime Video",
      shortLogo: "prime",
      tagline: "Amazon Originals, regional hits, and theatrical rentals",
      providerId: 119,
      networkId: 1024,
      region: "IN",
      accent: "#00a8e1",
      logoPath: "/pvske1MyAoymrs5bguRfVqYiM9a.jpg",
      gradient: "linear-gradient(160deg, #05293d 0%, #071420 55%, #09090d 100%)"
    },
    {
      slug: "disney-plus",
      name: "Disney+",
      shortLogo: "Disney+",
      tagline: "Disney, Pixar, Marvel, Star Wars, and National Geographic",
      providerId: 337,
      networkId: 2739,
      region: "US",
      accent: "#2563eb",
      logoPath: "/97yvRBw1GzX7fXprcFWW0er19ot.jpg",
      gradient: "linear-gradient(160deg, #071c4a 0%, #081026 55%, #09090d 100%)"
    },
    {
      slug: "apple-tv",
      name: "Apple TV+",
      shortLogo: "tv+",
      tagline: "Cinematic Apple Originals across sci-fi, drama, and comedy",
      providerId: 350,
      networkId: 2552,
      region: "IN",
      accent: "#e4e4e7",
      logoPath: "/2E03IAZsX4ZaUqM7tXlctEPMGWS.jpg",
      gradient: "linear-gradient(160deg, #27272a 0%, #121216 55%, #09090d 100%)"
    },
    {
      slug: "hbo-max",
      name: "HBO / Max",
      shortLogo: "MAX",
      tagline: "Prestige television, Warner Bros. cinema, and Max Originals",
      providerId: 1899,
      networkId: 49,
      region: "US",
      accent: "#7c3aed",
      logoPath: "/jbe4gVSfRlbPTdESXhEKpornsfu.jpg",
      gradient: "linear-gradient(160deg, #240c4a 0%, #120824 55%, #09090d 100%)"
    },
    {
      slug: "paramount-plus",
      name: "Paramount+",
      shortLogo: "P+",
      tagline: "Paramount Pictures franchises, Taylor Sheridan dramas, and Star Trek",
      providerId: 531,
      networkId: 4330,
      region: "US",
      accent: "#3b82f6",
      logoPath: "/h5DcR0J2EESLitnhR8xLG1QymTE.jpg",
      gradient: "linear-gradient(160deg, #071d47 0%, #081024 55%, #09090d 100%)"
    },
    {
      slug: "hulu",
      name: "Hulu",
      shortLogo: "hulu",
      tagline: "FX series, Hulu Originals, and next-day television",
      providerId: 15,
      networkId: 453,
      region: "US",
      accent: "#1ce783",
      logoPath: "/bxBlRPEPpMVDc4jMhSrTf2339DW.jpg",
      gradient: "linear-gradient(160deg, #06331f 0%, #071710 55%, #09090d 100%)"
    },
    {
      slug: "sony-liv",
      name: "Sony LIV",
      shortLogo: "LIV",
      tagline: "Indian originals, Malayalam & Hindi cinema, and acclaimed thrillers",
      providerId: 237,
      networkId: 2829,
      region: "IN",
      accent: "#6366f1",
      logoPath: "/odM9973kIv9hc6f1h2a2yU6u3sD.jpg",
      gradient: "linear-gradient(160deg, #171947 0%, #0b0c22 55%, #09090d 100%)"
    },
    {
      slug: "jiohotstar",
      name: "JioHotstar",
      shortLogo: "Hotstar",
      tagline: "Indian blockbusters, Specials, and HBO catalog",
      providerId: 122,
      networkId: 3919,
      region: "IN",
      accent: "#0ea5e9",
      logoPath: "/8N0DNa4BO3lH24KWv1EjJH4TxoD.jpg",
      gradient: "linear-gradient(160deg, #072942 0%, #08131f 55%, #09090d 100%)"
    },
    {
      slug: "zee5",
      name: "ZEE5",
      shortLogo: "ZEE5",
      tagline: "Hindi, Tamil, Telugu, and Malayalam originals and films",
      providerId: 232,
      networkId: 2590,
      region: "IN",
      accent: "#a855f7",
      logoPath: "/3n5s2sD9v5fA3J8y8sD5B3xX1cW.jpg",
      gradient: "linear-gradient(160deg, #2d0b47 0%, #140821 55%, #09090d 100%)"
    }
  ];

  const UNIVERSES = [
    {
      slug: "marvel",
      name: "Marvel",
      kind: "universe",
      companyId: 420,
      shortLogo: "MARVEL",
      tagline: "The MCU, Netflix Defenders, Spider-Man, X-Men, and standalone Marvel cinema",
      accent: "#e50914",
      gradient: "linear-gradient(135deg, #33060a 0%, #17080b 60%, #07070a 100%)",
      backdrop: "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
      poster: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
      hasTimeline: true,
      timelineSlug: "marvel",
      specialSections: {
        mcuMovies: [1726, 1724, 10138, 10195, 1771, 24428, 68721, 76338, 100402, 118340, 99861, 102899, 271110, 284052, 283995, 315635, 284053, 284054, 299536, 363088, 299537, 299534, 429617, 497698, 566525, 524434, 634649, 453395, 616037, 505642, 640146, 447365, 609681, 533535, 617126, 969681, 1003596, 1003598],
        mcuSeries: [85271, 88396, 84958, 91363, 88329, 92749, 92782, 92783, 114472, 138501],
        phase6Queries: [
          { query: "Eyes of Wakanda", type: "tv", year: 2025 },
          { query: "Marvel Zombies", type: "tv", year: 2025 },
          { query: "Wonder Man", type: "tv", year: 2026 },
          { query: "Daredevil: Born Again", type: "tv", year: 2025 },
          { query: "The Punisher: One Last Kill", type: "movie", year: 2026 },
          { query: "VisionQuest", type: "tv", year: 2026 },
          { query: "Your Friendly Neighborhood Spider-Man", type: "tv", year: 2025 }
        ],
        netflixMarvel: [61889, 38472, 62126, 62127, 62285, 67178],
        spiderMan: [
          { group: "Sam Raimi Trilogy", ids: [557, 558, 559] },
          { group: "The Amazing Spider-Man", ids: [1930, 102382] },
          { group: "MCU Spider-Man", ids: [315635, 429617, 634649, 969681] },
          { group: "Spider-Verse Animation", ids: [324857, 569094] }
        ],
        xMen: [
          { group: "Original X-Men Trilogy", ids: [36657, 36658, 36668] },
          { group: "Wolverine Solo", ids: [2080, 76170, 263115] },
          { group: "X-Men Prequels", ids: [49538, 127585, 246655, 320288] },
          { group: "Deadpool", ids: [293660, 383498, 533535] }
        ],
        otherMarvel: [36647, 36586, 36648, 9738, 1979, 1250, 71676, 335983, 580489, 912649, 526896]
      }
    },
    {
      slug: "dc",
      name: "DC Universe",
      kind: "universe",
      companyId: 9993,
      shortLogo: "DC",
      tagline: "From Man of Steel and The Dark Knight to The Batman and DC series",
      accent: "#38bdf8",
      gradient: "linear-gradient(135deg, #071e33 0%, #0b1322 60%, #07070a 100%)",
      backdrop: "/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg",
      poster: "/74xTEgt7R36Fpooo50r9T25onhq.jpg",
      hasTimeline: true,
      timelineSlug: "dc",
      specialSections: {
        dcu: {
          movieIds: [1061474],
          tvIds: [223364, 110492],
          queries: [
            { query: "Supergirl", type: "movie" },
            { query: "Lanterns", type: "tv" },
            { query: "Man of Tomorrow", type: "movie" }
          ]
        },
        dceu: {
          movieIds: [49521, 209112, 297761, 297762, 141052, 297802, 287947, 495764, 464052, 791373, 436969, 436270, 594767, 298618, 565770, 572802],
          tvIds: [110492]
        },
        elseworlds: {
          movieIds: [414906, 475557, 889737, 272, 155, 49026],
          tvIds: [194764]
        },
        arrowverse: {
          movieIds: [],
          tvIds: [1412, 60735, 62688, 62643, 89247, 71663, 95057]
        }
      },
      movieIds: [272, 155, 49026, 49521, 209112, 297761, 297762, 141052, 297802, 287947, 475557, 495764, 464052, 791373, 436969, 414906, 436270, 298618, 565770, 572802],
      tvIds: [1412, 60735, 79501, 110492, 194764]
    },
    {
      slug: "star-wars",
      name: "Star Wars",
      kind: "universe",
      logoMovieId: 11,
      shortLogo: "STAR WARS",
      tagline: "Skywalker Saga, anthology films, animated wars, and live-action series",
      accent: "#eab308",
      gradient: "linear-gradient(135deg, #261e06 0%, #141108 60%, #07070a 100%)",
      backdrop: "/k6EOrckWFuz7I4z4wiRwz8zsj4H.jpg",
      poster: "/6FfCtAuVAW8XJjZ7eWeLibRLWTw.jpg",
      hasTimeline: true,
      timelineSlug: "star-wars",
      movieIds: [11, 1891, 1892, 1893, 1894, 1895, 140607, 330459, 181808, 348350, 181812],
      tvIds: [82856, 83867, 115036, 92830, 114461, 4194]
    },
    {
      slug: "wizarding-world",
      name: "Wizarding World",
      kind: "universe",
      logoMovieId: 671,
      shortLogo: "WIZARDING WORLD",
      tagline: "All eight Harry Potter films and the Fantastic Beasts prequel trilogy",
      accent: "#a855f7",
      gradient: "linear-gradient(135deg, #1f0a36 0%, #12091f 60%, #07070a 100%)",
      backdrop: "/hziiv14OpD73u9gAak4XDDfBKa2.jpg",
      poster: "/wuMc08IPKEatf9rnMNXvIDxqP4W.jpg",
      hasTimeline: true,
      timelineSlug: "wizarding-world",
      movieIds: [671, 672, 673, 674, 675, 767, 12444, 12445, 259316, 338952, 338953],
      tvIds: []
    },
    {
      slug: "monsterverse",
      name: "MonsterVerse",
      kind: "universe",
      companyId: 923,
      shortLogo: "MONSTERVERSE",
      tagline: "Godzilla, Kong, and the Titans of Legendary's MonsterVerse",
      accent: "#10b981",
      gradient: "linear-gradient(135deg, #06241b 0%, #091714 60%, #07070a 100%)",
      backdrop: "/inJjDhCjfhh3RtrJWBmmDqeuSYC.jpg",
      poster: "/pgqgaUx1cJb5oZQQ5v0tNARCeBp.jpg",
      hasTimeline: true,
      timelineSlug: "monsterverse",
      movieIds: [124905, 293167, 373571, 399566, 823464],
      tvIds: [202411]
    },
    {
      slug: "middle-earth",
      name: "Middle-earth",
      kind: "universe",
      logoMovieId: 120,
      shortLogo: "MIDDLE-EARTH",
      tagline: "The Lord of the Rings, The Hobbit, and The Rings of Power",
      accent: "#d97706",
      gradient: "linear-gradient(135deg, #241807 0%, #140f08 60%, #07070a 100%)",
      backdrop: "/2u7zbn8EudG6kLlBzUYqP8RyFU4.jpg",
      poster: "/6oom5QYQ2yQTMJIbnvbkBL9cHo6.jpg",
      movieIds: [120, 121, 122, 49051, 57158, 122917],
      tvIds: [84773]
    },
    {
      slug: "fast-and-furious",
      name: "Fast & Furious",
      kind: "universe",
      logoMovieId: 9799,
      shortLogo: "FAST & FURIOUS",
      tagline: "High-octane heists from Los Angeles streets to global espionage",
      accent: "#f97316",
      gradient: "linear-gradient(135deg, #291206 0%, #170d08 60%, #07070a 100%)",
      poster: "/fiVW06jE7z9YnO4trhaMEdclSiC.jpg",
      movieIds: [9799, 584, 9615, 13804, 51497, 82992, 168259, 337339, 384018, 385128, 385687],
      tvIds: []
    },
    {
      slug: "jurassic",
      name: "Jurassic Park / World",
      kind: "universe",
      logoMovieId: 329,
      shortLogo: "JURASSIC",
      tagline: "Isla Nublar, Isla Sorna, and the Jurassic World trilogy",
      accent: "#22c55e",
      gradient: "linear-gradient(135deg, #072410 0%, #0b170f 60%, #07070a 100%)",
      poster: "/oU7Oq2kFAAlGqbU4VoAE36g4hoI.jpg",
      hasTimeline: true,
      timelineSlug: "jurassic",
      movieIds: [329, 330, 331, 135397, 351286, 507086],
      tvIds: [93741]
    },
    {
      slug: "transformers",
      name: "Transformers",
      kind: "universe",
      logoMovieId: 1858,
      shortLogo: "TRANSFORMERS",
      tagline: "Autobots and Decepticons across live-action and animated cinema",
      accent: "#3b82f6",
      gradient: "linear-gradient(135deg, #091833 0%, #0b1121 60%, #07070a 100%)",
      poster: "/gPbM0MK8CP8A174rmUwGsADNYKD.jpg",
      movieIds: [1858, 8373, 38356, 91314, 335988, 424783, 667538, 698687],
      tvIds: []
    },
    {
      slug: "mission-impossible",
      name: "Mission: Impossible",
      kind: "universe",
      logoMovieId: 954,
      shortLogo: "M:I",
      tagline: "Ethan Hunt and the IMF's signature practical-stunt espionage",
      accent: "#ef4444",
      gradient: "linear-gradient(135deg, #2b0909 0%, #170a0a 60%, #07070a 100%)",
      poster: "/NNxYkU70HPurnNCSiCjYAmacwm.jpg",
      movieIds: [954, 955, 956, 56292, 177677, 353081, 575264],
      tvIds: []
    }
  ];

  const STUDIOS = [
    { slug: "pixar", name: "Pixar Animation Studios", companyId: 3, poster: "/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg", tagline: "Heartfelt 3D storytelling from Toy Story to Inside Out 2", accent: "#38bdf8", gradient: "linear-gradient(135deg, #082032 0%, #0c1624 60%, #07070a 100%)" },
    { slug: "disney-animation", name: "Walt Disney Animation Studios", companyId: 6125, poster: "/mBaXZ95R2OxueZhvQbcEWy2DqyO.jpg", tagline: "Timeless musicals and modern animated classics", accent: "#60a5fa", gradient: "linear-gradient(135deg, #0a1b3b 0%, #0d1324 60%, #07070a 100%)" },
    { slug: "dreamworks", name: "DreamWorks Animation", companyId: 521, poster: "/wTnV3PCVW5O92JMrFvvrRcV39RU.jpg", tagline: "How to Train Your Dragon, Kung Fu Panda, Shrek, and The Wild Robot", accent: "#2dd4bf", gradient: "linear-gradient(135deg, #082424 0%, #0b171a 60%, #07070a 100%)" },
    { slug: "illumination", name: "Illumination", companyId: 6704, poster: "/qNBAXBIQlnOThrVvA6mA2B5ggV6.jpg", tagline: "Despicable Me, Minions, Sing, and The Super Mario Bros. Movie", accent: "#facc15", gradient: "linear-gradient(135deg, #292207 0%, #171409 60%, #07070a 100%)" },
    { slug: "sony-animation", name: "Sony Pictures Animation", companyId: 2251, poster: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg", tagline: "Spider-Verse, The Mitchells vs. the Machines, and boundary-pushing 3D", accent: "#f43f5e", gradient: "linear-gradient(135deg, #2b0913 0%, #170a10 60%, #07070a 100%)" },
    { slug: "ghibli", name: "Studio Ghibli", companyId: 10342, poster: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg", tagline: "Hand-crafted worlds by Hayao Miyazaki and Isao Takahata", accent: "#34d399", gradient: "linear-gradient(135deg, #072619 0%, #0b1a14 60%, #07070a 100%)" },
    { slug: "warner-animation", name: "Warner Bros. Animation", companyId: 2785, poster: "/l45U6k39tE9345g3tQ4e1nQ2z2j.jpg", tagline: "DC animated features, Batman: TAS, and classic Looney Tunes", accent: "#818cf8", gradient: "linear-gradient(135deg, #131538 0%, #0d0e21 60%, #07070a 100%)" }
  ];

  const ALL_GENRES = [
    { slug: "action", name: "Action", movieGenre: "28", tvGenre: "10759", desc: "High-stakes stunts, martial arts, and kinetic set-pieces." },
    { slug: "adventure", name: "Adventure", movieGenre: "12", tvGenre: "10759", desc: "Expeditions, quests, and uncharted worlds." },
    { slug: "thriller", name: "Thriller", movieGenre: "53", tvGenre: "9648", desc: "Relentless tension, cat-and-mouse chases, and high suspense." },
    { slug: "psychological-thriller", name: "Psychological Thriller", movieGenre: "53", tvGenre: "9648", keyword: "9717|12565", desc: "Paranoia, mind games, and fractured psyches." },
    { slug: "crime", name: "Crime", movieGenre: "80", tvGenre: "80", desc: "Heists, syndicates, detectives, and moral gray zones." },
    { slug: "mystery", name: "Mystery", movieGenre: "9648", tvGenre: "9648", desc: "Whodunits, cold cases, and slow-burn investigations." },
    { slug: "science-fiction", name: "Science Fiction", movieGenre: "878", tvGenre: "10765", desc: "Space odysseys, AI, dystopias, and speculative futures." },
    { slug: "fantasy", name: "Fantasy", movieGenre: "14", tvGenre: "10765", desc: "Mythic realms, magic systems, and epic folklore." },
    { slug: "horror", name: "Horror", movieGenre: "27", tvGenre: "9648", desc: "Supernatural dread, folk horror, and survival terror." },
    { slug: "comedy", name: "Comedy", movieGenre: "35", tvGenre: "35", desc: "Sharp satires, buddy comedies, and heartfelt laughs." },
    { slug: "romance", name: "Romance", movieGenre: "10749", tvGenre: "18", desc: "Intimate love stories, longing, and modern relationships." },
    { slug: "drama", name: "Drama", movieGenre: "18", tvGenre: "18", desc: "Character-driven stories and emotional weight." },
    { slug: "historical", name: "Historical", movieGenre: "36", tvGenre: "18", desc: "Period epics, revolutions, and bygone eras." },
    { slug: "war", name: "War", movieGenre: "10752", tvGenre: "10768", desc: "Frontline stories, strategy, and the human cost of conflict." },
    { slug: "survival", name: "Survival", movieGenre: "12|53", tvGenre: "10759", keyword: "10349", desc: "Endurance against nature, isolation, and disaster." },
    { slug: "supernatural", name: "Supernatural", movieGenre: "27|14", tvGenre: "10765", keyword: "6152|9715", desc: "Hauntings, occult mysteries, and otherworldly forces." },
    { slug: "musical", name: "Musical", movieGenre: "10402", tvGenre: "10402", desc: "Showstopping choreography and story-driven soundtracks." },
    { slug: "biography", name: "Biography", movieGenre: "36|18", tvGenre: "99", keyword: "5565", desc: "Portraits of real pioneers, artists, and historical figures." }
  ];

  const INTERNATIONAL_INDUSTRIES = [
    { slug: "malayalam", name: "Malayalam Cinema", country: "IN", lang: "ml", industry: "Mollywood", desc: "Naturalistic storytelling, grounded thrillers, and acclaimed new-wave cinema from Kerala." },
    { slug: "tamil", name: "Tamil Cinema", country: "IN", lang: "ta", industry: "Kollywood", desc: "High-craft action, neo-noir, and socially rooted dramas from Chennai." },
    { slug: "telugu", name: "Telugu Cinema", country: "IN", lang: "te", industry: "Tollywood", desc: "Grand mythic spectacles, mass entertainers, and genre-bending hits." },
    { slug: "hindi", name: "Hindi Cinema", country: "IN", lang: "hi", industry: "Bollywood", desc: "Pan-Indian dramas, musicals, thrillers, and independent Mumbai cinema." },
    { slug: "kannada", name: "Kannada Cinema", country: "IN", lang: "kn", industry: "Sandalwood", desc: "Mythic folklore, crime sagas, and inventive coastal stories." },
    { slug: "bengali", name: "Bengali Cinema", country: "IN", lang: "bn", industry: "Tollywood (Bengal)", desc: "From Satyajit Ray's humanist classics to modern Kolkata thrillers." },
    { slug: "japanese", name: "Japanese Cinema", country: "JP", lang: "ja", industry: "Japan", desc: "Kurosawa, Kore-eda, Studio Ghibli, and sharp contemporary thrillers." },
    { slug: "korean", name: "Korean Cinema", country: "KR", lang: "ko", industry: "South Korea", desc: "Bong Joon-ho, Park Chan-wook, and globally celebrated series." },
    { slug: "chinese", name: "Chinese Cinema", country: "CN", lang: "zh", industry: "Mainland / HK / Taiwan", desc: "Wuxia epics, Wong Kar-wai romances, and modern sci-fi." },
    { slug: "french", name: "French Cinema", country: "FR", lang: "fr", industry: "France", desc: "New Wave roots, razor-sharp crime, and intimate character studies." },
    { slug: "italian", name: "Italian Cinema", country: "IT", lang: "it", industry: "Italy", desc: "Neorealism, Sergio Leone westerns, and modern auteur dramas." },
    { slug: "spanish", name: "Spanish Cinema", country: "ES", lang: "es", industry: "Spain & Latin America", desc: "Almodovar, del Toro, and taut Iberian mysteries." },
    { slug: "british", name: "British Cinema", country: "GB", lang: "en", industry: "United Kingdom", desc: "Period dramas, dry comedies, and gritty London crime." },
    { slug: "hollywood", name: "Hollywood", country: "US", lang: "en", industry: "United States", desc: "Major studio tentpoles, New Hollywood classics, and American indies." },
    { slug: "iranian", name: "Iranian Cinema", country: "IR", lang: "fa", industry: "Iran", desc: "Asghar Farhadi, Abbas Kiarostami, and deeply human moral dramas." }
  ];

  const DOCUMENTARY_SUBCATEGORIES = [
    { slug: "nature", name: "Nature & Wildlife", query: "nature wildlife planet earth" },
    { slug: "science", name: "Science & Technology", query: "science technology artificial intelligence" },
    { slug: "history", name: "History", query: "history ancient civilization" },
    { slug: "true-crime", name: "True Crime", query: "murder crime investigation" },
    { slug: "sports", name: "Sports", query: "sports formula 1 olympics" },
    { slug: "music", name: "Music & Artists", query: "music concert band" },
    { slug: "biography", name: "Biography", query: "biography portrait life" },
    { slug: "politics", name: "Politics & Society", query: "politics society democracy" },
    { slug: "space", name: "Space & Astronomy", query: "space nasa cosmos apollo" },
    { slug: "war", name: "War & Military History", query: "world war military" },
    { slug: "travel", name: "Travel & Exploration", query: "expedition ocean mountain" },
    { slug: "food", name: "Food & Culture", query: "chef food culinary" }
  ];

  const FEATURED_PEOPLE = [
    { id: 525, slug: "christopher-nolan", name: "Christopher Nolan", role: "Director & Writer" },
    { id: 137427, slug: "denis-villeneuve", name: "Denis Villeneuve", role: "Director" },
    { id: 1032, slug: "martin-scorsese", name: "Martin Scorsese", role: "Director" },
    { id: 488, slug: "steven-spielberg", name: "Steven Spielberg", role: "Director" },
    { id: 138, slug: "quentin-tarantino", name: "Quentin Tarantino", role: "Director & Writer" },
    { id: 2710, slug: "james-cameron", name: "James Cameron", role: "Director" },
    { id: 6193, slug: "leonardo-dicaprio", name: "Leonardo DiCaprio", role: "Actor" },
    { id: 2037, slug: "cillian-murphy", name: "Cillian Murphy", role: "Actor" },
    { id: 3223, slug: "robert-downey-jr", name: "Robert Downey Jr.", role: "Actor" },
    { id: 3894, slug: "christian-bale", name: "Christian Bale", role: "Actor" },
    { id: 30614, slug: "ryan-gosling", name: "Ryan Gosling", role: "Actor" },
    { id: 11614, slug: "m-night-shyamalan", name: "M. Night Shyamalan", role: "Director & Writer" }
  ];

  window.APDiscoverData = {
    MAIN_CATEGORIES,
    PLATFORMS,
    UNIVERSES,
    STUDIOS,
    ALL_GENRES,
    INTERNATIONAL_INDUSTRIES,
    DOCUMENTARY_SUBCATEGORIES,
    FEATURED_PEOPLE
  };
})();
