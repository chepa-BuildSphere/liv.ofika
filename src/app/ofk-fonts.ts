import { Geist, Instrument_Serif } from "next/font/google";

// Polices du style minimaliste (accueil, inscription). Appliquer `ofkFontVars` sur le conteneur `.ofk-min`.
const geist = Geist({ subsets: ["latin"], variable: "--font-ofk-sans" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-ofk-serif",
});

export const ofkFontVars = `${geist.variable} ${instrumentSerif.variable}`;
