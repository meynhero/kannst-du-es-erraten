import "../styles/globals.css";

export const metadata = {
  title: "KANNST DU ES ERRATEN",
  description: "Die Buzzer-Gameshow",
};

export default function RootLayout({ children }) {
  return (
    <html lang="de">
      <body>{children}</body>
    </html>
  );
}
