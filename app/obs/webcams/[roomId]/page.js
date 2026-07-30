"use client";

import { useEffect, useMemo } from "react";
import { useRoom } from "../../../../lib/useRoom";
import { PLAYER_SLOTS } from "../../../../lib/roomUtils";
import { useWebRTCMesh } from "../../../../lib/webrtc";
import WebcamTile from "../../../../components/WebcamTile";

// Layout: 3x3 Raster. Ecken zuerst, dann oben-Mitte und links-Mitte.
// Frei bleiben: Mitte (Platz für dein Video/Overlay) und unten-Mitte.
const GRID_AREAS = `
  "tl tm tr"
  "ml mm mr"
  "bl bm br"
`;
const SLOT_POSITIONS = ["tl", "tr", "bl", "br", "tm", "ml"]; // p1..p6

export default function WebcamsObsPage({ params }) {
  const { roomId } = params;
  const { room, loading } = useRoom(roomId);

  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);

  const joinedSlots = useMemo(() => {
    if (!room) return [];
    return PLAYER_SLOTS.filter((s) => room.players[s]?.joined);
  }, [room]);

  // Diese OBS-Quelle sendet selbst kein Video, empfängt nur die Streams aller Spieler
  const { remoteStreams } = useWebRTCMesh({
    roomId,
    localId: "obs-viewer",
    remoteIds: joinedSlots,
    sendVideo: false,
  });

  if (loading || !room) return null;

  return (
    <div
      style={{
        width: "100vw",
        height: "100vh",
        display: "grid",
        gridTemplateAreas: GRID_AREAS,
        gridTemplateColumns: "1fr 1fr 1fr",
        gridTemplateRows: "1fr 1fr 1fr",
        gap: 16,
        padding: 16,
      }}
    >
      {joinedSlots.map((slot, i) => {
        const area = SLOT_POSITIONS[i];
        if (!area) return null;
        return (
          <div key={slot} style={{ gridArea: area }}>
            <WebcamTile
              stream={remoteStreams[slot]}
              name={room.players[slot].name}
              style={{ width: "100%", height: "100%" }}
            />
          </div>
        );
      })}
    </div>
  );
}
