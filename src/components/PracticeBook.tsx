import { useMemo, useState, type FormEvent, type ReactNode } from "react";
import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "./ui/button";
import { usePracticeLogs, useSavePractice } from "@/hooks/use-activity";
import { practiceBookSpreads, type BookDay } from "@/lib/journal";
import type { Tables } from "@/integrations/supabase/types";

type PracticeLog = Tables<"practice_logs">;
type Turn = { direction: "next" | "previous"; target: number } | null;

interface BookPageProps {
  day: BookDay<PracticeLog>;
  side: "left" | "right";
  turning: "next" | "previous" | null;
  onTurnEnd: () => void;
  children?: ReactNode;
}

const BookPage = ({ day, side, turning, onTurnEnd, children }: BookPageProps) => {
  const turnClass = turning === "next" ? "practice-page-turn-next" : turning === "previous" ? "practice-page-turn-previous" : "";
  return (
    <section
      aria-label={`Journal page for ${day.label}`}
      className={`practice-page h-[560px] min-w-0 overflow-y-auto bg-cover-cream px-3 py-4 text-xs text-cover-cream-ink sm:px-7 sm:py-7 sm:text-sm ${side === "left" ? "rounded-l-sm border-r border-cover-cream-ink/20" : "rounded-r-sm"} ${turnClass}`}
      onAnimationEnd={event => { if (event.target === event.currentTarget) onTurnEnd(); }}
    >
      <div className="flex flex-wrap items-baseline justify-between gap-1 border-b border-cover-cream-ink/20 pb-3">
        <h2 className="text-sm font-semibold tracking-tight sm:text-xl">{day.label}</h2>
        {day.isToday && <span className="hidden text-xs font-medium sm:inline">Today</span>}
      </div>
      {children}
      <div className="mt-5 space-y-4">
        {day.logs.length === 0 && !day.isToday && <p className="text-cover-cream-ink/60">No practice logged on this page.</p>}
        {day.logs.map(log => (
          <article key={log.id} className="border-l-2 border-cover-cream-ink/25 pl-3">
            <h3 className="break-words font-semibold">{log.piece}</h3>
            <p className="mt-1 text-cover-cream-ink/65">{log.minutes} {log.minutes === 1 ? "minute" : "minutes"}</p>
            {log.notes && <p className="mt-2 whitespace-pre-wrap break-words leading-6">{log.notes}</p>}
          </article>
        ))}
      </div>
    </section>
  );
};

