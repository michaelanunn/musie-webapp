import { useParams } from "react-router-dom";
import { Layout } from "@/components/Layout";
import { PostFeed } from "@/components/PostFeed";
import NotFound from "./NotFound";

const PostPage = () => {
  const { id = "" } = useParams();
  if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) return <NotFound />;
  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <h1 className="sr-only">Post</h1>
        <PostFeed scope={{ scope: "post", postId: id }} empty={<p className="py-12 text-center text-sm text-muted-foreground">This post is no longer here.</p>} />
      </div>
    </Layout>
  );
};

export default PostPage;
