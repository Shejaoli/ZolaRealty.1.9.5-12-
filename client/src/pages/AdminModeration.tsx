import { useQuery, useMutation } from "@tanstack/react-query";
import { Listing, Blog } from "@shared/schema";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Check, X, Eye } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";

export default function AdminModeration() {
  const { toast } = useToast();

  const { data: moderationData, isLoading } = useQuery<{ listings: Listing[]; blogs: Blog[] }>({
    queryKey: ["/api/admin/moderation"],
  });

  const approveMutation = useMutation({
    mutationFn: async ({ id, type }: { id: number; type: "listing" | "blog" }) => {
      const endpoint = type === "listing" ? `/api/admin/listings/${id}/approve` : `/api/admin/blogs/${id}/approve`;
      await apiRequest("PUT", endpoint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/moderation"] });
      toast({ title: "Approved successfully" });
    },
  });

  const rejectMutation = useMutation({
    mutationFn: async ({ id, type }: { id: number; type: "listing" | "blog" }) => {
      const endpoint = type === "listing" ? `/api/admin/listings/${id}` : `/api/admin/blogs/${id}`;
      await apiRequest("DELETE", endpoint);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/moderation"] });
      toast({ title: "Rejected (deleted) successfully" });
    },
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  const pendingItems = [
    ...(moderationData?.listings.map((l) => ({ ...l, type: "listing" as const })) || []),
    ...(moderationData?.blogs.map((b) => ({ ...b, type: "blog" as const })) || []),
  ].sort((a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime());

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-bold">Content Moderation</h1>
        <Link href="/admin/dashboard">
          <Button variant="outline">Back to Dashboard</Button>
        </Link>
      </div>

      <div className="grid gap-6">
        {pendingItems.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              No pending items to moderate.
            </CardContent>
          </Card>
        ) : (
          pendingItems.map((item) => (
            <Card key={`${item.type}-${item.id}`} className="hover-elevate">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-4">
                <div className="flex items-center gap-3">
                  <Badge variant={item.type === "listing" ? "default" : "secondary"}>
                    {item.type.toUpperCase()}
                  </Badge>
                  <CardTitle className="text-xl">{item.title}</CardTitle>
                </div>
                <div className="flex items-center gap-2">
                  <Link href={item.type === "listing" ? `/listings/${item.id}` : `/blog/${(item as Blog).slug}`}>
                    <Button variant="ghost" size="icon" data-testid={`button-view-${item.type}-${item.id}`}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </Link>
                  <Button
                    size="icon"
                    className="text-green-600 hover:text-green-700 hover:bg-green-50"
                    onClick={() => approveMutation.mutate({ id: item.id, type: item.type })}
                    disabled={approveMutation.isPending}
                    data-testid={`button-approve-${item.type}-${item.id}`}
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => {
                      if (confirm("Are you sure you want to reject and delete this item?")) {
                        rejectMutation.mutate({ id: item.id, type: item.type });
                      }
                    }}
                    disabled={rejectMutation.isPending}
                    data-testid={`button-reject-${item.type}-${item.id}`}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground line-clamp-2">
                  {"description" in item ? item.description : (item as Blog).content}
                </p>
                <div className="mt-2 text-xs text-muted-foreground">
                  Submitted on: {item.createdAt ? new Date(item.createdAt).toLocaleDateString() : "Unknown"}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
