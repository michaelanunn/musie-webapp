import { Layout } from "@/components/Layout";
import { PostFeed } from "@/components/PostFeed";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Music2, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";

const EmptyFeed = ({ title }: { title: string }) => (
  <Card className="px-6 py-16 text-center">
    <Music2 className="mx-auto mb-4 h-10 w-10 text-accent" />
    <h1 className="text-xl font-semibold">{title}</h1>
    <p className="mt-2 text-sm text-muted-foreground">Your feed is ready for real music. No sample profiles or posts here.</p>
  </Card>
);

const Home = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<"for-you" | "following">("for-you");

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="relative mb-6">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-accent" />
            <Input
              placeholder="Search composers, users, pieces..."
              className="pl-10 bg-muted/50 border-0"
              onFocus={() => navigate("/explore")}
            />
          </div>

          <div className="flex items-center justify-center gap-8 border-b border-border">
            <button
              className={`pb-3 px-1 text-sm font-medium transition-colors ${
                activeTab === "for-you"
                  ? "text-accent border-b-2 border-accent"
                  : "text-muted-foreground hover:text-accent"
              }`}
              onClick={() => setActiveTab("for-you")}
            >
              For You
            </button>
            <button
              className={`pb-3 px-1 text-sm font-medium transition-colors ${
                activeTab === "following"
                  ? "text-accent border-b-2 border-accent"
                  : "text-muted-foreground hover:text-accent"
              }`}
              onClick={() => setActiveTab("following")}
            >
              Following
            </button>
          </div>
        </div>
        
        {activeTab === "for-you" ? <PostFeed key="for-you" scope={{ scope: "recent" }} empty={<EmptyFeed title="No posts yet" />} /> : <PostFeed key="following" scope={{ scope: "following" }} empty={<EmptyFeed title="No posts from people you follow yet" />} />}
      </div>
    </Layout>
  );
};

export default Home;
