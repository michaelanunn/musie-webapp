import { Layout } from "@/components/Layout";
import { PostGrid } from "@/components/PostGrid";

const Saved = () => (
  <Layout>
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-2xl font-bold mb-6">Saved Posts</h1>
      <PostGrid scope={{ scope: "saved" }} empty={<p className="py-12 text-center text-sm text-muted-foreground">No saved posts yet</p>} />
    </div>
  </Layout>
);

export default Saved;
