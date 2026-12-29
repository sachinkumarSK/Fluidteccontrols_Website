/** The vertical red sweep of the F, T and C beside it (.text-gradient-red in globals.css). */
const RED_STOPS = [
  ["0%", "#ffd9cf"],
  ["22%", "#ff7a5c"],
  ["50%", "#f2281e"],
  ["78%", "#b90e14"],
  ["100%", "#7d070c"],
] as const;

/**
 * Each line's size and offset are set from the measured width of the letters
 * in Geist Black, so "25+" and "YEARS" both fill the 400-unit width exactly.
 * `top` and `baseline` are where the letters start and end.
 */
const LINES = [
  { text: "25+", size: 213, x: -10.5, top: 3, baseline: 158 },
  { text: "YEARS", size: 117, x: 2.5, top: 182, baseline: 267 },
];

/** "25+ YEARS" as one solid block of letters, in the hero's font and red. */
export function YearsEmblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 400 272" role="img" aria-label="25+ years" className={className} overflow="visible">
      <defs>
        {LINES.map((line, i) => (
          <linearGradient
            key={line.text}
            id={`years-red-${i}`}
            gradientUnits="userSpaceOnUse"
            x1="0"
            x2="0"
            y1={line.top}
            y2={line.baseline}
          >
            {RED_STOPS.map(([offset, color]) => (
              <stop key={offset} offset={offset} stopColor={color} />
            ))}
          </linearGradient>
        ))}
      </defs>
      {LINES.map((line, i) => (
        <text
          key={line.text}
          x={line.x}
          y={line.baseline}
          fontSize={line.size}
          fontWeight={900}
          fill={`url(#years-red-${i})`}
          className="font-sans"
        >
          {line.text}
        </text>
      ))}
    </svg>
  );
}
