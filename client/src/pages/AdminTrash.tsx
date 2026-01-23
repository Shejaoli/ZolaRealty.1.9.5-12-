import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Trash2, RotateCcw, Building2, FileText, ArrowLeft } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { type Listing, type Blog, type User } from "@shared/schema";
import { Link } from "wouter";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function AdminTrash() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/admin/me"],
    retry: false,
  });

  const { data: trashData, isLoading: trashLoading } = useQuery<{ listings: Listing[]; blogs: Blog[] }>({
    queryKey: ["/api/admin/trash"],
    enabled: !!user,
  });

  const restoreListingMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PUT", `/api/admin/listings/${id}/restore`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trash"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      toast({ title: "Success", description: "Listing restored successfully" });
    },
  });

  const permanentDeleteListingMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/listings/${id}/permanent`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trash"] });
      toast({ title: "Success", description: "Listing permanently deleted" });
    },
  });

  const restoreBlogMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PUT", `/api/admin/blogs/${id}/restore`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trash"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      toast({ title: "Success", description: "Blog post restored successfully" });
    },
  });

  const permanentDeleteBlogMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/blogs/${id}/permanent`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/trash"] });
      toast({ title: "Success", description: "Blog post permanently deleted" });
    },
  });

  if (userLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    setLocation("/admin/login");
    return null;
  }

  const deletedListings = trashData?.listings || [];
  const deletedBlogs = trashData?.blogs || [];

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/admin/dashboard">
            <Button variant="ghost" size="icon" data-testid="button-back">
              <ArrowLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Trash2 className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold text-primary">Trash Bin</h1>
          </div>
        </div>
        <span className="text-sm text-gray-600">Logged in as {user?.username} ({user?.role})</span>
      </header>

      <main className="flex-1 p-6">
        {trashLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : (
          <Tabs defaultValue="listings" className="space-y-6">
            <TabsList className="bg-white border w-full justify-start h-auto p-1 gap-1">
              <TabsTrigger value="listings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2 px-4 py-2">
                <Building2 className="h-4 w-4" />
                Deleted Listings ({deletedListings.length})
              </TabsTrigger>
              <TabsTrigger value="blogs" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2 px-4 py-2">
                <FileText className="h-4 w-4" />
                Deleted Blogs ({deletedBlogs.length})
              </TabsTrigger>
            </TabsList>

            <TabsContent value="listings" className="bg-white rounded-lg shadow-sm border p-6 m-0">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                <Building2 className="h-5 w-5 text-primary" />
                Deleted Listings
              </h2>
              {deletedListings.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No deleted listings</p>
              ) : (
                <div className="space-y-4">
                  {deletedListings.map((listing) => (
                    <Card key={listing.id} className="border border-gray-200" data-testid={`card-deleted-listing-${listing.id}`}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {listing.image && (
                            <img
                              src={listing.image}
                              alt={listing.title}
                              className="w-16 h-16 object-cover rounded"
                            />
                          )}
                          <div>
                            <h3 className="font-semibold" data-testid={`text-listing-title-${listing.id}`}>{listing.title}</h3>
                            <p className="text-sm text-gray-500">{listing.category} - {listing.location}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => restoreListingMutation.mutate(listing.id)}
                            disabled={restoreListingMutation.isPending}
                            data-testid={`button-restore-listing-${listing.id}`}
                          >
                            {restoreListingMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <RotateCcw className="h-4 w-4 mr-1" />
                            )}
                            Restore
                          </Button>
                          {user?.role === "super" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  data-testid={`button-permanent-delete-listing-${listing.id}`}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete Forever
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Permanently Delete Listing?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the listing "{listing.title}".
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => permanentDeleteListingMutation.mutate(listing.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete Forever
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="blogs" className="bg-white rounded-lg shadow-sm border p-6 m-0">
              <h2 className="text-xl font-bold flex items-center gap-2 mb-6">
                <FileText className="h-5 w-5 text-primary" />
                Deleted Blog Posts
              </h2>
              {deletedBlogs.length === 0 ? (
                <p className="text-gray-500 text-center py-8">No deleted blog posts</p>
              ) : (
                <div className="space-y-4">
                  {deletedBlogs.map((blog) => (
                    <Card key={blog.id} className="border border-gray-200" data-testid={`card-deleted-blog-${blog.id}`}>
                      <CardContent className="p-4 flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          {blog.image && (
                            <img
                              src={blog.image}
                              alt={blog.title}
                              className="w-16 h-16 object-cover rounded"
                            />
                          )}
                          <div>
                            <h3 className="font-semibold" data-testid={`text-blog-title-${blog.id}`}>{blog.title}</h3>
                            <p className="text-sm text-gray-500">/{blog.slug}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => restoreBlogMutation.mutate(blog.id)}
                            disabled={restoreBlogMutation.isPending}
                            data-testid={`button-restore-blog-${blog.id}`}
                          >
                            {restoreBlogMutation.isPending ? (
                              <Loader2 className="h-4 w-4 animate-spin" />
                            ) : (
                              <RotateCcw className="h-4 w-4 mr-1" />
                            )}
                            Restore
                          </Button>
                          {user?.role === "super" && (
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="destructive"
                                  size="sm"
                                  data-testid={`button-permanent-delete-blog-${blog.id}`}
                                >
                                  <Trash2 className="h-4 w-4 mr-1" />
                                  Delete Forever
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent>
                                <AlertDialogHeader>
                                  <AlertDialogTitle>Permanently Delete Blog Post?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the blog post "{blog.title}".
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter>
                                  <AlertDialogCancel>Cancel</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => permanentDeleteBlogMutation.mutate(blog.id)}
                                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
                                  >
                                    Delete Forever
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        )}
      </main>
    </div>
  );
}
