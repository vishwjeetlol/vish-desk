export const BOOKS_URL = "https://vishwjeet-books.netlify.app/";
export const MONOLITH_URL = "https://monolith-studio-vish.vercel.app/";
export const Y2K_HARDWARE_URL = "https://vish-y2k-hardware.netlify.app/";

export const BIO = {
  name: "Vish",
  bookCredit: "Vishwjeet Chavan",
  tagline: "I turn cultural obsessions into books, visuals, and odd digital worlds.",
  location: "Maharashtra, India",
  about:
    "An idea gets stuck in my head and I need to see where it goes. Sometimes it becomes a book, sometimes a visual rabbit hole, sometimes a website with too many moving parts. I care about the references, the details, and whether the thing actually makes you feel something.",
  disciplines: [
    { id: "EDITORIAL", label: "EDITORIAL", detail: "books, criticism, zines", accent: "#e0533c" },
    { id: "VISUALS", label: "VISUALS", detail: "art direction, 3D/Blender, layouts", accent: "#f2a93b" },
    { id: "CODE", label: "CODE", detail: "creative development, interactive sites, audio", accent: "#3ea89c" },
  ],
  socials: [
    { label: "Instagram", href: "https://instagram.com/vishwjeet_chavan_" },
    { label: "GitHub", href: "https://github.com/vishwjeetlol" },
    { label: "Studio (Monolith)", href: MONOLITH_URL },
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
  pdfUrl?: string;
  pdfLabel?: string;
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
    url: MONOLITH_URL,
    pdfUrl: "/docs/Monolith_Chatpati_Edition_v2.pdf",
    pdfLabel: "Read Monolith Magazine (Chatpati v2 PDF)",
    imageFilename: "monolith.jpg",
    imagePath: "/projects/monolith.jpg",
    hook: "A design practice & magazine mixing visual systems with creative technology.",
    role: "Editor, designer, creative developer.",
    medium: "Studio identity, portfolio site, and Monolith Chatpati Edition v2 print PDF.",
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
    url: "https://bombay-2003-capsule.netlify.app/",
    imageFilename: "bombay-2003.jpg",
    imagePath: "/projects/bombay-2003.jpg",
    hook: "A Y2K Indian lookbook with 46 archival cutouts, 448 outfits, and a 2.5× craft loupe.",
    role: "Concept, design, front-end.",
    medium: "Interactive browser lookbook, fit picker, image-based archive, PNG export.",
    accent: "#e0533c",
  },
];

export interface WebArchiveEntry {
  id: string;
  title: string;
  category: "Web & 3D" | "Editorial" | "Hackathon" | "Fashion & Client";
  url: string;
  stack: string;
  summary: string;
  pdfUrl?: string;
}

