"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import {
  BOOKS,
  DESK_HOTSPOTS,
  PROJECTS,
  ProjectEntry,
} from "@/data/portfolio";
import { audioEngine } from "@/lib/audioEngine";
import { CrtWorkstation, CrtTab } from "./CrtWorkstation";
import {
  AgenticCursorOverlay,
  BuildPhase,
  RevealedSections,
} from "./AgenticCursorOverlay";

interface DeskStageProps {
  availableImages: Record<string, boolean>;
  activeTab: CrtTab;
  setActiveTab: (tab: CrtTab) => void;
  selectedProjectId: ProjectEntry["id"];
  setSelectedProjectId: (id: ProjectEntry["id"]) => void;
  walkmanPlaying: boolean;
  onToggleWalkman: () => void;
  isMuted: boolean;
  onToggleMute: () => void;
  debugMode: boolean;
}

export function DeskStage({
  availableImages,
  activeTab,
  setActiveTab,
  selectedProjectId,
  setSelectedProjectId,
  walkmanPlaying,
  onToggleWalkman,
  isMuted,
  onToggleMute,
  debugMode,
}: DeskStageProps) {
  const stageContainerRef = useRef<HTMLDivElement>(null);
  const deskWrapperRef = useRef<HTMLDivElement>(null);
  const crtContainerRef = useRef<HTMLDivElement>(null);

  // Refs for AgenticCursorOverlay target measurements
  const bioHeaderRef = useRef<HTMLDivElement>(null);
  const workTabsRef = useRef<HTMLDivElement>(null);
  const booksRowRef = useRef<HTMLDivElement>(null);
  const crateDeckRef = useRef<HTMLDivElement>(null);
  const statusBarRef = useRef<HTMLDivElement>(null);

  const [propsInteractive, setPropsInteractive] = useState(true);
  const [insideCrtInteractive, setInsideCrtInteractive] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(true);
  const [buildPhase, setBuildPhase] = useState<BuildPhase>("blueprint");
  const [revealed, setRevealed] = useState<RevealedSections>({
    bio: false,
    books: false,
    projects: false,
    crate: false,
    taskbar: false,
  });
  const [hoveredBookId, setHoveredBookId] = useState<string | null>(null);
  const [hoveredPosterId, setHoveredPosterId] = useState<string | null>(null);
  const [keyClackFlash, setKeyClackFlash] = useState(false);
  const [fontsReady, setFontsReady] = useState(false);
  const hasTriggeredBuildRef = useRef(false);
  const wasEnteredRef = useRef(false);
  const enteringViaClickRef = useRef(false);

  // Gate build start on document.fonts.ready
  useEffect(() => {
    let mounted = true;
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (mounted) setFontsReady(true);
      });
    } else {
      setFontsReady(true);
    }
    return () => {
      mounted = false;
    };
  }, []);

  const { scrollYProgress } = useScroll({
    target: stageContainerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 30,
    mass: 0.3,
  });

  // Desk zoom: scale(1) at 0% -> scale(3.4) at 85% scroll
  const deskScale = useTransform(smoothProgress, [0, 0.85, 1], [1, 3.4, 3.4]);
  // Translate desk so (50.25%, 32.25%) lands at viewport center by 85% scroll
  const deskX = useTransform(smoothProgress, [0, 0.85, 1], ["0%", "-0.25%", "-0.25%"]);
  const deskY = useTransform(smoothProgress, [0, 0.85, 1], ["0%", "17.75%", "17.75%"]);
  // Cross-fade outer desk bezel layer from 75% to 92% scroll
  const deskOpacity = useTransform(smoothProgress, [0.75, 0.92], [1, 0]);
  const deskPointerEvents = useTransform(smoothProgress, (v) => (v > 0.25 ? "none" : "auto"));

  // Anti-blur native CRT layer: counter-scaled down to 0.295 at scroll 0%, smoothly 1.0 at 85%
  const crtScale = useTransform(smoothProgress, [0, 0.85, 1], [0.295, 1, 1]);
  const crtOffsetY = useTransform(smoothProgress, [0, 0.85, 1], ["-15.8vh", "0vh", "0vh"]);
  const crtBorderRadius = useTransform(smoothProgress, [0, 0.75, 0.92], ["26px", "18px", "0px"]);
  const crtLayerOpacity = useTransform(smoothProgress, [0.12, 0.32], [0, 1]);
  const crtGlassOverlayOpacity = useTransform(smoothProgress, [0, 0.72, 0.9], [0.55, 0.22, 0]);

  const triggerAgenticBuild = () => {
    if (hasTriggeredBuildRef.current) return;
    hasTriggeredBuildRef.current = true;
    setBuildPhase("building");
  };

  const replayBuild = () => {
    hasTriggeredBuildRef.current = true;
    setBuildPhase("blueprint");
    window.setTimeout(() => {
      setBuildPhase("building");
    }, 60);
  };

  const skipBuild = () => {
    hasTriggeredBuildRef.current = true;
    setBuildPhase("complete");
  };

  useMotionValueEvent(smoothProgress, "change", (latest) => {
    if (enteringViaClickRef.current) {
      if (latest >= 0.55) {
        enteringViaClickRef.current = false;
      } else {
        return;
      }
    }

    const nextProps = latest <= 0.35;
    const nextInside = latest >= 0.55;
    const nextHint = latest < 0.15;
    setPropsInteractive((prev) => (prev === nextProps ? prev : nextProps));
    setInsideCrtInteractive((prev) => (prev === nextInside ? prev : nextInside));
    setShowScrollHint((prev) => (prev === nextHint ? prev : nextHint));

    if (latest >= 0.42) {
      wasEnteredRef.current = true;
      if (fontsReady && !hasTriggeredBuildRef.current) {
        triggerAgenticBuild();
      }
    } else if (latest <= 0.15 && wasEnteredRef.current) {
      wasEnteredRef.current = false;
      hasTriggeredBuildRef.current = false;
      setBuildPhase("blueprint");
    }
  });

  // Also trigger if fonts become ready while already past 42%
  useEffect(() => {
    if (fontsReady && smoothProgress.get() >= 0.42 && !hasTriggeredBuildRef.current) {
      triggerAgenticBuild();
    }
  }, [fontsReady, smoothProgress]);

  const scrollToEnter = (onAfter?: () => void) => {
    if (onAfter) onAfter();
    enteringViaClickRef.current = true;
    hasTriggeredBuildRef.current = true;
    wasEnteredRef.current = true;
    setPropsInteractive(false);
    setInsideCrtInteractive(true);
    setShowScrollHint(false);
    setBuildPhase("complete");
    setRevealed({
      bio: true,
      books: true,
      projects: true,
      crate: true,
      taskbar: true,
    });
    const el = stageContainerRef.current;
    if (!el) return;
    const targetTop = el.offsetTop + el.offsetHeight - window.innerHeight;
    window.scrollTo({ top: targetTop, behavior: "smooth" });
  };

  const scrollToDesk = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleKeyboardClick = () => {
    audioEngine.playKeyClack();
    setKeyClackFlash(true);
    window.setTimeout(() => setKeyClackFlash(false), 160);
  };

  return (
    <div ref={stageContainerRef} className="relative h-[260vh] bg-[#18130e]">
      <div className="sticky top-0 flex h-screen w-full items-center justify-center overflow-hidden bg-[#18130e]">
        {/* Native-Resolution Anti-Blur Cozy Artboard Layer */}
        <motion.div
          ref={crtContainerRef}
          style={{
            scale: crtScale,
            y: crtOffsetY,
            opacity: crtLayerOpacity,
            borderRadius: crtBorderRadius,
            pointerEvents: insideCrtInteractive ? "auto" : "none",
          }}
          className={`relative z-30 h-screen w-screen origin-center overflow-hidden bg-[#f2eadc] shadow-[0_0_80px_rgba(20,17,14,0.85)] ${
            buildPhase === "complete" && insideCrtInteractive ? "crt-custom-cursor" : ""
          }`}
        >
          <CrtWorkstation
            availableImages={availableImages}
            activeTab={activeTab}
            setActiveTab={setActiveTab}
            selectedProjectId={selectedProjectId}
            setSelectedProjectId={setSelectedProjectId}
            walkmanPlaying={walkmanPlaying}
            onToggleWalkman={onToggleWalkman}
            isMuted={isMuted}
            onToggleMute={onToggleMute}
            buildPhase={buildPhase}
            revealed={revealed}
            onZoomOut={scrollToDesk}
            onReplayBuild={replayBuild}
            onSkipBuild={skipBuild}
            showDeskControls={true}
            refs={{
              bioHeaderRef,
              workTabsRef,
              booksRowRef,
              crateDeckRef,
              statusBarRef,
            }}
          />

          {/* Figma-Style Multi-Agent Cursors + Custom Cozy Cursor */}
          <AgenticCursorOverlay
            containerRef={crtContainerRef}
            buildPhase={buildPhase}
            onBuildComplete={() => setBuildPhase("complete")}
            onRevealChange={setRevealed}
            onReplay={replayBuild}
            enableCustomCursor={insideCrtInteractive}
            targetRefs={{
              bioHeader: bioHeaderRef,
              workTabs: workTabsRef,
              booksRow: booksRowRef,
              crateDeck: crateDeckRef,
              statusBar: statusBarRef,
            }}
          />

          {/* Gentle Glass Warmth (fades completely to 0 when zoomed in) */}
          <motion.div
            style={{ opacity: crtGlassOverlayOpacity }}
            className="pointer-events-none absolute inset-0 z-40"
          >
            <div className="crt-glare absolute inset-0" />
          </motion.div>
        </motion.div>

        {/* Outer Physical 2000s Desk Layer */}
        <motion.div
          ref={deskWrapperRef}
          style={{
            scale: deskScale,
            x: deskX,
            y: deskY,
            opacity: deskOpacity,
            pointerEvents: deskPointerEvents as unknown as "auto" | "none",
            transformOrigin: "50.25% 32.25%",
          }}
          className="absolute z-20 aspect-video w-full max-w-[177.78vh] select-none"
        >
          <img
            src="/desk-scene.jpg"
            alt="2000s bedroom creative workstation desk"
            fetchPriority="high"
            decoding="async"
            className="h-full w-full object-cover"
            draggable={false}
          />

          {/* Interactive Hotspots (Active at Scroll 0%-25%) */}
          <div
            className={`absolute inset-0 ${
              propsInteractive ? "pointer-events-auto" : "pointer-events-none"
            }`}
          >
            {/* 1. CRT Glass Prompt + Click to Enter */}
            <button
              type="button"
              onClick={() => scrollToEnter()}
              aria-label="Enter CRT Workstation"
              style={{
                left: `${DESK_HOTSPOTS.crtGlass.left}%`,
                top: `${DESK_HOTSPOTS.crtGlass.top}%`,
                width: `${DESK_HOTSPOTS.crtGlass.width}%`,
                height: `${DESK_HOTSPOTS.crtGlass.height}%`,
              }}
              className={`group absolute flex items-end justify-center rounded-xl p-4 transition ${
                debugMode ? "border-2 border-[#3bf4ff] bg-[#3bf4ff]/15" : ""
              }`}
            >
              {debugMode && (
                <span className="font-mono-tech absolute top-1 left-1 bg-black/90 px-1.5 py-0.5 text-[10px] text-[#3bf4ff]">
                  crtGlass ({DESK_HOTSPOTS.crtGlass.left}%, {DESK_HOTSPOTS.crtGlass.top}%)
                </span>
              )}
              <span className="mb-2 animate-pulse rounded-full border border-[#f5e6cc]/40 bg-[#1c1610]/85 px-4 py-1.5 text-xs font-medium tracking-wide text-[#f6efe4] shadow-lg backdrop-blur-sm transition group-hover:border-[#f5d598] group-hover:bg-[#241c15]">
                Scroll or click to wake the desk · 2:00 am
              </span>
            </button>

            {/* 2. Walkman Prop */}
            <button
              type="button"
              onClick={onToggleWalkman}
              aria-label={walkmanPlaying ? "Stop Walkman Synth" : "Play Walkman Synth"}
              style={{
                left: `${DESK_HOTSPOTS.walkmanProp.left}%`,
                top: `${DESK_HOTSPOTS.walkmanProp.top}%`,
                width: `${DESK_HOTSPOTS.walkmanProp.width}%`,
                height: `${DESK_HOTSPOTS.walkmanProp.height}%`,
              }}
              className={`group absolute rounded-lg transition ${
                debugMode
                  ? "border-2 border-[#ff3b9a] bg-[#ff3b9a]/15"
                  : "hover:ring-2 hover:ring-[#ff3b9a]/70"
              }`}
            >
              {debugMode && (
                <span className="font-mono-tech absolute top-1 left-1 bg-black/90 px-1 py-0.5 text-[10px] text-[#ff3b9a]">
                  walkmanProp
                </span>
              )}
              <span
                className={`font-mono-tech absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border px-2 py-0.5 text-[10px] transition ${
                  walkmanPlaying
                    ? "border-[#e8ff3b] bg-black/90 text-[#e8ff3b] opacity-100"
                    : "border-white/25 bg-black/85 text-white opacity-0 group-hover:opacity-100"
                }`}
              >
                {walkmanPlaying ? "▶ SIDE A: 2AM TAPE" : "WALKMAN // PRESS PLAY"}
              </span>
            </button>

            {/* 3. Headphones Prop (Global Mute/Unmute) */}
            <button
              type="button"
              onClick={onToggleMute}
              aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
              style={{
                left: `${DESK_HOTSPOTS.headphonesProp.left}%`,
                top: `${DESK_HOTSPOTS.headphonesProp.top}%`,
                width: `${DESK_HOTSPOTS.headphonesProp.width}%`,
                height: `${DESK_HOTSPOTS.headphonesProp.height}%`,
              }}
              className={`group absolute rounded-full transition ${
                debugMode
                  ? "border-2 border-[#e8ff3b] bg-[#e8ff3b]/15"
                  : "hover:ring-2 hover:ring-[#e8ff3b]/70"
              }`}
            >
              {debugMode && (
                <span className="font-mono-tech absolute top-1 left-1 bg-black/90 px-1 py-0.5 text-[10px] text-[#e8ff3b]">
                  headphonesProp
                </span>
              )}
              <span className="font-mono-tech absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-white/25 bg-black/85 px-2 py-0.5 text-[10px] text-white opacity-0 transition group-hover:opacity-100">
                {isMuted ? "AUDIO MUTED // CLICK TO UNMUTE" : "HEADPHONES // MUTE AUDIO"}
              </span>
            </button>

            {/* 4. Old Keyboard Prop (Mechanical Clack SFX) */}
            <button
              type="button"
              onClick={handleKeyboardClick}
              aria-label="Mechanical Keyboard Clack"
              style={{
                left: `${DESK_HOTSPOTS.oldKeyboard.left}%`,
                top: `${DESK_HOTSPOTS.oldKeyboard.top}%`,
                width: `${DESK_HOTSPOTS.oldKeyboard.width}%`,
                height: `${DESK_HOTSPOTS.oldKeyboard.height}%`,
              }}
              className={`group absolute rounded-md transition ${
                debugMode
                  ? "border-2 border-[#3bf4ff] bg-[#3bf4ff]/15"
                  : keyClackFlash
                    ? "ring-2 ring-[#e8ff3b]"
                    : "hover:ring-1 hover:ring-white/40"
              }`}
            >
              {debugMode && (
                <span className="font-mono-tech absolute top-1 left-1 bg-black/90 px-1 py-0.5 text-[10px] text-[#3bf4ff]">
                  oldKeyboard
                </span>
              )}
              <span className="font-mono-tech absolute -bottom-5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-[2px] border border-[#f2e8d5]/20 bg-[#110e0b]/90 px-2 py-0.5 text-[10px] text-[#e8dcc6] opacity-0 transition group-hover:opacity-100">
                CLICK FOR TVSM-STYLE CLACK
              </span>
            </button>

            {/* 5. CD Prop (Zooms into CRT and opens 2AM CRATE + PADS) */}
            <button
              type="button"
              onClick={() => scrollToEnter(() => setActiveTab("crate"))}
              aria-label="Open 2AM Crate and Sample Deck"
              style={{
                left: `${DESK_HOTSPOTS.cdProp.left}%`,
                top: `${DESK_HOTSPOTS.cdProp.top}%`,
                width: `${DESK_HOTSPOTS.cdProp.width}%`,
                height: `${DESK_HOTSPOTS.cdProp.height}%`,
              }}
              className={`group absolute rounded-lg transition ${
                debugMode
                  ? "border-2 border-[#ff3b9a] bg-[#ff3b9a]/15"
                  : "hover:ring-2 hover:ring-[#3bf4ff]/70"
              }`}
            >
              {debugMode && (
                <span className="font-mono-tech absolute top-1 left-1 bg-black/90 px-1 py-0.5 text-[10px] text-[#ff3b9a]">
                  cdProp
                </span>
              )}
              <span className="font-mono-tech absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap rounded border border-[#3bf4ff]/60 bg-black/90 px-2 py-0.5 text-[10px] text-[#3bf4ff] opacity-0 transition group-hover:opacity-100">
                OPEN 2AM CRATE + SAMPLE DECK →
              </span>
            </button>

            {/* 6. 5 Shelf Book Spines -> Direct External Link to vishwjeet-books.netlify.app */}
            {DESK_HOTSPOTS.books.map((spot, idx) => {
              const book = BOOKS[idx];
              return (
                <a
                  key={spot.id}
                  href={book.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open book: ${book.title}`}
                  onMouseEnter={() => setHoveredBookId(book.id)}
                  onMouseLeave={() => setHoveredBookId(null)}
                  style={{
                    left: `${spot.left}%`,
                    top: `${spot.top}%`,
                    width: `${spot.width}%`,
                    height: `${spot.height}%`,
                  }}
                  className={`group absolute transition ${
                    debugMode
                      ? "border-2 border-[#e8ff3b] bg-[#e8ff3b]/20"
                      : "hover:ring-2 hover:ring-[#e8ff3b]"
                  }`}
                >
                  {debugMode && (
                    <span className="font-mono-tech absolute top-0 left-0 bg-black/90 px-1 text-[9px] text-[#e8ff3b]">
                      {spot.id}
                    </span>
                  )}
                  {hoveredBookId === book.id && (
                    <span className="font-mono-tech pointer-events-none absolute top-full right-0 z-30 mt-2 w-56 rounded border border-[#e8ff3b] bg-black/95 px-2.5 py-1.5 text-[11px] leading-snug text-[#e8ff3b] shadow-xl">
                      {book.title} ↗
                    </span>
                  )}
                </a>
              );
            })}

            {/* 7. 4 Wall Posters -> Zoom into CRT & Focus Project */}
            {DESK_HOTSPOTS.posters.map((spot) => {
              const project = PROJECTS.find((p) => p.id === spot.projectId)!;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() =>
                    scrollToEnter(() => {
                      setSelectedProjectId(project.id);
                      setActiveTab("projects");
                    })
                  }
                  onMouseEnter={() => setHoveredPosterId(spot.id)}
                  onMouseLeave={() => setHoveredPosterId(null)}
                  aria-label={`Inspect project: ${project.title}`}
                  style={{
                    left: `${spot.left}%`,
                    top: `${spot.top}%`,
                    width: `${spot.width}%`,
                    height: `${spot.height}%`,
                  }}
                  className={`group absolute transition ${
                    debugMode
                      ? "border-2 border-[#3bf4ff] bg-[#3bf4ff]/15"
                      : "hover:ring-2 hover:ring-[#ff3b9a]"
                  }`}
                >
                  {debugMode && (
                    <span className="font-mono-tech absolute top-1 left-1 bg-black/90 px-1 py-0.5 text-[10px] text-[#3bf4ff]">
                      {spot.id}
                    </span>
                  )}
                  {hoveredPosterId === spot.id && (
                    <span className="font-mono-tech pointer-events-none absolute bottom-2 left-1/2 z-30 -translate-x-1/2 whitespace-nowrap rounded border border-[#ff3b9a] bg-black/95 px-2.5 py-1 text-[11px] text-[#ff3b9a] shadow-lg">
                      {project.title.toUpperCase()} ↵
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </motion.div>

        {/* Subtle Desk Scroll Indicator at 0%-15% */}
        {showScrollHint && (
          <div className="font-mono-tech pointer-events-none absolute bottom-4 left-1/2 z-30 -translate-x-1/2 rounded-[2px] border border-[#f2a93b]/25 bg-[#110e0b]/85 px-3.5 py-1 text-[11px] tracking-wider text-[#e8dcc6] backdrop-blur-sm">
            SCROLL INTO THE CRT · OR POKE AROUND THE DESK
          </div>
        )}
      </div>
    </div>
  );
}
