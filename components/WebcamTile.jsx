"use client";

import { useEffect, useRef } from "react";

export default function WebcamTile({ stream, name, muted = false, style }) {
  const videoRef = useRef(null);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.srcObject = stream || null;
    }
  }, [stream]);

  return (
    <div
      style={{
        position: "relative",
        borderRadius: 16,
        overflow: "hidden",
        background: "#111",
        border: "1px solid var(--border)",
        ...style,
      }}
    >
      <video
        ref={videoRef}
        autoPlay
        playsInline
        muted={muted}
        style={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
      />
      {name && (
        <div
          style={{
            position: "absolute",
            bottom: 8,
            left: 8,
            background: "rgba(0,0,0,0.55)",
            color: "#fff",
            padding: "4px 10px",
            borderRadius: 999,
            fontSize: 13,
            fontWeight: 600,
          }}
        >
          {name}
        </div>
      )}
    </div>
  );
}
