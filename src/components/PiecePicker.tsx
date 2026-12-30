import { useEffect, useState } from "react";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Plus, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { addPiece, searchPieces, type Piece } from "@/lib/pieces";

interface PiecePickerProps { selected: Piece[]; onChange: (pieces: Piece[]) => void; max: number; disabled?: boolean }

export const PiecePicker = ({ selected, onChange, max, disabled }: PiecePickerProps) => {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [term, setTerm] = useState("");
  const [adding, setAdding] = useState(false);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  useEffect(() => { const timer = window.setTimeout(() => setTerm(search.trim()), 250); return () => window.clearTimeout(timer); }, [search]);
  const results = useQuery({ queryKey: ["pieces", term], queryFn: () => searchPieces(term), placeholderData: keepPreviousData });

  const select = (piece: Piece) => {
    if (max === 1) onChange([piece]);
    else if (selected.length < max && !selected.some((item) => item.id === piece.id)) onChange([...selected, piece]);
  };
  const remove = (id: number) => onChange(selected.filter((item) => item.id !== id));
  const addition = useMutation({
    mutationFn: () => addPiece(title.trim(), artist.trim()),
    onSuccess: (piece) => {
      select(piece);
      setAdding(false); setTitle(""); setArtist(""); setSearch("");
      void queryClient.invalidateQueries({ queryKey: ["pieces"] });
    },
  });
  const full = max > 1 && selected.length >= max;

  return (
    <div className="space-y-3">
      {selected.length > 0 && (
        <ul className="space-y-2" aria-label="Selected songs">
          {selected.map((piece) => (
            <li key={piece.id} className="flex items-center gap-3 rounded-lg bg-secondary px-3 py-2">
              <Check className="h-4 w-4 shrink-0 text-accent" />
              <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{piece.title}</span><span className="block truncate text-xs text-muted-foreground">{piece.artist}</span></span>
              <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={disabled} aria-label={`Remove ${piece.title}`} onClick={() => remove(piece.id)}><X className="h-4 w-4" /></Button>
            </li>
          ))}
        </ul>
      )}
      {adding ? (
        <div className="space-y-3 rounded-lg border border-border p-3">
          <div><label htmlFor="new-piece-title" className="mb-2 block text-sm font-medium">Song title</label><Input id="new-piece-title" maxLength={120} value={title} onChange={(event) => setTitle(event.target.value)} /></div>
          <div><label htmlFor="new-piece-artist" className="mb-2 block text-sm font-medium">Artist or composer</label><Input id="new-piece-artist" maxLength={120} value={artist} onChange={(event) => setArtist(event.target.value)} /></div>
          {addition.isError && <p role="alert" className="text-sm text-destructive">Couldn't add that song. Please try again.</p>}
          <div className="flex gap-2">
            <Button type="button" variant="outline" className="flex-1" onClick={() => setAdding(false)}>Back to search</Button>
            <Button type="button" className="flex-1" disabled={!title.trim() || !artist.trim() || addition.isPending || disabled || full} onClick={() => addition.mutate()}>{addition.isPending ? "Adding…" : "Add song"}</Button>
          </div>
        </div>
      ) : (
        <>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input type="search" className="pl-9" placeholder="Search songs or artists" aria-label="Search songs or artists" value={search} disabled={disabled} onChange={(event) => setSearch(event.target.value)} />
          </div>
          <div className="max-h-64 space-y-2 overflow-y-auto" aria-label="Songs" role="group">
            {results.isPending && <p role="status" className="py-4 text-center text-sm text-muted-foreground">Loading songs…</p>}
            {results.isError && <div className="py-4 text-center text-sm"><p role="alert" className="mb-2 text-destructive">Couldn't load songs.</p><Button type="button" size="sm" variant="outline" onClick={() => void results.refetch()}>Try again</Button></div>}
            {results.data?.length === 0 && <p className="py-4 text-center text-sm text-muted-foreground">No songs found for “{term}”.</p>}
            {results.data?.map((piece) => {
              const isSelected = selected.some((item) => item.id === piece.id);
              return (
                <button key={piece.id} type="button" aria-pressed={isSelected} disabled={disabled || (full && !isSelected)} onClick={() => (isSelected ? remove(piece.id) : select(piece))}
                  className={`w-full rounded-lg border p-3 text-left transition-colors disabled:opacity-50 ${isSelected ? "border-foreground bg-muted" : "border-border hover:border-foreground/50"}`}>
                  <span className="block text-sm font-semibold">{piece.title}</span>
                  <span className="block text-xs text-muted-foreground">{piece.artist}</span>
                </button>
              );
            })}
          </div>
          {!full && <Button type="button" variant="ghost" size="sm" className="w-full" disabled={disabled} onClick={() => { setTitle(search.trim()); setAdding(true); }}><Plus className="h-4 w-4" />Can't find it? Add a song</Button>}
        </>
      )}
    </div>
  );
};
