"use client";

// Editor für die Punkte-Zeitleiste eines Videos.
// segments: [{ from, to, points, color }]
export default function TimelineEditor({ segments, onChange }) {
  function updateSegment(index, patch) {
    const next = segments.map((s, i) => (i === index ? { ...s, ...patch } : s));
    onChange(next);
  }

  function addSegment() {
    const last = segments[segments.length - 1];
    const from = last ? last.to : 0;
    onChange([
      ...segments,
      { from, to: from + 10, points: Math.max(1, (last?.points || 5) - 1), color: "#8A63FF" },
    ]);
  }

  function removeSegment(index) {
    if (segments.length <= 1) return;
    onChange(segments.filter((_, i) => i !== index));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {segments.map((seg, i) => (
        <div
          key={i}
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr 1fr 60px 32px",
            gap: 8,
            alignItems: "center",
          }}
        >
          <label style={{ fontSize: 12 }} className="muted">
            von (Sek)
            <input
              type="number"
              min={0}
              value={seg.from}
              onChange={(e) => updateSegment(i, { from: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
          </label>
          <label style={{ fontSize: 12 }} className="muted">
            bis (Sek)
            <input
              type="number"
              min={0}
              value={seg.to}
              onChange={(e) => updateSegment(i, { to: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
          </label>
          <label style={{ fontSize: 12 }} className="muted">
            Punkte
            <input
              type="number"
              value={seg.points}
              onChange={(e) => updateSegment(i, { points: Number(e.target.value) })}
              style={{ width: "100%" }}
            />
          </label>
          <label style={{ fontSize: 12 }} className="muted">
            Farbe
            <input
              type="color"
              value={seg.color}
              disabled={i === 0}
              title={i === 0 ? "Erstes Segment ist immer Gold" : "Farbe wählen"}
              onChange={(e) => updateSegment(i, { color: e.target.value })}
              style={{ width: "100%", padding: 2, height: 34 }}
            />
          </label>
          <button
            className="btn danger"
            style={{ padding: "6px 0", fontSize: 12, borderRadius: 8 }}
            onClick={() => removeSegment(i)}
            disabled={segments.length <= 1}
          >
            ✕
          </button>
        </div>
      ))}
      <button className="btn secondary" onClick={addSegment} style={{ alignSelf: "flex-start" }}>
        + Segment hinzufügen
      </button>
    </div>
  );
}
