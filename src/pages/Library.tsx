import { Layout } from "@/components/Layout";
import { BookCover } from "@/components/BookCover";
import { ScoreGrid } from "@/components/ScoreGrid";
import { Plus, Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useProfile } from "@/hooks/use-profile";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { pieceKey } from "@/lib/pieces";

const Library = () => {
  const { accountProfile, user } = useProfile();
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const ids = accountProfile?.selected_pieces ?? [];
  const query = useQuery({ queryKey: ["my-songs", user?.id, ids], enabled: !!user, queryFn: async () => {
    if (!ids.length) return [];
    const { data, error } = await supabase.from("pieces").select("id,title,artist").in("id", ids);
    if (error) throw error;
    return data;
  }});
  const pieces = (query.data ?? []).filter(piece => pieceKey(`${piece.title} ${piece.artist}`).includes(pieceKey(search)));

  return <Layout>
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
      <h1 className="mb-8 text-3xl font-semibold tracking-tight">Library</h1>
      <div className="relative mb-10 max-w-md">
        <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
        <input aria-label="Search your library" value={search} onChange={e => setParams(previous => { previous.set("search", e.target.value); return previous; })}
          placeholder="Search your library…" className="w-full rounded-lg border border-border bg-card py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
      <ScoreGrid pieces={pieces} first={
        <BookCover to="/log-practice" label="Practice Book: log practice" title="Practice Book" index={4} color="bg-primary text-primary-foreground">
          <p className="min-w-0 flex-1 text-xs font-bold leading-snug sm:text-sm">Log practice</p>
          <Plus aria-hidden="true" className="h-5 w-5 shrink-0" />
        </BookCover>
      } />
      {query.isPending && <p role="status" className="pt-8 text-sm text-muted-foreground">Loading songs…</p>}
      {query.isError && <p role="alert" className="pt-8 text-sm text-muted-foreground">Couldn't load your songs.</p>}
      {query.isSuccess && pieces.length === 0 && <p className="py-12 text-center text-sm text-muted-foreground">{search ? "No songs found" : "Your library is empty"}</p>}
    </div>
  </Layout>;
};
export default Library;
