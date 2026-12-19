// Stroke icons as SVG path data (24×24), shared by Icon.astro and the Svelte islands.
export const ICONS = {
  arrow: ["M5 12h14", "M13 6l6 6-6 6"],
  back: ["M19 12H5", "M11 6l-6 6 6 6"],
  external: ["M7 17L17 7", "M9 7h8v8"],
  code: ["M8 7l-5 5 5 5", "M16 7l5 5-5 5"],
  rss: ["M5 11a8 8 0 0 1 8 8", "M5 5a14 14 0 0 1 14 14", "M6 18.5a.5.5 0 1 0 0-1 .5.5 0 0 0 0 1z"],
  search: ["M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z", "M20 20l-3.5-3.5"],
  clock: ["M12 4a8 8 0 1 0 0 16 8 8 0 0 0 0-16z", "M12 8v4l3 2"],
  tile: ["M6 6h12v12H6z"],
  home: ["M4 11l8-7 8 7", "M6 10v10h12V10", "M10 20v-6h4v6"],
  terminal: ["M4 6l6 6-6 6", "M12 18h8"],
  compass: ["M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18z", "M15.5 8.5l-2 5-5 2 2-5z"],
  megaphone: ["M3 10v4h3l7 5V5l-7 5H3z", "M17 9a4 4 0 0 1 0 6"],
  person: ["M12 4a4 4 0 1 0 0 8 4 4 0 0 0 0-8z", "M4 20c1.5-4 4.5-6 8-6s6.5 2 8 6"],
} as const;

export type IconName = keyof typeof ICONS;
