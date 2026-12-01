export const BOOKS_URL = "https://vishwjeet-books.netlify.app/";

export const BIO = {
  name: "Vish",
  bookCredit: "Vishwjeet Chavan",
  tagline: "I turn cultural obsessions into books, visuals, and odd digital worlds.",
  location: "Maharashtra, India",
  about:
    "An idea gets stuck in my head and I need to see where it goes. Sometimes it becomes a book, sometimes a visual rabbit hole, sometimes a website with too many moving parts. I care about the references, the details, and whether the thing actually makes you feel something.",
  disciplines: [
    { id: "EDITORIAL", label: "EDITORIAL", detail: "books, criticism, zines", accent: "#e0533c" },
    { id: "VISUALS", label: "VISUALS", detail: "art direction, identity, layouts", accent: "#f2a93b" },
    { id: "CODE", label: "CODE", detail: "creative development, interactive sites", accent: "#3ea89c" },
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com/vishwjeet_chavan_" },
    { label: "GitHub", href: "https://github.com/vishwjeetlol" },
    { label: "Studio", href: "https://monolith-designworks.vercel.app/" },
    { label: "Books Catalogue", href: BOOKS_URL },
  ],
} as const;

export interface BookEntry {
  id: string;
  slot: number;
  title: string;
  shortTitle: string;
  spineColor: string;
  textColor: string;
  status?: string;
  hook?: string;
  url: string;
}

export const BOOKS: BookEntry[] = [
  {
    id: "book1",
    slot: 1,
    title: "The Age of Spectacle",
    shortTitle: "The Age of Spectacle",
    spineColor: "#e6408f",
    textColor: "#140810",
    status: "New release",
    url: BOOKS_URL,
  },
  {
    id: "book2",
    slot: 2,
    title: "A Jazz Bar Inside a Spaceship",
    shortTitle: "A Jazz Bar Inside a Spaceship",
    spineColor: "#e8cb38",
    textColor: "#181404",
    status: "New release",
    url: BOOKS_URL,
  },
  {
    id: "book3",
    slot: 3,
    title: "Can We Get Much Higher: A Critical and Cultural Reading of Kanye West’s My Beautiful Dark Twisted Fantasy",
    shortTitle: "Can We Get Much Higher",
    spineColor: "#ebe6d8",
    textColor: "#141311",
    hook: "MBDTF as an architecture of spectacle, power, celebrity, and self-exposure.",
    url: BOOKS_URL,
  },
  {
    id: "book4",
    slot: 4,
    title: "A Caterpillar’s Requiem: To Pimp A Butterfly",
    shortTitle: "A Caterpillar’s Requiem",
    spineColor: "#2e62a6",
    textColor: "#f6f8fc",
    hook: "Kendrick Lamar’s album as a story of ambition, guilt, freedom, and transformation.",
    url: BOOKS_URL,
  },
  {
    id: "book5",
    slot: 5,
    title: "Inside Is Not an Exit: A Critical and Cultural Reading of Bo Burnham’s Inside and Inside Outtakes",
    shortTitle: "Inside Is Not an Exit",
    spineColor: "#2cc2d8",
    textColor: "#04161a",
    hook: "Digital confinement, creative labour, and the internet as escape and trap.",
    url: BOOKS_URL,
  },
];

export interface ProjectEntry {
  id: "books" | "monolith" | "nepo-baby" | "bombay-2003";
  posterId: "poster1" | "poster2" | "poster3" | "poster4";
  title: string;
  posterLabel: string;
  url: string;
  imageFilename: string;
  imagePath: string;
  hook: string;
  role: string;
  medium: string;
  accent: string;
}

export const PROJECTS: ProjectEntry[] = [
  {
    id: "books",
    posterId: "poster1",
    title: "Books",
    posterLabel: "NO SLEEP // BOOKS",
    url: BOOKS_URL,
    imageFilename: "books.jpg",
    imagePath: "/projects/books.jpg",
    hook: "A catalogue of critical books on music, media, and culture.",
    role: "Publisher, writer, site designer.",
    medium: "Editorial catalogue and book storefront.",
    accent: "#e0533c",
  },
  {
    id: "monolith",
    posterId: "poster2",
    title: "Monolith Designworks",
    posterLabel: "OFF BEAT // MONOLITH",
    url: "https://monolith-designworks.vercel.app/",
    imageFilename: "monolith.jpg",
    imagePath: "/projects/monolith.jpg",
    hook: "A design practice mixing visual systems with creative technology.",
    role: "Designer and creative developer.",
    medium: "Studio identity and portfolio site.",
    accent: "#f2a93b",
  },
  {
    id: "nepo-baby",
    posterId: "poster3",
    title: "Nepo Baby",
    posterLabel: "AFTER DARK // NEPO BABY",
    url: "https://nepobabywebsite.vercel.app/",
    imageFilename: "nepo-baby.jpg",
    imagePath: "/projects/nepo-baby.jpg",
    hook: "A desi-kitsch zine turned into an interactive bazaar with 3D postcards and web toys.",
    role: "Creator, editor, designer, developer.",
    medium: "48-page full-colour zine and interactive web companion; custom front-end, carousel, local storage.",
    accent: "#3ea89c",
  },
  {
    id: "bombay-2003",
    posterId: "poster4",
    title: "Bombay 2003 // Euro Capsule 01",
    posterLabel: "THE BEATS // BOMBAY 2003",
    url: "https://delightful-starship-8353d5.netlify.app/",
    imageFilename: "bombay-2003.jpg",
    imagePath: "/projects/bombay-2003.jpg",
    hook: "A Y2K Indian lookbook with 46 archival cutouts, 448 outfits, and a 2.5× craft loupe.",
    role: "Concept, design, front-end.",
    medium: "Interactive browser lookbook, fit picker, image-based archive, PNG export.",
    accent: "#e0533c",
  },
];

