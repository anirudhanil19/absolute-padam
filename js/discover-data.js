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

  const MARVEL_TIMELINE = [
    { storyYear: '1943\u20131945', title: 'Captain America: The First Avenger', type: 'movie', earth: 'Earth-616', chrono_order: 1 },
    { storyYear: '1946', title: 'Agent Carter (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 2 },
    { storyYear: '1947', title: 'Agent Carter (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 3 },
    { storyYear: '1964', title: 'The Fantastic Four: First Steps', type: 'movie', earth: 'Earth-828', chrono_order: 4 },
    { storyYear: '1995', title: 'Captain Marvel', type: 'movie', earth: 'Earth-616', chrono_order: 5 },
    { storyYear: '1998', title: 'Blade', type: 'movie', earth: '', chrono_order: 6 },
    { storyYear: '2000', title: 'X-Men', type: 'movie', earth: 'Earth-10005', chrono_order: 7 },
    { storyYear: '2002', title: 'Blade II', type: 'movie', earth: '', chrono_order: 8 },
    { storyYear: '2002', title: 'Spider-Man', type: 'movie', earth: 'Earth-96283', chrono_order: 9 },
    { storyYear: '2003', title: 'X2: X-Men United', type: 'movie', earth: 'Earth-10005', chrono_order: 10 },
    { storyYear: '2003', title: 'Daredevil', type: 'movie', earth: '', chrono_order: 11 },
    { storyYear: '2004', title: 'Spider-Man 2', type: 'movie', earth: 'Earth-96283', chrono_order: 12 },
    { storyYear: '2004', title: 'The Punisher', type: 'movie', earth: '', chrono_order: 13 },
    { storyYear: '2004', title: 'Blade: Trinity', type: 'movie', earth: '', chrono_order: 14 },
    { storyYear: '2005', title: 'Elektra', type: 'movie', earth: '', chrono_order: 15 },
    { storyYear: '2005', title: 'Fantastic Four', type: 'movie', earth: '', chrono_order: 16 },
    { storyYear: '2005', title: 'Fantastic Four: Rise of the Silver Surfer', type: 'movie', earth: '', chrono_order: 17 },
    { storyYear: '2006', title: 'X-Men: The Last Stand', type: 'movie', earth: 'Earth-10005', chrono_order: 18 },
    { storyYear: '2007', title: 'Spider-Man 3', type: 'movie', earth: 'Earth-96283', chrono_order: 19 },
    { storyYear: '2008', title: 'Punisher: War Zone', type: 'movie', earth: '', chrono_order: 20 },
    { storyYear: '2008', title: 'Iron Man', type: 'movie', earth: 'Earth-616', chrono_order: 21 },
    { storyYear: '2010', title: 'Iron Man 2', type: 'movie', earth: 'Earth-616', chrono_order: 22 },
    { storyYear: '2010', title: 'The Incredible Hulk', type: 'movie', earth: 'Earth-616', chrono_order: 23 },
    { storyYear: '2010', title: 'Thor', type: 'movie', earth: 'Earth-616', chrono_order: 24 },
    { storyYear: '2012', title: 'The Avengers', type: 'movie', earth: 'Earth-616', chrono_order: 25 },
    { storyYear: '2012', title: 'The Amazing Spider-Man', type: 'movie', earth: 'Earth-120703', chrono_order: 26 },
    { storyYear: '2012', title: 'Iron Man 3', type: 'movie', earth: 'Earth-616', chrono_order: 27 },
    { storyYear: '2013', title: 'Thor: The Dark World', type: 'movie', earth: 'Earth-616', chrono_order: 28 },
    { storyYear: '2013', title: 'The Wolverine', type: 'movie', earth: 'Earth-10005', chrono_order: 29 },
    { storyYear: '2014', title: 'Captain America: The Winter Soldier', type: 'movie', earth: 'Earth-616', chrono_order: 30 },
    { storyYear: '2014', title: 'Guardians of the Galaxy', type: 'movie', earth: 'Earth-616', chrono_order: 31 },
    { storyYear: '2014', title: 'Guardians of the Galaxy Vol. 2', type: 'movie', earth: 'Earth-616', chrono_order: 32 },
    { storyYear: '2014', title: 'The Amazing Spider-Man 2', type: 'movie', earth: 'Earth-120703', chrono_order: 33 },
    { storyYear: '2015', title: 'Avengers: Age of Ultron', type: 'movie', earth: 'Earth-616', chrono_order: 34 },
    { storyYear: '2015', title: 'Ant-Man', type: 'movie', earth: 'Earth-616', chrono_order: 35 },
    { storyYear: '2015', title: 'Daredevil (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 36 },
    { storyYear: '2015', title: 'Jessica Jones (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 37 },
    { storyYear: '2015', title: 'Daredevil (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 38 },
    { storyYear: '2015', title: 'Luke Cage (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 39 },
    { storyYear: '2016', title: 'X-Men: Apocalypse', type: 'movie', earth: 'Earth-10005', chrono_order: 40 },
    { storyYear: '2016', title: 'Captain America: Civil War', type: 'movie', earth: 'Earth-616', chrono_order: 41 },
    { storyYear: '2016', title: 'Black Widow', type: 'movie', earth: 'Earth-616', chrono_order: 42 },
    { storyYear: '2016', title: 'Black Panther', type: 'movie', earth: 'Earth-616', chrono_order: 43 },
    { storyYear: '2016', title: 'Spider-Man: Homecoming', type: 'movie', earth: 'Earth-616', chrono_order: 44 },
    { storyYear: '2016', title: 'Doctor Strange', type: 'movie', earth: 'Earth-616', chrono_order: 45 },
    { storyYear: '2016', title: 'Iron Fist (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 46 },
    { storyYear: '2016', title: 'The Defenders', type: 'tv', earth: 'Earth-616', chrono_order: 47 },
    { storyYear: '2016', title: 'The Punisher (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 48 },
    { storyYear: '2016', title: 'Deadpool', type: 'movie', earth: 'Earth-10005', chrono_order: 49 },
    { storyYear: '2017', title: 'Logan', type: 'movie', earth: 'Earth-10005', chrono_order: 50 },
    { storyYear: '2017', title: 'Thor: Ragnarok', type: 'movie', earth: 'Earth-616', chrono_order: 51 },
    { storyYear: '2017', title: 'Jessica Jones (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 52 },
    { storyYear: '2017', title: 'Luke Cage (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 53 },
    { storyYear: '2017', title: 'Iron Fist (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 54 },
    { storyYear: '2017', title: 'Daredevil (Season 3)', type: 'tv', earth: 'Earth-616', chrono_order: 55 },
    { storyYear: '2017', title: 'The Punisher (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 56 },
    { storyYear: '2017', title: 'Deadpool 2', type: 'movie', earth: 'Earth-10005', chrono_order: 57 },
    { storyYear: '2018', title: 'Ant-Man and the Wasp', type: 'movie', earth: 'Earth-616', chrono_order: 58 },
    { storyYear: '2018', title: 'Avengers: Infinity War', type: 'movie', earth: 'Earth-616', chrono_order: 59 },
    { storyYear: '2018', title: 'Jessica Jones (Season 3)', type: 'tv', earth: 'Earth-616', chrono_order: 60 },
    { storyYear: '2018', title: 'X-Men: Dark Phoenix', type: 'movie', earth: 'Earth-10005', chrono_order: 61 },
    { storyYear: '2018', title: 'The New Mutants', type: 'movie', earth: '', chrono_order: 62 },
    { storyYear: '2018\u20132023', title: 'Avengers: Endgame', type: 'movie', earth: 'Earth-616', chrono_order: 63 },
    { storyYear: '2012 (Branch Timeline)', title: 'Loki (Season 1)', type: 'tv', earth: 'TVA', chrono_order: 64 },
    { storyYear: 'OUTSIDE TIME', title: 'Loki (Season 2)', type: 'tv', earth: 'TVA', chrono_order: 65 },
    { storyYear: 'VARIOUS YEARS', title: 'What If...? (Season 1)', type: 'tv', earth: 'Multiverse', chrono_order: 66 },
    { storyYear: 'VARIOUS YEARS', title: 'What If...? (Season 2)', type: 'tv', earth: 'Multiverse', chrono_order: 67 },
    { storyYear: 'VARIOUS YEARS', title: 'What If...? (Season 3)', type: 'tv', earth: 'Multiverse', chrono_order: 68 },
    { storyYear: '2023', title: 'WandaVision', type: 'tv', earth: 'Earth-616', chrono_order: 69 },
    { storyYear: '2023', title: 'The Falcon and the Winter Soldier', type: 'tv', earth: 'Earth-616', chrono_order: 70 },
    { storyYear: '2023', title: 'Shang-Chi and the Legend of the Ten Rings', type: 'movie', earth: 'Earth-616', chrono_order: 71 },
    { storyYear: '2023', title: 'Eternals', type: 'movie', earth: 'Earth-616', chrono_order: 72 },
    { storyYear: '2023', title: 'Spider-Man: Far From Home', type: 'movie', earth: 'Earth-616', chrono_order: 73 },
    { storyYear: '2023', title: 'Marvel Zombies', type: 'tv', earth: '', chrono_order: 74 },
    { storyYear: '2024', title: 'Spider-Man: No Way Home', type: 'movie', earth: 'Earth-616; Earth-96283; Earth-120703', chrono_order: 75 },
    { storyYear: '2024', title: 'Doctor Strange in the Multiverse of Madness', type: 'movie', earth: 'Earth-616; Earth-838', chrono_order: 76 },
    { storyYear: '2024', title: 'Hawkeye', type: 'tv', earth: 'Earth-616', chrono_order: 77 },
    { storyYear: '2024', title: 'Moon Knight', type: 'tv', earth: 'Earth-616', chrono_order: 78 },
    { storyYear: '2024', title: 'Black Panther: Wakanda Forever', type: 'movie', earth: 'Earth-616', chrono_order: 79 },
    { storyYear: '2024', title: 'Echo', type: 'tv', earth: 'Earth-616', chrono_order: 80 },
    { storyYear: '2024', title: 'She-Hulk: Attorney at Law', type: 'tv', earth: 'Earth-616', chrono_order: 81 },
    { storyYear: '2024', title: 'Ms. Marvel', type: 'tv', earth: 'Earth-616', chrono_order: 82 },
    { storyYear: '2024', title: 'Thor: Love and Thunder', type: 'movie', earth: 'Earth-616', chrono_order: 83 },
    { storyYear: '2024', title: 'Werewolf by Night', type: 'movie', earth: 'Earth-616', chrono_order: 84 },
    { storyYear: '2024', title: 'The Guardians of the Galaxy Holiday Special', type: 'movie', earth: 'Earth-616', chrono_order: 85 },
    { storyYear: '2024', title: 'Deadpool & Wolverine', type: 'movie', earth: 'Earth-10005', chrono_order: 86 },
    { storyYear: '2024', title: 'Agatha All Along', type: 'tv', earth: 'Earth-616', chrono_order: 87 },
    { storyYear: '2025', title: 'Eyes of Wakanda', type: 'tv', earth: 'Earth-616', chrono_order: 88 },
    { storyYear: '2025', title: 'Ironheart', type: 'tv', earth: 'Earth-616', chrono_order: 89 },
    { storyYear: '2025', title: 'Ant-Man and the Wasp: Quantumania', type: 'movie', earth: 'Earth-616', chrono_order: 90 },
    { storyYear: '2025', title: 'Guardians of the Galaxy Vol. 3', type: 'movie', earth: 'Earth-616', chrono_order: 91 },
    { storyYear: '2025', title: 'Secret Invasion', type: 'tv', earth: 'Earth-616', chrono_order: 92 },
    { storyYear: '2025', title: 'The Marvels', type: 'movie', earth: 'Earth-616', chrono_order: 93 },
    { storyYear: '2025\u20132027', title: 'Wonder Man', type: 'tv', earth: 'Earth-616', chrono_order: 94 },
    { storyYear: '2026', title: 'Daredevil: Born Again (Season 1)', type: 'tv', earth: 'Earth-616', chrono_order: 95 },
    { storyYear: '2027', title: 'Captain America: Brave New World', type: 'movie', earth: 'Earth-616', chrono_order: 96 },
    { storyYear: '2027', title: 'Thunderbolts*', type: 'movie', earth: 'Earth-616', chrono_order: 97 },
    { storyYear: '2027', title: 'Daredevil: Born Again (Season 2)', type: 'tv', earth: 'Earth-616', chrono_order: 98 },
    { storyYear: '2026', title: 'The Punisher: One Last Kill', type: 'movie', earth: 'Earth-616', chrono_order: 99 },
    { storyYear: '2028', title: 'Spider-Man: Brand New Day', type: 'movie', earth: 'Earth-616', chrono_order: 100 },
    { storyYear: '2028', title: 'VisionQuest', type: 'tv', earth: 'Earth-616', chrono_order: 101 },
    { storyYear: '2028', title: 'Avengers: Doomsday', type: 'movie', earth: 'Earth-616; Earth-828; Earth-10005; Earth-1127; TVA; Battleworld', chrono_order: 102 },
    { storyYear: '', title: 'Avengers: Secret Wars', type: 'movie', earth: 'Multiverse; Battleworld', chrono_order: 103 }
  ];

  const UNIVERSES = [
    {
      slug: "marvel",
      name: "Marvel",
      kind: "universe",
      companyId: 420,
      logoUrl: "/assets/marvel-studios-2016.svg",
      shortLogo: "MARVEL",
      tagline: "The MCU, Netflix Defenders, Spider-Man, X-Men, and standalone Marvel cinema",
      accent: "#e50914",
      gradient: "linear-gradient(135deg, #33060a 0%, #17080b 60%, #07070a 100%)",
      backdrop: "/7RyHsO4yDXtBv1zUU3mTpHeQ0d5.jpg",
      poster: "/or06FN3Dka5tukK1e9sl16pB3iy.jpg",
      hasTimeline: true,
      timelineSlug: "marvel",
      timelineEntries: MARVEL_TIMELINE,
      marvelSubcategories: [
        {
          slug: "mcu", name: "Marvel Cinematic Universe (MCU)", earth: "Earth-616",
          sagas: [
            { name: "Infinity Saga", phases: [
              { name: "Phase 1", entries: "Iron Man|2008|movie;The Incredible Hulk|2008|movie;Iron Man 2|2010|movie;Thor|2011|movie;Captain America: The First Avenger|2011|movie;The Consultant|2011|movie|One-Shot;A Funny Thing Happened on the Way to Thor's Hammer|2011|movie|One-Shot;The Avengers|2012|movie;Item 47|2012|movie|One-Shot" },
              { name: "Phase 2", entries: "Iron Man 3|2013|movie;Agent Carter|2013|movie|One-Shot;Agents of S.H.I.E.L.D.|2013|tv|Series S1;Thor: The Dark World|2013|movie;Captain America: The Winter Soldier|2014|movie;Guardians of the Galaxy|2014|movie;Agents of S.H.I.E.L.D.|2014|tv|Series S2;All Hail the King|2014|movie|One-Shot;Agent Carter|2015|tv|Series S1;Avengers: Age of Ultron|2015|movie;Ant-Man|2015|movie" },
              { name: "Phase 3", entries: "Captain America: Civil War|2016|movie;Doctor Strange|2016|movie;Agents of S.H.I.E.L.D.|2015|tv|Series S3;Daredevil|2015|tv|Series;Jessica Jones|2015|tv|Series;Luke Cage|2016|tv|Series;Agent Carter|2016|tv|Series S2;Team Thor|2016|movie|Short;Agents of S.H.I.E.L.D.|2016|tv|Series S4;Iron Fist|2017|tv|Series;The Defenders|2017|tv|Series;Guardians of the Galaxy Vol. 2|2017|movie;Spider-Man: Homecoming|2017|movie;Thor: Ragnarok|2017|movie;The Punisher|2017|tv|Series;Inhumans|2017|tv|Series;Runaways|2017|tv|Series;Team Thor: Part 2|2017|movie|Short;Agents of S.H.I.E.L.D.|2017|tv|Series S5;Team Darryl|2018|movie|Short;Black Panther|2018|movie;Avengers: Infinity War|2018|movie;Ant-Man and the Wasp|2018|movie;Cloak & Dagger|2018|tv|Series;Agents of S.H.I.E.L.D.|2019|tv|Series S6;Captain Marvel|2019|movie;Avengers: Endgame|2019|movie;Spider-Man: Far From Home|2019|movie;Agents of S.H.I.E.L.D.|2020|tv|Series S7;Peter's To-Do List|2019|movie|Short;WHIH Newsfront|2015|tv|Web Series;The Daily Bugle|2019|tv|Web Series" }
            ]},
            { name: "Multiverse Saga", phases: [
              { name: "Phase 4", entries: "WandaVision|2021|tv|Series;The Falcon and the Winter Soldier|2021|tv|Series;Loki|2021|tv|Series S1;Black Widow|2021|movie;What If...?|2021|tv|Animated Series S1;Shang-Chi and the Legend of the Ten Rings|2021|movie;Eternals|2021|movie;Hawkeye|2021|tv|Series;Spider-Man: No Way Home|2021|movie;Moon Knight|2022|tv|Series;Doctor Strange in the Multiverse of Madness|2022|movie;Ms. Marvel|2022|tv|Series;Thor: Love and Thunder|2022|movie;I Am Groot|2022|tv|Animated Series S1;She-Hulk: Attorney at Law|2022|tv|Series;Werewolf by Night|2022|movie|Special;Black Panther: Wakanda Forever|2022|movie;The Guardians of the Galaxy Holiday Special|2022|movie|Special" },
              { name: "Phase 5", entries: "Ant-Man and the Wasp: Quantumania|2023|movie;Guardians of the Galaxy Vol. 3|2023|movie;Secret Invasion|2023|tv|Series;I Am Groot|2023|tv|Animated Series S2;Loki|2023|tv|Series S2;The Marvels|2023|movie;What If...?|2023|tv|Animated Series S2;Echo|2024|tv|Series;Deadpool & Wolverine|2024|movie;Agatha All Along|2024|tv|Series;What If...?|2024|tv|Animated Series S3;Captain America: Brave New World|2025|movie;Thunderbolts*|2025|movie" },
              { name: "Phase 6", entries: "The Fantastic Four: First Steps|2025|movie;Daredevil: Born Again|2025|tv|Series S1;Ironheart|2025|tv|Series;Eyes of Wakanda|2025|tv|Animated Series;Marvel Zombies|2025|tv|Animated Series;Wonder Man|2026|tv|Series;Daredevil: Born Again|2026|tv|Series S2;The Punisher: One Last Kill|2026|movie|Special;VisionQuest|2026|tv|Series;Spider-Man: Brand New Day|2026|movie;Avengers: Doomsday|2026|movie;Daredevil: Born Again|2027|tv|Series S3;Avengers: Secret Wars|2027|movie" }
            ]}
          ]
        },
        { slug: "fox-x-men", name: "Fox X-Men Universe", earth: "Earth-10005", sections: [
          { name: "Movies", entries: "X-Men|2000|movie;X2|2003|movie;X-Men: The Last Stand|2006|movie;X-Men Origins: Wolverine|2009|movie;X-Men: First Class|2011|movie;The Wolverine|2013|movie;X-Men: Days of Future Past|2014|movie;X-Men: Apocalypse|2016|movie;Logan|2017|movie;Dark Phoenix|2019|movie;The New Mutants|2020|movie" },
          { name: "Series", entries: "X-Men: Evolution|2000|tv|Animated;Wolverine and the X-Men|2009|tv|Animated;Legion|2017|tv;The Gifted|2017|tv" }
        ]},
        { slug: "marvel-anime", name: "Marvel Anime", sections: [{ name: "Anime Series", entries: "Marvel Anime: Iron Man|2010|tv;Marvel Anime: Wolverine|2011|tv;Marvel Anime: X-Men|2011|tv;Marvel Anime: Blade|2011|tv" }] },
        { slug: "raimi-spider-man", name: "Raimi Spider-Man Universe", earth: "Earth-96283", sections: [{ name: "Movies", entries: "Spider-Man|2002|movie;Spider-Man 2|2004|movie;Spider-Man 3|2007|movie" }] },
        { slug: "amazing-spider-man", name: "Amazing Spider-Man Universe", earth: "Earth-120703", sections: [{ name: "Movies", entries: "The Amazing Spider-Man|2012|movie;The Amazing Spider-Man 2|2014|movie" }] },
        { slug: "sony-spider-man-universe", name: "Sony Spider-Man Universe (SSU)", earth: "Earth-688", sections: [{ name: "Movies", entries: "Venom|2018|movie;Venom: Let There Be Carnage|2021|movie;Morbius|2022|movie;Madame Web|2024|movie;Venom: The Last Dance|2024|movie;Kraven the Hunter|2024|movie" }] },
        { slug: "sony-spider-series", name: "Sony Spider-Man Series", sections: [{ name: "Series", entries: "Spider-Noir|2026|tv|Series" }] },
        { slug: "spider-verse", name: "Spider-Verse", earth: "Earth-1610", sections: [{ name: "Animated Movies", entries: "Spider-Man: Into the Spider-Verse|2018|movie;Spider-Man: Across the Spider-Verse|2023|movie;Spider-Man: Beyond the Spider-Verse|2027|movie" }] },
        { slug: "fox-fantastic-four", name: "Fox Fantastic Four", earth: "Earth-121698", sections: [{ name: "Movies", entries: "Fantastic Four|2005|movie;Fantastic Four: Rise of the Silver Surfer|2007|movie;Fantastic Four|2015|movie" }] },
        { slug: "blade", name: "Blade", sections: [{ name: "Movies & Series", entries: "Blade II|2002|movie;Blade: Trinity|2004|movie;Blade: The Series|2006|tv" }] },
        { slug: "ghost-rider", name: "Ghost Rider", sections: [{ name: "Movies", entries: "Ghost Rider|2007|movie;Ghost Rider: Spirit of Vengeance|2012|movie;Ghost Rider|2028|movie|Announced MCU Project" }] },
        { slug: "daredevil-elektra", name: "Daredevil / Elektra", sections: [{ name: "Movies", entries: "Daredevil|2003|movie;Elektra|2005|movie" }] },
        { slug: "punisher", name: "Punisher", sections: [{ name: "Movies", entries: "The Punisher|2004|movie;Punisher: War Zone|2008|movie" }] },
        { slug: "other-live-action", name: "Other Live-Action Marvel", sections: [{ name: "Movies & Series", entries: "Hulk|2003|movie;Man-Thing|2005|movie;Mutant X|2001|tv|Series;Marvel's Most Wanted|2016|tv|Unaired Pilot;Helstrom|2020|tv|Series" }] },
        { slug: "marvel-television", name: "Marvel Television", sections: [{ name: "Series", entries: "Agents of S.H.I.E.L.D.|2013|tv;Agent Carter|2015|tv;Inhumans|2017|tv;Runaways|2017|tv;Cloak & Dagger|2018|tv;Helstrom|2020|tv" }] },
        { slug: "netflix-defenders", name: "Netflix / Defenders Saga", earth: "Earth-616", sections: [{ name: "Series", entries: "Daredevil|2015|tv;Jessica Jones|2015|tv;Luke Cage|2016|tv;Iron Fist|2017|tv;The Defenders|2017|tv;The Punisher|2017|tv" }] }
      ]
    },
    {
      slug: "dc",
      name: "DC Universe",
      kind: "universe",
      companyId: 9993,
      shortLogo: "DC",
      logoUrl: "/assets/dc-universe-logo.png",
      tagline: "From Man of Steel and The Dark Knight to The Batman and DC series",
      accent: "#0877d1",
      gradient: "linear-gradient(135deg, #071e33 0%, #0b1322 60%, #07070a 100%)",
      backdrop: "/nMKdUUepR0i5zn0y1T4CsSB5chy.jpg",
      poster: "/74xTEgt7R36Fpooo50r9T25onhq.jpg",
      hasTimeline: true,
      timelineSlug: "dc",
      dcSubcategories: [
        {
                "slug": "dcu-dc-universe",
                "name": "DCU - DC Universe",
                "entries": [
                        "Creature Commandos|2024|tv",
                        "Superman|2025|movie",
                        "Peacemaker (Season 2)|2025|tv|Peacemaker",
                        "Supergirl|2026|movie",
                        "Lanterns|2026|tv",
                        "Clayface|2026|movie",
                        "Man of Tomorrow|2027|movie",
                        "The Batman: Part II|2028|movie"
                ]
        },
        {
                "slug": "dceu-dc-extended-universe",
                "name": "DCEU - DC Extended Universe",
                "entries": [
                        "Man of Steel|2013|movie",
                        "Batman v Superman: Dawn of Justice|2016|movie",
                        "Suicide Squad|2016|movie",
                        "Wonder Woman|2017|movie",
                        "Justice League|2017|movie",
                        "Aquaman|2018|movie",
                        "Shazam!|2019|movie",
                        "Birds of Prey|2020|movie",
                        "Wonder Woman 1984|2020|movie",
                        "Zack Snyder's Justice League|2021|movie",
                        "The Suicide Squad|2021|movie",
                        "Black Adam|2022|movie",
                        "Shazam! Fury of the Gods|2023|movie",
                        "The Flash|2023|movie",
                        "Blue Beetle|2023|movie",
                        "Aquaman and the Lost Kingdom|2023|movie",
                        "Peacemaker (Season 1)|2022|tv|Peacemaker"
                ]
        },
        {
                "slug": "dcamu-dc-animated-movie-universe",
                "name": "DCAMU - DC Animated Movie Universe",
                "entries": [
                        "Justice League: The Flashpoint Paradox|2013|movie",
                        "Justice League: War|2014|movie",
                        "Son of Batman|2014|movie",
                        "Justice League: Throne of Atlantis|2015|movie",
                        "Batman vs. Robin|2015|movie",
                        "Batman: Bad Blood|2016|movie",
                        "Justice League vs. Teen Titans|2016|movie",
                        "Justice League Dark|2017|movie",
                        "Teen Titans: The Judas Contract|2017|movie",
                        "Suicide Squad: Hell to Pay|2018|movie",
                        "The Death of Superman|2018|movie",
                        "Constantine: City of Demons|2018|movie",
                        "Reign of the Supermen|2019|movie",
                        "Batman: Hush|2019|movie",
                        "Wonder Woman: Bloodlines|2019|movie",
                        "Justice League Dark: Apokolips War|2020|movie",
                        "Constantine: The House of Mystery|2022|movie"
                ]
        },
        {
                "slug": "tomorrowverse",
                "name": "Tomorrowverse",
                "entries": [
                        "Superman: Man of Tomorrow|2020|movie",
                        "Justice Society: World War II|2021|movie",
                        "Batman: The Long Halloween ? Part One|2021|movie",
                        "Batman: The Long Halloween ? Part Two|2021|movie",
                        "Green Lantern: Beware My Power|2022|movie",
                        "Legion of Super-Heroes|2023|movie",
                        "Justice League: Warworld|2023|movie",
                        "Justice League: Crisis on Infinite Earths ? Part One|2024|movie",
                        "Justice League: Crisis on Infinite Earths ? Part Two|2024|movie",
                        "Justice League: Crisis on Infinite Earths ? Part Three|2024|movie"
                ]
        },
        {
                "slug": "arrowverse",
                "name": "Arrowverse",
                "entries": [
                        "Arrow|2012|tv",
                        "The Flash|2014|tv",
                        "Constantine|2014|tv",
                        "Supergirl|2015|tv",
                        "Legends of Tomorrow|2016|tv",
                        "Vixen|2015|tv",
                        "Freedom Fighters: The Ray|2017|tv",
                        "Black Lightning|2018|tv",
                        "Batwoman|2019|tv",
                        "Stargirl|2020|tv",
                        "Superman & Lois|2021|tv"
                ]
        },
        {
                "slug": "dcau-dc-animated-universe",
                "name": "DCAU - DC Animated Universe",
                "entries": [
                        "Batman Beyond|1999|tv",
                        "Static Shock|2000|tv",
                        "Batman Beyond: Return of the Joker|2000|movie",
                        "The Zeta Project|2001|tv",
                        "Justice League|2001|tv",
                        "Batman: Mystery of the Batwoman|2003|movie",
                        "Justice League Unlimited|2004|tv",
                        "Batman and Harley Quinn|2017|movie",
                        "Justice League vs. the Fatal Five|2019|movie"
                ]
        },
        {
                "slug": "burton-schumacher-batman",
                "name": "Burton / Schumacher Batman",
                "entries": [
                        "The Flash|2023|movie"
                ]
        },
        {
                "slug": "the-dark-knight-trilogy",
                "name": "The Dark Knight Trilogy",
                "entries": [
                        "Batman Begins|2005|movie",
                        "The Dark Knight|2008|movie",
                        "The Dark Knight Rises|2012|movie"
                ]
        },
        {
                "slug": "the-batman-matt-reeves-universe",
                "name": "The Batman - Matt Reeves Universe",
                "entries": [
                        "The Batman|2022|movie",
                        "The Penguin|2024|tv",
                        "The Batman: Part II|2028|movie"
                ]
        },
        {
                "slug": "joker-universe",
                "name": "Joker Universe",
                "entries": [
                        "Joker|2019|movie",
                        "Joker: Folie ? Deux|2024|movie"
                ]
        },
        {
                "slug": "reeve-superman-universe",
                "name": "Reeve Superman Universe",
                "entries": [
                        "Superman Returns|2006|movie"
                ]
        },
        {
                "slug": "standalone-dc-live-action",
                "name": "Standalone DC - Live Action",
                "entries": [
                        "Smallville|2001|tv",
                        "Birds of Prey|2002|tv",
                        "Human Target|2010|tv",
                        "Jonah Hex|2010|movie",
                        "Green Lantern|2011|movie",
                        "Gotham|2014|tv",
                        "Lucifer|2016|tv",
                        "Powerless|2017|tv",
                        "Krypton|2018|tv",
                        "Titans|2018|tv",
                        "Doom Patrol|2019|tv",
                        "Swamp Thing|2019|tv",
                        "Pennyworth|2019|tv",
                        "Watchmen|2019|tv",
                        "Naomi|2022|tv",
                        "Gotham Knights|2023|tv",
                        "The Sandman|2022|tv",
                        "Dead Boy Detectives|2024|tv",
                        "Y: The Last Man|2021|tv",
                        "Preacher|2016|tv",
                        "iZombie|2015|tv",
                        "Sweet Tooth|2021|tv",
                        "DMZ|2022|tv"
                ]
        },
        {
                "slug": "standalone-dc-animated-movies",
                "name": "Standalone DC - Animated Movies",
                "entries": [
                        "Superman/Batman: Public Enemies|2009|movie",
                        "Justice League: The New Frontier|2008|movie",
                        "Green Lantern: First Flight|2009|movie",
                        "Justice League: Crisis on Two Earths|2010|movie",
                        "Batman: Under the Red Hood|2010|movie",
                        "Superman/Batman: Apocalypse|2010|movie",
                        "Justice League: Doom|2012|movie",
                        "Batman: Year One|2011|movie",
                        "All-Star Superman|2011|movie",
                        "Green Lantern: Emerald Knights|2011|movie",
                        "Superman: Unbound|2013|movie",
                        "Justice League: Gods and Monsters|2015|movie",
                        "Batman: The Killing Joke|2016|movie",
                        "Batman: Return of the Caped Crusaders|2016|movie",
                        "Batman vs. Two-Face|2017|movie",
                        "Batman: Gotham by Gaslight|2018|movie",
                        "Superman: Red Son|2020|movie",
                        "Batman: Soul of the Dragon|2021|movie",
                        "Injustice|2021|movie",
                        "Catwoman: Hunted|2022|movie",
                        "Batman: The Doom That Came to Gotham|2023|movie",
                        "Justice League x RWBY: Super Heroes & Huntsmen, Part One|2023|movie",
                        "Justice League x RWBY: Super Heroes & Huntsmen, Part Two|2023|movie",
                        "Watchmen Chapter I|2024|movie|Watchmen: Chapter I",
                        "Watchmen Chapter II|2024|movie|Watchmen: Chapter II",
                        "Aztec Batman: Clash of Empires|2025|movie",
                        "Batman Ninja vs. Yakuza League|2025|movie"
                ]
        },
        {
                "slug": "arkhamverse",
                "name": "Arkhamverse",
                "entries": [
                        "Batman: Assault on Arkham|2014|movie"
                ]
        },
        {
                "slug": "batman-ninja",
                "name": "Batman Ninja",
                "entries": [
                        "Batman Ninja|2018|movie",
                        "Batman Ninja vs. Yakuza League|2025|movie"
                ]
        },
        {
                "slug": "teen-titans",
                "name": "Teen Titans",
                "entries": [
                        "Teen Titans|2003|tv",
                        "Teen Titans: Trouble in Tokyo|2006|movie",
                        "Teen Titans Go!|2013|tv",
                        "Teen Titans Go! To the Movies|2018|movie",
                        "Teen Titans Go! vs. Teen Titans|2019|movie",
                        "Teen Titans Go! See Space Jam|2021|movie"
                ]
        },
        {
                "slug": "dc-super-hero-girls",
                "name": "DC Super Hero Girls",
                "entries": [
                        "DC Super Hero Girls|2015|tv",
                        "DC Super Hero Girls: Super Hero High|2016|movie",
                        "DC Super Hero Girls: Intergalactic Games|2017|movie",
                        "DC Super Hero Girls: Legends of Atlantis|2018|movie",
                        "DC Super Hero Girls|2019|tv"
                ]
        },
        {
                "slug": "lego-dc",
                "name": "LEGO DC",
                "entries": [
                        "LEGO Batman: The Movie ? DC Super Heroes Unite|2013|movie",
                        "LEGO Batman: Be-Leaguered|2014|movie",
                        "LEGO DC Comics Super Heroes: Justice League vs. Bizarro League|2015|movie",
                        "LEGO DC Comics Super Heroes: Justice League ? Attack of the Legion of Doom!|2015|movie",
                        "LEGO DC Comics Super Heroes: Justice League ? Cosmic Clash|2016|movie",
                        "LEGO DC Comics Super Heroes: Justice League ? Gotham City Breakout|2016|movie",
                        "LEGO DC Super Hero Girls: Brain Drain|2017|movie",
                        "LEGO DC Comics Super Heroes: The Flash|2018|movie",
                        "LEGO DC Super Hero Girls: Super-Villain High|2018|movie",
                        "LEGO DC Comics Super Heroes: Aquaman ? Rage of Atlantis|2018|movie",
                        "LEGO DC Batman: Family Matters|2019|movie",
                        "LEGO DC Shazam!: Magic and Monsters|2020|movie",
                        "LEGO DC: Batman ? The Dark Knight Returns|2022|movie"
                ]
        },
        {
                "slug": "additional-standalone-dc-animation",
                "name": "Additional Standalone DC Animation",
                "entries": [
                        "Batman: Gotham Knight|2008|movie",
                        "Wonder Woman|2009|movie",
                        "Superman: Doomsday|2007|movie",
                        "Superman vs. The Elite|2012|movie",
                        "Batman: The Dark Knight Returns ? Part 1|2012|movie",
                        "Batman: The Dark Knight Returns ? Part 2|2013|movie",
                        "Superman: Unbound|2013|movie",
                        "Batman: Gotham by Gaslight|2018|movie",
                        "Batman: The Doom That Came to Gotham|2023|movie"
                ]
        },
        {
                "slug": "dc-showcase-animated-shorts",
                "name": "DC Showcase - Animated Shorts",
                "entries": [
                        "The Spectre|2010|movie",
                        "Jonah Hex|2010|movie",
                        "Green Arrow|2010|movie",
                        "Superman/Shazam!: The Return of Black Adam|2010|movie",
                        "Catwoman|2011|movie",
                        "Sgt. Rock|2019|movie",
                        "Death|2019|movie",
                        "The Phantom Stranger|2020|movie",
                        "Adam Strange|2020|movie",
                        "Kamandi: The Last Boy on Earth!|2021|movie",
                        "The Losers|2021|movie",
                        "Blue Beetle|2021|movie"
                ]
        },
        {
                "slug": "dc-web-series-and-digital-series",
                "name": "DC Web Series & Digital Series",
                "entries": [
                        "Lobo|2000|tv",
                        "Gotham Girls|2000|tv",
                        "Justice League: Gods and Monsters Chronicles|2015|tv",
                        "Constantine: City of Demons|2018|tv",
                        "Deathstroke: Knights & Dragons|2020|tv",
                        "Aquaman: King of Atlantis|2021|tv",
                        "Batwheels|2022|tv",
                        "Harley Quinn|2019|tv",
                        "Kite Man: Hell Yeah!|2024|tv"
                ]
        }
],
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
      logoMovieId: 124905,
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
      logoUrl: "/assets/jurassic-world-logo.png",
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
    { slug: "pixar", name: "Pixar Animation Studios", shortLogo: "PIXAR", companyId: 3, poster: "/vpnVM9B6NMmQpWeZvzLvDESb2QY.jpg", tagline: "Heartfelt 3D storytelling from Toy Story to Inside Out 2", accent: "#38bdf8", gradient: "linear-gradient(135deg, #082032 0%, #0c1624 60%, #07070a 100%)" },
    { slug: "disney-animation", name: "Walt Disney Animation Studios", shortLogo: "Disney Animation", companyId: 6125, poster: "/mBaXZ95R2OxueZhvQbcEWy2DqyO.jpg", tagline: "Timeless musicals and modern animated classics", accent: "#60a5fa", gradient: "linear-gradient(135deg, #0a1b3b 0%, #0d1324 60%, #07070a 100%)" },
    { slug: "dreamworks", name: "DreamWorks Animation", shortLogo: "DREAMWORKS", companyId: 521, poster: "/wTnV3PCVW5O92JMrFvvrRcV39RU.jpg", tagline: "How to Train Your Dragon, Kung Fu Panda, Shrek, and The Wild Robot", accent: "#2dd4bf", gradient: "linear-gradient(135deg, #082424 0%, #0b171a 60%, #07070a 100%)" },
    { slug: "illumination", name: "Illumination", shortLogo: "ILLUMINATION", companyId: 6704, poster: "/qNBAXBIQlnOThrVvA6mA2B5ggV6.jpg", tagline: "Despicable Me, Minions, Sing, and The Super Mario Bros. Movie", accent: "#facc15", gradient: "linear-gradient(135deg, #292207 0%, #171409 60%, #07070a 100%)" },
    { slug: "sony-animation", name: "Sony Pictures Animation", shortLogo: "SONY PICTURES", companyId: 2251, poster: "/8Vt6mWEReuy4Of61Lnj5Xj704m8.jpg", tagline: "Spider-Verse, The Mitchells vs. the Machines, and boundary-pushing 3D", accent: "#f43f5e", gradient: "linear-gradient(135deg, #2b0913 0%, #170a10 60%, #07070a 100%)" },
    { slug: "ghibli", name: "Studio Ghibli", shortLogo: "STUDIO GHIBLI", companyId: 10342, poster: "/39wmItIWsg5sZMyRUHLkWBcuVCM.jpg", tagline: "Hand-crafted worlds by Hayao Miyazaki and Isao Takahata", accent: "#34d399", gradient: "linear-gradient(135deg, #072619 0%, #0b1a14 60%, #07070a 100%)" },
    { slug: "warner-animation", name: "Warner Bros. Animation", shortLogo: "WARNER BROS.", companyId: 2785, poster: "/l45U6k39tE9345g3tQ4e1nQ2z2j.jpg", tagline: "DC animated features, Batman: TAS, and classic Looney Tunes", accent: "#818cf8", gradient: "linear-gradient(135deg, #131538 0%, #0d0e21 60%, #07070a 100%)" }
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

  const SPORTS_STREAMS = [
    ["TimStreams", "https://tim-streams.com"], ["StreamCorner", "https://strmcrnr.st"], ["StreamFree", "https://strmfree.pk"], ["PPV.ST", "https://ppv.st"], ["SportsBite", "https://sportsbite.org"], ["AuraSports", "https://aurasports.live"], ["sports4u", "https://sports4u.st"], ["DaddyLive", "https://thedaddy.li"], ["StreamSports99", "https://streamsports99.is"], ["OnDemand", "https://ondemand.st"],
    ["Matchora", "https://matchora.st"], ["WatchSports", "https://watchsports.su"], ["BINTV", "https://www.bintv.app"], ["Strumyk", "https://strumyk.pk"], ["Strims24", "https://strims24.st"], ["offside.", "https://offside.st"], ["Reedstreams", "https://reedstreams.pk"], ["RoxieStreams", "https://roxiestreams.su"], ["Futbol-X", "https://www.futbol-x.xyz"], ["NTV", "https://ntv.cx"],
    ["LiveTV", "https://livetv.sx/enx/"], ["ScoreZone TV", "https://scorezonetv.cv"], ["DaddyLiveHD", "https://daddylive.mov"], ["Live24", "https://livelive24.com"], ["Sportsurge", "https://v2.sportsurge.net"], ["Full90", "https://full90.org"], ["CMVTV", "https://cmv-tv.pages.dev"], ["TotalSportek", "https://totalsport-ek.st"], ["Sportsurge.st", "https://sportsurges.st"], ["Tap4Sport", "https://tap4sport.st"],
    ["GuruXsports", "https://gurux.sportsguru.st"], ["Fantastic Soda", "https://fantasticsoda.com"], ["StreamEast", "https://streameast.ga"], ["FSL", "https://freestreams-live1k.pk"], ["Streami", "https://streamic.st"], ["SportOnTV", "https://sportontv.stream"], ["FalconStreams", "https://falconstreams.st"], ["CricHD", "https://crichd.es"], ["TheTVApp", "https://thetvapp.plus"], ["F1 Live", "https://flive.st"],
    ["Rerace", "https://www.rerace.lol/sports/"], ["MainPortal66", "https://mainportal66.com"], ["FCTV33", "https://www.fctv33go.quest"], ["VIP Box Sports", "https://vipleague.li"], ["FawaNews", "http://www.fawanews.sc"], ["Baked.live", "https://baked.live"], ["Guide TV", "https://guidetv.live"], ["NBAMonster", "https://nbamonster.com"], ["OnHockey", "https://onhockey.tv"], ["Pitsport", "https://pitsport.st"],
    ["RacingLap", "https://racinglap.net"], ["OvertakeFans", "https://overtakefans.com"], ["FreeF1", "https://www.freef1.online"], ["NontonGP", "https://esp32.nontonx.com"], ["r/rugbystreams", "https://www.reddit.com/r/rugbystreams/"], ["Live Snooker Guide", "https://redd.it/1ibz2yz"], ["Tiz-Cycling", "https://tiz-cycling.tv"]
  ].map(([name, url]) => ({ name, url }));

  window.APDiscoverData = {
    MAIN_CATEGORIES,
    PLATFORMS,
    UNIVERSES,
    STUDIOS,
    ALL_GENRES,
    INTERNATIONAL_INDUSTRIES,
    DOCUMENTARY_SUBCATEGORIES,
    FEATURED_PEOPLE,
    SPORTS_STREAMS,
    MARVEL_TIMELINE
  };
})();
