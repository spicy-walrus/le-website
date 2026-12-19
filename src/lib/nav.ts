import type { IconName } from "./icons";

export type Theme = "home" | "qa" | "existence" | "tirade" | "about";
export type Dest = Theme;

export const NAV: { dest: Dest; label: string; short: string; href: string; icon: IconName }[] = [
  { dest: "home", label: "Home", short: "home", href: "/", icon: "home" },
  { dest: "qa", label: "QA", short: "qa", href: "/qa/", icon: "terminal" },
  { dest: "existence", label: "Existence", short: "existence", href: "/existence/", icon: "compass" },
  { dest: "tirade", label: "Titillating tirades", short: "tirades", href: "/tirades/", icon: "megaphone" },
  { dest: "about", label: "About", short: "about", href: "/about/", icon: "person" },
];

/** Tab colour per destination, picked to read well on each page's background. */
export const TAB_COLORS: Record<Theme, Record<Dest, string>> = {
  home: { home: "#7aa2f7", qa: "#9ece6a", existence: "#ff9e64", tirade: "#bb9af7", about: "#7dcfff" },
  qa: { home: "#8ab4ff", qa: "#b6f35c", existence: "#ffa657", tirade: "#d2a8ff", about: "#8ab4ff" },
  existence: { home: "#ffb347", qa: "#13a89e", existence: "#ff7a6b", tirade: "#c9a0ee", about: "#ffb347" },
  tirade: { home: "#c7cdd8", qa: "#c7cdd8", existence: "#c7cdd8", tirade: "#c7cdd8", about: "#c7cdd8" },
  about: { home: "#ffc078", qa: "#7ee8c7", existence: "#ff8a5b", tirade: "#c9a7ff", about: "#ffe066" },
};
