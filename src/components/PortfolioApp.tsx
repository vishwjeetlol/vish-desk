"use client";

import React, { useEffect, useRef, useState } from "react";
import { BOOKS, BOOKS_URL, DESK_HOTSPOTS, PROJECTS, ProjectEntry, ROTATION_TRACKS } from "@/data/portfolio";
import { audioEngine } from "@/lib/audioEngine";
import { musicPlayer } from "@/lib/musicPlayer";
import { CrtTab, CrtWorkstation } from "./CrtWorkstation";
import { DeskStage } from "./DeskStage";

interface PortfolioAppProps {
  availableImages: Record<string, boolean>;
}

export function PortfolioApp({ availableImages }: PortfolioAppProps) {
  const [activeTab, setActiveTab] = useState<CrtTab>("workbench");
  const [selectedProjectId, setSelectedProjectId] =
    useState<ProjectEntry["id"]>("books");
  const [walkmanPlaying, setWalkmanPlaying] = useState(false);
  const [currentSong, setCurrentSong] = useState(ROTATION_TRACKS[0].songTitle);
  const [isMuted, setIsMuted] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [debugMode, setDebugMode] = useState(false);
  const mobileSpreadRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const checkEnv = () => {
      setIsDesktop(window.innerWidth >= 768);
      setPrefersReducedMotion(
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      );
      const params = new URLSearchParams(window.location.search);
      setDebugMode(params.get("debug") === "1");
    };

    checkEnv();
    window.addEventListener("resize", checkEnv);
    return () => window.removeEventListener("resize", checkEnv);
  }, []);

  useEffect(() => {
    return musicPlayer.subscribe((state) => {
      setWalkmanPlaying(state.isPlaying);
      const track = ROTATION_TRACKS[state.trackIndex];
      if (track) setCurrentSong(track.songTitle);
    });
  }, []);

  const handleToggleWalkman = () => {
    musicPlayer.togglePlay();
  };

  const handleToggleMute = () => {
    const next = audioEngine.toggleMute();
    musicPlayer.setMuted(next);
    setIsMuted(next);
  };

  const scrollToMobileSpread = (tab?: CrtTab, projectId?: ProjectEntry["id"]) => {
    if (tab) setActiveTab(tab);
    if (projectId) setSelectedProjectId(projectId);
    window.setTimeout(() => {
      mobileSpreadRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 40);
  };

  if (isDesktop === null) {
    return <div className="min-h-screen bg-[#f2eadc]" />;
  }

  // Mobile (<768px) or Reduced Motion: Interactive Mobile Desk Header + Native-Scroll Editorial Spread
  if (!isDesktop || prefersReducedMotion) {
    return (
      <div className="editorial-paper min-h-[100dvh] text-[#171310]">
        {/* Interactive Mobile Desk Scene */}
        <section className="border-b-2 border-[#171310] bg-[#14110e]">
          <div className="relative mx-auto aspect-video w-full max-w-2xl select-none overflow-hidden">
            <img
              src="/desk-scene.jpg"
              alt="Vish's 2 AM bedroom desk"
              fetchPriority="high"
              decoding="async"
              className="h-full w-full object-cover"
              draggable={false}
            />

            {/* Tappable CRT Screen */}
            <button
              type="button"
              onClick={() => scrollToMobileSpread("workbench")}
              aria-label="Enter desk editorial spread"
              style={{
                left: `${DESK_HOTSPOTS.crtGlass.left}%`,
                top: `${DESK_HOTSPOTS.crtGlass.top}%`,
                width: `${DESK_HOTSPOTS.crtGlass.width}%`,
                height: `${DESK_HOTSPOTS.crtGlass.height}%`,
              }}
              className="absolute flex items-end justify-center p-1.5"
            >
              <span className="border border-[#f2eadc]/50 bg-[#14110e]/85 px-2 py-0.5 font-mono-tech text-[9px] uppercase tracking-wider text-[#f2eadc]">
                Tap to read ↓
              </span>
            </button>

            {/* Tappable Walkman */}
            <button
              type="button"
              onClick={handleToggleWalkman}
              aria-label={walkmanPlaying ? "Pause Walkman" : "Play Walkman"}
              style={{
                left: `${DESK_HOTSPOTS.walkmanProp.left}%`,
                top: `${DESK_HOTSPOTS.walkmanProp.top}%`,
                width: `${DESK_HOTSPOTS.walkmanProp.width}%`,
                height: `${DESK_HOTSPOTS.walkmanProp.height}%`,
              }}
              className="absolute"
            />

            {/* Tappable Headphones */}
            <button
              type="button"
              onClick={handleToggleMute}
              aria-label={isMuted ? "Unmute audio" : "Mute audio"}
              style={{
                left: `${DESK_HOTSPOTS.headphonesProp.left}%`,
                top: `${DESK_HOTSPOTS.headphonesProp.top}%`,
                width: `${DESK_HOTSPOTS.headphonesProp.width}%`,
                height: `${DESK_HOTSPOTS.headphonesProp.height}%`,
              }}
              className="absolute"
            />

            {/* Tappable CD Crate */}
            <button
              type="button"
              onClick={() => scrollToMobileSpread("crate")}
              aria-label="Open 2 AM Tape"
              style={{
                left: `${DESK_HOTSPOTS.cdProp.left}%`,
                top: `${DESK_HOTSPOTS.cdProp.top}%`,
                width: `${DESK_HOTSPOTS.cdProp.width}%`,
                height: `${DESK_HOTSPOTS.cdProp.height}%`,
              }}
              className="absolute"
            />

            {/* Tappable 5 Book Spines -> Direct External Catalogue */}
            {DESK_HOTSPOTS.books.map((spot, idx) => (
              <a
                key={spot.id}
                href={BOOKS[idx].url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Open book: ${BOOKS[idx].title}`}
                style={{
                  left: `${spot.left}%`,
                  top: `${spot.top}%`,
                  width: `${spot.width}%`,
                  height: `${spot.height}%`,
                }}
                className="absolute"
              />
            ))}

            {/* Tappable 4 Posters -> Focus Project */}
            {DESK_HOTSPOTS.posters.map((spot) => {
              const proj = PROJECTS.find((p) => p.id === spot.projectId)!;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => scrollToMobileSpread("projects", proj.id)}
                  aria-label={`Inspect project: ${proj.title}`}
                  style={{
                    left: `${spot.left}%`,
                    top: `${spot.top}%`,
                    width: `${spot.width}%`,
                    height: `${spot.height}%`,
                  }}
                  className="absolute"
                />
              );
            })}
          </div>

          {/* Thumb-Friendly Quick Desk Controls */}
          <div className="grid grid-cols-3 divide-x divide-[#f2eadc]/20 border-t border-[#f2eadc]/20 bg-[#171310] font-mono-tech text-[10px] uppercase tracking-wider text-[#f2eadc]">
            <button
              type="button"
              onClick={handleToggleWalkman}
              className={`truncate px-2 py-2.5 text-center touch-manipulation ${
                walkmanPlaying ? "bg-[#cc331d] text-[#f2eadc]" : ""
              }`}
            >
              {walkmanPlaying ? `▶ ${currentSong}` : "▶ Walkman"}
            </button>
            <a
              href={BOOKS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-2 py-2.5 text-center touch-manipulation"
            >
              5 Books ↗
            </a>
            <button
              type="button"
              onClick={() => scrollToMobileSpread("crate")}
              className="px-2 py-2.5 text-center touch-manipulation"
            >
              2 AM Tape ↓
            </button>
          </div>
        </section>

        {/* Native-Scroll Editorial Spread */}
        <div ref={mobileSpreadRef}>
          <CrtWorkstation
            availableImages={availableImages}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
            walkmanPlaying={walkmanPlaying}
            onToggleWalkman={handleToggleWalkman}
            isMuted={isMuted}
            onToggleMute={handleToggleMute}
            buildPhase="complete"
            showDeskControls={false}
            mobileNativeScroll={true}
            onScrollToTop={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />
        </div>
      </div>
    );
  }

  return (
    <DeskStage
      availableImages={availableImages}
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      selectedProjectId={selectedProjectId}
      setSelectedProjectId={setSelectedProjectId}
      walkmanPlaying={walkmanPlaying}
      onToggleWalkman={handleToggleWalkman}
      isMuted={isMuted}
      onToggleMute={handleToggleMute}
      debugMode={debugMode}
    />
  );
}
