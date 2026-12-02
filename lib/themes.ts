/*
 * The themes people can choose from. Their colors are in styles/theme.css, and
 * their backgrounds are in styles/backgrounds.css. The choice is only saved in
 * this browser.
 */

export interface Theme {
  /** Matches `data-theme` in the styles. It's also what's saved. */
  id: string;
  name: string;
  /** Its section in the theme menu. Matches `color-scheme` in styles/theme.css. */
  mode: "Dark" | "Light";
  /** Colors the browser's own bars. Matches the theme's --background. */
  browserColor: string;
  /** The background's image, if it has one. */
  image?: string;
}

/** The first one is the default. */
export const THEMES: Theme[] = [
  {
    id: "coral",
    name: "Coral",
    mode: "Dark",
    browserColor: "#100a0d",
  },
  {
    id: "aurora",
    name: "Aurora",
    mode: "Dark",
    browserColor: "#030a16",
    image: "/backgrounds/aurora.webp",
  },
  {
    id: "pearl",
    name: "Pearl",
    mode: "Light",
    browserColor: "#faf8fd",
    image: "/backgrounds/pearl.webp",
  },
  {
    id: "volt",
    name: "Volt",
    mode: "Dark",
    browserColor: "#000000",
  },
  {
    id: "dusk",
    name: "Dusk",
    mode: "Dark",
    browserColor: "#28282d",
    image: "/backgrounds/dunes.svg",
  },
  {
    id: "grove",
    name: "Grove",
    mode: "Light",
    browserColor: "#f1ece1",
    image: "/backgrounds/sprig.svg",
  },
  {
    id: "tide",
    name: "Tide",
    mode: "Light",
    browserColor: "#ece4ce",
  },
];

export const DEFAULT_THEME = THEMES[0].id;

const STORAGE_KEY = "theme";

const listeners = new Set<() => void>();

/** The theme that's showing. */
export function getTheme() {
  return document.documentElement.dataset.theme ?? DEFAULT_THEME;
}

/** Calls `listener` when the theme changes, including in another tab. */
export function subscribeToTheme(listener: () => void) {
  function handleStorage(event: StorageEvent) {
    // The key is null when all of the site's data is cleared.
    if (event.key === STORAGE_KEY || event.key === null) {
      showSavedTheme();
    }
  }

  listeners.add(listener);
  window.addEventListener("storage", handleStorage);

  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

/** Shows a theme, and remembers it for next time. */
export function setTheme(id: string) {
  try {
    localStorage.setItem(STORAGE_KEY, id);
  } catch {
    // Storage is blocked, so the theme lasts until the page is refreshed.
  }

  showTheme(id);
}

/** Does nothing if storage is blocked, so the current theme stays. */
export function showSavedTheme() {
  try {
    showTheme(localStorage.getItem(STORAGE_KEY));
  } catch {
    // Keep the current theme.
  }
}

function showTheme(id: string | null) {
  applyTheme(THEMES, id);
  listeners.forEach((listener) => listener());
}

/**
 * THEME_SCRIPT includes this function's code, so it can only use its parameters
 * and what's built into browsers. Unknown themes become the default.
 */
function applyTheme(
  themes: Pick<Theme, "id" | "browserColor">[],
  id: string | null,
) {
  const theme = themes.find((item) => item.id === id) ?? themes[0];
  document.documentElement.dataset.theme = theme.id;

  let meta = document.querySelector<HTMLMetaElement>(
    'meta[name="theme-color"]',
  );

  if (!meta) {
    meta = document.createElement("meta");
    meta.name = "theme-color";
    document.head.append(meta);
  }

  meta.content = theme.browserColor;
}

/** Runs before the page is first shown, so the wrong theme never flashes. */
export const THEME_SCRIPT = `{const apply=${applyTheme.toString()};const themes=${JSON.stringify(
  THEMES.map(({ id, browserColor }) => ({ id, browserColor })),
)};let id=null;try{id=localStorage.getItem(${JSON.stringify(STORAGE_KEY)})}catch{}apply(themes,id)}`;