export const PracticeBook = () => {
  const logs = usePracticeLogs();
  const save = useSavePractice();
  const [piece, setPiece] = useState("");
  const [minutes, setMinutes] = useState("");
  const [notes, setNotes] = useState("");
  const [spreadIndex, setSpreadIndex] = useState(0);
  const [hasTurned, setHasTurned] = useState(false);
  const [turn, setTurn] = useState<Turn>(null);
  const spreads = useMemo(() => practiceBookSpreads(logs.data ?? []), [logs.data]);
  const currentIndex = hasTurned ? Math.min(spreadIndex, spreads.length - 1) : spreads.length - 1;
  const spread = spreads[currentIndex];

  const turnTo = (direction: "next" | "previous") => {
    if (turn) return;
    const target = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    if (target < 0 || target >= spreads.length) return;
    setTurn({ direction, target });
  };
  const finishTurn = () => {
    if (!turn) return;
    setSpreadIndex(turn.target);
    setHasTurned(true);
    setTurn(null);
  };
  const submit = async (event: FormEvent) => {
    event.preventDefault();
    try {
      await save.mutateAsync({ piece: piece.trim(), minutes: Number(minutes), notes: notes.trim() });
      setPiece("");
      setMinutes("");
      setNotes("");
      setHasTurned(false);
      toast.success("Practice saved. Your streak is updated.");
    } catch {
      toast.error("Could not save practice. Please try again.");
    }
  };

  if (logs.isPending) return <p role="status" className="py-16 text-center text-sm text-muted-foreground">Opening your practice book…</p>;
  if (logs.isError) return (
    <div className="py-16 text-center">
      <p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn&apos;t open your practice book.</p>
      <Button variant="outline" size="sm" onClick={() => void logs.refetch()}>Try again</Button>
    </div>
  );
  if (!spread) return null;

  const todayForm = (
    <form className="mt-5 space-y-3 border-b border-cover-cream-ink/15 pb-5" onSubmit={submit}>
      <h3 className="text-xs font-bold uppercase tracking-widest">New practice</h3>
      <div>
        <label className="mb-1 block text-xs font-semibold" htmlFor="practice-piece">Piece</label>
        <input
          id="practice-piece" required maxLength={120} value={piece} onChange={event => setPiece(event.target.value)} type="text"
          placeholder="What did you practice?"
          className="w-full min-w-0 rounded-sm border border-cover-cream-ink/20 bg-cover-cream-ink/5 px-2 py-2 text-xs placeholder:text-cover-cream-ink/45 focus:outline-none focus:ring-2 focus:ring-cover-cream-ink/35 sm:text-sm"
        />
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold" htmlFor="practice-minutes">Duration</label>
        <div className="flex items-center gap-2">
          <Clock aria-hidden="true" className="h-4 w-4 shrink-0 text-cover-cream-ink/65" />
          <input
            id="practice-minutes" required min={1} max={1440} step={1} value={minutes} onChange={event => setMinutes(event.target.value)} type="number"
            placeholder="Minutes"
            className="w-full min-w-0 rounded-sm border border-cover-cream-ink/20 bg-cover-cream-ink/5 px-2 py-2 text-xs placeholder:text-cover-cream-ink/45 focus:outline-none focus:ring-2 focus:ring-cover-cream-ink/35 sm:text-sm"
          />
        </div>
      </div>
      <div>
        <label className="mb-1 block text-xs font-semibold" htmlFor="practice-notes">Daily journal</label>
        <textarea
          id="practice-notes" maxLength={2000} value={notes} onChange={event => setNotes(event.target.value)} rows={3}
          placeholder="What did you work on?"
          className="w-full min-w-0 resize-y rounded-sm border border-cover-cream-ink/20 bg-cover-cream-ink/5 px-2 py-2 text-xs leading-6 placeholder:text-cover-cream-ink/45 focus:outline-none focus:ring-2 focus:ring-cover-cream-ink/35 sm:text-sm"
        />
      </div>
      <Button type="submit" disabled={save.isPending} className="w-full bg-cover-cream-ink text-xs text-cover-cream hover:bg-cover-cream-ink/90 sm:text-sm">
        {save.isPending ? "Saving…" : "Save practice"}
      </Button>
    </form>
  );

  return (
    <div>
      <div className="practice-book relative" role="region" aria-label="Practice Book journal" aria-busy={!!turn}>
        <div className="grid grid-cols-2 overflow-hidden rounded-sm border border-cover-cream-ink/15 bg-cover-cream shadow-medium">
          <BookPage day={spread.left} side="left" turning={turn?.direction === "previous" ? "previous" : null} onTurnEnd={finishTurn} />
          <BookPage day={spread.right} side="right" turning={turn?.direction === "next" ? "next" : null} onTurnEnd={finishTurn}>
            {spread.right.isToday ? todayForm : undefined}
          </BookPage>
        </div>
      </div>
      <div className="mt-5 flex items-center justify-between gap-3">
        <Button variant="outline" size="sm" onClick={() => turnTo("previous")} disabled={currentIndex <= 0 || !!turn} aria-label="Turn to older journal pages">
          <ChevronLeft className="h-4 w-4" />Older
        </Button>
        <p className="text-center text-xs text-muted-foreground" aria-live="polite">Spread {currentIndex + 1} of {spreads.length}</p>
        <Button variant="outline" size="sm" onClick={() => turnTo("next")} disabled={currentIndex >= spreads.length - 1 || !!turn} aria-label="Turn to newer journal pages">
          Newer<ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};
