"use client";

import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  ARCHIVE_WEB_PROJECTS,
  AUDIO_PIPELINES,
  BIO,
  BLENDER_REELS,
  BOOKS,
  BOOKS_URL,
  FIGMA_ITEMS,
  PROJECTS,
  ProjectEntry,
  ROTATION_TRACKS,
} from "@/data/portfolio";
import { musicPlayer } from "@/lib/musicPlayer";
import { BuildPhase, RevealedSections } from "./AgenticCursorOverlay";
import { CrateSampleDeck } from "./CrateSampleDeck";

export type CrtTab =
  | "workbench"
  | "projects"
  | "books"
  | "blender"
  | "lab"
  | "crate";

const FAN_STEPS = ["1", "2", "3", "5", "OFF"] as const;

interface CrtWorkstationProps {
  availableImages: Record<string, boolean>;
  activeTab: CrtTab;
  setActiveTab: (tab: CrtTab) => void;
  selectedProjectId: ProjectEntry["id"];
  setSelectedProjectId: (id: ProjectEntry["id"]) => void;
  walkmanPlaying: boolean;
  onToggleWalkman: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  buildPhase: BuildPhase;
  revealed?: RevealedSections;
  onZoomOut?: () => void;
  onReplayBuild?: () => void;
  onSkipBuild?: () => void;
  showDeskControls: boolean;
  mobileNativeScroll?: boolean;
  onScrollToTop?: () => void;
  refs?: {
    bioHeaderRef: React.RefObject<HTMLDivElement | null>;
    workTabsRef: React.RefObject<HTMLDivElement | null>;
    booksRowRef: React.RefObject<HTMLDivElement | null>;
    crateDeckRef: React.RefObject<HTMLDivElement | null>;
    statusBarRef: React.RefObject<HTMLDivElement | null>;
  };
}

const ALL_REVEALED: RevealedSections = {
  bio: true,
  books: true,
  projects: true,
  crate: true,
  taskbar: true,
};

