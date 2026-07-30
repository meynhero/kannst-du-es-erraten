"use client";

import { useEffect } from "react";
import { useRoom } from "../../../../lib/useRoom";
import { activeSegmentIndex } from "../../../../lib/roomUtils";
import VideoPlayerSynced from "../../../../components/VideoPlayerSynced";

export default function VideoObsPage({ params }) {
  const { roomId } = params;
  const { room, loading } = useRoom(roomId);

  useEffect(() => {
    document.documentElement.style.background = "transparent";
    document.body.style.background = "transparent";
  }, []);

  if (loading || !room) return null;

  const currentVideo = room.playback.videoIndex >= 0 ? room.videos[room.playback.videoIndex] : null;
  const segIndex = currentVideo ? activeSegmentIndex(currentVideo, room.playback.currentTime) : -1;

  if (!currentVideo) return null;

  return (
    <div style={{ width: "100vw", height: "100vh", display: "flex", flexDirection: "column", gap: 12, padding: 16 }}>
      <div style={{ flex: 1, borderRadius: 20, overflow: "hidden" }}>
        <VideoPlayerSynced videoUrl={currentVideo.url} playback={room.playback} isMaster={false} />
      </div>

      {!room.playback.revealSolution ? (
        <div className="timeline" style={{ height: 56 }}>
          {currentVideo.segments.map((seg, i) => (
            <div
              key={i}
              className={"timeline-segment " + (i === segIndex ? "active" : i < segIndex ? "past" : "")}
              style={{ "--segment-color": seg.color, fontSize: 18 }}
            >
              <span>{seg.points} Punkte</span>
            </div>
          ))}
        </div>
      ) : (
        <div
          className="timeline-segment active"
          style={{ "--segment-color": "#FFD400", height: 56, fontSize: 22 }}
        >
          <span>Lösung: {currentVideo.solution}</span>
        </div>
      )}
    </div>
  );
}
