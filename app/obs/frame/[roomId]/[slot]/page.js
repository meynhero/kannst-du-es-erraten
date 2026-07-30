"use client";

import { useEffect } from "react";
import { useRoom } from "../../../../../lib/useRoom";

export default function FrameObsPage({ params }) {
  const { roomId, slot } = params;
  const { room, loading } = useRoom(roomId);

  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);

  if (loading || !room) return null;
  const player = room.players[slot];
  const status = player?.status || "idle";

  const cls =
    status === "buzzed" ? "buzzed" : status === "correct" ? "correct" : status === "wrong" ? "wrong" : "";

  return <div className={`frame-obs ${cls}`} />;
}
