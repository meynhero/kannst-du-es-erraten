# KANNST DU ES ERRATEN – Setup-Anleitung

Diese Anleitung führt dich Schritt für Schritt durchs Einrichten, auch ganz ohne
Programmierkenntnisse. Du brauchst am Ende 3 kostenlose Accounts: **GitHub**,
**Firebase** und **Vercel**.

---

## Schritt 1 – Firebase-Projekt anlegen (Datenbank + Video-Speicher)

1. Gehe zu https://console.firebase.google.com und logge dich mit einem
   Google-Konto ein.
2. Klicke auf **"Projekt hinzufügen"**, gib einen Namen ein (z. B.
   `kannst-du-es-erraten`), Google Analytics kannst du deaktivieren.
3. Im Projekt links im Menü **"Build" -> "Realtime Database"** öffnen ->
   **"Datenbank erstellen"** -> Standort egal (z. B. `europe-west1`) ->
   **"Im Testmodus starten"**.
4. Danach oben im Reiter **"Regeln"** den Inhalt durch Folgendes ersetzen und
   auf **"Veröffentlichen"** klicken:

   ```json
   {
     "rules": {
       "rooms": {
         "$roomId": {
           ".read": true,
           ".write": true
         }
       }
     }
   }
   ```

   ⚠️ Hinweis: Damit kann theoretisch jeder, der deine Projekt-URL kennt,
   Räume lesen/schreiben. Für ein privates Spiel mit Freunden ist das okay
   (niemand kennt zufällig deinen Raum-Code), für einen öffentlichen Einsatz
   müsste man echte Zugriffsregeln/Login ergänzen.

5. Links im Menü **"Build" -> "Storage"** öffnen -> **"Los geht's"** ->
   Testmodus -> gleicher Standort wie oben.
6. Im Reiter **"Rules"** von Storage Folgendes eintragen und veröffentlichen:

   ```
   rules_version = '2';
   service firebase.storage {
     match /b/{bucket}/o {
       match /rooms/{roomId}/{allPaths=**} {
         allow read, write: if true;
       }
     }
   }
   ```

7. Zurück zur Projekt-Übersicht (Zahnrad oben links -> "Projekteinstellungen").
   Unter **"Meine Apps"** auf das **Web-Symbol (`</>`)** klicken, App
   registrieren (Name egal, Hosting NICHT ankreuzen).
8. Du bekommst jetzt einen Code-Block mit `firebaseConfig = {...}`. Diese
   Werte brauchst du gleich für Vercel (Schritt 3).

---

## Schritt 2 – Projekt auf GitHub hochladen

1. Account auf https://github.com erstellen (falls noch nicht vorhanden).
2. Rechts oben auf **"+"** -> **"New repository"**. Name z. B.
   `kannst-du-es-erraten`, auf **"Create repository"** klicken.
3. Auf der neuen, leeren Repo-Seite auf **"uploading an existing file"**
   klicken.
4. Ziehe **alle Dateien und Ordner aus diesem ZIP** (entpackt!) per Drag&Drop
   in das Upload-Feld. Wichtig: den `.env.local.example` NICHT als echte
   `.env.local` hochladen – Umgebungsvariablen kommen gleich direkt in
   Vercel rein, nicht ins Repository.
5. Unten auf **"Commit changes"** klicken.

---

## Schritt 3 – Auf Vercel veröffentlichen (kostenloses Hosting)

1. Auf https://vercel.com mit deinem GitHub-Account einloggen.
2. **"Add New..." -> "Project"** -> dein gerade erstelltes Repository
   auswählen -> **"Import"**.
3. Bei **"Environment Variables"** die 7 Werte aus deiner
   `firebaseConfig` (Schritt 1.8) eintragen, mit genau diesen Namen:

   | Name | Wert aus firebaseConfig |
   |---|---|
   | `NEXT_PUBLIC_FIREBASE_API_KEY` | `apiKey` |
   | `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN` | `authDomain` |
   | `NEXT_PUBLIC_FIREBASE_DATABASE_URL` | `databaseURL` |
   | `NEXT_PUBLIC_FIREBASE_PROJECT_ID` | `projectId` |
   | `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET` | `storageBucket` |
   | `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID` | `messagingSenderId` |
   | `NEXT_PUBLIC_FIREBASE_APP_ID` | `appId` |

