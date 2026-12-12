import type { Config } from "tailwindcss";
export default {
  darkMode: "class",
  content: ["./app/**/*.{tsx,ts}", "./components/**/*.{tsx,ts}"],
  theme: { extend: {
    colors: { ink:"#161832", muted:"#50516a", brand:"#5031b8", "brand-dark":"#3c228f", lavender:"#f0ecff", lime:"#ddfa87", paper:"#fbfaf7", line:"#dedbea", danger:"#a51d2d",
      kuttanad: { backwater: "#27665f", paddy: "#46663e", brown: "#68402d", sunset: "#efbe65", boat: "#a8392e" } },
    fontFamily: { sans:["Inter","system-ui","sans-serif"] },
    fontSize: { display:["clamp(2.5rem, 7vw, 5rem)",{lineHeight:"1",letterSpacing:"-0.065em"}], heading:["clamp(1.85rem, 4vw, 3.25rem)",{lineHeight:"1.05",letterSpacing:"-0.045em"}] },
    borderRadius: { panel:"1.25rem", pill:"999px" },
    spacing: { section:"clamp(2.75rem, 7vw, 6rem)" },
  } },
  plugins: [],
} satisfies Config;
