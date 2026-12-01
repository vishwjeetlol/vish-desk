"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ROTATION_TRACKS } from "@/data/portfolio";
import { audioEngine, PadId, SAMPLE_PADS } from "@/lib/audioEngine";
import { musicPlayer, MusicPlayerState } from "@/lib/musicPlayer";

interface CrateSampleDeckProps {
  compact?: boolean;
}

function formatTime(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function CrateSampleDeck({ compact = false }: CrateSampleDeckProps) {
  const [playerState, setPlayerState] = useState<MusicPlayerState>(() =>
    musicPlayer.getState()
  );
  const [activePads, setActivePads] = useState<Record<string, boolean>>({});
  const [loopActive, setLoopActive] = useState(false);
  const [currentStep, setCurrentStep] = useState<number>(-1);

  useEffect(() => {
    return musicPlayer.subscribe(setPlayerState);
  }, []);

  const selectedTrack = ROTATION_TRACKS[playerState.trackIndex] ?? ROTATION_TRACKS[0];
  const progressPct =
    playerState.duration > 0
      ? Math.min(100, (playerState.currentTime / playerState.duration) * 100)
      : 0;

  const flashPad = useCallback((padId: PadId) => {
    setActivePads((prev) => ({ ...prev, [padId]: true }));
    window.setTimeout(() => {
      setActivePads((prev) => ({ ...prev, [padId]: false }));
    }, 150);
  }, []);

  const handlePadHit = useCallback(
    (padId: PadId) => {
      audioEngine.triggerPad(padId);
      flashPad(padId);
    },
    [flashPad]
  );

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA")) {
        return;
      }
      if (e.repeat) return;
      const matched = SAMPLE_PADS.find((p) => p.keyCode === e.code);
      if (matched) {
        handlePadHit(matched.id);
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [handlePadHit]);

  useEffect(() => {
    return () => {
      audioEngine.stopSequencer();
    };
  }, []);

  const toggleLoop = () => {
    if (loopActive) {
      audioEngine.stopSequencer();
      setLoopActive(false);
      setCurrentStep(-1);
    } else {
      setLoopActive(true);
      audioEngine.startSequencer((step, triggered) => {
        setCurrentStep(step);
        triggered.forEach((p) => flashPad(p));
      });
    }
  };

  return (
    <div
      className={`grid border-y border-[#171310] ${
        compact ? "grid-cols-1" : "grid-cols-1 lg:grid-cols-12"
      }`}
    >
      {/* Left 7 Cols: Real-Audio 2 AM Listening Deck + Tracklist Table */}
      <div className="flex flex-col justify-between border-b border-[#171310] lg:col-span-7 lg:border-r lg:border-b-0">
        {/* Top Deck: Spinning Vinyl + Real Controls + Liner Pull-Quote */}
        <div className="grid gap-5 border-b border-[#171310] p-5 sm:grid-cols-12 sm:items-center">
          <div className="flex items-center gap-4 sm:col-span-5">
            <button
              type="button"
              data-cursor="disc"
              onClick={() => musicPlayer.togglePlay()}
              aria-label={playerState.isPlaying ? "Pause track" : "Play track"}
              className="group relative flex h-24 w-24 shrink-0 items-center justify-center rounded-full border border-[#171310] transition hover:scale-[1.03]"
            >
              <div
                className={`cd-holo h-full w-full rounded-full ${
                  playerState.isPlaying ? "" : "cd-holo-paused"
                }`}
              />
              <div
                style={{ backgroundColor: selectedTrack.color }}
                className="absolute flex h-8 w-8 items-center justify-center rounded-full border border-[#171310] text-[10px] font-bold text-[#171310]"
              >
                {playerState.isPlaying ? "❚❚" : "▶"}
              </div>
            </button>

            <div className="min-w-0">
              <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#cc331d]">
                {playerState.isPlaying ? "NOW SPINNING" : "PAUSED · SIDE A"}
              </p>
              <h3 className="font-display truncate text-xl font-bold text-[#171310]">
                {selectedTrack.songTitle}
              </h3>
              <p className="truncate text-xs text-[#5c5248]">{selectedTrack.artist}</p>
              <div className="mt-2 flex items-center gap-3 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => musicPlayer.prevTrack()}
                  className="hover:text-[#cc331d]"
                  aria-label="Previous track"
                >
                  ← Prev
                </button>
                <button
                  type="button"
                  onClick={() => musicPlayer.togglePlay()}
                  className="underline decoration-[#cc331d] underline-offset-4 hover:text-[#cc331d]"
                >
                  {playerState.isPlaying ? "Pause" : "Play"}
                </button>
                <button
                  type="button"
                  onClick={() => musicPlayer.nextTrack()}
                  className="hover:text-[#cc331d]"
                  aria-label="Next track"
                >
                  Next →
                </button>
              </div>
            </div>
          </div>

          <div className="sm:col-span-7 sm:border-l sm:border-[#171310]/25 sm:pl-5">
            <p className="font-display text-base italic leading-snug text-[#171310]">
              “{selectedTrack.note}”
            </p>
            {/* Clickable Audio Scrub Bar */}
            <div className="mt-3 flex items-center gap-2.5">
              <span className="font-mono-tech text-[10px] text-[#5c5248]">
                {formatTime(playerState.currentTime)}
              </span>
              <button
                type="button"
                aria-label="Seek audio position"
                onClick={(e) => {
                  const rect = e.currentTarget.getBoundingClientRect();
                  musicPlayer.seek((e.clientX - rect.left) / rect.width);
                }}
                className="relative flex flex-1 items-center py-2 touch-manipulation"
              >
                <span className="relative h-2 w-full bg-[#e3d6c1]">
                  <span
                    style={{ width: `${progressPct}%` }}
                    className="absolute inset-y-0 left-0 bg-[#cc331d] transition-[width] duration-150"
                  />
                </span>
              </button>
              <span className="font-mono-tech text-[10px] text-[#5c5248]">
                {formatTime(playerState.duration || 42)}
              </span>
            </div>
          </div>
        </div>

        {/* 7-Row Hairline Tracklist Table */}
        <div className="divide-y divide-[#171310]/20">
          {ROTATION_TRACKS.map((track, idx) => {
            const isCurrent = idx === playerState.trackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => musicPlayer.selectTrack(idx, true)}
                className={`flex w-full items-center justify-between gap-3 px-5 py-2.5 text-left transition ${
                  isCurrent
                    ? "bg-[#171310] text-[#f2eadc]"
                    : "hover:bg-[#e7dcc8] text-[#171310]"
                }`}
              >
                <div className="flex min-w-0 items-baseline gap-3">
                  <span
                    className={`font-mono-tech text-[10px] ${
                      isCurrent ? "text-[#e09a1e]" : "text-[#5c5248]"
                    }`}
                  >
                    0{idx + 1}
                  </span>
                  <span className="truncate text-xs font-semibold">
                    {track.artist}
                  </span>
                  <span
                    className={`hidden truncate text-xs italic sm:inline ${
                      isCurrent ? "text-[#f2eadc]/75" : "text-[#5c5248]"
                    }`}
                  >
                    — {track.songTitle}
                  </span>
                </div>
                <span
                  className={`font-mono-tech shrink-0 text-[10px] ${
                    isCurrent ? "text-[#e09a1e]" : "text-[#5c5248]"
                  }`}
                >
                  {isCurrent && playerState.isPlaying ? "▶ PLAYING" : track.bpm}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Right 5 Cols: Flush-Ruled 8-Pad Beat Sketchpad */}
      <div className="flex flex-col justify-between lg:col-span-5">
        <div className="flex items-center justify-between border-b border-[#171310] px-5 py-3.5">
          <div>
            <p className="font-mono-tech text-[10px] uppercase tracking-widest text-[#5c5248]">
              BEAT SKETCHPAD · Q W E R / A S D F
            </p>
            <p className="font-display text-sm italic text-[#171310]">
              Layer drums & harmonium over the tape
            </p>
          </div>
          <button
            type="button"
            onClick={toggleLoop}
            className={`border border-[#171310] px-3 py-1 font-mono-tech text-[10px] font-semibold uppercase tracking-wider transition ${
              loopActive
                ? "bg-[#cc331d] text-[#f2eadc]"
                : "bg-transparent text-[#171310] hover:bg-[#171310] hover:text-[#f2eadc]"
            }`}
          >
            {loopActive ? "■ Stop loop" : "▶ 8-step loop"}
          </button>
        </div>

        {/* 8-Step Hairline Bar */}
        <div className="grid grid-cols-8 divide-x divide-[#171310]/25 border-b border-[#171310]">
          {Array.from({ length: 8 }).map((_, stepIdx) => (
            <div
              key={stepIdx}
              className={`h-2 transition-colors ${
                currentStep === stepIdx ? "bg-[#cc331d]" : "bg-transparent"
              }`}
            />
          ))}
        </div>

        {/* Flush 2x4 (mobile) / 4x2 (desktop) Hairline Pad Matrix */}
        <div className="grid flex-1 grid-cols-2 divide-x divide-y divide-[#171310] sm:grid-cols-4">
          {SAMPLE_PADS.map((pad) => {
            const isLit = !!activePads[pad.id];
            return (
              <button
                key={pad.id}
                type="button"
                data-cursor="pad"
                data-pad-id={pad.id}
                onPointerDown={(e) => {
                  e.preventDefault();
                  handlePadHit(pad.id);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handlePadHit(pad.id);
                  }
                }}
                className={`group flex min-h-[82px] flex-col justify-between p-3 text-left transition select-none touch-manipulation sm:min-h-[96px] ${
                  isLit
                    ? "bg-[#cc331d] text-[#f2eadc]"
                    : "bg-transparent text-[#171310] hover:bg-[#e7dcc8]"
                }`}
              >
                <span
                  className={`font-mono-tech text-xs font-bold ${
                    isLit ? "text-[#f2eadc]" : "text-[#cc331d]"
                  }`}
                >
                  [{pad.keyLabel}]
                </span>
                <span className="font-mono-tech text-[10px] font-medium uppercase leading-tight tracking-wide">
                  {pad.name}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
