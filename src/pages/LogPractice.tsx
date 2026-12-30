import { Layout } from "@/components/Layout";
import { PracticeBook } from "@/components/PracticeBook";
import { Button } from "@/components/ui/button";
import { ArrowLeft, BookOpen } from "lucide-react";
import { Link } from "react-router-dom";

const LogPractice = () => (
  <Layout>
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-8">
      <Button variant="ghost" asChild className="mb-6 -ml-3 gap-2">
        <Link to="/library"><ArrowLeft className="h-4 w-4" />Back to Library</Link>
      </Button>
      <div className="mb-6">
        <BookOpen aria-hidden="true" className="mb-3 h-8 w-8 text-primary" />
        <h1 className="text-3xl font-semibold tracking-tight">Practice Book</h1>
        <p className="mt-2 text-sm text-muted-foreground">Your daily practice journal</p>
      </div>
      <PracticeBook />
    </div>
  </Layout>
);

export default LogPractice;
