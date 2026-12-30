import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { coverFont, coverTitle } from "@/lib/covers";

interface BookCoverProps { to: string; label: string; title: string; index: number; color: string; children: ReactNode }

/** A book on the shelf: a huge title that fills the cover, with `children` along the bottom. */
export const BookCover = ({ to, label, title, index, color, children }: BookCoverProps) => {
  const font = coverFont(title, index);
  const { lines, stretch } = coverTitle(title, font.advance);
  return (
    <article className={`relative aspect-[2/3] min-w-0 overflow-hidden rounded-sm shadow-medium transition-transform [container-type:inline-size] hover:-translate-y-1 ${color}`}>
      <Link to={to} aria-label={label}
        className="absolute inset-0 rounded-sm focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-current">
        <span aria-hidden="true" className="absolute inset-y-0 left-0 w-[6cqw] border-r border-background bg-current opacity-10" />
      </Link>
      <div className="pointer-events-none absolute inset-0 flex flex-col justify-between pb-[5cqw] pl-[11cqw] pr-[5cqw] pt-[8cqw]">
        <h2 className={`font-normal uppercase tracking-normal ${font.className}`}>
          {lines.map((line, i) => (
            <span key={i} className="block" style={{ height: `${line.size * stretch}cqw` }}>
              <span className="block origin-top whitespace-nowrap leading-none" style={{ fontSize: `${line.size}cqw`, transform: `scaleY(${stretch})` }}>{line.text} </span>
            </span>
          ))}
        </h2>
        <div className="flex min-h-11 items-center gap-1">{children}</div>
      </div>
    </article>
  );
};
