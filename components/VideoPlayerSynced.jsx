"use client";

import { useEffect, useRef } from "react";

// isMaster = true  -> Admin-Ansicht: steuert Play/Pause, schreibt currentTime in die DB
// isMaster = false -> Spieler/OBS-Ansicht: folgt nur, keine eigenen Controls,
//                      kein Rechtsklick, kein Pausieren durch den Spieler möglich
export default function VideoPlayerSynced({ videoUrl, playback, updateRoom, isMaster, onTimeTick, onEnded }) {
  const videoRef = useRef(null);
  const lastSentRef = useRef(0);

  // Admin: eigene Zeit periodisch in die Datenbank schreiben
  function handleTimeUpdate() {
    const video = videoRef.current;
    if (!video) return;
    if (onTimeTick) onTimeTick(video.currentTime);
    if (!isMaster) return;
    const now = Date.now();
    if (now - lastSentRef.current > 250) {
      lastSentRef.current = now;
      updateRoom({ "playback/currentTime": video.currentTime });
    }
  }

  // Play/Pause laut Datenbankzustand nachführen
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (playback.locked) {
      video.pause();
      return;
    }

    if (playback.playing && video.paused) {
      video.play().catch(() => {});
    } else if (!playback.playing && !video.paused) {
      video.pause();
    }
  }, [playback.playing, playback.locked]);

  // Für Zuschauer/Spieler: Zeit synchron halten, falls Abweichung zu groß wird
  useEffect(() => {
    if (isMaster) return;
    const video = videoRef.current;
    if (!video) return;
    const diff = Math.abs(video.currentTime - playback.currentTime);
    if (diff > 0.75) {
      video.currentTime = playback.currentTime;
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playback.currentTime, isMaster]);

  // Videowechsel: von vorne starten
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = 0;
  }, [videoUrl]);

  return (
    <video
      ref={videoRef}
      src={videoUrl}
      controls={false}
      playsInline
      onTimeUpdate={handleTimeUpdate}
      onEnded={() => isMaster && onEnded && onEnded()}
      onContextMenu={(e) => e.preventDefault()}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        borderRadius: isMaster ? 12 : 0,
        pointerEvents: isMaster ? "auto" : "none",
        background: "#000",
      }}
    />
  );
}
