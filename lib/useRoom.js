// lib/useRoom.js
"use client";

import { useEffect, useState, useCallback } from "react";
import { ref, onValue, update, set, get } from "firebase/database";
import { db } from "./firebase";
import { emptyRoom } from "./roomUtils";

// Abonniert einen Raum live und gibt Daten + Hilfsfunktionen zurück
export function useRoom(roomId) {
  const [room, setRoom] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!roomId) return;
    const roomRef = ref(db, `rooms/${roomId}`);
    const unsubscribe = onValue(roomRef, (snapshot) => {
      setRoom(snapshot.val());
      setLoading(false);
    });
    return () => unsubscribe();
  }, [roomId]);

  // Beliebigen Teilbereich des Raums aktualisieren, z.B.
  // updateRoom({ "playback/playing": true, "playback/currentTime": 5 })
  const updateRoom = useCallback(
    (patch) => {
      if (!roomId) return;
      return update(ref(db, `rooms/${roomId}`), patch);
    },
    [roomId]
  );

  return { room, loading, updateRoom };
}

// Legt einen neuen Raum mit gegebenem Code an
export async function createRoom(roomId) {
  await set(ref(db, `rooms/${roomId}`), emptyRoom());
}

// Prüft, ob ein Raum existiert (für den Join-Screen der Spieler)
export async function roomExists(roomId) {
  const snap = await get(ref(db, `rooms/${roomId}`));
  return snap.exists();
}
