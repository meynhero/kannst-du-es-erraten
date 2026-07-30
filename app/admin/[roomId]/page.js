"use client";

import { useState, useMemo } from "react";
import { useRoom } from "../../../lib/useRoom";
import { emptyVideo, pointsForTime, activeSegmentIndex, PLAYER_SLOTS } from "../../../lib/roomUtils";
import VideoUploader from "../../../components/VideoUploader";
import TimelineEditor from "../../../components/TimelineEditor";
import PlayerRow from "../../../components/PlayerRow";
import VideoPlayerSynced from "../../../components/VideoPlayerSynced";

export default function AdminPage({ params }) {
  const { roomId } = params;
  const { room, loading, updateRoom } = useRoom(roomId);
  const [origin, setOrigin] = useState("");

  useState(() => {
    if (typeof window !== "undefined") setOrigin(window.location.origin);
  }, []);

  const currentVideo = useMemo(() => {
    if (!room || room.playback.videoIndex < 0) return null;
    return room.videos[room.playback.videoIndex] || null;
  }, [room]);

  if (loading || !room) {
    return <div className="page">Lade Raum…</div>;
  }

  function addVideo(uploaded) {
    const video = { ...emptyVideo(), url: uploaded.url, title: uploaded.title };
    updateRoom({ videos: [...(room.videos || []), video] });
  }

  function updateVideo(index, patch) {
    const videos = room.videos.map((v, i) => (i === index ? { ...v, ...patch } : v));
    updateRoom({ videos });
  }

  function removeVideo(index) {
    const videos = room.videos.filter((_, i) => i !== index);
    updateRoom({ videos });
  }

  function selectVideo(index) {
    updateRoom({
      "playback/videoIndex": index,
      "playback/currentTime": 0,
      "playback/playing": false,
      "playback/locked": false,
      "playback/buzzedBy": null,
      "playback/revealSolution": false,
      "playback/disqualified": [],
    });
    // Status aller Spieler zurücksetzen
    PLAYER_SLOTS.forEach((slot) => {
      if (room.players[slot]?.joined) {
        updateRoom({ [`players/${slot}/status`]: "idle" });
      }
    });
  }

  function togglePlay() {
    updateRoom({ "playback/playing": !room.playback.playing });
  }

  function handleVideoEnded() {
    updateRoom({ "playback/playing": false, "playback/revealSolution": true });
  }

  function markCorrect() {
    const slot = room.playback.buzzedBy;
    if (!slot) return;
    const pts = pointsForTime(currentVideo, room.playback.currentTime);
    const player = room.players[slot];
    updateRoom({
      [`players/${slot}/points`]: (player.points || 0) + pts,
      [`players/${slot}/status`]: "correct",
      "playback/locked": false,
      "playback/playing": false,
      "playback/buzzedBy": null,
      "playback/revealSolution": true,
    });
  }

  function markWrong() {
    const slot = room.playback.buzzedBy;
    if (!slot) return;
    const disqualified = [...(room.playback.disqualified || []), slot];
    updateRoom({
      [`players/${slot}/status`]: "wrong",
      "playback/disqualified": disqualified,
      "playback/locked": false,
      "playback/playing": true,
      "playback/buzzedBy": null,
    });
    setTimeout(() => {
      updateRoom({ [`players/${slot}/status`]: "idle" });
    }, 1500);
  }

  function adjustPoints(slot, delta) {
    const player = room.players[slot];
    updateRoom({ [`players/${slot}/points`]: (player.points || 0) + delta });
  }

  const buzzedPlayer = room.playback.buzzedBy ? room.players[room.playback.buzzedBy] : null;
  const segIndex = currentVideo ? activeSegmentIndex(currentVideo, room.playback.currentTime) : -1;

  const obsLinks = [
    { label: "Video / Ton / Punkte-Leiste", url: `${origin}/obs/video/${roomId}` },
    { label: "Webcam-Grid (alle Spieler)", url: `${origin}/obs/webcams/${roomId}` },
    ...PLAYER_SLOTS.flatMap((slot) => [
      { label: `Punkte – ${slot.toUpperCase()}`, url: `${origin}/obs/score/${roomId}/${slot}` },
      { label: `Rahmen – ${slot.toUpperCase()}`, url: `${origin}/obs/frame/${roomId}/${slot}` },
    ]),
  ];

  return (
    <div className="page" style={{ alignItems: "stretch", maxWidth: 1100, margin: "0 auto" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
        <div className="title-lg">Admin-Dashboard</div>
        <div className="card" style={{ padding: "10px 20px" }}>
          Raum-Code: <strong style={{ letterSpacing: 3 }}>{roomId}</strong>
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 340px", gap: 24 }}>
        {/* Linke Spalte: Video + Timeline + Buzzer-Kontrolle */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            <div className="title-lg" style={{ marginBottom: 12 }}>
              Aktuelles Video
            </div>
            {currentVideo ? (
              <>
                <div style={{ aspectRatio: "16/9", background: "#000", borderRadius: 12, overflow: "hidden" }}>
                  <VideoPlayerSynced
                    videoUrl={currentVideo.url}
                    playback={room.playback}
                    updateRoom={updateRoom}
                    isMaster
                    onEnded={handleVideoEnded}
                  />
                </div>

                <div className="timeline" style={{ marginTop: 12 }}>
                  {currentVideo.segments.map((seg, i) => (
                    <div
                      key={i}
                      className={
                        "timeline-segment " + (i === segIndex ? "active" : i < segIndex ? "past" : "")
                      }
                      style={{ "--segment-color": seg.color }}
                    >
                      <span>{seg.points} Punkte</span>
                    </div>
                  ))}
                </div>

                <div style={{ display: "flex", gap: 12, marginTop: 16, alignItems: "center" }}>
                  <button className="btn" onClick={togglePlay} disabled={room.playback.locked}>
                    {room.playback.playing ? "Pause" : "Abspielen"}
                  </button>
                  <span className="muted">
                    {Math.floor(room.playback.currentTime)}s
                    {room.playback.locked && " — pausiert wegen Buzzer"}
                  </span>
                </div>

                <div className="card" style={{ marginTop: 16, background: "var(--bg-elevated)" }}>
                  <div className="muted" style={{ marginBottom: 6 }}>
                    Lösung
                  </div>
                  <div style={{ fontWeight: 700, fontSize: 18 }}>{currentVideo.solution || "—"}</div>
                </div>

                {buzzedPlayer && (
                  <div
                    className="card"
                    style={{ marginTop: 16, borderColor: "var(--accent)", display: "flex", flexDirection: "column", gap: 12 }}
                  >
                    <div style={{ fontWeight: 800, color: "var(--accent)" }}>
                      🔔 {buzzedPlayer.name} hat gebuzzert! ({Math.floor(room.playback.currentTime)}s →{" "}
                      {pointsForTime(currentVideo, room.playback.currentTime)} Punkte)
                    </div>
                    <div style={{ display: "flex", gap: 12 }}>
                      <button className="btn success" onClick={markCorrect}>
                        ✓ Richtig
                      </button>
                      <button className="btn danger" onClick={markWrong}>
                        ✕ Falsch
                      </button>
                    </div>
                  </div>
                )}
              </>
            ) : (
              <p className="muted">Wähle unten ein Video aus der Liste aus.</p>
            )}
          </div>

          <div className="card">
            <div className="title-lg" style={{ marginBottom: 12 }}>
              Video-Playlist
            </div>
            <VideoUploader roomId={roomId} onUploaded={addVideo} />
            <div style={{ display: "flex", flexDirection: "column", gap: 16, marginTop: 16 }}>
              {(room.videos || []).map((video, index) => (
                <div
                  key={video.id}
                  className="card"
                  style={{
                    background: "var(--bg-elevated)",
                    borderColor: room.playback.videoIndex === index ? "var(--accent)" : "var(--border)",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                    <input
                      value={video.title}
                      onChange={(e) => updateVideo(index, { title: e.target.value })}
                      placeholder="Titel (nur intern sichtbar)"
                      style={{ flex: 1 }}
                    />
                    <button className="btn secondary" onClick={() => selectVideo(index)}>
                      Auswählen
                    </button>
                    <button className="btn danger" onClick={() => removeVideo(index)}>
                      Löschen
                    </button>
                  </div>
                  <input
                    value={video.solution}
                    onChange={(e) => updateVideo(index, { solution: e.target.value })}
                    placeholder="Lösung"
                    style={{ width: "100%", marginTop: 8 }}
                  />
                  <div style={{ marginTop: 12 }}>
                    <TimelineEditor
                      segments={video.segments}
                      onChange={(segments) => updateVideo(index, { segments })}
                    />
                  </div>
                </div>
              ))}
              {(!room.videos || room.videos.length === 0) && (
                <p className="muted">Noch keine Videos hochgeladen.</p>
              )}
            </div>
          </div>
        </div>

        {/* Rechte Spalte: Spieler + OBS-Links */}
        <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
          <div className="card">
            <div className="title-lg" style={{ marginBottom: 12 }}>
              Spieler
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {PLAYER_SLOTS.map((slot) => (
                <PlayerRow
                  key={slot}
                  slot={slot}
                  player={room.players[slot]}
                  onAdjustPoints={(delta) => adjustPoints(slot, delta)}
                />
              ))}
            </div>
          </div>

          <div className="card">
            <div className="title-lg" style={{ marginBottom: 12 }}>
              OBS-Browserquellen
            </div>
            <p className="muted" style={{ marginTop: 0 }}>
              Als "Browserquelle" in OBS einfügen, Hintergrund ist transparent.
            </p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8, maxHeight: 320, overflowY: "auto" }}>
              {obsLinks.map((link) => (
                <div
                  key={link.url}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    gap: 8,
                    fontSize: 13,
                    borderBottom: "1px solid var(--border)",
                    paddingBottom: 6,
                  }}
                >
                  <span className="muted">{link.label}</span>
                  <button
                    className="btn secondary"
                    style={{ padding: "4px 10px", fontSize: 12 }}
                    onClick={() => navigator.clipboard.writeText(link.url)}
                  >
                    Kopieren
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
