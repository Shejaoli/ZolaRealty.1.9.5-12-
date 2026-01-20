import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery } from "@tanstack/react-query";
import { insertListingSchema, insertPostSchema, insertUserSchema, type InsertListing, type InsertPost, type Listing, type Post, type User } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Layout } from "@/components/layout/Layout";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { format } from "date-fns";
import { Loader2, Building2, FileText, Plus, Image as ImageIcon, Trash2, Edit2, X, Users, MessageSquare } from "lucide-react";
import { useAuth } from "@/hooks/use-auth";
import { Link } from "wouter";

export default function Admin() {
  const { toast } = useToast();
  const { user: currentUser } = useAuth();
  const isOwner = currentUser && (currentUser as any).role === "owner";
  const [activeTab, setActiveTab] = useState("listing");
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [editingPost, setEditingPost] = useState<Post | null>(null);

  const { data: listings, isLoading: listingsLoading } = useQuery<Listing[]>({
    queryKey: ["/api/listings"],
  });

  const { data: posts, isLoading: postsLoading } = useQuery<Post[]>({
    queryKey: ["/api/posts"],
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/leads"],
  });

  const { data: usersData, isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/admin/users"],
    enabled: isOwner,
  });

  const listingForm = useForm<InsertListing>({
    resolver: zodResolver(insertListingSchema),
    defaultValues: {
      title: "",
      description: "",
      type: "commercial",
      location: "",
      price: "",
      size: "",
      images: [],
      features: [],
      isFeatured: false,
      status: "available",
    },
  });

  const postForm = useForm<InsertPost>({
    resolver: zodResolver(insertPostSchema),
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      summary: "",
      image: "",
      published: true,
    },
  });

  const userForm = useForm<any>({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
      role: "editor",
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      const res = await apiRequest("POST", "/api/admin/users", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "User created successfully" });
      userForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/users/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "User deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  useEffect(() => {
    if (editingListing) {
      listingForm.reset(editingListing as any);
    } else {
      listingForm.reset({
        title: "",
        description: "",
        type: "commercial",
        location: "",
        price: "",
        size: "",
        images: [],
        features: [],
        isFeatured: false,
        status: "available",
      });
    }
  }, [editingListing, listingForm]);

  useEffect(() => {
    if (editingPost) {
      postForm.reset(editingPost as any);
    } else {
      postForm.reset({
        title: "",
        slug: "",
        content: "",
        summary: "",
        image: "",
        published: true,
      });
    }
  }, [editingPost, postForm]);

  const postTitle = postForm.watch("title");
  useEffect(() => {
    if (!editingPost && postTitle) {
      const slug = postTitle
        .toLowerCase()
        .replace(/[^a-z0-9 ]/g, "")
        .replace(/\s+/g, "-");
      postForm.setValue("slug", slug);
    }
  }, [postTitle, postForm, editingPost]);

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("image", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
        credentials: "include",
      });
      if (!res.ok) throw new Error("Upload failed");
      return res.json();
    },
  });

  const createListingMutation = useMutation({
    mutationFn: async (data: InsertListing) => {
      const method = editingListing ? "PUT" : "POST";
      const url = editingListing ? `/api/listings/${editingListing.id}` : "/api/listings";
      const res = await apiRequest(method, url, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: `Listing ${editingListing ? "updated" : "created"} successfully` });
      setEditingListing(null);
      listingForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deleteListingMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/listings/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Listing deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: InsertPost) => {
      const method = editingPost ? "PUT" : "POST";
      const url = editingPost ? `/api/posts/${editingPost.id}` : "/api/posts";
      const res = await apiRequest(method, url, data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: `Post ${editingPost ? "updated" : "created"} successfully` });
      setEditingPost(null);
      postForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/posts/${id}`);
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Post deleted successfully" });
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, field: "listing" | "post") => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      const { url } = await uploadMutation.mutateAsync(file);
      if (field === "listing") {
        const currentImages = listingForm.getValues("images") || [];
        listingForm.setValue("images", [...currentImages, url]);
      } else {
        postForm.setValue("image", url);
      }
      toast({ title: "Success", description: "Image uploaded successfully" });
    } catch (err: any) {
      toast({ title: "Error", description: "Upload failed", variant: "destructive" });
    }
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
              <p className="text-muted-foreground mt-2">Manage your property listings and blog posts.</p>
            </div>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className={`grid w-full ${isOwner ? 'grid-cols-4' : 'grid-cols-3'} mb-8`}>
              <TabsTrigger value="listing" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Property Listings
              </TabsTrigger>
              <TabsTrigger value="post" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Blog Posts
              </TabsTrigger>
              <TabsTrigger value="leads" className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Leads
              </TabsTrigger>
              {isOwner && (
                <TabsTrigger value="users" className="flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  User Management
                </TabsTrigger>
              )}
            </TabsList>

            <TabsContent value="listing" className="space-y-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>{editingListing ? "Edit Listing" : "Create New Property Listing"}</CardTitle>
                    <CardDescription>Enter details about the industrial or commercial property.</CardDescription>
                  </div>
                  {editingListing && (
                    <Button variant="ghost" size="sm" onClick={() => setEditingListing(null)}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel Edit
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <Form {...listingForm}>
                    <form onSubmit={listingForm.handleSubmit((data) => createListingMutation.mutate(data))} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <FormField
                          control={listingForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Title</FormLabel>
                              <FormControl>
                                <Input placeholder="Modern Warehouse in Industrial Zone" {...field} data-testid="input-listing-title" />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Property Type</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="industrial">Industrial</SelectItem>
                                  <SelectItem value="commercial">Commercial</SelectItem>
                                  <SelectItem value="land">Land</SelectItem>
                                  <SelectItem value="office">Office</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Location</FormLabel>
                              <FormControl>
                                <Input placeholder="123 Industry Ave, City" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={listingForm.control}
                            name="price"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Price</FormLabel>
                                <FormControl>
                                  <Input placeholder="$500,000" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={listingForm.control}
                            name="size"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Size</FormLabel>
                                <FormControl>
                                  <Input placeholder="10,000 sqft" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>

                      <FormField
                        control={listingForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Detailed property description..." className="min-h-[150px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="space-y-4">
                        <FormLabel>Images</FormLabel>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          {listingForm.watch("images")?.map((url: any, i: number) => (
                            <div key={i} className="relative aspect-video rounded-md overflow-hidden border">
                              <img src={url} alt={`Listing ${i}`} className="object-cover w-full h-full" />
                              <button
                                type="button"
                                className="absolute top-1 right-1 p-1 bg-destructive rounded-full text-white"
                                onClick={() => {
                                  const images = listingForm.getValues("images") as string[] || [];
                                  listingForm.setValue("images", images.filter((_, idx) => idx !== i));
                                }}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          ))}
                          <label className="flex flex-col items-center justify-center aspect-video rounded-md border border-dashed cursor-pointer hover:bg-muted/50">
                            <ImageIcon className="w-6 h-6 text-muted-foreground" />
                            <span className="text-xs mt-1">Upload</span>
                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "listing")} />
                          </label>
                        </div>
                      </div>

                      <div className="flex items-center gap-8 py-4 border-y">
                        <FormField
                          control={listingForm.control}
                          name="isFeatured"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormControl>
                                <Switch checked={!!field.value} onCheckedChange={field.onChange} />
                              </FormControl>
                              <FormLabel className="font-normal">Featured Property</FormLabel>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="status"
                          render={({ field }) => (
                            <FormItem className="flex items-center space-x-2 space-y-0">
                              <FormLabel className="font-normal">Status:</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value || "available"}>
                                <FormControl>
                                  <SelectTrigger className="w-[150px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="available">Available</SelectItem>
                                  <SelectItem value="sold">Sold</SelectItem>
                                  <SelectItem value="rented">Rented</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormItem>
                          )}
                        />
                      </div>

                      <Button 
                        type="submit" 
                        className="w-full h-11" 
                        disabled={createListingMutation.isPending}
                        data-testid="button-create-listing"
                      >
                        {createListingMutation.isPending ? (
                          <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        ) : (
                          editingListing ? "Update Listing" : "Create Listing"
                        )}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Existing Listings</CardTitle>
                </CardHeader>
                <CardContent>
                  {listingsLoading ? (
                    <div className="flex justify-center p-8">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase border-b">
                          <tr>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3">Price</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {listings?.map((listing) => (
                            <tr key={listing.id} className="hover:bg-muted/50">
                              <td className="px-4 py-3 font-medium">{listing.title}</td>
                              <td className="px-4 py-3">{listing.price}</td>
                              <td className="px-4 py-3 text-right flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setEditingListing(listing)}
                                >
                                  <Edit2 className="w-4 h-4 text-primary" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    if (confirm("Are you sure you want to delete this listing?")) {
                                      deleteListingMutation.mutate(listing.id);
                                    }
                                  }}
                                  disabled={deleteListingMutation.isPending}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {listings?.length === 0 && (
                            <tr>
                              <td colSpan={3} className="px-4 py-8 text-center text-muted-foreground">
                                No listings found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="post" className="space-y-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0">
                  <div>
                    <CardTitle>{editingPost ? "Edit Blog Post" : "Create New Blog Post"}</CardTitle>
                  </div>
                  {editingPost && (
                    <Button variant="ghost" size="sm" onClick={() => setEditingPost(null)}>
                      <X className="w-4 h-4 mr-2" />
                      Cancel Edit
                    </Button>
                  )}
                </CardHeader>
                <CardContent>
                  <Form {...postForm}>
                    <form onSubmit={postForm.handleSubmit((data) => createPostMutation.mutate(data))} className="space-y-4">
                      <FormField
                        control={postForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Title of your insight..." 
                                {...field} 
                                data-testid="input-post-title"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={postForm.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                              <Input placeholder="post-slug" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={postForm.control}
                        name="summary"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Summary</FormLabel>
                            <FormControl>
                              <Input placeholder="Short summary for the card..." {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={postForm.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Content</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Post content..." className="min-h-[200px]" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="space-y-4">
                        <FormLabel>Cover Image</FormLabel>
                        {postForm.watch("image") && (
                          <div className="relative aspect-video rounded-md overflow-hidden border max-w-sm">
                            <img src={postForm.watch("image")!} alt="Cover" className="object-cover w-full h-full" />
                            <button
                              type="button"
                              className="absolute top-1 right-1 p-1 bg-destructive rounded-full text-white"
                              onClick={() => postForm.setValue("image", "")}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        )}
                        <label className="flex flex-col items-center justify-center w-32 aspect-square rounded-md border border-dashed cursor-pointer hover:bg-muted/50">
                          <ImageIcon className="w-6 h-6 text-muted-foreground" />
                          <span className="text-xs mt-1">Upload</span>
                          <input type="file" className="hidden" accept="image/*" onChange={(e) => handleImageUpload(e, "post")} />
                        </label>
                      </div>
                      <Button type="submit" className="w-full" disabled={createPostMutation.isPending}>
                        {createPostMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {editingPost ? "Update Post" : "Create Post"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Existing Posts</CardTitle>
                </CardHeader>
                <CardContent>
                  {postsLoading ? (
                    <div className="flex justify-center p-8">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase border-b">
                          <tr>
                            <th className="px-4 py-3">Title</th>
                            <th className="px-4 py-3 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {posts?.map((post) => (
                            <tr key={post.id} className="hover:bg-muted/50">
                              <td className="px-4 py-3 font-medium">{post.title}</td>
                              <td className="px-4 py-3 text-right flex justify-end gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => setEditingPost(post)}
                                >
                                  <Edit2 className="w-4 h-4 text-primary" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => {
                                    if (confirm("Are you sure you want to delete this post?")) {
                                      deletePostMutation.mutate(post.id);
                                    }
                                  }}
                                  disabled={deletePostMutation.isPending}
                                >
                                  <Trash2 className="w-4 h-4 text-destructive" />
                                </Button>
                              </td>
                            </tr>
                          ))}
                          {posts?.length === 0 && (
                            <tr>
                              <td colSpan={2} className="px-4 py-8 text-center text-muted-foreground">
                                No posts found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="leads" className="space-y-8">
              <Card>
                <CardHeader>
                  <CardTitle>Inquiries & Leads</CardTitle>
                  <CardDescription>View all contact form and property inquiry submissions.</CardDescription>
                </CardHeader>
                <CardContent>
                  {leadsLoading ? (
                    <div className="flex justify-center p-8">
                      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
                    </div>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase border-b">
                          <tr>
                            <th className="px-4 py-3">Name</th>
                            <th className="px-4 py-3">Contact</th>
                            <th className="px-4 py-3">Message</th>
                            <th className="px-4 py-3">Listing</th>
                            <th className="px-4 py-3">Date</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y">
                          {leads?.map((lead) => (
                            <tr key={lead.id} className="hover:bg-muted/50">
                              <td className="px-4 py-3 font-medium">{lead.name}</td>
                              <td className="px-4 py-3">
                                <div>{lead.email}</div>
                                <div className="text-xs text-muted-foreground">{lead.phone}</div>
                              </td>
                              <td className="px-4 py-3 max-w-xs">
                                <p className="truncate" title={lead.message}>{lead.message}</p>
                              </td>
                              <td className="px-4 py-3">
                                {lead.listingId ? (
                                  <Link href={`/listings/${lead.listingId}`} className="text-primary hover:underline">
                                    ID: {lead.listingId}
                                  </Link>
                                ) : "General"}
                              </td>
                              <td className="px-4 py-3 whitespace-nowrap">
                                {format(new Date(lead.createdAt), "MMM d, HH:mm")}
                              </td>
                            </tr>
                          ))}
                          {leads?.length === 0 && (
                            <tr>
                              <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                                No leads found.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  )}
                </CardContent>
              </Card>
            </TabsContent>

            {isOwner && (
              <TabsContent value="users" className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  <div className="md:col-span-1">
                    <Card>
                      <CardHeader>
                        <CardTitle>Add User</CardTitle>
                        <CardDescription>Create a new editor or owner.</CardDescription>
                      </CardHeader>
                      <CardContent>
                        <Form {...userForm}>
                          <form onSubmit={userForm.handleSubmit((data) => createUserMutation.mutate(data))} className="space-y-4">
                            <FormField
                              control={userForm.control}
                              name="username"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Username</FormLabel>
                                  <FormControl>
                                    <Input placeholder="username" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={userForm.control}
                              name="password"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Password</FormLabel>
                                  <FormControl>
                                    <Input type="password" placeholder="password" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={userForm.control}
                              name="role"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Role</FormLabel>
                                  <Select onValueChange={field.onChange} value={field.value}>
                                    <FormControl>
                                      <SelectTrigger>
                                        <SelectValue />
                                      </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                      <SelectItem value="editor">Editor</SelectItem>
                                      <SelectItem value="owner">Owner</SelectItem>
                                    </SelectContent>
                                  </Select>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <Button type="submit" className="w-full" disabled={createUserMutation.isPending}>
                              {createUserMutation.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                              Create User
                            </Button>
                          </form>
                        </Form>
                      </CardContent>
                    </Card>
                  </div>
                  <div className="md:col-span-2">
                    <Card>
                      <CardHeader>
                        <CardTitle>User List</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="overflow-x-auto">
                          <table className="w-full text-sm text-left">
                            <thead className="text-xs text-muted-foreground uppercase border-b">
                              <tr>
                                <th className="px-4 py-3">Username</th>
                                <th className="px-4 py-3">Role</th>
                                <th className="px-4 py-3 text-right">Actions</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y">
                              {usersData?.map((u) => (
                                <tr key={u.id} className="hover:bg-muted/50">
                                  <td className="px-4 py-3 font-medium">{u.username}</td>
                                  <td className="px-4 py-3 uppercase text-xs">{u.role}</td>
                                  <td className="px-4 py-3 text-right">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      disabled={u.id === currentUser?.id || deleteUserMutation.isPending}
                                      onClick={() => {
                                        if (confirm("Are you sure you want to delete this user?")) {
                                          deleteUserMutation.mutate(u.id);
                                        }
                                      }}
                                    >
                                      <Trash2 className="w-4 h-4 text-destructive" />
                                    </Button>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>
            )}
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