export const ARCHIVE_WEB_PROJECTS: WebArchiveEntry[] = [
  {
    id: "monolith-studio",
    title: "Monolith Designworks & Magazine",
    category: "Editorial",
    url: MONOLITH_URL,
    pdfUrl: "/docs/Monolith_Chatpati_Edition_v2.pdf",
    stack: "Vite · Custom Visual System · Print PDF",
    summary: "Renamed studio portfolio & Monolith Chatpati Edition v2 final magazine PDF.",
  },
  {
    id: "y2k-hardware",
    title: "Y2K Hardware & Storefront Studies",
    category: "Web & 3D",
    url: Y2K_HARDWARE_URL,
    stack: "Three.js · Web Audio · HTML/Canvas",
    summary: "4 tactile hardware & storefront studies: Power Tower 100, Indian PCO Payphone, Gupta Curios CD & Ajanta Photo Studio.",
  },
  {
    id: "heatatlas",
    title: "HeatAtlas (FORGE'26)",
    category: "Hackathon",
    url: "https://heatatlas.vercel.app/",
    stack: "Spatial Heat Engine · VRP Allocator · Gemini 2.5 Flash",
    summary: "Urban heat-deficit forecasting, relief allocation routing, and multimodal triage.",
  },
  {
    id: "nepo-blender",
    title: "Nepo Website with Blender",
    category: "Web & 3D",
    url: "https://nepowebsitewithblender.vercel.app/",
    stack: "HTML · Blender 3D",
    summary: "3D Blender-backed interactive web showcase and tactile editorial experiment.",
  },
  {
    id: "vishejeet-portfolio",
    title: "Vishwjeet Portfolio (Archive)",
    category: "Web & 3D",
    url: "https://vishejeetportfolio.vercel.app/",
    stack: "HTML · CSS · JavaScript",
    summary: "Earlier personal portfolio edition preserving early interactive layouts.",
  },
  {
    id: "bombay-2003-archive",
    title: "Bombay 2003 // Euro Capsule 01",
    category: "Fashion & Client",
    url: "https://bombay-2003-capsule.netlify.app/",
    stack: "HTML · CSS · JS · Pitch PDF",
    summary: "Y2K Indian capsule lookbook with 46 archival cutouts and craft loupe.",
  },
  {
    id: "nepo-baby-archive",
    title: "Nepo Baby Magazine",
    category: "Editorial",
    url: "https://nepobabywebsite.vercel.app/",
    stack: "React · Vite · Tailwind CSS",
    summary: "Satirical desi-kitsch culture zine and interactive digital companion.",
  },
  {
    id: "books-archive",
    title: "Vishwjeet Books Catalogue",
    category: "Editorial",
    url: BOOKS_URL,
    stack: "React 18 · TypeScript · Vite",
    summary: "5 cultural-criticism volumes (Spectacle, Spaceship Jazz Bar, TPAB, MBDTF, Inside).",
  },
  {
    id: "creative-tech-studio",
    title: "Creative Technologist Studio",
    category: "Web & 3D",
    url: "https://creative-technologist-studio.vercel.app/",
    stack: "TypeScript · Three.js · 12 GLB Models",
    summary: "Interactive 3D circular garment rail and computational sculpture showcase.",
  },
  {
    id: "portfolio-spatial",
    title: "Portfolio Spatial",
    category: "Web & 3D",
    url: "https://portfolio-spatial-eight.vercel.app/",
    stack: "GLSL · GLB · Motion Physics",
    summary: "Spatial 3D portfolio with WCAG tokens, genjutsu motion physics, and launch reel.",
  },
  {
    id: "desishop",
    title: "DesiShop / Kartik Research Mockup",
    category: "Fashion & Client",
    url: "https://desishopmockup.vercel.app/",
    stack: "HTML · JS · PBR GLB Garments",
    summary: "Interactive 3D garment lookbook featuring kantha coats, indigo shirts, and totes.",
  },
  {
    id: "sen-3d",
    title: "About Sen · 3D Résumé",
    category: "Fashion & Client",
    url: "https://sen-3d-resume-xi.vercel.app/",
    stack: "React 18 · Three.js r169 · Blender",
    summary: "Interactive 3D personal résumé with custom Blender portrait and sticker decals.",
  },
];

export interface BlenderReelEntry {
  id: string;
  title: string;
  category: "Diorama" | "Y2K & Showroom" | "Character & GLB";
  videoSrc: string;
  posterSrc: string;
  stack: string;
  summary: string;
}

