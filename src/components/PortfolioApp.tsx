"use client";

import React, { useEffect, useState } from "react";
import { ProjectEntry } from "@/data/portfolio";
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
  const [isMuted, setIsMuted] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [debugMode, setDebugMode] = useState(false);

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

  // Sync Walkman play state with real HTML5 music player
  useEffect(() => {
    return musicPlayer.subscribe((state) => {
      setWalkmanPlaying(state.isPlaying);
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

  if (isDesktop === null) {
    return <div className="min-h-screen bg-[#f2eadc]" />;
  }

  if (!isDesktop || prefersReducedMotion) {
    return (
      <div className="min-h-screen bg-[#f2eadc]">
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
        />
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
