import type { SVGProps } from "react";

/** Violin and bow, drawn to match the lucide icons beside it. */
export const ViolinIcon = (props: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
    <g transform="rotate(35 10 13)">
      <path d="M10 8.500c-2.700 0-4.200 1.300-4.200 3.100 0 1.500 1.300 1.800 1.300 3S4.800 16.600 4.800 19c0 2.500 2.300 3.800 5.200 3.800s5.200-1.300 5.200-3.800c0-2.400-2.300-3.200-2.300-4.400s1.300-1.500 1.300-3C14.200 9.800 12.700 8.500 10 8.500Z" />
      <path d="M10 13V.500M8 2h4M8.700 18.500h2.600" />
    </g>
    <path d="M22 9.500 14.500 22.500" strokeWidth={1.500} />
  </svg>
);
