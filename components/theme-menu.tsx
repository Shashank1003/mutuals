"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";

import { cn } from "@/lib/cn";
import {
  DEFAULT_THEME,
  getTheme,
  setTheme,
  showSavedTheme,
  subscribeToTheme,
  type Theme,
  THEMES,
} from "@/lib/themes";

/** The order of the menu's sections. */
const MODES: Theme["mode"][] = ["Dark", "Light"];

/** A button that opens a menu of themes. */
export function ThemeMenu() {
  const theme = useSyncExternalStore(
    subscribeToTheme,
    getTheme,
    () => DEFAULT_THEME,
  );
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  // In development, React removes the theme from <html> once, so add it again.
  useLayoutEffect(showSavedTheme, []);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    menuRef.current
      ?.querySelector<HTMLButtonElement>('[aria-checked="true"]')
      ?.focus();

    // Load the images now, so they're ready when a theme is chosen.
    for (const { image } of THEMES) {
      if (image) {
        new Image().src = image;
      }
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [isOpen]);

  function handleBlur(event: FocusEvent) {
    // There's no related target when focus leaves the whole page.
    if (
      event.relatedTarget &&
      !event.currentTarget.contains(event.relatedTarget)
    ) {
      setIsOpen(false);
    }
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape" && isOpen) {
      setIsOpen(false);
      buttonRef.current?.focus();
    }
  }

  function handleButtonKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      setIsOpen(true);
    }
  }

  function handleMenuKeyDown(event: KeyboardEvent) {
    const items = Array.from(
      menuRef.current?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    );
    const index = items.findIndex((item) => item === document.activeElement);
    const targets: Partial<Record<string, number>> = {
      ArrowDown: (index + 1) % items.length,
      ArrowUp: (index - 1 + items.length) % items.length,
      Home: 0,
      End: items.length - 1,
    };
    const target = targets[event.key];

    if (target !== undefined) {
      event.preventDefault();
      items[target].focus();
    }
  }

  function handleSelect(id: string) {
    function update() {
      // Close the menu now, so it isn't in the picture of the new theme.
      flushSync(() => setIsOpen(false));
      buttonRef.current?.focus({ preventScroll: true });

      if (id !== theme) {
        setTheme(id);
      }
    }

    if (id === theme || !buttonRef.current) {
      update();
    } else {
      revealFrom(buttonRef.current, update);
    }
  }

  return (
    // It only listens to what's inside it, so it has no role of its own.
    <div
      ref={containerRef}
      role="presentation"
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      className="relative"
    >
      {/* Like BackButton, the margin lines the icon up with the content. */}
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        onClick={() => setIsOpen(!isOpen)}
        onKeyDown={handleButtonKeyDown}
        className="inline-flex h-11 min-w-11 cursor-pointer items-center justify-center gap-2 rounded-lg text-sm font-semibold text-foreground transition-colors hover:text-primary max-sm:-mr-3"
      >
        <PaletteIcon />
        {/* Phones only have room for the icon. */}
        <span className="max-sm:sr-only">Theme</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={cn(
            "size-4 text-muted-foreground transition-transform duration-300 ease-out motion-reduce:transition-none max-sm:hidden",
            isOpen && "rotate-180",
          )}
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {isOpen && (
        <div
          ref={menuRef}
          role="menu"
          aria-label="Theme"
          tabIndex={-1}
          onKeyDown={handleMenuKeyDown}
          className="absolute top-full right-0 mt-3 max-h-[calc(100dvh-5rem)] w-60 animate-menu-open overflow-y-auto rounded-2xl border bg-popover p-2 text-foreground shadow-panel motion-reduce:animate-none"
        >
          {MODES.map((mode) => (
            // It's one set of choices, so these aren't separate groups for
            // screen readers. Each theme's name includes its mode instead.
            <div
              key={mode}
              role="presentation"
              className="not-first:mt-2 not-first:border-t not-first:pt-2"
            >
              <p
                aria-hidden="true"
                className="flex items-center gap-2 px-3 py-2 text-xs font-medium text-muted-foreground"
              >
                <ModeIcon mode={mode} />
                {mode}
              </p>
              {THEMES.filter((item) => item.mode === mode).map(
                ({ id, name }) => {
                  const isSelected = id === theme;

                  return (
                    <button
                      key={id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={isSelected}
                      // Arrow keys move between themes, and Tab leaves the menu.
                      tabIndex={-1}
                      onClick={() => handleSelect(id)}
                      className={cn(
                        "flex h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left text-sm transition-colors hover:bg-muted focus-visible:-outline-offset-2",
                        isSelected ? "font-semibold" : "font-medium",
                      )}
                    >
                      <ThemePreview id={id} />
                      <span className="flex-1">{name}</span>{" "}
                      <span className="sr-only">{mode}</span>
                      {isSelected && <CheckIcon />}
                    </button>
                  );
                },
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/**
 * Shows the change as a circle that grows from the button. Some browsers can't,
 * and some people turn motion off, so they just see the change.
 */
function revealFrom(button: HTMLElement, update: () => void) {
  const root = document.documentElement;

  /** Colors normally fade, which would make the new theme appear late. */
  function updateWithoutFading() {
    root.dataset.themeChanging = "";
    update();
    // Reading a style makes the browser use the new colors before fades return.
    void getComputedStyle(root).color;
    delete root.dataset.themeChanging;
  }

  if (
    !("startViewTransition" in document) ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    updateWithoutFading();
    return;
  }

  const { left, top, width, height } = button.getBoundingClientRect();
  root.style.setProperty("--reveal-x", `${left + width / 2}px`);
  root.style.setProperty("--reveal-y", `${top + height / 2}px`);

  // If the animation is skipped, such as by another change, the theme still
  // changes. There's nothing to fix, so ignore it.
  document.startViewTransition(updateWithoutFading).ready.catch(() => null);
}

/** The theme's two main colors, on its background. */
function ThemePreview({ id }: Pick<Theme, "id">) {
  return (
    // This sets the theme for what's inside, so it uses that theme's colors.
    <span
      aria-hidden="true"
      data-theme={id}
      className="flex h-7 w-11 shrink-0 items-center justify-center rounded-full border bg-background"
    >
      <span className="size-4 rounded-full bg-pop" />
      <span className="-ml-1 size-4 rounded-full bg-swatch" />
    </span>
  );
}

function ModeIcon({ mode }: Pick<Theme, "mode">) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4"
    >
      {mode === "Dark" ? (
        <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z" />
      ) : (
        <>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </>
      )}
    </svg>
  );
}

function PaletteIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-5 text-primary"
    >
      <path d="M12 3a9 9 0 1 0 0 18c1.2 0 1.8-.8 1.8-1.7 0-1.3-1-1.6-1-2.8 0-1 .8-1.7 1.8-1.7H17a4 4 0 0 0 4-4c0-4.3-4-7.8-9-7.8Z" />
      <path d="M7.5 12h.01M9.5 7.8h.01M14.5 7.8h.01" strokeWidth="2.5" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="size-4 shrink-0 text-primary"
    >
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </svg>
  );
}
