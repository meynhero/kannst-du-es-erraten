"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { generateRoomCode } from "../lib/roomUtils";
import { createRoom, roomExists } from "../lib/useRoom";

export default function HomePage() {
  const router = useRouter();
  const [joinCode, setJoinCode] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleCreateRoom() {
    setBusy(true);
    const code = generateRoomCode();
    await createRoom(code);
    router.push(`/admin/${code}`);
  }

  async function handleJoin(e) {
    e.preventDefault();
    setError("");
    const code = joinCode.trim().toUpperCase();
    if (code.length < 6) {
      setError("Der Raum-Code hat 6 Zeichen.");
      return;
    }
    setBusy(true);
    const exists = await roomExists(code);
    setBusy(false);
    if (!exists) {
      setError("Diesen Raum gibt es nicht (mehr).");
      return;
    }
    router.push(`/play/${code}`);
  }

  return (
    <div className="page" style={{ justifyContent: "center", gap: 40 }}>
      <div className="logo-placeholder" style={{ width: 96, height: 96 }}>
        LOGO
        {/* Ersetze durch <img src="/logo.png" /> sobald dein Logo in /public liegt */}
      </div>
      <div className="title-xl" style={{ textAlign: "center" }}>
        KANNST DU ES ERRATEN
      </div>

      <div className="card" style={{ width: 380, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="title-lg">Als Admin starten</div>
        <p className="muted" style={{ margin: 0 }}>
          Erstellt einen neuen Raum mit eigenem 6-stelligem Code.
        </p>
        <button className="btn" onClick={handleCreateRoom} disabled={busy}>
          Neuen Raum erstellen
        </button>
      </div>

      <div className="card" style={{ width: 380, display: "flex", flexDirection: "column", gap: 16 }}>
        <div className="title-lg">Als Spieler beitreten</div>
        <form onSubmit={handleJoin} style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          <input
            placeholder="RAUM-CODE"
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            maxLength={6}
            style={{ textTransform: "uppercase", textAlign: "center", fontSize: 20, letterSpacing: 4 }}
          />
          {error && <div style={{ color: "var(--red)", fontSize: 14 }}>{error}</div>}
          <button className="btn secondary" type="submit" disabled={busy}>
            Beitreten
          </button>
        </form>
      </div>
    </div>
  );
}