export const BLENDER_REELS: BlenderReelEntry[] = [
  {
    id: "delhi-metro",
    title: "Delhi Underground Metro (Hauz Khas)",
    category: "Diorama",
    videoSrc: "/videos/delhi-metro.mp4",
    posterSrc: "/videos/posters/delhi-metro.jpg",
    stack: "Blender Python · EEVEE · DMRC Soundscape",
    summary: "Underground station diorama with announcements, door beeps, and VVVF whine.",
  },
  {
    id: "analog-internet-room",
    title: "Analog Internet Room",
    category: "Diorama",
    videoSrc: "/videos/analog-internet-room.mp4",
    posterSrc: "/videos/posters/analog-internet-room.jpg",
    stack: "Blender Python · Night Flythrough",
    summary: "Nostalgic CRT workstation bedroom diorama with vinyl posters and sunset balcony.",
  },
  {
    id: "vinyl-dome-vault",
    title: "Vinyl Dome Vault",
    category: "Diorama",
    videoSrc: "/videos/vinyl-dome-vault.mp4",
    posterSrc: "/videos/posters/vinyl-dome-vault.jpg",
    stack: "Blender Python · Corkscrew Camera",
    summary: "Procedural architectural vinyl vault with spiraling camera orbit.",
  },
  {
    id: "y2k-taj-sunset",
    title: "Y2K Taj Sunset Showcase",
    category: "Y2K & Showroom",
    videoSrc: "/videos/y2k-taj-sunset.mp4",
    posterSrc: "/videos/posters/y2k-taj-sunset.jpg",
    stack: "Blender 3D · Sunset Lighting",
    summary: "Stylized Y2K golden-hour character and backdrop showcase.",
  },
  {
    id: "bombay-dusk-coupe",
    title: "Bombay Dusk Coupe",
    category: "Y2K & Showroom",
    videoSrc: "/videos/bombay-dusk-coupe.mp4",
    posterSrc: "/videos/posters/bombay-dusk-coupe.jpg",
    stack: "Blender · GLB Vehicle Study",
    summary: "Automotive dusk lighting and clearcoat shader turntable.",
  },
  {
    id: "cd-tower-orbit",
    title: "Sharper Image CD Tower Orbit",
    category: "Y2K & Showroom",
    videoSrc: "/videos/cd-tower-orbit.mp4",
    posterSrc: "/videos/posters/cd-tower-orbit.jpg",
    stack: "Blender · Mechanical Asset",
    summary: "3D motorized 100-CD rack companion render for the Y2K hardware web study.",
  },
  {
    id: "y2k-cyber-showroom",
    title: "Y2K Cyber Showroom",
    category: "Y2K & Showroom",
    videoSrc: "/videos/y2k-cyber-showroom.mp4",
    posterSrc: "/videos/posters/y2k-cyber-showroom.jpg",
    stack: "Blender EEVEE · Turntable",
    summary: "Standalone retro-futurist exhibition space turntable.",
  },
  {
    id: "gta-y2k-character",
    title: "GTA Y2K Character",
    category: "Character & GLB",
    videoSrc: "/videos/gta-y2k-character.mp4",
    posterSrc: "/videos/posters/gta-y2k-character.jpg",
    stack: "Blender · Character Mesh",
    summary: "Stylized early-2000s GTA-inspired character sculpture turntable.",
  },
  {
    id: "reading-character",
    title: "Reading Character (Animated GLB)",
    category: "Character & GLB",
    videoSrc: "/videos/reading-character.mp4",
    posterSrc: "/videos/posters/reading-character.jpg",
    stack: "Blender · Rigged GLB",
    summary: "Animated reading character model exported for web & book showcases.",
  },
  {
    id: "stylized-avatar",
    title: "Stylized Avatar (Thumbs Up)",
    category: "Character & GLB",
    videoSrc: "/videos/stylized-avatar.mp4",
    posterSrc: "/videos/posters/stylized-avatar.jpg",
    stack: "Blender · GLB Asset",
    summary: "Low-poly stylized avatar experiment turntable.",
  },
  {
    id: "sen-portrait",
    title: "Sen-Style Room-Light Portrait",
    category: "Character & GLB",
    videoSrc: "/videos/sen-portrait.mp4",
    posterSrc: "/videos/posters/sen-portrait.jpg",
    stack: "Blender · GLB Portrait",
    summary: "3D room-light portrait mesh used in the Sen 3D résumé build.",
  },
];

export interface FigmaEntry {
  id: string;
  title: string;
  kind: "Design File" | "Figma Make";
  url: string;
  previewImage?: string;
  summary: string;
}

