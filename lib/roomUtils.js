// lib/roomUtils.js

// Erzeugt einen 6-stelligen Raum-Code aus Großbuchstaben + Zahlen
// (verwechselbare Zeichen wie 0/O und 1/I werden ausgeschlossen)
export function generateRoomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

// Alle Spieler-Slots (bis zu 6 Spieler)
export const PLAYER_SLOTS = ["p1", "p2", "p3", "p4", "p5", "p6"];

// Grundzustand eines Spielers
export function emptyPlayer() {
  return {
    name: "",
    joined: false,
    points: 0,
    status: "idle", // idle | buzzed | correct | wrong
  };
}

// Grundzustand eines frisch angelegten Raums
export function emptyRoom() {
  const players = {};
  PLAYER_SLOTS.forEach((slot) => {
    players[slot] = emptyPlayer();
  });

  return {
    createdAt: Date.now(),
    status: "lobby", // lobby | playing | finished
    players,
    videos: [], // Liste der Videos (siehe unten)
    playback: {
      videoIndex: -1,
      playing: false,
      currentTime: 0,
      locked: false, // true = Video pausiert weil jemand gebuzzert hat
      buzzedBy: null, // Slot des Spielers, der zuerst gebuzzert hat
      revealSolution: false,
    },
  };
}

// Grundzustand eines Videos in der Playlist
// segments: [{ from: 0, to: 10, points: 5, color: "#FFD400" }, ...]
export function emptyVideo() {
  return {
    id: Date.now().toString(36),
    title: "",
    url: "",
    solution: "",
    segments: [{ from: 0, to: 10, points: 5, color: "#FFD400" }],
  };
}

// Ermittelt anhand der aktuellen Videosekunde und der Segmente,
// wie viele Punkte JETZT vergeben würden.
export function pointsForTime(video, seconds) {
  if (!video || !video.segments) return 0;
  const segment = video.segments.find((s) => seconds >= s.from && seconds < s.to);
  return segment ? segment.points : 0;
}

export function activeSegmentIndex(video, seconds) {
  if (!video || !video.segments) return -1;
  return video.segments.findIndex((s) => seconds >= s.from && seconds < s.to);
}
