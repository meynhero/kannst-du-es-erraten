"use client";

import { useEffect } from "react";
import { useRoom } from "../../../../../lib/useRoom";

export default function ScoreObsPage({ params }) {
  const { roomId, slot } = params;
  const { room, loading } = useRoom(roomId);

  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);

  if (loading || !room) return null;
  const player = room.players[slot];
  if (!player || !player.joined) return null;

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 10,
        background: "rgba(15,15,17,0.82)",
        border: "2px solid #FFD400",
        borderRadius: 999,
        padding: "10px 20px",
        fontFamily: "Inter, sans-serif",
        color: "#fff",
        fontWeight: 700,
        fontSize: 22,
        width: "fit-content",
      }}
    >
      <span>{player.name}</span>
      <span style={{ color: "#FFD400" }}>{player.points}</span>
    </div>
  );
}
