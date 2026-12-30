import { Layout } from "@/components/Layout";
import { ScoreGrid } from "@/components/ScoreGrid";
import { Search } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { publicDomainScores } from "@/lib/scores";
import { getPiece, searchPieces } from "@/lib/pieces";

const Explore = () => {
  const [params, setParams] = useSearchParams();
  const search = params.get("search") ?? "";
  const pieces = useQuery({ queryKey: ["explore-pieces", search], queryFn: async () => search ? searchPieces(search) : (await Promise.all(publicDomainScores.map(score => getPiece(score.id)))).filter(piece => piece !== null) });
  return <Layout>
    <div className="mx-auto max-w-5xl px-5 py-8 sm:px-8">
      <h1 className="mb-6 text-3xl font-semibold tracking-tight">Explore</h1>
      <div className="relative mb-9 max-w-md">
        <Search aria-hidden="true" className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-accent" />
        <input aria-label="Search scores" placeholder="Search titles or composers…" value={search}
          onChange={e => setParams(previous => { previous.set("search", e.target.value); return previous; })}
          className="w-full rounded-lg border border-border bg-card py-3 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-ring" />
      </div>
      <h2 className="mb-5 text-sm font-medium text-muted-foreground">{search ? "Search results" : "Public-domain scores"}</h2>
      {pieces.isPending && <p role="status" className="text-sm text-muted-foreground">Loading pieces…</p>}
      {pieces.isError && <p role="alert" className="text-sm text-muted-foreground">Couldn't load pieces.</p>}
      {pieces.isSuccess && !pieces.data.length && <p className="py-12 text-center text-sm text-muted-foreground">No pieces found</p>}
      <ScoreGrid pieces={pieces.data ?? []} />
    </div>
  </Layout>;
};
export default Explore;
