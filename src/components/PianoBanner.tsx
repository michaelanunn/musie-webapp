// Pixel-art piano keyboard that repeats edge to edge. One octave = 7 white keys.
const KEY = 28;
const OCTAVE = KEY * 7;
const HEIGHT = 132;
const BLACK_AFTER = [0, 1, 3, 4, 5]; // black keys sit after C, D, F, G, A

export const PianoBanner = ({ realistic = false }: { realistic?: boolean }) => realistic ? (
  <svg role="img" aria-label="Piano keyboard" width="100%" height="226" className="block h-[170px] w-full sm:h-[226px]">
    <defs>
      <linearGradient id="white-key" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#b5b6b3" />
        <stop offset="0.09" stopColor="#f4f4f0" />
        <stop offset="0.7" stopColor="#f8f8f5" />
        <stop offset="0.94" stopColor="#d6d7d3" />
        <stop offset="1" stopColor="#888a87" />
      </linearGradient>
      <linearGradient id="key-depth" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0.6" stopColor="#000" stopOpacity="0" />
        <stop offset="1" stopColor="#000" stopOpacity="0.23" />
      </linearGradient>
      <linearGradient id="black-key" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#131413" />
        <stop offset="0.12" stopColor="#30312f" />
        <stop offset="0.9" stopColor="#1a1b19" />
        <stop offset="1" stopColor="#080908" />
      </linearGradient>
      <pattern id="realistic-piano-octave" width="385" height="226" patternUnits="userSpaceOnUse">
        <rect width="385" height="226" fill="#111210" />
        {Array.from({ length: 7 }).map((_, i) => (
          <g key={i} transform={`translate(${i * 55} 2)`}>
            <rect x="1" width="53" height="222" fill="url(#white-key)" />
            <rect x="1" width="53" height="222" fill="url(#key-depth)" />
            <path d="M2 218H52V223H2Z" fill="#999b96" fillOpacity="0.5" />
            <path d="M3 3V217" stroke="#fff" strokeOpacity="0.55" />
          </g>
        ))}
        {BLACK_AFTER.map((i) => (
          <g key={i} transform={`translate(${(i + 1) * 55 - 19} 2)`}>
            <rect x="2" y="4" width="39" height="140" rx="2" fill="#000" fillOpacity="0.25" />
            <rect width="38" height="136" rx="1" fill="url(#black-key)" />
            <path d="M4 6V79" stroke="#fff" strokeOpacity="0.06" strokeWidth="2" />
            <rect x="1" y="123" width="36" height="9" fill="#080908" />
            <path d="M2 132H36" stroke="#62645d" strokeOpacity="0.6" />
            <path d="M3 137H35" stroke="#000" strokeWidth="3" />
          </g>
        ))}
      </pattern>
    </defs>
    <rect width="100%" height="100%" fill="url(#realistic-piano-octave)" />
  </svg>
) : (
  <svg
    role="img"
    aria-label="Piano keyboard"
    width="100%"
    height={HEIGHT}
    shapeRendering="crispEdges"
    className="block"
  >
    <defs>
      <pattern id="piano-octave" width={OCTAVE} height={HEIGHT} patternUnits="userSpaceOnUse">
        {/* piano body and felt strip */}
        <rect width={OCTAVE} height={HEIGHT} fill="hsl(var(--primary-foreground))" />
        <rect y={12} width={OCTAVE} height={4} fill="hsl(var(--accent))" />
        {Array.from({ length: 7 }).map((_, i) => (
          <g key={i} transform={`translate(${i * KEY} 16)`}>
            <rect x={1} width={KEY - 2} height={108} fill="hsl(var(--foreground))" />
            {/* stepped pixel shading on the right edge and front lip */}
            <rect x={KEY - 5} width={4} height={100} fill="hsl(var(--muted-foreground))" />
            <rect x={1} y={100} width={KEY - 2} height={4} fill="hsl(var(--border))" />
            <rect x={1} y={104} width={KEY - 2} height={4} fill="hsl(var(--muted-foreground))" />
            <rect x={1} y={104} width={4} height={4} fill="hsl(var(--primary-foreground))" />
            <rect x={KEY - 5} y={104} width={4} height={4} fill="hsl(var(--primary-foreground))" />
          </g>
        ))}
        {BLACK_AFTER.map((i) => (
          <g key={i} transform={`translate(${(i + 1) * KEY - 8} 16)`}>
            <rect width={16} height={68} fill="hsl(var(--primary-foreground))" />
            {/* glossy highlight and raised front edge */}
            <rect x={4} y={4} width={4} height={48} fill="hsl(var(--muted-foreground))" />
            <rect x={4} y={56} width={8} height={4} fill="hsl(var(--muted-foreground))" />
            <rect x={-4} y={0} width={4} height={64} fill="hsl(var(--border))" />
          </g>
        ))}
      </pattern>
    </defs>
    <rect width="100%" height={HEIGHT} fill="url(#piano-octave)" />
  </svg>
);
