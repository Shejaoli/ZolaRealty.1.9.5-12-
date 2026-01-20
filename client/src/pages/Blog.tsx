import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Loader2, MessageSquare, Share2 } from "lucide-react";
import { format } from "date-fns";
import { useQuery } from "@tanstack/react-query";
import { type Blog } from "@shared/schema";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function BlogPage() {
  const { data: posts, isLoading } = useQuery<Blog[]>({
    queryKey: ["/api/public/blogs"],
  });

  return (
    <Layout>
      <div className="bg-gray-100 min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-2xl">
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
                <Card key={post.id} className="border shadow-sm overflow-hidden bg-white rounded-xl">
                  <CardHeader className="flex flex-row items-center space-x-3 p-4 pb-3">
                    <Avatar className="h-12 w-12 border">
                      <AvatarImage src="/assets/ceo-portrait.jpg" alt="Marine Ndisanze" />
                      <AvatarFallback>M</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-bold text-gray-900 leading-none hover:underline cursor-pointer">
                          Marine Ndisanze
                        </h3>
                        <span className="text-xs text-blue-600 font-semibold cursor-pointer hover:underline">
                          + Follow
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 leading-tight mt-0.5">
                        Lead Consultant at Marine & Partners
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">
                        {format(new Date(post.createdAt || Date.now()), "MMM d, yyyy")} • 🌐
                      </p>
                    </div>
                  </CardHeader>
                  
                  <Link href={`/blog/${post.slug}`}>
                    <div className="px-4 pb-2 cursor-pointer">
                      <CardTitle className="text-base font-semibold text-gray-900 mb-2">
                        {post.title}
                      </CardTitle>
                      <p className="text-sm text-gray-600 line-clamp-3">
                        {post.content?.substring(0, 200)}...
                      </p>
                    </div>
                  </Link>

                  {post.image && (
                    <div className="cursor-pointer border-t border-b bg-gray-50 flex items-center justify-center">
                      <img 
                        src={post.image} 
                        alt={post.title} 
                        className="w-full h-auto object-cover max-h-[500px]" 
                      />
                    </div>
                  )}

                  <CardFooter className="p-1 flex items-center justify-between border-t mt-1">
                    <div className="flex w-full">
                      <Button variant="ghost" size="sm" className="flex-1 flex items-center gap-2 text-gray-600 hover:bg-gray-100 rounded-none h-12">
                        <MessageSquare className="h-5 w-5" />
                        <span className="text-sm font-semibold">Comment</span>
                      </Button>
                      <Button variant="ghost" size="sm" className="flex-1 flex items-center gap-2 text-gray-600 hover:bg-gray-100 rounded-none h-12">
                        <Share2 className="h-5 w-5" />
                        <span className="text-sm font-semibold">Share</span>
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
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
