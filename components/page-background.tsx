"use client";

import { useLayoutEffect, useRef } from "react";

import { cn } from "@/lib/cn";

interface PageBackgroundProps {
  /** Makes text easier to read, by calming the background behind it. */
  isCalm?: boolean;
  className: string;
}

/**
 * The theme's background, which stays still while the page scrolls. Each theme
 * styles these layers in styles/backgrounds.css. PageShell shows them behind the
 * page. PageNav draws them again behind its row, so the row blends in. Both must
 * be calm and start at the top of the screen, or they won't match.
 */
export function PageBackground({
  isCalm = false,
  className,
}: PageBackgroundProps) {
  const ref = useRef<HTMLDivElement>(null);

  /**
   * Gives every copy's animations the same start time. This way, they always
   * match each other, and don't jump when another page opens.
   */
  function syncAnimations() {
    ref.current?.getAnimations?.({ subtree: true }).forEach((animation) => {
      animation.startTime = 0;
    });
  }

  useLayoutEffect(syncAnimations, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-background={isCalm ? "calm" : "full"}
      // Changing the theme starts different animations.
      onAnimationStart={syncAnimations}
      className={cn(
        "pointer-events-none inset-x-0 h-lvh overflow-clip",
        className,
      )}
    >
      <div data-layer="back" />
      <div data-layer="drift-1" />
      <div data-layer="drift-2" />
      <div data-layer="front" />
    </div>
  );
}
