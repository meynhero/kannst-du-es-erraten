"use client";

const STATUS_LABEL = {
  idle: "wartet",
  buzzed: "hat gebuzzert!",
  correct: "richtig",
  wrong: "falsch",
};

const STATUS_COLOR = {
  idle: "var(--text-muted)",
  buzzed: "var(--accent)",
  correct: "var(--green)",
  wrong: "var(--red)",
};

export default function PlayerRow({ slot, player, onAdjustPoints }) {
  if (!player.joined) {
    return (
      <div className="card" style={{ opacity: 0.4, display: "flex", justifyContent: "space-between" }}>
        <span>{slot.toUpperCase()} — frei</span>
      </div>
    );
  }

  return (
    <div
      className="card"
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <div>
        <div style={{ fontWeight: 700 }}>{player.name}</div>
        <div style={{ fontSize: 13, color: STATUS_COLOR[player.status] }}>
          {STATUS_LABEL[player.status]}
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button className="btn secondary" style={{ padding: "6px 14px" }} onClick={() => onAdjustPoints(-1)}>
          −
        </button>
        <div style={{ fontSize: 22, fontWeight: 800, minWidth: 40, textAlign: "center" }}>
          {player.points}
        </div>
        <button className="btn secondary" style={{ padding: "6px 14px" }} onClick={() => onAdjustPoints(1)}>
          +
        </button>
      </div>
    </div>
  );
}
