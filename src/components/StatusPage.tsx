import { Component, type ReactNode } from "react";
import { PianoBanner } from "@/components/PianoBanner";
import { Button } from "@/components/ui/button";

/** Uses plain links and reloads, because it also shows when the router itself has failed. */
const StatusPage = ({ title, text, children }: { title: string; text: string; children: ReactNode }) => (
  <div className="flex min-h-screen flex-col bg-background text-foreground">
    <PianoBanner realistic />
    <main className="mx-auto flex w-full max-w-lg flex-1 flex-col items-center px-6 pt-14 text-center sm:pt-20">
      <p className="mb-10 text-2xl font-bold tracking-tight">MUSIE</p>
      <h1 className="mb-3 text-balance text-3xl font-bold sm:text-4xl">{title}</h1>
      <p className="mb-8 text-balance text-base text-muted-foreground">{text}</p>
      <div className="flex flex-wrap justify-center gap-3">{children}</div>
    </main>
  </div>
);

export const ErrorPage = () => (
  <StatusPage title="That was a wrong note" text="Something went wrong while opening this page. Reloading usually fixes it.">
    <Button size="lg" onClick={() => window.location.reload()}>Try again</Button>
    <Button size="lg" variant="outline" asChild><a href="/">Go home</a></Button>
  </StatusPage>
);

export const NotFoundPage = () => (
  <StatusPage title="We can't find that page" text="The link may be old, or the page may have moved.">
    <Button size="lg" asChild><a href="/">Go home</a></Button>
    <Button size="lg" variant="outline" asChild><a href="/explore">Explore scores</a></Button>
  </StatusPage>
);

/** Catches failures outside the router; inside it, the route's errorElement shows the same page. */
export class ErrorBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  render() { return this.state.failed ? <ErrorPage /> : this.props.children; }
}
