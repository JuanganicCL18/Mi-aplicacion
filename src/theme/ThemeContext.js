import { createContext, useContext } from "react";
import { COLORS as LIGHT_COLORS } from "./colors";
import { createAppStyles } from "./styles";

const DARK_COLORS = {
  ...LIGHT_COLORS,
  bg: "#101010",
  white: "#191919",
  onDark: "#F4F4F4",
  ink: "#F4F4F4",
  muted: "#A3A3A3",
  line: "#2B2B2B",
  purple: "#B8A7FF",
  purpleStrong: "#7458D6",
  lilac: "#242229",
  pale: "#202020",
  green: "#1B2920",
  greenInk: "#9BD6AD",
  coral: "#2A211F",
  blue: "#1D2530",
  dark: "#151515",
  yellow: "#30291C",
  yellowAccent: "#E6C96F",
  isDark: true,
  overlay: "rgba(255,255,255,.06)",
  hero: "#211F27",
  heroGlow: "#2C2837",
  soft: "#242424",
  warm: "#29231C",
  warmSoft: "#393024",
  divider: "rgba(255,255,255,.12)",
};

const ThemeContext = createContext(null);

export function ThemeProvider({ mode, setMode, children }) {
  const colors = mode === "dark" ? DARK_COLORS : LIGHT_COLORS;
  return (
    <ThemeContext.Provider
      value={{ mode, setMode, COLORS: colors, styles: createAppStyles(colors) }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error("useTheme debe usarse dentro de ThemeProvider.");
  return theme;
}
