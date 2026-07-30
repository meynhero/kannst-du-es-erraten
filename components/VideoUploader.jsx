"use client";

import { useState } from "react";
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import app from "../lib/firebase";

// Lädt eine Videodatei zu Firebase Storage hoch und liefert die fertige URL zurück.
export default function VideoUploader({ roomId, onUploaded }) {
  const [progress, setProgress] = useState(0);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  function handleFile(e) {
    const file = e.target.files[0];
    if (!file) return;
    setError("");
    setUploading(true);
    setProgress(0);

    const storage = getStorage(app);
    const path = `rooms/${roomId}/videos/${Date.now()}_${file.name}`;
    const storageRef = ref(storage, path);
    const task = uploadBytesResumable(storageRef, file);

    task.on(
      "state_changed",
      (snap) => {
        setProgress(Math.round((snap.bytesTransferred / snap.totalBytes) * 100));
      },
      (err) => {
        console.error(err);
        setError("Upload fehlgeschlagen: " + err.message);
        setUploading(false);
      },
      async () => {
        const url = await getDownloadURL(task.snapshot.ref);
        setUploading(false);
        onUploaded({ url, title: file.name });
      }
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
      <input type="file" accept="video/*" onChange={handleFile} disabled={uploading} />
      {uploading && <div className="muted">Upload läuft… {progress}%</div>}
      {error && <div style={{ color: "var(--red)" }}>{error}</div>}
    </div>
  );
}
