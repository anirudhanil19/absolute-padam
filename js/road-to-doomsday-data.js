/* Exact 5-part timeline + expanded Side Quests from https://roadtodoomsday.com/ */
const ROAD_TO_DOOMSDAY_PHASES = [
  {
    "id": "part-1",
    "partNumber": 1,
    "badge": "Part 1",
    "title": "The Infinity Saga",
    "items": [
      {
        "n": "1",
        "title": "Iron Man",
        "year": "~2010",
        "isTv": false
      },
      {
        "n": "2",
        "title": "The Incredible Hulk",
        "year": "~2011",
        "isTv": false
      },
      {
        "n": "3",
        "title": "Iron Man 2",
        "year": "~2011",
        "isTv": false
      },
      {
        "n": "4",
        "title": "Thor",
        "year": "~2011",
        "isTv": false
      },
      {
        "n": "5",
        "title": "Captain America: The First Avenger",
        "year": "1943–45",
        "isTv": false
      },
      {
        "n": "6",
        "title": "The Avengers",
        "year": "2012",
        "isTv": false
      },
      {
        "n": "7",
        "title": "Iron Man 3",
        "year": "2012",
        "isTv": false
      },
      {
        "n": "8",
        "title": "Thor: The Dark World",
        "year": "2013",
        "isTv": false
      },
      {
        "n": "9",
        "title": "Captain America: The Winter Soldier",
        "year": "2014",
        "isTv": false
      },
      {
        "n": "10",
        "title": "Guardians of the Galaxy",
        "year": "2014",
        "isTv": false
      },
      {
        "n": "11",
        "title": "Guardians of the Galaxy Vol. 2",
        "year": "2014",
        "isTv": false
      },
      {
        "n": "12",
        "title": "Avengers: Age of Ultron",
        "year": "2015",
        "isTv": false
      },
      {
        "n": "13",
        "title": "Ant-Man",
        "year": "2015",
        "isTv": false
      },
      {
        "n": "14",
        "title": "Captain America: Civil War",
        "year": "2016",
        "isTv": false
      },
      {
        "n": "15",
        "title": "Black Widow",
        "year": "2016",
        "isTv": false
      },
      {
        "n": "16",
        "title": "Doctor Strange",
        "year": "2016–17",
        "isTv": false
      },
      {
        "n": "17",
        "title": "Spider-Man: Homecoming",
        "year": "2016",
        "isTv": false
      },
      {
        "n": "18",
        "title": "Thor: Ragnarok",
        "year": "2017",
        "isTv": false
      },
      {
        "n": "19",
        "title": "Black Panther",
        "year": "2016",
        "isTv": false
      },
      {
        "n": "20",
        "title": "Avengers: Infinity War",
        "year": "2018",
        "isTv": false
      },
      {
        "n": "21",
        "title": "Ant-Man and the Wasp",
        "year": "2018",
        "isTv": false
      },
      {
        "n": "22",
        "title": "Captain Marvel",
        "year": "1995",
        "isTv": false
      },
      {
        "n": "23",
        "title": "Avengers: Endgame",
        "year": "2018→2023",
        "isTv": false
      },
      {
        "n": "24",
        "title": "Spider-Man: Far From Home",
        "year": "2024",
        "isTv": false
      }
    ]
  },
  {
    "id": "part-2",
    "partNumber": 2,
    "badge": "Part 2",
    "title": "The Street-Level Track",
    "items": [
      {
        "n": "25",
        "title": "Daredevil Season 1",
        "year": "2015",
        "isTv": true
      },
      {
        "n": "26",
        "title": "Jessica Jones Season 1",
        "year": "2015",
        "isTv": true
      },
      {
        "n": "27",
        "title": "Daredevil Season 2",
        "year": "2016",
        "isTv": true
      },
      {
        "n": "28",
        "title": "The Punisher Season 1",
        "year": "2017",
        "isTv": true
      },
      {
        "n": "29",
        "title": "Daredevil Season 3",
        "year": "~2018",
        "isTv": true
      },
      {
        "n": "30",
        "title": "The Punisher Season 2",
        "year": "~2018",
        "isTv": true
      }
    ]
  },
  {
    "id": "part-3",
    "partNumber": 3,
    "badge": "Part 3",
    "title": "The Multiverse Saga: Parts 4–5",
    "items": [
      {
        "n": "31",
        "title": "WandaVision",
        "year": "2023",
        "isTv": true
      },
      {
        "n": "32",
        "title": "The Falcon and the Winter Soldier",
        "year": "2023",
        "isTv": true
      },
      {
        "n": "33",
        "title": "Loki Season 1 — ONLY",
        "year": "outside time",
        "isTv": true
      },
      {
        "n": "34",
        "title": "What If...? Season 1",
        "year": "outside time",
        "isTv": true
      },
      {
        "n": "35",
        "title": "Shang-Chi and the Legend of the Ten Rings",
        "year": "2024",
        "isTv": false
      },
      {
        "n": "36",
        "title": "Eternals",
        "year": "2023",
        "isTv": false
      },
      {
        "n": "37",
        "title": "Hawkeye — episodes 1–5",
        "year": "Dec 2024",
        "isTv": true
      },
      {
        "n": "38",
        "title": "Spider-Man: No Way Home",
        "year": "2024",
        "isTv": false
      },
      {
        "n": "39",
        "title": "Hawkeye — episode 6 (finale)",
        "year": "Dec 2024",
        "isTv": true
      },
      {
        "n": "40",
        "title": "Moon Knight",
        "year": "2025",
        "isTv": true
      },
      {
        "n": "41",
        "title": "Doctor Strange in the Multiverse of Madness",
        "year": "2025",
        "isTv": false
      },
      {
        "n": "42",
        "title": "Ms. Marvel",
        "year": "2025",
        "isTv": true
      },
      {
        "n": "43",
        "title": "Thor: Love and Thunder",
        "year": "~2025",
        "isTv": false
      },
      {
        "n": "44",
        "title": "She-Hulk: Attorney at Law",
        "year": "2025",
        "isTv": true
      },
      {
        "n": "45",
        "title": "Black Panther: Wakanda Forever",
        "year": "2025",
        "isTv": false
      },
      {
        "n": "46",
        "title": "Ant-Man and the Wasp: Quantumania",
        "year": "~2026",
        "isTv": false
      },
      {
        "n": "47",
        "title": "Loki Season 2",
        "year": "outside time",
        "isTv": true
      },
      {
        "n": "48",
        "title": "Guardians of the Galaxy Vol. 3",
        "year": "2026",
        "isTv": false
      },
      {
        "n": "49",
        "title": "Secret Invasion",
        "year": "2026",
        "isTv": true
      },
      {
        "n": "50",
        "title": "The Marvels",
        "year": "2026",
        "isTv": false
      },
      {
        "n": "51",
        "title": "Echo",
        "year": "~2025",
        "isTv": true
      }
    ]
  },
  {
    "id": "part-4",
    "partNumber": 4,
    "badge": "Part 4",
    "title": "The X-Men Homework Pack",
    "items": [
      {
        "n": "52",
        "title": "X-Men",
        "year": "Earth-10005 · 2000",
        "isTv": false
      },
      {
        "n": "53",
        "title": "X2: X-Men United",
        "year": "Earth-10005 · 2003",
        "isTv": false
      },
      {
        "n": "54",
        "title": "X-Men: The Last Stand",
        "year": "Earth-10005 · 2006",
        "isTv": false
      },
      {
        "n": "55",
        "title": "X-Men: Days of Future Past",
        "year": "Earth-10005 · 1973 / 2023",
        "isTv": false
      },
      {
        "n": "56",
        "title": "Deadpool",
        "year": "Earth-10005 · 2016",
        "isTv": false
      },
      {
        "n": "57",
        "title": "Logan",
        "year": "Earth-10005 · 2029",
        "isTv": false
      },
      {
        "n": "58",
        "title": "Deadpool 2",
        "year": "Earth-10005 · 2018",
        "isTv": false
      },
      {
        "n": "59",
        "title": "Deadpool & Wolverine",
        "year": "2024",
        "isTv": false
      }
    ]
  },
  {
    "id": "part-5",
    "partNumber": 5,
    "badge": "Part 5",
    "title": "The Final Run",
    "items": [
      {
        "n": "60",
        "title": "Agatha All Along",
        "year": "~2026",
        "isTv": true
      },
      {
        "n": "61",
        "title": "Captain America: Brave New World",
        "year": "~2026",
        "isTv": false
      },
      {
        "n": "62",
        "title": "Daredevil: Born Again Season 1",
        "year": "~2026",
        "isTv": true
      },
      {
        "n": "63",
        "title": "Thunderbolts*",
        "year": "~2027",
        "isTv": false
      },
      {
        "n": "64",
        "title": "Ironheart",
        "year": "~2026",
        "isTv": true
      },
      {
        "n": "65",
        "title": "The Fantastic Four: First Steps",
        "year": "Earth-828 · 1960s",
        "isTv": false
      },
      {
        "n": "66",
        "title": "Wonder Man",
        "year": "~2027",
        "isTv": true
      },
      {
        "n": "67",
        "title": "Daredevil: Born Again Season 2",
        "year": "~2027",
        "isTv": true
      },
      {
        "n": "68",
        "title": "The Punisher: One Last Kill",
        "year": "~2027",
        "isTv": true
      },
      {
        "n": "69",
        "title": "Spider-Man: Brand New Day",
        "year": "~2028",
        "isTv": false
      },
      {
        "n": "70",
        "title": "VisionQuest",
        "year": "~2028 · per the showrunner",
        "isTv": true
      }
    ]
  },
  {
    "id": "side-quests",
    "partNumber": 6,
    "badge": "Side Quests",
    "title": "Side Quests & Bonus Stories",
    "items": [
      {
        "n": "SQ1",
        "title": "Agent Carter",
        "year": "1946–47",
        "isTv": true
      },
      {
        "n": "SQ2",
        "title": "Marvel One-Shot: The Consultant",
        "year": "2011",
        "isTv": false
      },
      {
        "n": "SQ3",
        "title": "Marvel One-Shot: A Funny Thing Happened on the Way to Thor's Hammer",
        "year": "2011",
        "isTv": false
      },
      {
        "n": "SQ4",
        "title": "Marvel One-Shot: Item 47",
        "year": "2012",
        "isTv": false
      },
      {
        "n": "SQ5",
        "title": "Marvel One-Shot: Agent Carter",
        "year": "2013",
        "isTv": false
      },
      {
        "n": "SQ6",
        "title": "Marvel One-Shot: All Hail the King",
        "year": "2014",
        "isTv": false
      },
      {
        "n": "SQ7",
        "title": "Agents of S.H.I.E.L.D.",
        "year": "2013–14",
        "isTv": true
      },
      {
        "n": "SQ8",
        "title": "Luke Cage",
        "year": "2016–18",
        "isTv": true
      },
      {
        "n": "SQ9",
        "title": "Iron Fist",
        "year": "2017–18",
        "isTv": true
      },
      {
        "n": "SQ10",
        "title": "The Defenders",
        "year": "2017",
        "isTv": true
      },
      {
        "n": "SQ11",
        "title": "Jessica Jones",
        "year": "2016–19",
        "isTv": true
      },
      {
        "n": "SQ12",
        "title": "Spider-Man",
        "year": "2002",
        "isTv": false
      },
      {
        "n": "SQ13",
        "title": "Spider-Man 2",
        "year": "2004",
        "isTv": false
      },
      {
        "n": "SQ14",
        "title": "Spider-Man 3",
        "year": "2007",
        "isTv": false
      },
      {
        "n": "SQ15",
        "title": "The Amazing Spider-Man",
        "year": "2012",
        "isTv": false
      },
      {
        "n": "SQ16",
        "title": "The Amazing Spider-Man 2",
        "year": "2014",
        "isTv": false
      },
      {
        "n": "SQ17",
        "title": "Werewolf by Night",
        "year": "2022",
        "isTv": false
      },
      {
        "n": "SQ18",
        "title": "The Guardians of the Galaxy Holiday Special",
        "year": "2022",
        "isTv": false
      },
      {
        "n": "SQ19",
        "title": "I Am Groot",
        "year": "2022–23",
        "isTv": true
      },
      {
        "n": "SQ20",
        "title": "X-Men: First Class",
        "year": "2011",
        "isTv": false
      },
      {
        "n": "SQ21",
        "title": "X-Men: Apocalypse",
        "year": "2016",
        "isTv": false
      },
      {
        "n": "SQ22",
        "title": "Dark Phoenix",
        "year": "2019",
        "isTv": false
      },
      {
        "n": "SQ23",
        "title": "X-Men Origins: Wolverine",
        "year": "2009",
        "isTv": false
      },
      {
        "n": "SQ24",
        "title": "The Wolverine",
        "year": "2013",
        "isTv": false
      },
      {
        "n": "SQ25",
        "title": "Eyes of Wakanda",
        "year": "2025",
        "isTv": true
      },
      {
        "n": "SQ26",
        "title": "Marvel Zombies",
        "year": "2025",
        "isTv": true
      },
      {
        "n": "SQ27",
        "title": "X-Men '97",
        "year": "2024–",
        "isTv": true
      },
      {
        "n": "SQ28",
        "title": "Your Friendly Neighborhood Spider-Man",
        "year": "2025",
        "isTv": true
      }
    ]
  }
];
