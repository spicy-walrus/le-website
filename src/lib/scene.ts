// The About page's 8-bit scene: time-of-day palettes, the rolling hills, and the sky rule.

export const SKIES = ["dawn", "day", "dusk", "night"] as const;
export type Sky = (typeof SKIES)[number];

/**
 * Which sky to show for the visitor's local hour; `?sky=` overrides it.
 * Self-contained on purpose: the page inlines it (via toString) so it runs before the first paint.
 */
export function pickSky(hour: number, override: string | null): string {
  if (override === "dawn" || override === "day" || override === "dusk" || override === "night") return override;
  if (hour >= 5 && hour < 8) return "dawn";
  if (hour >= 8 && hour < 17) return "day";
  if (hour >= 17 && hour < 20) return "dusk";
  return "night";
}

// Ground: a 640px tile of 16px columns, heights in 8px steps — one big hill and a few ripples.
export const TILE = 640;
export const COL = 16;
export const GROUND_H = 120;
export const TERRAIN: number[] = Array.from({ length: TILE / COL }, (_, i) => {
  const t = (i * COL + COL / 2) / TILE;
  const h = 48 + 44 * (0.5 - 0.5 * Math.cos(2 * Math.PI * t)) + 14 * (0.5 - 0.5 * Math.cos(6 * Math.PI * t));
  return Math.round(h / 8) * 8;
});
/** Ground height (px above the scene bottom) at x along the scrolling ground; wraps every tile. */
export const heightAt = (x: number) => TERRAIN[Math.floor((((x % TILE) + TILE) % TILE) / COL)];

interface Palette {
  bands: [string, string, string, string, string, string];
  sun: string;
  far: string;
  mid: string;
  grass: string;
  dirt: string;
  pebble: string;
  stars: number;
  cloud: string;
  wind: string;
}

export const PALETTES: Record<Sky, Palette> = {
  dawn: { bands: ["#2b2a5e", "#5a4a8a", "#a8638f", "#f08a8a", "#ffb38a", "#ffe0a8"], sun: "#fff0b3", far: "#6a5a8e", mid: "#4a3a6e", grass: "#4f8a5a", dirt: "#6b4430", pebble: "#4a2e20", stars: 0.35, cloud: "#ffe3ec", wind: "rgba(255, 244, 230, 0.7)" },
  day: { bands: ["#2f6fb8", "#3f86cc", "#58a0dd", "#79b9e8", "#a3d2f0", "#cfe8f7"], sun: "#fff3a0", far: "#7a9cc0", mid: "#5a7ea8", grass: "#4caf50", dirt: "#7a4a2a", pebble: "#5a3418", stars: 0, cloud: "#ffffff", wind: "rgba(255, 255, 255, 0.85)" },
  dusk: { bands: ["#241734", "#4b2a5e", "#8a3b6b", "#d6546b", "#ff8a5b", "#ffc078"], sun: "#ffe066", far: "#5b3a6e", mid: "#3a2350", grass: "#3d7a6a", dirt: "#5c3a2a", pebble: "#3e2619", stars: 1, cloud: "#ffd6e0", wind: "rgba(255, 233, 199, 0.7)" },
  night: { bands: ["#05040d", "#0b0a1f", "#141233", "#1c1a45", "#26235a", "#332f6e"], sun: "#e8ecff", far: "#1d1b3a", mid: "#12112a", grass: "#2a4a44", dirt: "#2a1d18", pebble: "#1a120e", stars: 1, cloud: "#3a3660", wind: "rgba(200, 210, 255, 0.55)" },
};

const FAR_D = "M0 120V80h40V60h40V40h40V20h40v20h40v30h40V50h40V30h40V10h40v20h40v30h40V40h40v40h40v20h40v20z";
const MID_D = "M0 110V70h20V50h20v20h60V40h10V10h20v30h10v30h60V60h40V30h10V0h10v30h10v30h80V50h30V20h20v30h30v20h80V40h20v30h120v40z";
const uri = (svg: string) => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
const svg = (w: number, h: number, body: string) => `<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' shape-rendering='crispEdges'>${body}</svg>`;

function groundSvg(p: Palette): string {
  const cols = TERRAIN.map((h, i) => {
    const x = i * COL;
    const top = GROUND_H - h;
    const pebble = h > 40 && i % 3 === 0 ? `<rect x='${x + 4}' y='${top + 20}' width='4' height='4' fill='${p.pebble}'/>` : "";
    return `<rect x='${x}' y='${top}' width='${COL}' height='${h}' fill='${p.dirt}'/><rect x='${x}' y='${top}' width='${COL}' height='8' fill='${p.grass}'/>${pebble}`;
  });
  return svg(TILE, GROUND_H, cols.join(""));
}

/** One CSS rule per sky, setting the custom properties the page's styles read. */
export function skyCss(): string {
  return SKIES.map((s) => {
    const p = PALETTES[s];
    const vars = [
      ...p.bands.map((c, i) => `--b${i + 1}:${c}`),
      `--sun:${p.sun}`, `--stars:${p.stars}`, `--cloud:${p.cloud}`, `--wind:${p.wind}`,
      `--far:${uri(svg(640, 120, `<path d='${FAR_D}' fill='${p.far}'/>`))}`,
      `--mid:${uri(svg(640, 110, `<path d='${MID_D}' fill='${p.mid}'/>`))}`,
      `--ground:${uri(groundSvg(p))}`,
    ];
    return `.about-page[data-sky="${s}"]{${vars.join(";")}}`;
  }).join("\n");
}