export interface RotationTrack {
  id: string;
  artist: string;
  songTitle: string;
  audioSrc: string;
  note: string;
  bpm: string;
  color: string;
}

export const ROTATION_TRACKS: RotationTrack[] = [
  {
    id: "charli",
    artist: "Charli xcx",
    songTitle: "360",
    audioSrc: "/audio/charli.mp3",
    note: "Club-catharsis built like a glitchy Chrome tab that refuses to close; messy, hyper-online, and somehow devastating at 130 BPM.",
    bpm: "130 BPM",
    color: "#8ce830",
  },
  {
    id: "olivia",
    artist: "Olivia Rodrigo",
    songTitle: "good 4 u",
    audioSrc: "/audio/olivia.mp3",
    note: "Pop-rock diary pages ripped out at midnight; every hook hits like a confession you swore you’d never send.",
    bpm: "118 BPM",
    color: "#b77bff",
  },
  {
    id: "megan",
    artist: "Megan Thee Stallion",
    songTitle: "Savage",
    audioSrc: "/audio/megan.mp3",
    note: "Pure kinetic precision and zero apology; the kind of confidence that turns a bedroom desk into a main stage.",
    bpm: "104 BPM",
    color: "#d82b78",
  },
  {
    id: "kendrick",
    artist: "Kendrick Lamar — To Pimp A Butterfly",
    songTitle: "Alright",
    audioSrc: "/audio/kendrick.mp3",
    note: "Jazz, funk, and guilt braided into a thesis on what freedom costs when success becomes another cage.",
    bpm: "92 BPM",
    color: "#1c7c73",
  },
  {
    id: "kanye",
    artist: "Kanye West — MBDTF",
    songTitle: "Runaway",
    audioSrc: "/audio/kanye.mp3",
    note: "Maximalism played like a victory lap with a cracked windscreen, every grand gesture revealing another fracture.",
    bpm: "86 BPM",
    color: "#d43822",
  },
  {
    id: "bo",
    artist: "Bo Burnham — Inside",
    songTitle: "All Eyes on Me",
    audioSrc: "/audio/bo.mp3",
    note: "Domestic silence and production polish turned into a pressure chamber where even the punchlines run short of oxygen.",
    bpm: "100 BPM",
    color: "#1c3d8f",
  },
  {
    id: "pcrc",
    artist: "Peter Cat Recording Co. & Lifafa",
    songTitle: "Floated By",
    audioSrc: "/audio/pcrc.mp3",
    note: "The after-hours city scored with loose jazz, electronic ghosts, and restless late-night grooves.",
    bpm: "94 BPM",
    color: "#e09a1e",
  },
];

export interface HotspotRect {
  id: string;
  label: string;
  left: number;
  top: number;
  width: number;
  height: number;
}

export const DESK_HOTSPOTS = {
  crtGlass: { id: "crtGlass", label: "CRT_GLASS", left: 35.4, top: 11.5, width: 29.6, height: 41.5 },
  walkmanProp: { id: "walkmanProp", label: "WALKMAN", left: 1.0, top: 56.0, width: 16.2, height: 24.5 },
  headphonesProp: { id: "headphonesProp", label: "HEADPHONES", left: 16.8, top: 55.5, width: 13.2, height: 20.5 },
  oldKeyboard: { id: "oldKeyboard", label: "KEYBOARD", left: 22.0, top: 71.0, width: 58.0, height: 21.5 },
  cdProp: { id: "cdProp", label: "CD_CRATE", left: 69.5, top: 52.0, width: 29.5, height: 28.5 },
  books: [
    { id: "book1", label: "BOOK_1: The Age of Spectacle", left: 75.0, top: 2.0, width: 4.8, height: 21.0 },
    { id: "book2", label: "BOOK_2: A Jazz Bar Inside a Spaceship", left: 79.8, top: 2.0, width: 4.0, height: 21.0 },
    { id: "book3", label: "BOOK_3: Can We Get Much Higher", left: 83.8, top: 2.0, width: 4.0, height: 21.0 },
    { id: "book4", label: "BOOK_4: A Caterpillar’s Requiem", left: 87.8, top: 2.0, width: 3.8, height: 21.0 },
    { id: "book5", label: "BOOK_5: Inside Is Not an Exit", left: 91.6, top: 2.0, width: 3.4, height: 21.0 },
  ],
  posters: [
    { id: "poster1", projectId: "books" as const, label: "POSTER_1: Books", left: 3.5, top: 2.0, width: 17.2, height: 37.0 },
    { id: "poster2", projectId: "monolith" as const, label: "POSTER_2: Monolith Designworks", left: 21.0, top: 2.0, width: 10.5, height: 35.5 },
    { id: "poster3", projectId: "nepo-baby" as const, label: "POSTER_3: Nepo Baby", left: 74.5, top: 31.5, width: 12.0, height: 28.5 },
    { id: "poster4", projectId: "bombay-2003" as const, label: "POSTER_4: Bombay 2003", left: 87.0, top: 33.5, width: 12.0, height: 29.0 },
  ],
} as const;
