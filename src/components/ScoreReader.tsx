import { useEffect, useRef, useState } from "react";
import * as pdfjs from "pdfjs-dist";
import workerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ScoreAsset } from "@/lib/scores";
import { Button } from "@/components/ui/button";

pdfjs.GlobalWorkerOptions.workerSrc = workerUrl;

export const ScoreReader = ({ score }: { score: ScoreAsset }) => {
  const [document, setDocument] = useState<pdfjs.PDFDocumentProxy | null>(null);
  const [page, setPage] = useState(1);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [width, setWidth] = useState(600);
  const canvas = useRef<HTMLCanvasElement>(null);
  const container = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!container.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(Math.max(1, entry.contentRect.width)));
    observer.observe(container.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    let active = true;
    let task: pdfjs.PDFDocumentLoadingTask | undefined;
    setDocument(null); setError(""); setPage(1); setLoading(true); setRendered(false);
    const bytes = fetch(score.url).then(response => {
      if (!response.ok) throw new Error("Score unavailable");
      return response.arrayBuffer();
    });
    void bytes.then(async data => {
      if (!active) return;
      task = pdfjs.getDocument({ data, isEvalSupported: false });
      const pdf = await task.promise;
      if (active) setDocument(pdf);
    }).catch(() => { if (active) setError("Couldn't open this score. Please reload the page."); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; void task?.destroy(); };
  }, [score.url]);

  useEffect(() => {
    if (!document) return;
    let active = true;
    let task: pdfjs.RenderTask | undefined;
    setRendered(false);
    void document.getPage(page).then(async pdfPage => {
      if (!active || !canvas.current) return;
      const viewport = pdfPage.getViewport({ scale: width / pdfPage.getViewport({ scale: 1 }).width });
      const scale = Math.min(window.devicePixelRatio || 1, 2);
      const target = canvas.current;
      target.width = Math.floor(viewport.width * scale); target.height = Math.floor(viewport.height * scale);
      target.style.width = `${viewport.width}px`; target.style.height = `${viewport.height}px`;
      task = pdfPage.render({ canvasContext: target.getContext("2d")!, viewport, transform: [scale, 0, 0, scale, 0, 0] });
      await task.promise;
      if (active) setRendered(true);
    }).catch(err => { if (active && err?.name !== "RenderingCancelledException") setError("Couldn't display this page. Please reload the page."); });
    return () => { active = false; task?.cancel(); };
  }, [document, page, width]);

  return <section aria-label="Score reader" className="rounded-xl border border-border bg-card p-4 sm:p-6">
    <p className="mb-5 break-words text-sm text-muted-foreground">{score.source}</p>
    {loading && <p role="status" className="mb-4 text-sm text-muted-foreground">Opening score…</p>}
    {error && <p role="alert" className="mb-4 text-sm text-destructive">{error}</p>}
    {document && <div className="mb-4 flex items-center justify-center gap-4">
      <Button aria-label="Previous score page" variant="outline" size="icon" disabled={page <= 1} onClick={() => setPage(n => n - 1)}><ChevronLeft className="h-4 w-4" /></Button>
      <span role="status" className="text-sm">Page {page} of {document.numPages}</span>
      <Button aria-label="Next score page" variant="outline" size="icon" disabled={page >= document.numPages} onClick={() => setPage(n => n + 1)}><ChevronRight className="h-4 w-4" /></Button>
    </div>}
    <div ref={container} className="mx-auto max-w-3xl overflow-hidden">
      {document && <canvas ref={canvas} role="img" aria-label={`Score page ${page}`} aria-busy={!rendered} className="block max-w-full" />}
    </div>
  </section>;
};
