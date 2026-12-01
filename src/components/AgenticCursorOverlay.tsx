"use client";

import React, { useEffect, useRef, useState } from "react";

export type BuildPhase = "blueprint" | "building" | "complete";

export interface RevealedSections {
  bio: boolean;
  books: boolean;
  projects: boolean;
  crate: boolean;
  taskbar: boolean;
}

interface TargetRefs {
  bioHeader: React.RefObject<HTMLDivElement | null>;
  workTabs: React.RefObject<HTMLDivElement | null>;
  booksRow: React.RefObject<HTMLDivElement | null>;
  crateDeck: React.RefObject<HTMLDivElement | null>;
  statusBar: React.RefObject<HTMLDivElement | null>;
}

interface AgenticCursorOverlayProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  buildPhase: BuildPhase;
  onBuildComplete: () => void;
  onRevealChange: (revealed: RevealedSections) => void;
  onReplay?: () => void;
  enableCustomCursor: boolean;
  targetRefs: TargetRefs;
}

interface LocalBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

type AgentId = "editorial" | "visuals" | "code" | "type" | "shelf" | "sound";

interface AgentSpec {
  id: AgentId;
  label: string;
  color: string;
}

const AGENTS: AgentSpec[] = [
  { id: "editorial", label: "Editorial · विश", color: "#d94e2a" },
  { id: "visuals", label: "Visuals · कला", color: "#e59a1a" },
  { id: "code", label: "Code · जुगाड", color: "#2f7cf6" },
  { id: "type", label: "Type · अक्षर", color: "#d82b78" },
  { id: "shelf", label: "Shelf · पुस्तक", color: "#1c7c73" },
  { id: "sound", label: "Sound · ताल", color: "#8c4a9e" },
];

interface SelectionFrame {
  id: string;
  box: LocalBox;
  agentLabel: string;
  color: string;
  showCaret?: boolean;
}

function measureLocalBox(
  container: HTMLElement,
  target: HTMLElement | null
): LocalBox | null {
  if (!target) return null;
  const cRect = container.getBoundingClientRect();
  const tRect = target.getBoundingClientRect();
  const scale = container.offsetWidth > 0 ? cRect.width / container.offsetWidth : 1;
  const safeScale = scale > 0.01 ? scale : 1;
  return {
    x: (tRect.left - cRect.left) / safeScale,
    y: (tRect.top - cRect.top) / safeScale,
    w: tRect.width / safeScale,
    h: tRect.height / safeScale,
  };
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3);
}

