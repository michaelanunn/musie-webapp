import { useQuery } from "@tanstack/react-query";
import { Music2, Video } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PostGrid } from "@/components/PostGrid";
import { Button } from "@/components/ui/button";
import { getPiece } from "@/lib/pieces";
import NotFound from "./NotFound";

const Piece = () => {
  const id = Number(useParams().id);
  const valid = Number.isSafeInteger(id) && id > 0 && id <= 2_147_483_647;
  const piece = useQuery({ queryKey: ["piece", id], enabled: valid, queryFn: () => getPiece(id) });
  if (!valid || piece.data === null) return <NotFound />;

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-4 py-6">
        {piece.isPending && <p role="status" className="py-12 text-center text-sm text-muted-foreground">Loading song…</p>}
        {piece.isError && <div className="py-12 text-center"><p role="alert" className="mb-3 text-sm text-muted-foreground">Couldn't load this song.</p><Button variant="outline" size="sm" onClick={() => void piece.refetch()}>Try again</Button></div>}
        {piece.data && (
          <>
            <div className="mb-6 flex items-center gap-4">
              <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-lg bg-secondary"><Music2 className="h-8 w-8 text-accent" /></div>
              <div className="min-w-0"><h1 className="break-words text-xl font-bold">{piece.data.title}</h1><p className="break-words text-sm text-muted-foreground">{piece.data.artist}</p></div>
            </div>
            <Button asChild className="mb-6 h-12 w-full text-base"><Link to={`/record?piece=${id}`}><Video className="h-5 w-5" />Record this song</Link></Button>
            <PostGrid scope={{ scope: "piece", pieceId: id }} empty={<p className="py-12 text-center text-sm text-muted-foreground">No videos yet. Be the first to play this.</p>} />
          </>
        )}
      </div>
    </Layout>
  );
};

export default Piece;
