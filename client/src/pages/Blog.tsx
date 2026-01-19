import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, Loader2 } from "lucide-react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { Post } from "@shared/schema";
import { Link } from "wouter";

export default function Blog() {
  const { data: posts, isLoading } = useQuery<Post[]>({
    queryKey: ["/api/public/blogs"],
  });

  return (
    <Layout>
      <div className="bg-gray-100 min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-display text-primary">Insights & Updates</h1>
            <p className="text-muted-foreground">Stay informed about the latest trends in Rwanda's real estate market.</p>
          </div>

          <div className="space-y-6">
            {isLoading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : posts && posts.length > 0 ? (
              posts.map((post) => (
                <Link key={post.id} href={`/blog/${post.slug}`}>
                  <Card className="border-none shadow-sm overflow-hidden cursor-pointer hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
                      <div className="flex items-center space-x-3">
                        <Avatar className="h-12 w-12 border">
                          <AvatarImage src="/assets/ceo-portrait.jpg" alt="Marine Ndisanze" />
                          <AvatarFallback>M</AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-sm font-bold hover:underline">
                            {post.title}
                          </CardTitle>
                          <p className="text-xs text-muted-foreground leading-tight">
                            Marine Ndisanze • Lead Consultant
                          </p>
                          <p className="text-[10px] text-muted-foreground mt-0.5">
                            {format(new Date(post.createdAt || Date.now()), "MMM d, yyyy")} • 🌐
                          </p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      {post.summary && (
                        <p className="text-sm leading-relaxed text-gray-800 line-clamp-3">
                          {post.summary}
                        </p>
                      )}
                      {post.image && (
                        <div className="rounded-md overflow-hidden border">
                          <img 
                            src={post.image.startsWith('http') || post.image.startsWith('/') ? post.image : `/uploads/thumb/${post.image}`} 
                            alt={post.title} 
                            className="w-full h-auto object-cover max-h-[500px]" 
                          />
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </Link>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground bg-white rounded-lg border">
                No blog posts available yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