export function CrtWorkstation({
  availableImages,
  activeTab,
  setActiveTab,
  selectedProjectId,
  setSelectedProjectId,
  walkmanPlaying,
  onToggleWalkman,
  isMuted,
  onToggleMute,
  buildPhase,
  revealed = ALL_REVEALED,
  onZoomOut,
  onReplayBuild,
  onSkipBuild,
  showDeskControls,
  mobileNativeScroll = false,
  onScrollToTop,
  refs,
}: CrtWorkstationProps) {
  const [clockText, setClockText] = useState("02:14 IST");
  const [fanIndex, setFanIndex] = useState(2);
  const [currentSongTitle, setCurrentSongTitle] = useState(
    ROTATION_TRACKS[0].songTitle
  );
  const [selectedReelId, setSelectedReelId] = useState(BLENDER_REELS[0].id);
  const fanSpeed = FAN_STEPS[fanIndex];

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const mins = String((14 + now.getMinutes()) % 60).padStart(2, "0");
      setClockText(`02:${mins} IST`);
    };
    updateClock();
    const id = window.setInterval(updateClock, 15000);
    return () => window.clearInterval(id);
  }, []);

  useEffect(() => {
    return musicPlayer.subscribe((st) => {
      const t = ROTATION_TRACKS[st.trackIndex];
      if (t) setCurrentSongTitle(t.songTitle);
    });
  }, []);

  const selectedProject =
    PROJECTS.find((p) => p.id === selectedProjectId) ?? PROJECTS[0];
  const selectedReel =
    BLENDER_REELS.find((r) => r.id === selectedReelId) ?? BLENDER_REELS[0];

  const isRevealed = (key: keyof RevealedSections) =>
    buildPhase === "complete" || revealed[key];

  const wireClass = (key: keyof RevealedSections) =>
    isRevealed(key) ? "" : "outline-1 outline-dashed outline-[#171310]/30";

  return (
    <div
      className={`editorial-paper flex w-full flex-col text-[#171310] ${
        mobileNativeScroll ? "min-h-screen" : "h-full overflow-hidden"
      }`}
    >
      {/* Razor-Sharp Print Folio Header */}
      <header
        className={`flex shrink-0 items-center justify-between border-b border-[#171310] bg-[#f2eadc]/95 px-4 py-3 backdrop-blur-sm sm:px-8 sm:py-2.5 ${
          mobileNativeScroll ? "sticky top-0 z-30" : ""
        }`}
      >
        <div className="flex items-center gap-5 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab("workbench")}
            className="flex shrink-0 items-baseline gap-2"
          >
            <span className="font-display text-lg font-bold tracking-tight">
              VISH
            </span>
            <span className="font-devanagari text-base text-[#cc331d]">विश</span>
          </button>

          <nav
            className="flex items-center gap-4 sm:gap-5"
            aria-label="Editorial sections"
          >
            {(
              [
                { id: "workbench", label: "Index" },
                { id: "projects", label: "Work" },
                { id: "books", label: "Books" },
                { id: "blender", label: "3D Reels" },
                { id: "lab", label: "Figma & Tools" },
                { id: "crate", label: "2 AM Tape" },
              ] as const
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap text-xs font-medium tracking-wide transition ${
                    active
                      ? "underline decoration-[#cc331d] decoration-2 underline-offset-4 text-[#171310]"
                      : "text-[#5c5248] hover:text-[#171310]"
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="font-mono-tech hidden items-center gap-3 text-[11px] uppercase tracking-wider text-[#5c5248] md:flex">
          <span>{BIO.location}</span>
          <span>/</span>
          <span className="text-[#cc331d]">{clockText}</span>
        </div>
      </header>

      {/* Main Unboxed Broadsheet / Zine Spread */}
      <main
        className={`flex-1 px-4 py-6 sm:px-8 sm:py-8 ${
          mobileNativeScroll ? "" : "crt-scroll overflow-y-auto"
        }`}
      >
        <div className="mx-auto flex max-w-6xl flex-col gap-12">
          {activeTab === "workbench" && (
            <>
              {/* 1. BROADSHEET MASTHEAD + ASYMMETRIC BIO SPREAD */}
              <section
                ref={refs?.bioHeaderRef}
                className={`relative ${wireClass("bio")}`}
              >
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isRevealed("bio") ? 1 : 0,
                    y: isRevealed("bio") ? 0 : 10,
                  }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <div className="flex flex-wrap items-end justify-between gap-4 border-b-2 border-[#171310] pb-3">
                    <div className="flex items-baseline gap-4">
                      <h1 className="font-display text-[clamp(3.6rem,9vw,7.2rem)] font-bold leading-[0.86] tracking-tighter text-[#171310]">
                        {BIO.name.toUpperCase()}
                      </h1>
                      <span className="font-devanagari text-[clamp(2.4rem,6vw,4.8rem)] leading-none text-[#cc331d]">
                        विश
                      </span>
                    </div>

                    <div className="text-left sm:text-right">
                      <p className="font-mono-tech text-[11px] uppercase tracking-widest text-[#5c5248]">
                        BOOKS CREDITED AS {BIO.bookCredit.toUpperCase()}
                      </p>
                      <p className="font-devanagari text-sm text-[#1d3b8b]">
                        रात्री २ वाजता · महाराष्ट्र
                      </p>
                    </div>
                  </div>

                  <div className="grid border-b border-[#171310] lg:grid-cols-12">
                    <div className="flex flex-col justify-between gap-6 border-b border-[#171310] py-6 lg:col-span-7 lg:border-r lg:border-b-0 lg:pr-8">
                      <p className="font-display text-2xl italic leading-snug text-[#171310] sm:text-3xl">
                        {BIO.tagline}
                      </p>

                      <div className="divide-y divide-[#171310]/25 border-t border-[#171310]">
                        {BIO.disciplines.map((d, i) => (
                          <div
                            key={d.id}
                            className="flex items-baseline justify-between gap-4 py-2 text-xs"
                          >
                            <span className="font-mono-tech font-semibold tracking-wider text-[#171310]">
                              [0{i + 1}] {d.label}
                            </span>
                            <span className="text-right text-[#5c5248]">
                              {d.detail}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between gap-6 py-6 lg:col-span-5 lg:pl-8">
                      <div>
                        <p className="font-mono-tech mb-2 text-[10px] uppercase tracking-widest text-[#cc331d]">
                          COLOPHON / NOTE
                        </p>
                        <p className="text-[15px] leading-relaxed text-[#26201b]">
                          {BIO.about}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-x-5 gap-y-2 border-t border-[#171310]/25 pt-4 text-xs font-semibold">
                        {BIO.socials.map((s) => (
                          <a
                            key={s.label}
                            href={s.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline decoration-[#171310]/40 underline-offset-4 transition hover:text-[#cc331d] hover:decoration-[#cc331d]"
                          >
                            {s.label} ↗
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              </section>

              {/* 2. STANDING BOOKSHELF CATALOGUE */}
              <section
                ref={refs?.booksRowRef}
                className={`relative ${wireClass("books")}`}
              >
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isRevealed("books") ? 1 : 0,
                    y: isRevealed("books") ? 0 : 10,
                  }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <h2 className="font-display text-3xl font-bold tracking-tight">
                        Books
                      </h2>
                      <span className="font-devanagari text-xl text-[#cc331d]">
                        पुस्तके
                      </span>
                      <span className="font-mono-tech hidden text-[11px] uppercase text-[#5c5248] sm:inline">
                        / 5 VOLUMES · LEFT TO RIGHT ON SHELF
                      </span>
                    </div>
                    <a
                      href={BOOKS_URL}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="book"
                      className="font-mono-tech text-xs font-semibold underline decoration-[#cc331d] underline-offset-4 hover:text-[#cc331d]"
                    >
                      vishwjeet-books.netlify.app ↗
                    </a>
                  </div>

                  <div className="grid grid-cols-1 divide-y divide-[#171310] border-y border-[#171310] sm:grid-cols-2 lg:grid-cols-5 lg:divide-x lg:divide-y-0">
                    {BOOKS.map((book) => (
                      <a
                        key={book.id}
                        href={book.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="book"
                        className="group flex flex-col justify-between transition hover:bg-[#e7dcc8]"
                      >
                        <div>
                          <div
                            style={{
                              backgroundColor: book.spineColor,
                              color: book.textColor,
                            }}
                            className="flex h-20 flex-col justify-between border-b border-[#171310] p-3"
                          >
                            <span className="font-mono-tech text-[10px] font-bold tracking-widest opacity-80">
                              VOL. 0{book.slot}
                            </span>
                            <span className="font-mono-tech text-[10px] uppercase tracking-wider opacity-90">
                              {book.status ? book.status : "Critical Reading"}
                            </span>
                          </div>

                          <div className="p-3.5">
                            <h3 className="font-display text-[15px] font-bold leading-snug text-[#171310] group-hover:text-[#cc331d]">
                              {book.title}
                            </h3>
                            {book.hook && (
                              <p className="mt-2 text-xs leading-relaxed text-[#5c5248]">
                                {book.hook}
                              </p>
                            )}
                          </div>
                        </div>

                        <div className="border-t border-[#171310]/20 px-3.5 py-2 font-mono-tech text-[10px] uppercase tracking-wider text-[#5c5248] transition group-hover:bg-[#171310] group-hover:text-[#f2eadc]">
                          Open catalogue ↗
                        </div>
                      </a>
                    ))}
                  </div>
                </motion.div>
              </section>

              {/* 3. SELECTED WORK — CONTACT SHEET & MONOGRAPH PLATE */}
              <section
                ref={refs?.workTabsRef}
                className={`relative ${wireClass("projects")}`}
              >
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isRevealed("projects") ? 1 : 0,
                    y: isRevealed("projects") ? 0 : 10,
                  }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <h2 className="font-display text-3xl font-bold tracking-tight">
                        Selected Work
                      </h2>
                      <span className="font-devanagari text-xl text-[#1d3b8b]">
                        काम
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveTab("projects")}
                      className="font-mono-tech text-[11px] uppercase underline decoration-[#cc331d] underline-offset-4 hover:text-[#cc331d]"
                    >
                      All {ARCHIVE_WEB_PROJECTS.length} live sites &amp; PDFs →
                    </button>
                  </div>

                  <ProjectMonographSpread
                    projects={PROJECTS}
                    selectedProject={selectedProject}
                    onSelect={setSelectedProjectId}
                    hasImage={!!availableImages[selectedProject.id]}
                  />
                </motion.div>
              </section>

              {/* 4. QUICK ARCHIVE STRIPS: 3D REELS + FIGMA & TOOLS */}
              <section className="grid gap-6 border-y border-[#171310] py-6 lg:grid-cols-2">
                <div className="flex flex-col justify-between gap-3 lg:border-r lg:border-[#171310]/30 lg:pr-6">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#cc331d]">
                      BLENDER &amp; GLB SCREENING ROOM
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-bold">
                      {BLENDER_REELS.length} Rendered 3D Reels
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5c5248]">
                      Delhi Hauz Khas Metro, Analog Internet Room, Vinyl Dome Vault, Taj Sunset, and standalone character/hardware turntables.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("blender")}
                    className="self-start border border-[#171310] bg-[#171310] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#f2eadc] transition hover:border-[#cc331d] hover:bg-[#cc331d]"
                  >
                    Open 3D Screening Room →
                  </button>
                </div>

                <div className="flex flex-col justify-between gap-3">
                  <div>
                    <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#1d3b8b]">
                      FIGMA + AUDIO PIPELINES
                    </p>
                    <h3 className="font-display mt-1 text-2xl font-bold">
                      {FIGMA_ITEMS.length} Figma Files &amp; {AUDIO_PIPELINES.length} Audio Tools
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#5c5248]">
                      Portfolio &amp; zine Figma boards, Mine Safety Figma Make prototypes, Spotify/Universal Transcribers, and Genius-YT + TTS tools.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab("lab")}
                    className="self-start border border-[#171310] bg-[#171310] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#f2eadc] transition hover:border-[#1d3b8b] hover:bg-[#1d3b8b]"
                  >
                    Inspect Figma &amp; Tools →
                  </button>
                </div>
              </section>

              {/* 5. 2 AM HEAVY ROTATION */}
              <section
                ref={refs?.crateDeckRef}
                className={`relative ${wireClass("crate")}`}
              >
                <motion.div
                  initial={false}
                  animate={{
                    opacity: isRevealed("crate") ? 1 : 0,
                    y: isRevealed("crate") ? 0 : 10,
                  }}
                  transition={{ duration: 0.4, ease: "easeOut" }}
                >
                  <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
                    <div className="flex items-baseline gap-3">
                      <h2 className="font-display text-3xl font-bold tracking-tight">
                        2 AM Heavy Rotation
                      </h2>
                      <span className="font-devanagari text-xl text-[#cc331d]">
                        ताल
                      </span>
                    </div>
                    <span className="font-mono-tech text-[11px] uppercase text-[#5c5248]">
                      7 TRACKS · REAL AUDIO + 8-PAD SKETCHPAD
                    </span>
                  </div>

                  <CrateSampleDeck />
                </motion.div>
              </section>
            </>
          )}

          {/* DEDICATED WORK TAB */}
          {activeTab === "projects" && (
            <section className="space-y-8">
              <div className="flex items-baseline justify-between border-b-2 border-[#171310] pb-3">
                <h2 className="font-display text-4xl font-bold">
                  Selected Work{" "}
                  <span className="font-devanagari text-3xl font-normal text-[#1d3b8b]">
                    काम
                  </span>
                </h2>
                <span className="font-mono-tech text-xs text-[#5c5248]">
                  01 — 04 FLAGSHIP · {ARCHIVE_WEB_PROJECTS.length} LIVE ARCHIVE
                </span>
              </div>

              <ProjectMonographSpread
                projects={PROJECTS}
                selectedProject={selectedProject}
                onSelect={setSelectedProjectId}
                hasImage={!!availableImages[selectedProject.id]}
              />

              <div className="space-y-3">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl font-bold">
                    Full Live Web &amp; Interactive Index
                  </h3>
                  <span className="font-mono-tech text-[11px] uppercase text-[#5c5248]">
                    VERCEL · NETLIFY · MAGAZINE PDF
                  </span>
                </div>

                <div className="grid grid-cols-1 border-t border-l border-[#171310] sm:grid-cols-2 lg:grid-cols-3">
                  {ARCHIVE_WEB_PROJECTS.map((item) => (
                    <div
                      key={item.id}
                      className="flex flex-col justify-between gap-3 border-r border-b border-[#171310] p-4 transition hover:bg-[#e7dcc8]"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2 font-mono-tech text-[10px] uppercase tracking-widest text-[#cc331d]">
                          <span>{item.category}</span>
                        </div>
                        <h4 className="font-display mt-1 text-lg font-bold leading-snug">
                          {item.title}
                        </h4>
                        <p className="mt-1.5 text-xs leading-relaxed text-[#5c5248]">
                          {item.summary}
                        </p>
                      </div>

                      <div className="space-y-2 border-t border-[#171310]/20 pt-2.5">
                        <p className="font-mono-tech text-[10px] uppercase text-[#5c5248]">
                          {item.stack}
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <a
                            href={item.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="border border-[#171310] bg-[#171310] px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#f2eadc] transition hover:border-[#cc331d] hover:bg-[#cc331d]"
                          >
                            Open Live ↗
                          </a>
                          {item.pdfUrl && (
                            <a
                              href={item.pdfUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="border border-[#171310] px-2.5 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#171310] transition hover:bg-[#171310] hover:text-[#f2eadc]"
                            >
                              Magazine PDF ↗
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* DEDICATED BOOKS TAB */}
          {activeTab === "books" && (
            <section className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#171310] pb-3">
                <h2 className="font-display text-4xl font-bold">
                  Books{" "}
                  <span className="font-devanagari text-3xl font-normal text-[#cc331d]">
                    पुस्तके
                  </span>
                </h2>
                <a
                  href={BOOKS_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-cursor="book"
                  className="font-mono-tech text-xs font-semibold underline decoration-[#cc331d] underline-offset-4 hover:text-[#cc331d]"
                >
                  OPEN FULL CATALOGUE ↗
                </a>
              </div>
              <div className="divide-y divide-[#171310] border-b border-[#171310]">
                {BOOKS.map((book) => (
                  <a
                    key={book.id}
                    href={book.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="book"
                    className="group grid items-center gap-4 py-5 transition hover:bg-[#e7dcc8] sm:grid-cols-12 sm:px-3"
                  >
                    <div className="flex items-center gap-3 sm:col-span-2">
                      <span
                        style={{ backgroundColor: book.spineColor }}
                        className="h-8 w-3 border border-[#171310]"
                      />
                      <span className="font-mono-tech text-xs font-bold">
                        VOL. 0{book.slot}
                      </span>
                    </div>
                    <div className="sm:col-span-5">
                      <h3 className="font-display text-xl font-bold group-hover:text-[#cc331d]">
                        {book.title}
                      </h3>
                    </div>
                    <div className="text-xs leading-relaxed text-[#5c5248] sm:col-span-4">
                      {book.hook ? book.hook : book.status}
                    </div>
                    <div className="font-mono-tech text-right text-xs font-semibold sm:col-span-1">
                      ↗
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}

          {/* DEDICATED 3D / BLENDER REELS TAB */}
          {activeTab === "blender" && (
            <section className="space-y-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#171310] pb-3">
                <h2 className="font-display text-4xl font-bold">
                  Blender &amp; 3D Reels{" "}
                  <span className="font-devanagari text-3xl font-normal text-[#cc331d]">
                    दृश्य
                  </span>
                </h2>
                <span className="font-mono-tech text-xs text-[#5c5248]">
                  {BLENDER_REELS.length} SCREENING REELS · BLENDER / GLB
                </span>
              </div>

              {/* Screening Room Stage */}
              <div className="grid border border-[#171310] lg:grid-cols-12">
                <div className="border-b border-[#171310] bg-[#14110e] lg:col-span-8 lg:border-r lg:border-b-0">
                  <video
                    key={selectedReel.videoSrc}
                    src={selectedReel.videoSrc}
                    poster={selectedReel.posterSrc}
                    preload="metadata"
                    controls
                    autoPlay
                    muted
                    loop
                    playsInline
                    className="aspect-video w-full bg-black object-contain"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#f2eadc]/20 bg-[#171310] px-4 py-3 text-[#f2eadc]">
                    <div>
                      <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#e09a1e]">
                        {selectedReel.category} · {selectedReel.stack}
                      </p>
                      <h3 className="font-display text-xl font-bold">
                        {selectedReel.title}
                      </h3>
                      <p className="mt-0.5 text-xs text-[#f2eadc]/80">
                        {selectedReel.summary}
                      </p>
                    </div>
                    <a
                      href={selectedReel.videoSrc}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="border border-[#f2eadc]/40 px-3 py-1 font-mono-tech text-[10px] uppercase tracking-wider hover:bg-[#cc331d]"
                    >
                      Raw MP4 ↗
                    </a>
                  </div>
                </div>

                {/* Reel Selector List */}
                <div className="max-h-[460px] divide-y divide-[#171310] overflow-y-auto lg:col-span-4">
                  {BLENDER_REELS.map((reel, idx) => {
                    const active = reel.id === selectedReel.id;
                    return (
                      <button
                        key={reel.id}
                        type="button"
                        onClick={() => setSelectedReelId(reel.id)}
                        className={`flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left transition ${
                          active
                            ? "bg-[#171310] text-[#f2eadc]"
                            : "hover:bg-[#e7dcc8]"
                        }`}
                      >
                        <span
                          className={`font-mono-tech text-[10px] uppercase tracking-widest ${
                            active ? "text-[#e09a1e]" : "text-[#5c5248]"
                          }`}
                        >
                          {String(idx + 1).padStart(2, "0")} / {reel.category}
                        </span>
                        <span className="font-display text-sm font-bold leading-snug">
                          {reel.title}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </section>
          )}

          {/* DEDICATED FIGMA & AUDIO TOOLS TAB */}
          {activeTab === "lab" && (
            <section className="space-y-10">
              {/* Figma Design & Make */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#171310] pb-3">
                  <h2 className="font-display text-4xl font-bold">
                    Figma Boards &amp; Prototypes{" "}
                    <span className="font-devanagari text-3xl font-normal text-[#1d3b8b]">
                      आराखडे
                    </span>
                  </h2>
                  <span className="font-mono-tech text-xs text-[#5c5248]">
                    4 DESIGN FILES · 5 FIGMA MAKE SCREENS
                  </span>
                </div>

                <div className="grid grid-cols-1 border-t border-l border-[#171310] sm:grid-cols-2 lg:grid-cols-3">
                  {FIGMA_ITEMS.map((item) => (
                    <a
                      key={item.id}
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between border-r border-b border-[#171310] transition hover:bg-[#e7dcc8]"
                    >
                      <div>
                        {item.previewImage && (
                          <div className="border-b border-[#171310] bg-[#14110e]">
                            <img
                              src={item.previewImage}
                              alt={item.title}
                              loading="lazy"
                              decoding="async"
                              className="h-40 w-full object-cover object-top"
                            />
                          </div>
                        )}
                        <div className="p-4">
                          <span className="font-mono-tech text-[10px] uppercase tracking-widest text-[#cc331d]">
                            {item.kind}
                          </span>
                          <h3 className="font-display mt-1 text-lg font-bold leading-snug group-hover:text-[#cc331d]">
                            {item.title}
                          </h3>
                          <p className="mt-1.5 text-xs leading-relaxed text-[#5c5248]">
                            {item.summary}
                          </p>
                        </div>
                      </div>
                      <div className="border-t border-[#171310]/20 px-4 py-2 font-mono-tech text-[10px] font-semibold uppercase tracking-wider text-[#5c5248] group-hover:bg-[#171310] group-hover:text-[#f2eadc]">
                        Open in Figma ↗
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* Audio & Extraction Pipelines */}
              <div className="space-y-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2 border-b-2 border-[#171310] pb-3">
                  <h2 className="font-display text-3xl font-bold">
                    Audio &amp; Extraction Pipelines{" "}
                    <span className="font-devanagari text-2xl font-normal text-[#cc331d]">
                      ध्वनी
                    </span>
                  </h2>
                  <span className="font-mono-tech text-xs text-[#5c5248]">
                    PYTHON · WHISPER · TTS
                  </span>
                </div>

                <div className="grid grid-cols-1 divide-y divide-[#171310] border-y border-[#171310] md:grid-cols-2 md:divide-x md:divide-y-0">
                  {AUDIO_PIPELINES.map((tool) => (
                    <a
                      key={tool.id}
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group flex flex-col justify-between gap-4 p-5 transition hover:bg-[#e7dcc8]"
                    >
                      <div>
                        <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#1d3b8b]">
                          {tool.stack}
                        </p>
                        <h3 className="font-display mt-1 text-xl font-bold group-hover:text-[#cc331d]">
                          {tool.title}
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-[#5c5248]">
                          {tool.summary}
                        </p>
                      </div>
                      <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider underline decoration-[#171310]/40 underline-offset-4 group-hover:text-[#cc331d]">
                        Inspect on GitHub ↗
                      </span>
                    </a>
                  ))}
                </div>
              </div>
            </section>
          )}

          {/* DEDICATED 2 AM TAPE TAB */}
          {activeTab === "crate" && (
            <section className="space-y-4">
              <div className="flex items-baseline justify-between border-b-2 border-[#171310] pb-3">
                <h2 className="font-display text-4xl font-bold">
                  2 AM Heavy Rotation{" "}
                  <span className="font-devanagari text-3xl font-normal text-[#cc331d]">
                    ताल
                  </span>
                </h2>
                <span className="font-mono-tech text-xs text-[#5c5248]">
                  REAL AUDIO · 7 TRACKS
                </span>
              </div>
              <CrateSampleDeck />
            </section>
          )}
        </div>
      </main>

      {/* Minimal Hairline Editorial Footer Bar */}
      <footer
        ref={refs?.statusBarRef}
        className={`flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-[#171310] bg-[#f2eadc]/95 px-4 py-2.5 font-mono-tech text-[11px] backdrop-blur-sm sm:px-8 sm:py-2 ${
          mobileNativeScroll
            ? "sticky bottom-0 z-30 pb-[calc(0.6rem+env(safe-area-inset-bottom))]"
            : ""
        }`}
      >
        <div className="flex flex-wrap items-center gap-4">
          {showDeskControls && onZoomOut && (
            <button
              type="button"
              onClick={onZoomOut}
              className="font-semibold uppercase tracking-wider text-[#171310] hover:text-[#cc331d]"
            >
              ← Desk
            </button>
          )}
          {!showDeskControls && onScrollToTop && (
            <button
              type="button"
              onClick={onScrollToTop}
              className="font-semibold uppercase tracking-wider text-[#171310] hover:text-[#cc331d] touch-manipulation"
            >
              ↑ Desk
            </button>
          )}
          {showDeskControls && onReplayBuild && (
            <button
              type="button"
              onClick={onReplayBuild}
              className="uppercase tracking-wider text-[#5c5248] hover:text-[#171310]"
            >
              Replay build
            </button>
          )}
          {showDeskControls && buildPhase !== "complete" && onSkipBuild && (
            <button
              type="button"
              onClick={onSkipBuild}
              className="bg-[#cc331d] px-2 py-0.5 font-semibold uppercase text-[#f2eadc]"
            >
              Skip
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            onClick={() => setFanIndex((i) => (i + 1) % FAN_STEPS.length)}
            title="Ceiling fan regulator"
            className="hidden uppercase text-[#5c5248] hover:text-[#171310] md:inline"
          >
            FAN:{fanSpeed}
          </button>

          <button
            type="button"
            onClick={onToggleWalkman}
            className={`uppercase font-semibold transition ${
              walkmanPlaying
                ? "text-[#cc331d]"
                : "text-[#171310] hover:text-[#cc331d]"
            }`}
          >
            {walkmanPlaying
              ? `▶ WALKMAN: ${currentSongTitle}`
              : "WALKMAN: PAUSED"}
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`uppercase transition ${
              isMuted ? "text-[#cc331d] line-through" : "text-[#5c5248] hover:text-[#171310]"
            }`}
          >
            {isMuted ? "MUTED" : "AUDIO ON"}
          </button>

          <span className="text-[#5c5248]">{clockText}</span>
        </div>
      </footer>
    </div>
  );
}

function ProjectMonographSpread({
  projects,
  selectedProject,
  onSelect,
  hasImage,
}: {
  projects: ProjectEntry[];
  selectedProject: ProjectEntry;
  onSelect: (id: ProjectEntry["id"]) => void;
  hasImage: boolean;
}) {
  return (
    <div className="grid border-y border-[#171310] lg:grid-cols-12">
      {/* Left 4 Cols: Raw Editorial Index List */}
      <div className="divide-y divide-[#171310] border-b border-[#171310] lg:col-span-4 lg:border-r lg:border-b-0">
        {projects.map((proj, idx) => {
          const active = proj.id === selectedProject.id;
          return (
            <button
              key={proj.id}
              type="button"
              onClick={() => onSelect(proj.id)}
              className={`flex w-full flex-col gap-1 px-4 py-4 text-left transition ${
                active
                  ? "bg-[#171310] text-[#f2eadc]"
                  : "bg-transparent text-[#171310] hover:bg-[#e7dcc8]"
              }`}
            >
              <span
                className={`font-mono-tech text-[10px] uppercase tracking-widest ${
                  active ? "text-[#e09a1e]" : "text-[#5c5248]"
                }`}
              >
                0{idx + 1} / {proj.posterLabel.split(" // ")[0]}
              </span>
              <span className="font-display text-lg font-bold leading-snug">
                {proj.title}
              </span>
            </button>
          );
        })}
      </div>

      {/* Right 8 Cols: Full-Bleed Editorial Plate + Hairline Colophon */}
      <div className="flex flex-col justify-between lg:col-span-8">
        <div className="border-b border-[#171310] bg-[#e7dcc8]">
          {hasImage ? (
            <img
              src={selectedProject.imagePath}
              alt={selectedProject.title}
              loading="lazy"
              decoding="async"
              className="h-64 w-full object-cover object-top sm:h-72"
            />
          ) : (
            <div className="flex h-64 flex-col justify-between bg-[#cc331d] p-6 text-[#f2eadc] sm:h-72">
              <div className="flex items-center justify-between font-mono-tech text-[10px] uppercase tracking-widest opacity-85">
                <span>PRINT SPECIMEN · CATALOGUE</span>
                <span className="font-devanagari text-sm">५ पुस्तके</span>
              </div>
              <div>
                <p className="font-display text-5xl font-bold tracking-tight sm:text-6xl">
                  {selectedProject.title}
                </p>
                <p className="mt-2 max-w-md text-sm opacity-90">
                  {selectedProject.medium}
                </p>
              </div>
              <div className="flex items-center justify-between border-t border-[#f2eadc]/35 pt-3 font-mono-tech text-[11px] uppercase">
                <span>VISHWJEET CHAVAN</span>
                <span>vishwjeet-books.netlify.app ↗</span>
              </div>
            </div>
          )}
        </div>

        <div className="grid gap-4 p-5 sm:grid-cols-12">
          <div className="sm:col-span-7">
            <p className="font-display text-lg italic leading-snug text-[#171310]">
              {selectedProject.hook}
            </p>
          </div>
          <div className="flex flex-col justify-between gap-3 sm:col-span-5 sm:border-l sm:border-[#171310]/25 sm:pl-5">
            <div className="space-y-1 text-xs">
              <p>
                <span className="font-mono-tech text-[10px] uppercase text-[#5c5248]">
                  Role:{" "}
                </span>
                {selectedProject.role}
              </p>
              <p>
                <span className="font-mono-tech text-[10px] uppercase text-[#5c5248]">
                  Medium:{" "}
                </span>
                {selectedProject.medium}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <a
                href={selectedProject.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block border border-[#171310] bg-[#171310] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#f2eadc] transition hover:border-[#cc331d] hover:bg-[#cc331d]"
              >
                Visit live site ↗
              </a>
              {selectedProject.pdfUrl && (
                <a
                  href={selectedProject.pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block border border-[#171310] px-3.5 py-1.5 font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#171310] transition hover:bg-[#171310] hover:text-[#f2eadc]"
                >
                  {selectedProject.pdfLabel ?? "Read PDF ↗"}
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
