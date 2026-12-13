import type { Config } from "tailwindcss";
export default {
  darkMode: "class",
  content: ["./app/**/*.{tsx,ts}", "./components/**/*.{tsx,ts}"],
  theme: { extend: {
    colors: { ink:"#172D60", muted:"#4B586F", brand:"#2D4AAE", "brand-dark":"#172D60", lavender:"#E9EEFE", lime:"#E6EBD8", paper:"#F8F6EF", line:"#D7D5C7", danger:"#A51D2D",
      "mu-blue": "#456FF6", "mu-yellow": "#F9D82F",
      kuttanad: { backwater: "#103C24", paddy: "#34783E", forest: "#103C24", brown: "#73482C", sunset: "#ED831E", boat: "#C65B2D" } },
    fontFamily: { sans:["Inter","system-ui","sans-serif"] },
    fontSize: { display:["clamp(2.5rem, 7vw, 5rem)",{lineHeight:"1",letterSpacing:"-0.065em"}], heading:["clamp(1.85rem, 4vw, 3.25rem)",{lineHeight:"1.05",letterSpacing:"-0.045em"}] },
    borderRadius: { panel:"1.25rem", pill:"999px" },
    spacing: { section:"clamp(2.75rem, 7vw, 6rem)" },
  } },
  plugins: [],
} satisfies Config;
