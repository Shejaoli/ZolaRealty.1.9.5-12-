import { Layout } from "@/components/layout/Layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { ThumbsUp, MessageSquare, Share2, Send, MoreHorizontal } from "lucide-react";
import { format } from "date-fns";

// Static mock posts for now
const STATIC_POSTS = [
  {
    id: 1,
    author: {
      name: "Marine Ndisanze",
      title: "Founder & CEO @ Zola Real Estate Consultancy Rwanda",
      avatar: "/assets/ceo-portrait.jpg",
    },
    content: "Investment grounded in location potential is not just a strategy; it's the foundation of wealth building in Rwanda's fast-growing market. 🇷🇼\n\nAt Zola Real Estate, we bridge the gap between vision and long-term value. Price is temporary, but location is permanent.\n\n#RealEstateRwanda #InvestmentAdvisory #Kigali #WealthBuilding",
    image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=1000",
    likes: 124,
    comments: 18,
    createdAt: new Date(),
  },
  {
    id: 2,
    author: {
      name: "Marine Ndisanze",
      title: "Founder & CEO @ Zola Real Estate Consultancy Rwanda",
      avatar: "/assets/ceo-portrait.jpg",
    },
    content: "Why due diligence matters more than ever. 🛡️\n\nWe recently helped an investment client avoid a risky purchase by uncovering zoning restrictions that weren't immediately apparent. Our advisory approach saved them significant time and capital. \n\nBefore you buy, verify. \n\n#DueDiligence #SecureInvestment #RwandaRealEstate",
    likes: 89,
    comments: 12,
    createdAt: new Date(Date.now() - 86400000), // yesterday
  }
];

export default function Blog() {
  return (
    <Layout>
      <div className="bg-gray-100 min-h-screen py-8">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="mb-8">
            <h1 className="text-3xl font-bold font-display text-primary">Insights & Updates</h1>
            <p className="text-muted-foreground">Stay informed about the latest trends in Rwanda's real estate market.</p>
          </div>

          <div className="space-y-6">
            {STATIC_POSTS.map((post) => (
              <Card key={post.id} className="border-none shadow-sm overflow-hidden">
                <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
                  <div className="flex items-center space-x-3">
                    <Avatar className="h-12 w-12 border">
                      <AvatarImage src={post.author.avatar} alt={post.author.name} />
                      <AvatarFallback>{post.author.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-sm font-bold hover:underline cursor-pointer">
                        {post.author.name}
                      </CardTitle>
                      <p className="text-xs text-muted-foreground leading-tight">
                        {post.author.title}
                      </p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {format(post.createdAt, "MMM d, yyyy")} • 🌐
                      </p>
                    </div>
                  </div>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
                    <MoreHorizontal className="h-5 w-5" />
                  </Button>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm whitespace-pre-wrap leading-relaxed text-gray-800">
                    {post.content}
                  </p>
                  {post.image && (
                    <div className="rounded-md overflow-hidden border">
                      <img src={post.image} alt="Post content" className="w-full h-auto object-cover max-h-[500px]" />
                    </div>
                  )}
                  
                  <div className="flex items-center justify-between pt-2 border-b pb-2">
                    <div className="flex items-center space-x-1">
                      <div className="flex -space-x-1">
                        <div className="h-4 w-4 bg-blue-500 rounded-full flex items-center justify-center border border-white">
                          <ThumbsUp className="h-2 w-2 text-white fill-white" />
                        </div>
                      </div>
                      <span className="text-xs text-muted-foreground hover:underline hover:text-blue-600 cursor-pointer">
                        {post.likes}
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground space-x-2">
                      <span className="hover:underline cursor-pointer">{post.comments} comments</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-1">
                    <Button variant="ghost" size="sm" className="flex-1 h-10 text-muted-foreground hover:bg-gray-100 no-default-hover-elevate">
                      <ThumbsUp className="h-5 w-5 mr-2" />
                      Like
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1 h-10 text-muted-foreground hover:bg-gray-100 no-default-hover-elevate">
                      <MessageSquare className="h-5 w-5 mr-2" />
                      Comment
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1 h-10 text-muted-foreground hover:bg-gray-100 no-default-hover-elevate">
                      <Share2 className="h-5 w-5 mr-2" />
                      Share
                    </Button>
                    <Button variant="ghost" size="sm" className="flex-1 h-10 text-muted-foreground hover:bg-gray-100 no-default-hover-elevate">
                      <Send className="h-5 w-5 mr-2" />
                      Send
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>
    </Layout>
  );
}
