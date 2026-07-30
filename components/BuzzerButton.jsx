"use client";

import { useEffect, useCallback } from "react";

export default function BuzzerButton({ disabled, onBuzz, label = "BUZZER" }) {
  const handleBuzz = useCallback(() => {
    if (!disabled) onBuzz();
  }, [disabled, onBuzz]);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.code === "Space") {
        e.preventDefault();
        handleBuzz();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [handleBuzz]);

  return (
    <button className="buzzer" onClick={handleBuzz} disabled={disabled}>
      {label}
      <br />
      <span style={{ fontSize: 12, fontWeight: 500 }}>(oder Leertaste)</span>
    </button>
  );
}