function easeInOutCubic(t: number): number {
  const c = Math.min(1, Math.max(0, t));
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

export function AgenticCursorOverlay({
  containerRef,
  buildPhase,
  onBuildComplete,
  onRevealChange,
  onReplay,
  enableCustomCursor,
  targetRefs,
}: AgenticCursorOverlayProps) {
  const [cursorPositions, setCursorPositions] = useState<
    Record<AgentId, { x: number; y: number; visible: boolean }>
  >({
    editorial: { x: 0, y: 0, visible: false },
    visuals: { x: 0, y: 0, visible: false },
    code: { x: 0, y: 0, visible: false },
    type: { x: 0, y: 0, visible: false },
    shelf: { x: 0, y: 0, visible: false },
    sound: { x: 0, y: 0, visible: false },
  });

  const [selections, setSelections] = useState<SelectionFrame[]>([]);
  const [layerCount, setLayerCount] = useState(0);
  const totalLayers = 18;

  // Custom cozy desktop cursor state
  const [mousePos, setMousePos] = useState({ x: -100, y: -100, inside: false });
  const [cursorVariant, setCursorVariant] = useState<string>("default");
  const completeCalledRef = useRef(false);
  const lastRevealKeyRef = useRef("");

  // Keep latest callbacks & refs without re-triggering the animation effect
  const latestRef = useRef({ onBuildComplete, onRevealChange, targetRefs });
  latestRef.current = { onBuildComplete, onRevealChange, targetRefs };

  useEffect(() => {
    if (buildPhase === "blueprint") {
      completeCalledRef.current = false;
      lastRevealKeyRef.current = "";
      setSelections([]);
      setLayerCount(0);
      latestRef.current.onRevealChange({
        bio: false,
        books: false,
        projects: false,
        crate: false,
        taskbar: false,
      });
      return;
    }

    if (buildPhase === "complete") {
      setSelections([]);
      setLayerCount(totalLayers);
      latestRef.current.onRevealChange({
        bio: true,
        books: true,
        projects: true,
        crate: true,
        taskbar: true,
      });
      return;
    }

    // buildPhase === "building": 4.2s Figma-style concurrent swarm assembly
    const startTime = performance.now();
    const totalDuration = 4200;
    let rafId = 0;

    const tick = (now: number) => {
      const container = containerRef.current;
      if (!container) {
        rafId = requestAnimationFrame(tick);
        return;
      }

      const elapsed = now - startTime;
      const p = Math.min(1, elapsed / totalDuration);
      const { targetRefs: refs, onRevealChange: notifyReveal, onBuildComplete: notifyComplete } =
        latestRef.current;

      const cw = container.offsetWidth || 1280;
      const ch = container.offsetHeight || 800;
      const cx = cw / 2;
      const cy = ch * 0.44;

      const bioBox = measureLocalBox(container, refs.bioHeader.current);
      const booksBox = measureLocalBox(container, refs.booksRow.current);
      const workBox = measureLocalBox(container, refs.workTabs.current);
      const crateBox = measureLocalBox(container, refs.crateDeck.current);
      const statusBox = measureLocalBox(container, refs.statusBar.current);

      const clampX = (v: number) => Math.max(18, Math.min(v, cw - 98));
      const clampY = (v: number) => Math.max(18, Math.min(v, ch - 44));

      // Ring start positions around canvas center (just like the reel's opening cursor ring)
      const ringPos = (idx: number, radius = 92) => {
        const angle = (idx / AGENTS.length) * Math.PI * 2 - Math.PI / 2 + p * 0.6;
        return {
          x: cx + Math.cos(angle) * radius,
          y: cy + Math.sin(angle) * radius * 0.72,
        };
      };

      // Live measured targets
      const tBioLeft = bioBox
        ? { x: bioBox.x + bioBox.w * 0.24, y: bioBox.y + bioBox.h * 0.42 }
        : { x: cw * 0.25, y: ch * 0.2 };
      const tBioNote = bioBox
        ? { x: bioBox.x + bioBox.w * 0.82, y: bioBox.y + bioBox.h * 0.36 }
        : { x: cw * 0.78, y: ch * 0.2 };
      const tBooks = booksBox
        ? { x: booksBox.x + booksBox.w * 0.52, y: booksBox.y + booksBox.h * 0.48 }
        : { x: cw * 0.5, y: ch * 0.45 };
      const tWork = workBox
        ? { x: workBox.x + workBox.w * 0.34, y: workBox.y + workBox.h * 0.4 }
        : { x: cw * 0.35, y: ch * 0.65 };
      const tCrate = crateBox
        ? { x: crateBox.x + crateBox.w * 0.62, y: crateBox.y + crateBox.h * 0.45 }
        : { x: cw * 0.68, y: ch * 0.75 };
      const tStatus = statusBox
        ? { x: statusBox.x + statusBox.w * 0.52, y: statusBox.y + 14 }
        : { x: cw * 0.5, y: ch - 26 };

      // Staggered section reveal flags
      const nextReveal: RevealedSections = {
        bio: p >= 0.24,
        books: p >= 0.44,
        projects: p >= 0.62,
        crate: p >= 0.76,
        taskbar: p >= 0.84,
      };
      const revealKey = `${nextReveal.bio}-${nextReveal.books}-${nextReveal.projects}-${nextReveal.crate}-${nextReveal.taskbar}`;
      if (revealKey !== lastRevealKeyRef.current) {
        lastRevealKeyRef.current = revealKey;
        notifyReveal(nextReveal);
      }

      setLayerCount(Math.min(totalLayers, Math.max(1, Math.round(easeOutCubic(p) * totalLayers))));

      const nextPos: Record<AgentId, { x: number; y: number; visible: boolean }> = {
        editorial: { x: 0, y: 0, visible: true },
        visuals: { x: 0, y: 0, visible: true },
        code: { x: 0, y: 0, visible: true },
        type: { x: 0, y: 0, visible: true },
        shelf: { x: 0, y: 0, visible: true },
        sound: { x: 0, y: 0, visible: true },
      };

      const activeBoxes: SelectionFrame[] = [];

      if (p < 0.14) {
        // Opening Figma cursor ring
        AGENTS.forEach((a, idx) => {
          const rp = ringPos(idx, lerp(64, 108, easeOutCubic(p / 0.14)));
          nextPos[a.id] = { x: clampX(rp.x), y: clampY(rp.y), visible: true };
        });
      } else if (p < 0.42) {
        // Burst outward to Bio, Sticky Note, and Books Shelf
        const t = easeInOutCubic((p - 0.14) / 0.28);
        const r0 = ringPos(0, 108);
        const r1 = ringPos(1, 108);
        const r2 = ringPos(2, 108);
        const r3 = ringPos(3, 108);
        const r4 = ringPos(4, 108);
        const r5 = ringPos(5, 108);

        nextPos.editorial = { x: clampX(lerp(r0.x, tBioLeft.x, t)), y: clampY(lerp(r0.y, tBioLeft.y, t)), visible: true };
        nextPos.type = { x: clampX(lerp(r3.x, tBioNote.x, t)), y: clampY(lerp(r3.y, tBioNote.y, t)), visible: true };
        nextPos.shelf = { x: clampX(lerp(r4.x, tBooks.x, t)), y: clampY(lerp(r4.y, tBooks.y, t)), visible: true };
        nextPos.visuals = { x: clampX(lerp(r1.x, tWork.x, t)), y: clampY(lerp(r1.y, tWork.y, t)), visible: true };
        nextPos.code = { x: clampX(lerp(r2.x, tCrate.x, t)), y: clampY(lerp(r2.y, tCrate.y, t)), visible: true };
        nextPos.sound = { x: clampX(lerp(r5.x, tCrate.x + 80, t)), y: clampY(lerp(r5.y, tCrate.y - 24, t)), visible: true };

        if (bioBox && p >= 0.2) {
          activeBoxes.push({
            id: "bio",
            box: bioBox,
            agentLabel: "Editorial",
            color: "#2f7cf6",
            showCaret: true,
          });
        }
        if (booksBox && p >= 0.34) {
          activeBoxes.push({
            id: "books",
            box: booksBox,
            agentLabel: "Shelf",
            color: "#4a7866",
          });
        }
      } else if (p < 0.72) {
        // Fine-tune Books, snap Projects & Crate concurrently
        const t = easeInOutCubic((p - 0.42) / 0.3);
        nextPos.editorial = { x: clampX(lerp(tBioLeft.x, tBooks.x - 130, t)), y: clampY(lerp(tBioLeft.y, tBooks.y, t)), visible: true };
        nextPos.type = { x: clampX(lerp(tBioNote.x, tWork.x + 150, t)), y: clampY(lerp(tBioNote.y, tWork.y - 16, t)), visible: true };
        nextPos.shelf = { x: clampX(lerp(tBooks.x, tBooks.x + 160, t)), y: clampY(lerp(tBooks.y, tBooks.y + 8, t)), visible: true };
        nextPos.visuals = { x: clampX(lerp(tWork.x, tWork.x + 60, t)), y: clampY(lerp(tWork.y, tWork.y + 24, t)), visible: true };
        nextPos.code = { x: clampX(lerp(tCrate.x, tCrate.x - 90, t)), y: clampY(lerp(tCrate.y, tCrate.y + 12, t)), visible: true };
        nextPos.sound = { x: clampX(lerp(tCrate.x + 80, tCrate.x + 110, t)), y: clampY(lerp(tCrate.y - 24, tCrate.y + 30, t)), visible: true };

        if (booksBox && p < 0.56) {
          activeBoxes.push({
            id: "books",
            box: booksBox,
            agentLabel: "Shelf",
            color: "#2f7cf6",
          });
        }
        if (workBox && p >= 0.5) {
          activeBoxes.push({
            id: "work",
            box: workBox,
            agentLabel: "Visuals",
            color: "#2f7cf6",
            showCaret: true,
          });
        }
      } else if (p < 0.9) {
        // Finish Crate + Taskbar
        const t = easeInOutCubic((p - 0.72) / 0.18);
        nextPos.editorial = { x: clampX(lerp(tBooks.x - 130, tBioLeft.x + 40, t)), y: clampY(lerp(tBooks.y, tBioLeft.y, t)), visible: true };
        nextPos.type = { x: clampX(lerp(tWork.x + 150, tStatus.x - 140, t)), y: clampY(lerp(tWork.y - 16, tStatus.y, t)), visible: true };
        nextPos.shelf = { x: clampX(lerp(tBooks.x + 160, cw - 120, t)), y: clampY(lerp(tBooks.y + 8, ch * 0.35, t)), visible: true };
        nextPos.visuals = { x: clampX(lerp(tWork.x + 60, tCrate.x - 60, t)), y: clampY(lerp(tWork.y + 24, tCrate.y, t)), visible: true };
        nextPos.code = { x: clampX(lerp(tCrate.x - 90, tStatus.x + 80, t)), y: clampY(lerp(tCrate.y + 12, tStatus.y, t)), visible: true };
        nextPos.sound = { x: clampX(lerp(tCrate.x + 110, tCrate.x + 40, t)), y: clampY(lerp(tCrate.y + 30, tCrate.y + 16, t)), visible: true };

        if (crateBox && p < 0.84) {
          activeBoxes.push({
            id: "crate",
            box: crateBox,
            agentLabel: "Sound",
            color: "#2f7cf6",
          });
        }
        if (statusBox && p >= 0.82) {
          activeBoxes.push({
            id: "status",
            box: statusBox,
            agentLabel: "Code",
            color: "#2f7cf6",
          });
        }
      } else {
        // Gentle scatter exit
        const t = easeInOutCubic((p - 0.9) / 0.1);
        nextPos.editorial = { x: lerp(tBioLeft.x + 40, -120, t), y: lerp(tBioLeft.y, -60, t), visible: t < 0.92 };
        nextPos.type = { x: lerp(tStatus.x - 140, -120, t), y: lerp(tStatus.y, ch + 60, t), visible: t < 0.92 };
        nextPos.shelf = { x: lerp(cw - 120, cw + 120, t), y: lerp(ch * 0.35, -60, t), visible: t < 0.92 };
        nextPos.visuals = { x: lerp(tCrate.x - 60, cw + 120, t), y: lerp(tCrate.y, ch * 0.5, t), visible: t < 0.92 };
        nextPos.code = { x: lerp(tStatus.x + 80, cw + 120, t), y: lerp(tStatus.y, ch + 60, t), visible: t < 0.92 };
        nextPos.sound = { x: lerp(tCrate.x + 40, cw + 120, t), y: lerp(tCrate.y + 16, ch + 60, t), visible: t < 0.92 };
      }

      setCursorPositions(nextPos);
      setSelections(activeBoxes);

      if (p < 1) {
        rafId = requestAnimationFrame(tick);
      } else if (!completeCalledRef.current) {
        completeCalledRef.current = true;
        setSelections([]);
        notifyComplete();
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [buildPhase, containerRef]);

  // Custom cozy Figma-style desktop cursor after build completes
  useEffect(() => {
    if (buildPhase !== "complete" || !enableCustomCursor) return;
    const container = containerRef.current;
    if (!container) return;

    const handleMove = (e: MouseEvent) => {
      const rect = container.getBoundingClientRect();
      const scale = container.offsetWidth > 0 ? rect.width / container.offsetWidth : 1;
      const safeScale = scale > 0.01 ? scale : 1;
      const x = (e.clientX - rect.left) / safeScale;
      const y = (e.clientY - rect.top) / safeScale;
      setMousePos({ x, y, inside: true });

      const target = e.target as HTMLElement | null;
      const customEl = target?.closest("[data-cursor]") as HTMLElement | null;
      if (customEl) {
        setCursorVariant(customEl.dataset.cursor || "pointer");
      } else if (target?.closest("a, button")) {
        setCursorVariant("pointer");
      } else {
        setCursorVariant("default");
      }
    };

    const handleLeave = () => setMousePos((p) => ({ ...p, inside: false }));

    container.addEventListener("mousemove", handleMove);
    container.addEventListener("mouseleave", handleLeave);
    return () => {
      container.removeEventListener("mousemove", handleMove);
      container.removeEventListener("mouseleave", handleLeave);
    };
  }, [buildPhase, containerRef, enableCustomCursor]);

  return (
    <div className="pointer-events-none absolute inset-0 z-50 overflow-hidden">
      {/* Figma Selection Bounding Boxes with 4 White Corner Handles + Dimension Pill */}
      {buildPhase === "building" &&
        selections.map((sel) => (
          <div
            key={sel.id}
            style={{
              left: sel.box.x,
              top: sel.box.y,
              width: sel.box.w,
              height: sel.box.h,
              borderColor: sel.color,
            }}
            className="absolute border-[1.5px] bg-[#2f7cf6]/[0.03] transition-[left,top,width,height] duration-75"
          >
            {/* 4 Figma corner resize handles */}
            <span
              style={{ borderColor: sel.color }}
              className="absolute -top-[4px] -left-[4px] h-[7px] w-[7px] border-[1.5px] bg-white"
            />
            <span
              style={{ borderColor: sel.color }}
              className="absolute -top-[4px] -right-[4px] h-[7px] w-[7px] border-[1.5px] bg-white"
            />
            <span
              style={{ borderColor: sel.color }}
              className="absolute -bottom-[4px] -left-[4px] h-[7px] w-[7px] border-[1.5px] bg-white"
            />
            <span
              style={{ borderColor: sel.color }}
              className="absolute -right-[4px] -bottom-[4px] h-[7px] w-[7px] border-[1.5px] bg-white"
            />

            {/* Top-left agent label */}
            <span
              style={{ backgroundColor: sel.color }}
              className="absolute -top-5 left-0 rounded-[3px] px-1.5 py-0.5 text-[10px] font-semibold text-white shadow-sm"
            >
              {sel.agentLabel}
            </span>

            {/* Bottom-center Figma dimension pill */}
            <span
              style={{ backgroundColor: sel.color }}
              className="font-mono-tech absolute -bottom-5 left-1/2 -translate-x-1/2 rounded-[3px] px-1.5 py-0.5 text-[9px] font-medium text-white shadow-sm"
            >
              {Math.round(sel.box.w)} × {Math.round(sel.box.h)}
            </span>

            {/* Subtle live typing caret inside active text box */}
            {sel.showCaret && (
              <span className="animate-caret absolute top-7 left-7 inline-block h-6 w-[2px] bg-[#2f7cf6]" />
            )}
          </div>
        ))}

      {/* 6 Figma-Style Multiplayer Cursors */}
      {buildPhase === "building" &&
        AGENTS.map((agent) => {
          const pos = cursorPositions[agent.id];
          if (!pos.visible) return null;
          return (
            <div
              key={agent.id}
              style={{
                transform: `translate3d(${pos.x}px, ${pos.y}px, 0)`,
              }}
              className="absolute top-0 left-0 will-change-transform"
            >
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                className="drop-shadow-[0_2px_4px_rgba(36,28,21,0.28)]"
              >
                <path
                  d="M4 2.5L19.5 11.2L12.2 13.4L9.2 20.5L4 2.5Z"
                  fill={agent.color}
                  stroke="#ffffff"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
              </svg>
              <span
                style={{ backgroundColor: agent.color }}
                className="ml-3.5 -mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold text-white shadow-sm"
              >
                {agent.label}
              </span>
            </div>
          );
        })}

      {/* Floating Bottom Figma Multiplayer Status Pill (Visible during build) */}
      {buildPhase === "building" && (
        <div className="pointer-events-auto absolute bottom-12 left-1/2 z-50 flex -translate-x-1/2 items-center gap-2.5 border border-[#171310] bg-[#f2eadc] px-4 py-1.5 shadow-[3px_3px_0px_#171310]">
          <div className="flex -space-x-1.5">
            {AGENTS.map((a) => (
              <span
                key={a.id}
                style={{ backgroundColor: a.color }}
                className="h-3.5 w-3.5 rounded-full border-2 border-[#f2eadc]"
              />
            ))}
          </div>
          <span className="font-mono-tech text-[11px] font-semibold uppercase tracking-wider text-[#171310]">
            Assembling spread ·{" "}
            <span className="text-[#cc331d]">
              {layerCount}/{totalLayers} layers
            </span>
          </span>
        </div>
      )}

      {/* Subtle Completed Tag (bottom-right above footer) */}
      {buildPhase === "complete" && enableCustomCursor && onReplay && (
        <div className="pointer-events-auto absolute right-6 bottom-12 z-40 hidden items-center gap-2 border border-[#171310] bg-[#f2eadc] px-2.5 py-1 font-mono-tech text-[10px] uppercase tracking-wider text-[#171310] shadow-[2px_2px_0px_#171310] md:flex">
          <div className="flex -space-x-1">
            {AGENTS.slice(0, 4).map((a) => (
              <span
                key={a.id}
                style={{ backgroundColor: a.color }}
                className="h-2.5 w-2.5 rounded-full border border-[#f2eadc]"
              />
            ))}
          </div>
          <span>6 agents</span>
          <button
            type="button"
            onClick={onReplay}
            className="ml-1 font-bold text-[#cc331d] underline underline-offset-2"
          >
            Replay
          </button>
        </div>
      )}

      {/* Cozy Figma-style Desktop Cursor (Active After Build Completes) */}
      {buildPhase === "complete" && enableCustomCursor && mousePos.inside && (
        <div
          style={{
            transform: `translate3d(${mousePos.x}px, ${mousePos.y}px, 0)`,
          }}
          className="absolute top-0 left-0 will-change-transform"
        >
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="drop-shadow-[0_2px_4px_rgba(36,28,21,0.25)]"
          >
            <path
              d="M4 2.5L19.5 11.2L12.2 13.4L9.2 20.5L4 2.5Z"
              fill={
                cursorVariant === "book"
                  ? "#d48c24"
                  : cursorVariant === "pad"
                    ? "#c85a3a"
                    : cursorVariant === "disc"
                      ? "#4a7866"
                      : "#241c15"
              }
              stroke="#fbf7f0"
              strokeWidth="1.8"
              strokeLinejoin="round"
            />
          </svg>
          {cursorVariant !== "default" && (
            <span className="ml-3.5 -mt-1 inline-block rounded-full bg-[#241c15] px-2 py-0.5 text-[10px] font-medium text-[#fbf7f0] shadow-sm">
              {cursorVariant === "book"
                ? "Pull spine ↗"
                : cursorVariant === "pad"
                  ? "Tap pad"
                  : cursorVariant === "disc"
                    ? "Spin disc"
                    : "Open ↗"}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
