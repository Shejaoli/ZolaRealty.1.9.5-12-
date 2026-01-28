import { Layout } from "@/components/layout/Layout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { Blog } from "@shared/schema";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link, useRoute } from "wouter";

export default function BlogDetail() {
  const [match, params] = useRoute("/blog/:slug");
  const slug = params?.slug;

  const { data: post, isLoading } = useQuery<Blog>({
    queryKey: [`/api/public/blogs/${slug}`],
    queryFn: async () => {
      const res = await fetch(`/api/public/blogs/${slug}`);
      if (!res.ok) throw new Error("Post not found");
      return res.json();
    }
  });

  const { data: media = [] } = useQuery<any[]>({
    queryKey: ["/api/public/media", "blog", post?.id],
    enabled: !!post,
    queryFn: async () => {
      const res = await fetch(`/api/admin/media/blog/${post!.id}`);
      if (!res.ok) return [];
      return res.json();
    }
  });

  if (isLoading) {
    return (
      <Layout>
        <div className="h-[60vh] flex items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  if (!post) {
    return (
      <Layout>
        <div className="h-[60vh] flex flex-col items-center justify-center">
          <h2 className="text-2xl font-bold mb-4">Post not found</h2>
          <Link href="/blog">
            <span className="text-primary hover:underline cursor-pointer">Back to Blog</span>
          </Link>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <article className="py-12 md:py-20">
        <div className="container mx-auto px-4 max-w-3xl">
          <Link href="/blog">
            <span className="inline-flex items-center text-muted-foreground hover:text-primary mb-8 cursor-pointer transition-colors">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Insights
            </span>
          </Link>

          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl font-bold font-display leading-tight">
              {post.title}
            </h1>

            <div className="flex items-center space-x-4 py-4 border-y">
              <Avatar className="h-12 w-12">
                <AvatarImage src="/assets/ceo-portrait.jpg" alt="Marine Ndisanze" />
                <AvatarFallback>MN</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-bold">Marine Ndisanze</p>
                <p className="text-sm text-muted-foreground">
                  Lead Consultant • {format(new Date(post.createdAt || Date.now()), "MMMM d, yyyy")}
                </p>
              </div>
            </div>

            {media.length > 0 ? (
              <div className="space-y-4">
                {media.map((m) => (
                  <div key={m.id} className="rounded-xl overflow-hidden border bg-muted">
                    <img 
                      src={m.filePath} 
                      alt={post.title} 
                      className="w-full h-auto object-cover"
                    />
                  </div>
                ))}
              </div>
            ) : post.image && (
              <div className="rounded-xl overflow-hidden border bg-muted">
                <img 
                  src={post.image} 
                  alt={post.title} 
                  className="w-full h-auto object-cover"
                />
              </div>
            )}

            <div className="prose prose-lg max-w-none prose-primary mt-12">
              <div className="whitespace-pre-wrap text-gray-800 leading-relaxed">
                {post.content}
              </div>
            </div>
          </div>
        </div>
      </article>
    </Layout>
  );
}