export const FIGMA_ITEMS: FigmaEntry[] = [
  {
    id: "figma-portfolio-exp",
    title: "Portfolio Exploration (01–05)",
    kind: "Design File",
    url: "https://www.figma.com/design/bfPvNVwOVQnbsiHD9xLbfJ/Untitled?m=auto&t=IRvSxJEeppeN2JX9-6",
    previewImage: "/figma/after-midnight-desk.jpg",
    summary: "5 concepts: Pop Magazine, Sticker Desk, Club Disc, Bedroom OS, and After-Midnight Photographic Desk.",
  },
  {
    id: "figma-pop-zine",
    title: "Y2K Pop Zine Spread (Printable Artwork)",
    kind: "Design File",
    url: "https://www.figma.com/design/UpOJx1XSHeIGmy1W0kws0l/Untitled?m=auto&t=IRvSxJEeppeN2JX9-6",
    previewImage: "/figma/y2k-pop-zine.jpg",
    summary: "Printable double-page zine spread combining notebook diary scraps and chrome shard typography.",
  },
  {
    id: "figma-chatpata",
    title: "Chatpata Indian — UI Kit & Mood Board",
    kind: "Design File",
    url: "https://www.figma.com/design/WdcVuodrusNLOi4oXe0zWm/Untitled?m=auto&t=IRvSxJEeppeN2JX9-6",
    previewImage: "/figma/chatpata-indian.jpg",
    summary: "Desi-kitsch visual mood board and reusable UI component kit.",
  },
  {
    id: "figma-heart-health",
    title: "Heart Health Explorer (Desktop & Mobile)",
    kind: "Design File",
    url: "https://www.figma.com/design/8zdPfuvq6snv4cPuZkltuU/Untitled?node-id=0-1&p=f&t=RAQ0Fri7TtbB9mcx-0",
    previewImage: "/figma/heart-health-explorer.jpg",
    summary: "Clinical biomarker input workspace with learning mode across desktop and mobile.",
  },
  {
    id: "make-mine-master",
    title: "Mine Safety System Prototype (Master)",
    kind: "Figma Make",
    url: "https://www.figma.com/make/Q1xlwLsLUKtTqbAkwFtCJa/Mine-Safety-System-Prototype?p=f&t=tVrAp0SBtJI2YINK-0",
    summary: "End-to-end interactive SIH coal mine safety & compliance prototype.",
  },
  {
    id: "make-mine-inspector",
    title: "1. Mine Inspector — Mobile App Screen",
    kind: "Figma Make",
    url: "https://www.figma.com/make/kjGgT8Ay9uGpTBpHRZQLXZ/1--Mine-Inspector--Mobile-App-Screen-?p=f&t=OHvFUJz6ZaxOMufM-0",
    summary: "Field inspection checklist, hazard reporting, and audit capture on mobile.",
  },
  {
    id: "make-contractor",
    title: "2. Contractor — Mobile App Screen",
    kind: "Figma Make",
    url: "https://www.figma.com/make/pFMFYkIUdeWx7BXrZpUCef/2--Contractor--Mobile-App-Screen-?p=f&t=PPAARY476mk17VE9-0",
    summary: "Contractor crew compliance, shift clearance, and safety pass mobile interface.",
  },
  {
    id: "make-safety-officer",
    title: "3. Safety Officer — Desktop PC Screen",
    kind: "Figma Make",
    url: "https://www.figma.com/make/UkUqkGJcPCK7ObLFQ8bfko/3--Safety-Officer--Desktop-PC-Screen---Copy-?p=f&t=wD5rpsuWrDBUnRjy-0",
    summary: "Desktop command dashboard for hazard analytics and safety case resolution.",
  },
  {
    id: "make-cil-dgms",
    title: "4. CIL / DGMS Executive — Desktop PC Screen",
    kind: "Figma Make",
    url: "https://www.figma.com/make/Zv80Dw0bxbykYNas5R7pgf/4.-CIL---DGMS-Executive--Desktop-PC-Screen-?p=f&t=Tkizy4b7iRHSl0fu-0",
    summary: "Executive regulatory oversight and corporate escalation dashboard.",
  },
];

export interface AudioPipelineEntry {
  id: string;
  title: string;
  stack: string;
  url: string;
  summary: string;
}

export const AUDIO_PIPELINES: AudioPipelineEntry[] = [
  {
    id: "transcribers",
    title: "Spotify Transcriber & Universal Audio Transcriber",
    stack: "Python · Whisper · Speaker Diarization",
    url: "https://github.com/vishwjeetlol/spotify-transcriber",
    summary: "Automated audio extraction, speaker diarization, and timestamp-indexed transcription pipeline for podcasts and general audio.",
  },
  {
    id: "yt-tts",
    title: "Genius-YT Extractor & Text-to-Audio Converter",
    stack: "Python · YouTube Transcript API · Genius · Local TTS",
    url: "https://github.com/vishwjeetlol",
    summary: "Harvester for Genius lyrics & YouTube transcripts paired with a multi-voice batch TTS audio synthesizer.",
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