4. Auf **"Deploy"** klicken. Nach 1-2 Minuten bekommst du eine Live-URL wie
   `https://kannst-du-es-erraten.vercel.app`.

---

## Schritt 4 – Eigenes Logo einbinden (optional)

Lege deine Logo-Datei als `logo.png` in den Ordner `public/` (im GitHub-Repo
hochladen unter `public/logo.png`), und ersetze in `app/page.js` den
Platzhalter-Block:

```jsx
<div className="logo-placeholder" style={{ width: 96, height: 96 }}>
  LOGO
</div>
```

durch:

```jsx
<img src="/logo.png" style={{ width: 96, height: 96, borderRadius: 20 }} />
```

---

## Schritt 5 – Spielen

1. Öffne deine Vercel-URL. Als Admin auf **"Neuen Raum erstellen"** klicken
   -> du landest im Admin-Dashboard mit einem 6-stelligen Raum-Code.
2. Lade Videos hoch, trage die Lösung ein und stelle die Punkte-Zeitleiste
   ein (von-bis in Sekunden, Punkte, Farbe – das erste Segment ist immer
   Gold).
3. Schicke den Raum-Code an deine Spieler. Sie öffnen dieselbe Vercel-URL,
   geben den Code ein, tragen ihren Namen ein und erlauben Kamera/Mikrofon.
4. Wähle im Dashboard ein Video aus und klicke **"Abspielen"**.

---

## Schritt 6 – OBS einrichten

Im Admin-Dashboard rechts unter **"OBS-Browserquellen"** findest du für
jede Ansicht einen **"Kopieren"**-Button. Füge sie in OBS so ein:

1. In OBS: **"+"** unter Quellen -> **"Browser"** -> neue Quelle anlegen.
2. URL einfügen, empfohlene Breite/Höhe:
   - **Punkte pro Spieler**: 300 × 90 (6× anlegen, eine pro Spieler)
   - **Rahmen pro Spieler**: genauso groß wie deine Webcam-Kachel für den
     jeweiligen Spieler, direkt darüber platzieren (6× anlegen)
   - **Video/Ton/Punkte-Leiste**: 1280 × 760 (oder größer)
   - **Webcam-Grid**: Vollbild, z. B. 1920 × 1080
3. **Ganz wichtig für Transparenz:** Bei jeder Browserquelle unter den
   erweiterten Einstellungen die Option **"Seite mit Alpha-Kanal
   wiedergeben (transparent), falls verfügbar"** aktivieren. Ohne diesen
   Haken zeigt OBS einen schwarzen statt eines transparenten Hintergrunds.
4. Häkchen bei **"Shutdown-Quelle, wenn nicht sichtbar"** entfernen, damit
   die Verbindung zur Datenbank/Webcams nicht ständig neu aufgebaut wird.

---

## Bekannte Grenzen dieser ersten Version

- **Keine Zugriffskontrolle außer dem Raum-Code** – reicht für ein privates
  Spiel mit Freunden, ist aber kein "echter" Login.
- **WebRTC ohne TURN-Server**: Die Webcams laufen direkt zwischen den
  Browsern (P2P). In den allermeisten Heimnetzwerken funktioniert das
  einwandfrei. Bei sehr restriktiven Firmennetzwerken/VPNs kann es
  vorkommen, dass sich eine Kamera nicht verbindet. Falls das öfter
  passiert, kann man kostenlos einen TURN-Server (z. B. über
  metered.ca/stun-turn) ergänzen – sag Bescheid, dann bauen wir das nach.
- **Firebase-Gratis-Tarif (Spark)**: reicht locker für privaten Gebrauch
  (1 GB Datenbank, 10 GB Downstream/Monat, 5 GB Storage). Bei sehr vielen
  langen Videos ggf. Speicher im Auge behalten.
- Dies ist ein funktionierendes Grundgerüst – bei Bedarf gerne einzelne
  Teile (Design-Feinschliff, Sound-Effekte bei Richtig/Falsch, Countdown
  etc.) in weiteren Schritten ergänzen.

---

## Lokal testen (optional, für Fortgeschrittene)

```bash
npm install
# .env.local.example zu .env.local kopieren und Werte eintragen
npm run dev
```
