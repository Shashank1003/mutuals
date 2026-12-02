/**
 * The logo from public/mutuals-logo.svg, but in the theme's colors. The image
 * can't use them, so if one changes, update the other.
 */
export function Logo({ className }: { className: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 502 98"
      fill="none"
      strokeWidth="14"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <defs>
        <linearGradient
          id="logo-link"
          x1="133"
          x2="313"
          y1="0"
          y2="0"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0.3" stopColor="var(--pop)" />
          <stop offset="0.7" stopColor="var(--pop-soft)" />
        </linearGradient>
      </defs>
      {/* m, t without its crossbar, a, l and s */}
      <g stroke="var(--foreground)">
        <path d="M7 91V59a24 24 0 0 1 48 0V91M55 59a24 24 0 0 1 48 0V91" />
        <path d="M223 7V75a16 16 0 0 0 16 16" />
        <path d="M396 63a28 28 0 1 1-56 0a28 28 0 1 1 56 0M396 35V91" />
        <path d="M427 7V91" />
        <path d="M494 35H472a14 14 0 0 0 0 28H481a14 14 0 0 1 0 28H458" />
      </g>
      {/* Both "u"s and the crossbar, as one line */}
      <path
        stroke="url(#logo-link)"
        d="M133 35V67a24 24 0 0 0 48 0V45a10 10 0 0 1 10-10H255a10 10 0 0 1 10 10V67a24 24 0 0 0 48 0V35"
      />
    </svg>
  );
}
