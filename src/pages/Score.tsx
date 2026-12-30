import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Video } from "lucide-react";
import { Link, useParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PostGrid } from "@/components/PostGrid";
import { PreviewPlayer } from "@/components/PreviewPlayer";
import { ScoreReader } from "@/components/ScoreReader";
import { Button } from "@/components/ui/button";
import { usePieceMedia, type PieceMedia } from "@/hooks/use-score-media";
import { getPiece } from "@/lib/pieces";
import { scoreForPiece } from "@/lib/scores";
import NotFound from "./NotFound";

const Score = () => {
  const id = Number(useParams().id);
  const valid = Number.isSafeInteger(id) && id > 0 && id <= 2_147_483_647;
  const piece = useQuery({ queryKey: ["piece", id], enabled: valid, queryFn: () => getPiece(id) });
  const media = usePieceMedia(id, valid && !!piece.data);
  if (!valid || piece.data === null) return <NotFound />;
  const resolvedScore = media.data?.scoreUrl
    ? { url: media.data.scoreUrl, source: media.data.scoreSource ?? "Sheet music", sourceUrl: media.data.scoreSourceUrl }
    : piece.data ? scoreForPiece(piece.data) : undefined;
  // A clip the owner added replaces the bundled recording.
  const clip = piece.data && scoreForPiece(piece.data)?.clip;
  const player = !media.data?.previewUrl && clip
    ? { ...media.data, previewUrl: clip.url, previewSource: clip.source } as PieceMedia
    : media.data;
  return <Layout>
    <div className="mx-auto max-w-5xl px-5 py-6 sm:px-8">
      <Link to="/library" className="mb-6 inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft className="h-4 w-4" />Back to Library</Link>
      {piece.isPending && <p role="status">Loading song…</p>}
      {piece.isError && <p role="alert">Couldn't load this song.</p>}
      {piece.data && <>
        <h1 className="break-words text-2xl font-semibold">{piece.data.title}</h1>
        <p className="mb-6 mt-2 text-sm text-muted-foreground">{piece.data.artist}</p>
        <PreviewPlayer pieceId={id} media={player} />
        {resolvedScore && <ScoreReader key={`${id}-${resolvedScore.url}`} score={resolvedScore} />}
        {resolvedScore && <Link to={`/piece/${id}`} className="mt-6 inline-block text-sm text-accent hover:underline">Videos for this piece</Link>}
        {!resolvedScore && !media.isPending && <>
          <Button asChild className="mb-6 h-12 w-full text-base"><Link to={`/record?piece=${id}`}><Video className="h-5 w-5" />Record this song</Link></Button>
          <PostGrid scope={{ scope: "piece", pieceId: id }} empty={<p className="py-12 text-center text-sm text-muted-foreground">No videos yet. Be the first to play this.</p>} />
        </>}
      </>}
    </div>
  </Layout>;
};
export default Score;
