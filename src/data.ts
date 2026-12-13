export type Film = {
  no: number;
  id: string;
  title: string;
  year: number;
  genres: string[];
  runtime: number;
  rating: number;
  director: string;
  synopsis: string;
  mark: string;
  art: {
    from: string;
    to: string;
    ink: string;
  };
};

type FilmSeed = Omit<Film, "no">;

const SEEDS: FilmSeed[] = [
  {
    id: "in-the-mood-for-love",
    title: "In the Mood for Love",
    year: 2000,
    genres: ["Romance", "Drama"],
    runtime: 98,
    rating: 8.1,
    director: "Wong Kar-wai",
    synopsis:
      "Hong Kong, 1962. Two neighbours discover their spouses are having an affair, and a quiet, impossible intimacy grows between them in stairwells, noodle stalls and rented rooms.",
    mark: "M",
    art: { from: "#6C2233", to: "#16100F", ink: "#F5E9D6" },
  },
  {
    id: "parasite",
    title: "Parasite",
    year: 2019,
    genres: ["Thriller", "Drama"],
    runtime: 132,
    rating: 8.5,
    director: "Bong Joon-ho",
    synopsis:
      "The destitute Kim family talks its way into the household of the wealthy Parks, one small lie at a time, until the house reveals what it has been keeping below.",
    mark: "P",
    art: { from: "#4E5A2A", to: "#101208", ink: "#F0EAD8" },
  },
  {
    id: "blade-runner-2049",
    title: "Blade Runner 2049",
    year: 2017,
    genres: ["Sci-Fi", "Thriller"],
    runtime: 164,
    rating: 8.0,
    director: "Denis Villeneuve",
    synopsis:
      "A replicant blade runner unearths a buried secret that could collapse the wall between manufactured and born, and follows it into the ruins of a dying world.",
    mark: "B",
    art: { from: "#8A4A1E", to: "#17110D", ink: "#FBEDD8" },
  },
  {
    id: "spirited-away",
    title: "Spirited Away",
    year: 2001,
    genres: ["Animation", "Fantasy"],
    runtime: 125,
    rating: 8.6,
    director: "Hayao Miyazaki",
    synopsis:
      "A sulking ten-year-old wanders into a bathhouse for spirits, where her parents have been turned into pigs and her name is the first thing she must win back.",
    mark: "S",
    art: { from: "#1D615C", to: "#081416", ink: "#F2ECDC" },
  },
  {
    id: "the-godfather",
    title: "The Godfather",
    year: 1972,
    genres: ["Crime", "Drama"],
    runtime: 175,
    rating: 9.2,
    director: "Francis Ford Coppola",
    synopsis:
      "The ageing patriarch of a New York crime family hands his empire to the son who wanted no part of it, and the cost is paid one betrayal at a time.",
    mark: "G",
    art: { from: "#3C1214", to: "#0A0807", ink: "#F3E8D4" },
  },
  {
    id: "portrait-of-a-lady-on-fire",
    title: "Portrait of a Lady on Fire",
    year: 2019,
    genres: ["Romance", "Drama"],
    runtime: 122,
    rating: 8.1,
    director: "Céline Sciamma",
    synopsis:
      "On a windswept Breton island, a painter is hired to secretly portray a reluctant bride, and the sittings become the only place either woman can tell the truth.",
    mark: "P",
    art: { from: "#F2C98D", to: "#CE6B4B", ink: "#1A100A" },
  },
  {
    id: "mad-max-fury-road",
    title: "Mad Max: Fury Road",
    year: 2015,
    genres: ["Action", "Sci-Fi"],
    runtime: 120,
    rating: 8.1,
    director: "George Miller",
    synopsis:
      "A road war across a sun-bleached wasteland: one imperator, one drifter, and a rig full of women refusing to be anyone's property.",
    mark: "M",
    art: { from: "#B65425", to: "#1C1B20", ink: "#F8EDDA" },
  },
  {
    id: "2001-a-space-odyssey",
    title: "2001: A Space Odyssey",
    year: 1968,
    genres: ["Sci-Fi", "Adventure"],
    runtime: 149,
    rating: 8.3,
    director: "Stanley Kubrick",
    synopsis:
      "From a bone flung into the sky to a bedroom beyond the stars, humanity meets a monolith that keeps pointing toward the next version of itself.",
    mark: "2",
    art: { from: "#EFE7D6", to: "#CFC6B2", ink: "#15140F" },
  },
  {
    id: "do-the-right-thing",
    title: "Do the Right Thing",
    year: 1989,
    genres: ["Drama", "Comedy"],
    runtime: 120,
    rating: 8.0,
    director: "Spike Lee",
    synopsis:
      "The hottest day of a Brooklyn summer, and one block's grudges, loyalties and radio requests are about to go up in smoke.",
    mark: "R",
    art: { from: "#B83E33", to: "#6F1D18", ink: "#FFF4E4" },
  },
  {
    id: "arrival",
    title: "Arrival",
    year: 2016,
    genres: ["Sci-Fi", "Drama"],
    runtime: 116,
    rating: 7.9,
    director: "Denis Villeneuve",
    synopsis:
      "A linguist is asked to talk to something that has landed in twelve places at once, and the language she learns rewrites the shape of her life.",
    mark: "A",
    art: { from: "#CBD3CB", to: "#8B9995", ink: "#101310" },
  },
  {
    id: "chungking-express",
    title: "Chungking Express",
    year: 1994,
    genres: ["Romance", "Comedy"],
    runtime: 102,
    rating: 8.0,
    director: "Wong Kar-wai",
    synopsis:
      "Two lovesick Hong Kong cops, a woman in a blonde wig, and a snack bar that keeps playing one song until it means something else.",
    mark: "C",
    art: { from: "#2A6B59", to: "#0D1D20", ink: "#F0EADB" },
  },
  {
    id: "perfect-days",
    title: "Perfect Days",
    year: 2023,
    genres: ["Drama"],
    runtime: 124,
    rating: 7.9,
    director: "Wim Wenders",
    synopsis:
      "A Tokyo toilet cleaner tends to his routines, his cassette tapes and his small grove of trees, and finds that a life can be enough.",
    mark: "P",
    art: { from: "#DFCFA9", to: "#94A17E", ink: "#14140F" },
  },
];

export const FILMS: Film[] = SEEDS.map((film, index) => ({
  ...film,
  no: index + 1,
}));

export const GENRES: string[] = Array.from(
  new Set(FILMS.flatMap((film) => film.genres)),
);
