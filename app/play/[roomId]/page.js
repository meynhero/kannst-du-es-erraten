"use client";

import { useState, useEffect, useMemo } from "react";
import { useRoom } from "../../../lib/useRoom";
import { PLAYER_SLOTS } from "../../../lib/roomUtils";
import { useWebRTCMesh } from "../../../lib/webrtc";
import VideoPlayerSynced from "../../../components/VideoPlayerSynced";
import BuzzerButton from "../../../components/BuzzerButton";
import WebcamTile from "../../../components/WebcamTile";

export default function PlayPage({ params }) {
  const { roomId } = params;
  const { room, loading, updateRoom } = useRoom(roomId);
  const [name, setName] = useState("");
  const [mySlot, setMySlot] = useState(null);
  const [joining, setJoining] = useState(false);

  // Slot aus vorherigem Beitritt wiederherstellen (z.B. nach Neuladen der Seite)
  useEffect(() => {
    const saved = typeof window !== "undefined" && localStorage.getItem(`kdee_slot_${roomId}`);
    if (saved) setMySlot(saved);
  }, [roomId]);

  function handleJoin(e) {
    e.preventDefault();
    if (!room || !name.trim()) return;
    const freeSlot = PLAYER_SLOTS.find((slot) => !room.players[slot]?.joined);
    if (!freeSlot) {
      alert("Der Raum ist voll (max. 6 Spieler).");
      return;
    }
    setJoining(true);
    updateRoom({
      [`players/${freeSlot}/name`]: name.trim(),
      [`players/${freeSlot}/joined`]: true,
      [`players/${freeSlot}/points`]: 0,
      [`players/${freeSlot}/status`]: "idle",
    }).then(() => {
      localStorage.setItem(`kdee_slot_${roomId}`, freeSlot);
      setMySlot(freeSlot);
      setJoining(false);
    });
  }

  const otherJoinedSlots = useMemo(() => {
    if (!room) return [];
    return PLAYER_SLOTS.filter((s) => s !== mySlot && room.players[s]?.joined);
  }, [room, mySlot]);

  const { localStream, remoteStreams } = useWebRTCMesh({
    roomId,
    localId: mySlot,
    remoteIds: mySlot ? [mySlot, ...otherJoinedSlots] : [],
    sendVideo: !!mySlot,
  });

  if (loading || !room) return <div className="page">Lade Raum…</div>;

  if (!mySlot) {
    return (
      <div className="page" style={{ justifyContent: "center" }}>
        <div className="card" style={{ width: 340, display: "flex", flexDirection: "column", gap: 16 }}>
          <div className="title-lg">Beitreten</div>
          <p className="muted" style={{ margin: 0 }}>
            Raum: <strong>{roomId}</strong>
          </p>
          <form onSubmit={handleJoin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            <input placeholder="Dein Name" value={name} onChange={(e) => setName(e.target.value)} />
            <button className="btn" type="submit" disabled={joining || !name.trim()}>
              Beitreten
            </button>
          </form>
        </div>
      </div>
    );
  }

  const me = room.players[mySlot];
  const currentVideo = room.playback.videoIndex >= 0 ? room.videos[room.playback.videoIndex] : null;
  const disqualified = room.playback.disqualified || [];
  const buzzerDisabled = !currentVideo || room.playback.locked || disqualified.includes(mySlot);

  function handleBuzz() {
    updateRoom({
      "playback/locked": true,
      "playback/playing": false,
      "playback/buzzedBy": mySlot,
      [`players/${mySlot}/status`]: "buzzed",
    });
  }

  return (
    <div className="page" style={{ gap: 24, maxWidth: 900, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", width: "100%" }}>
        <div>
          Hallo, <strong>{me.name}</strong>
        </div>
        <div>
          Punkte: <strong>{me.points}</strong>
        </div>
      </div>

      <div style={{ width: "100%", aspectRatio: "16/9", background: "#000", borderRadius: 16, overflow: "hidden" }}>
        {currentVideo ? (
          <VideoPlayerSynced videoUrl={currentVideo.url} playback={room.playback} isMaster={false} />
        ) : (
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%" }} className="muted">
            Warte auf den Admin…
          </div>
        )}
      </div>

      <BuzzerButton disabled={buzzerDisabled} onBuzz={handleBuzz} />

      <div style={{ width: "100%" }}>
        <div className="muted" style={{ marginBottom: 8 }}>
          Mitspieler
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 12 }}>
          <WebcamTile stream={localStream} name={`${me.name} (Du)`} muted style={{ aspectRatio: "1/1" }} />
          {otherJoinedSlots.map((slot) => (
            <WebcamTile
              key={slot}
              stream={remoteStreams[slot]}
              name={room.players[slot].name}
              style={{ aspectRatio: "1/1" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
