// lib/webrtc.js
"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { db } from "./firebase";
import { ref, onValue, update, push, onChildAdded } from "firebase/database";

const ICE_SERVERS = [
  { urls: "stun:stun.l.google.com:19302" },
  { urls: "stun:stun1.l.google.com:19302" },
];

function linkKey(a, b) {
  return [a, b].sort().join("__");
}

// Baut ein Mesh aus WebRTC-Verbindungen zwischen localId und allen remoteIds auf.
// sendVideo=true  -> eigene Kamera/Mikro wird geholt und an alle gesendet (Spieler-Ansicht)
// sendVideo=false -> nur empfangen, nichts senden (z.B. OBS-Webcam-Browserquelle)
export function useWebRTCMesh({ roomId, localId, remoteIds, sendVideo }) {
  const [localStream, setLocalStream] = useState(null);
  const [remoteStreams, setRemoteStreams] = useState({});
  const peersRef = useRef({});
  const unsubsRef = useRef([]);

  useEffect(() => {
    if (!sendVideo) return;
    let stream;
    navigator.mediaDevices
      .getUserMedia({ video: true, audio: true })
      .then((s) => {
        stream = s;
        setLocalStream(s);
      })
      .catch((err) => console.error("Kamera/Mikro-Zugriff fehlgeschlagen:", err));
    return () => {
      if (stream) stream.getTracks().forEach((t) => t.stop());
    };
  }, [sendVideo]);

  const connectTo = useCallback(
    (remoteId) => {
      if (!roomId || !localId || peersRef.current[remoteId]) return;
      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      peersRef.current[remoteId] = pc;

      if (sendVideo && localStream) {
        localStream.getTracks().forEach((track) => pc.addTrack(track, localStream));
      }

      pc.ontrack = (event) => {
        setRemoteStreams((prev) => ({ ...prev, [remoteId]: event.streams[0] }));
      };

      const key = linkKey(localId, remoteId);
      const candPathMine = `rooms/${roomId}/signaling/${key}/candidates/${localId}`;
      const candPathTheirs = `rooms/${roomId}/signaling/${key}/candidates/${remoteId}`;
      const linkRef = ref(db, `rooms/${roomId}/signaling/${key}`);

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          push(ref(db, candPathMine), event.candidate.toJSON());
        }
      };

      const initiator = localId < remoteId;

      if (initiator) {
        pc.createOffer()
          .then((offer) => pc.setLocalDescription(offer).then(() => offer))
          .then((offer) => update(linkRef, { offer, offerFrom: localId }));
      }

      const unsubLink = onValue(linkRef, async (snap) => {
        const data = snap.val();
        if (!data) return;

        if (!initiator && data.offer && data.offerFrom === remoteId && !pc.currentRemoteDescription) {
          await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
          const answer = await pc.createAnswer();
          await pc.setLocalDescription(answer);
          await update(linkRef, { answer, answerFrom: localId });
        }

        if (initiator && data.answer && data.answerFrom === remoteId && !pc.currentRemoteDescription) {
          await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
        }
      });

      const unsubCand = onChildAdded(ref(db, candPathTheirs), (snap) => {
        const candidate = snap.val();
        if (candidate) {
          pc.addIceCandidate(new RTCIceCandidate(candidate)).catch(() => {});
        }
      });

      unsubsRef.current.push(unsubLink, unsubCand);
    },
    [roomId, localId, localStream, sendVideo]
  );

  useEffect(() => {
    if (!remoteIds || !localId) return;
    if (sendVideo && !localStream) return; // warten bis eigene Kamera bereit ist

    remoteIds.forEach((id) => {
      if (id !== localId) connectTo(id);
    });

    Object.keys(peersRef.current).forEach((id) => {
      if (!remoteIds.includes(id)) {
        peersRef.current[id].close();
        delete peersRef.current[id];
        setRemoteStreams((prev) => {
          const copy = { ...prev };
          delete copy[id];
          return copy;
        });
      }
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [JSON.stringify(remoteIds), localId, localStream, sendVideo]);

  useEffect(() => {
    return () => {
      unsubsRef.current.forEach((u) => u && u());
      Object.values(peersRef.current).forEach((pc) => pc.close());
    };
  }, []);

  return { localStream, remoteStreams };
}
