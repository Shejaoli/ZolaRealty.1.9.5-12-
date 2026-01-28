import { useQuery, useMutation } from "@tanstack/react-query";
import { useLocation, Link } from "wouter";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, LogOut, LayoutDashboard, FileText, Users, Building2, Plus, Pencil, Trash2, Upload, X, History, Bell, Check, Archive, RotateCcw } from "lucide-react";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertListingSchema, insertBlogSchema, insertUserSchema, type Listing, type InsertListing, type Blog, type InsertBlog, type User, type Lead, type ContentVersion } from "@shared/schema";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useState, useRef } from "react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { MediaManager } from "@/components/MediaManager";

export default function AdminDashboard() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [editingListing, setEditingListing] = useState<Listing | null>(null);
  const [editingBlog, setEditingBlog] = useState<Blog | null>(null);
  const [isListingDialogOpen, setIsListingDialogOpen] = useState(false);
  const [isBlogDialogOpen, setIsBlogDialogOpen] = useState(false);
  const [isUserDialogOpen, setIsUserDialogOpen] = useState(false);
  const listingFileRef = useRef<HTMLInputElement>(null);
  const blogFileRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [listingImages, setListingImages] = useState<string[]>([]);
  const [historyDialogOpen, setHistoryDialogOpen] = useState(false);
  const [historyType, setHistoryType] = useState<"listing" | "blog">("listing");
  const [historyEntityId, setHistoryEntityId] = useState<number | null>(null);

  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: ["/api/admin/me"],
    retry: false,
  });

  const { data: listings, isLoading: listingsLoading } = useQuery<Listing[]>({
    queryKey: ["/api/admin/listings"],
    enabled: !!user,
  });

  const { data: blogs, isLoading: blogsLoading } = useQuery<Blog[]>({
    queryKey: ["/api/admin/blogs"],
    enabled: !!user,
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<Lead[]>({
    queryKey: ["/api/admin/leads"],
    enabled: !!user,
  });

  const { data: auditLogs, isLoading: auditLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/audit"],
    enabled: !!user && user.role === "super",
  });

  const { data: notifications, isLoading: notificationsLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/notifications"],
    enabled: !!user && user.role === "super",
  });

  const { data: versions, isLoading: versionsLoading } = useQuery<(ContentVersion & { username?: string })[]>({
    queryKey: ["/api/admin/versions", historyType, historyEntityId],
    enabled: historyDialogOpen && historyEntityId !== null,
  });

  const rollbackListingMutation = useMutation({
    mutationFn: async ({ id, versionId }: { id: number; versionId: number }) => {
      const res = await apiRequest("POST", `/api/admin/listings/${id}/rollback/${versionId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/versions"] });
      toast({ title: "Success", description: "Listing restored to previous version" });
      setHistoryDialogOpen(false);
    },
  });

  const rollbackBlogMutation = useMutation({
    mutationFn: async ({ id, versionId }: { id: number; versionId: number }) => {
      const res = await apiRequest("POST", `/api/admin/blogs/${id}/rollback/${versionId}`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/versions"] });
      toast({ title: "Success", description: "Blog restored to previous version" });
      setHistoryDialogOpen(false);
    },
  });

  const markReadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("PUT", `/api/admin/notifications/${id}/read`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/notifications"] });
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (files: File[]) => {
      const formData = new FormData();
      files.forEach(file => formData.append("images", file));
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      return res.json();
    },
  });

  async function handleImageUpload(files: FileList | null, form: any) {
    if (!files || files.length === 0) return;
    setIsUploading(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(file => formData.append("images", file));
      formData.append("entityType", "blog");
      if (editingBlog) {
        formData.append("entityId", editingBlog.id.toString());
      }
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      if (!res.ok) throw new Error("Upload failed");
      const mediaItems = await res.json();
      
      // If single image expected (like blog cover), take first
      if (mediaItems.length > 0) {
        const url = mediaItems[0].filePath;
        form.setValue("image", url);
        toast({ title: "Success", description: `${mediaItems.length} image(s) uploaded successfully` });
      }
    } catch (err) {
      toast({ title: "Upload failed", variant: "destructive" });
    } finally {
      setIsUploading(false);
    }
  }

  // Listing Mutations
  const createListingMutation = useMutation({
    mutationFn: async (data: InsertListing) => {
      const res = await apiRequest("POST", "/api/admin/listings", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      toast({ title: "Success", description: "Listing created successfully" });
      setIsListingDialogOpen(false);
      listingForm.reset();
    },
  });

  const updateListingMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertListing> }) => {
      const res = await apiRequest("PATCH", `/api/admin/listings/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      toast({ title: "Success", description: "Listing updated successfully" });
      setIsListingDialogOpen(false);
      setEditingListing(null);
      listingForm.reset();
    },
  });

  const deleteListingMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/listings/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      toast({ title: "Success", description: "Listing deleted successfully" });
    },
  });

  // Blog Mutations
  const createBlogMutation = useMutation({
    mutationFn: async (data: InsertBlog) => {
      const res = await apiRequest("POST", "/api/admin/blogs", data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      toast({ title: "Success", description: "Blog post created successfully" });
      setIsBlogDialogOpen(false);
      blogForm.reset();
    },
  });

  const updateBlogMutation = useMutation({
    mutationFn: async ({ id, data }: { id: number; data: Partial<InsertBlog> }) => {
      const res = await apiRequest("PATCH", `/api/admin/blogs/${id}`, data);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      toast({ title: "Success", description: "Blog post updated successfully" });
      setIsBlogDialogOpen(false);
      setEditingBlog(null);
      blogForm.reset();
    },
  });

  const deleteBlogMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/blogs/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      toast({ title: "Success", description: "Blog post deleted successfully" });
    },
  });

  // Lead Mutations
  const deleteLeadMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/admin/leads/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/leads"] });
      toast({ title: "Success", description: "Lead deleted successfully" });
    },
  });

  const createUserMutation = useMutation({
    mutationFn: async (data: any) => {
      console.log("API call starts with data:", data);
      const res = await apiRequest("POST", "/api/admin/create-subadmin", data);
      console.log("API call response status:", res.status);
      if (!res.ok) {
        const errorData = await res.json();
        console.log("API call error data:", errorData);
        throw new Error(errorData.message || "Failed to create sub-admin");
      }
      const result = await res.json();
      console.log("API call success result:", result);
      return result;
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Sub-admin created successfully" });
      setIsUserDialogOpen(false);
      userForm.reset();
    },
    onError: (error: Error) => {
      toast({ 
        title: "Error", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  const approveListingMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PUT", `/api/admin/listings/${id}/approve`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/listings"] });
      toast({ title: "Success", description: "Listing approved" });
    },
  });

  const approveBlogMutation = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiRequest("PUT", `/api/admin/blogs/${id}/approve`);
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/blogs"] });
      toast({ title: "Success", description: "Blog post approved" });
    },
  });

  const listingForm = useForm<InsertListing>({
    resolver: zodResolver(insertListingSchema),
    defaultValues: {
      title: "",
      description: "",
      price: 0,
      category: "Residential",
      size: "",
      offerType: "buy",
      rooms: 0,
      bedrooms: 0,
      bathrooms: 0,
      garages: 0,
      location: "",
      image: "",
    },
  });

  const blogForm = useForm<InsertBlog>({
    resolver: zodResolver(insertBlogSchema),
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      image: "",
    },
  });

  const userForm = useForm({
    resolver: zodResolver(insertUserSchema),
    defaultValues: {
      username: "",
      password: "",
    },
  });

  async function handleLogout() {
    try {
      await apiRequest("POST", "/api/admin/logout");
      queryClient.setQueryData(["/api/admin/me"], null);
      toast({ title: "Logged out", description: "You have been logged out successfully." });
      setLocation("/admin/login");
    } catch (err) {
      toast({ title: "Logout failed", variant: "destructive" });
    }
  }

  function handleEditListing(listing: Listing) {
    setEditingListing(listing);
    setListingImages(listing.images || []);
    listingForm.reset({
      title: listing.title,
      description: listing.description || "",
      price: listing.price || 0,
      category: listing.category || "Residential",
      size: listing.size || "",
      offerType: listing.offerType || "buy",
      rooms: listing.rooms || 0,
      bedrooms: listing.bedrooms || 0,
      bathrooms: listing.bathrooms || 0,
      garages: listing.garages || 0,
      location: listing.location || "",
      image: listing.image || "",
    });
    setIsListingDialogOpen(true);
  }

  function handleEditBlog(blog: Blog) {
    setEditingBlog(blog);
    blogForm.reset({
      title: blog.title,
      slug: blog.slug,
      content: blog.content || "",
      image: blog.image || "",
    });
    setIsBlogDialogOpen(true);
  }

  function openHistory(type: "listing" | "blog", id: number) {
    setHistoryType(type);
    setHistoryEntityId(id);
    setHistoryDialogOpen(true);
  }

  function onListingSubmit(data: InsertListing) {
    const finalData = { ...data, images: listingImages };
    if (editingListing) {
      updateListingMutation.mutate({ id: editingListing.id, data: finalData });
    } else {
      createListingMutation.mutate(finalData);
    }
  }

  function onBlogSubmit(data: InsertBlog) {
    if (editingBlog) {
      updateBlogMutation.mutate({ id: editingBlog.id, data });
    } else {
      createBlogMutation.mutate(data);
    }
  }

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

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LayoutDashboard className="h-6 w-6 text-primary" />
          <h1 className="text-xl font-bold text-primary">Admin Dashboard</h1>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">Logged in as {user?.username} ({user?.role})</span>
          {user?.role === "super" && (
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="icon" className="relative">
                  <Bell className="h-4 w-4" />
                  {notifications && notifications.length > 0 && (
                    <Badge variant="destructive" className="absolute -top-1 -right-1 h-4 w-4 flex items-center justify-center p-0 text-[10px]">
                      {notifications.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-80 p-0" align="end">
                <div className="p-4 border-b font-semibold">Notifications</div>
                <div className="max-h-80 overflow-y-auto">
                  {notificationsLoading ? (
                    <div className="p-4 text-center"><Loader2 className="h-4 w-4 animate-spin mx-auto" /></div>
                  ) : notifications?.length === 0 ? (
                    <div className="p-4 text-center text-sm text-gray-500">No new notifications</div>
                  ) : (
                    notifications?.map((notif) => (
                      <div 
                        key={notif.id} 
                        className="p-4 border-b hover:bg-gray-50 cursor-pointer transition-colors"
                        onClick={() => markReadMutation.mutate(notif.id)}
                      >
                        <div className="text-sm font-medium">{notif.message}</div>
                        <div className="text-[10px] text-gray-500 mt-1">
                          {new Date(notif.createdAt).toLocaleString()}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </PopoverContent>
            </Popover>
          )}
          {user?.role === "super" && (
            <Link href="/admin/moderation">
              <Button variant="outline" size="sm" className="flex items-center gap-2">
                <Check className="h-4 w-4" />
                Moderation Queue
              </Button>
            </Link>
          )}
          <Link href="/admin/trash">
            <Button variant="outline" size="sm" className="flex items-center gap-2" data-testid="button-trash">
              <Archive className="h-4 w-4" />
              Trash
            </Button>
          </Link>
          {user?.role === "super" && (
            <Dialog open={isUserDialogOpen} onOpenChange={setIsUserDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Create Sub-Admin
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Sub-Admin</DialogTitle>
                </DialogHeader>
                <Form {...userForm}>
                  <form 
                    onSubmit={(e) => {
                      e.preventDefault();
                      console.log("SUBMIT CLICKED");
                      userForm.handleSubmit((data) => {
                        console.log("Form data valid, calling mutate:", data);
                        createUserMutation.mutate(data);
                      })(e);
                    }} 
                    className="space-y-4"
                  >
                    <FormField
                      control={userForm.control}
                      name="username"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Username</FormLabel>
                          <FormControl>
                            <Input {...field} />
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
                            <Input type="password" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={createUserMutation.isPending}>
                      {createUserMutation.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Create Sub-Admin
                    </Button>
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
          )}
          <Button variant="outline" size="sm" onClick={handleLogout} className="flex items-center gap-2">
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </div>
      </header>

      <main className="flex-1 p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Listings</CardTitle>
              <Building2 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{listings?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Total active property listings</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Blogs</CardTitle>
              <FileText className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{blogs?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Total blog posts</p>
            </CardContent>
          </Card>

          <Card className="hover-elevate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Leads</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{leads?.length || 0}</div>
              <p className="text-xs text-muted-foreground mt-1">Total inquiries received</p>
            </CardContent>
          </Card>
        </div>

        <Tabs defaultValue="listings" className="space-y-6">
          <TabsList className="bg-white border w-full justify-start h-auto p-1 gap-1">
            <TabsTrigger value="listings" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2 px-4 py-2">
              <Building2 className="h-4 w-4" />
              Listings
            </TabsTrigger>
            <TabsTrigger value="blogs" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2 px-4 py-2">
              <FileText className="h-4 w-4" />
              Blogs
            </TabsTrigger>
            <TabsTrigger value="leads" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2 px-4 py-2">
              <Users className="h-4 w-4" />
              Leads
            </TabsTrigger>
            {user?.role === "super" && (
              <TabsTrigger value="audit" className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground flex items-center gap-2 px-4 py-2">
                <History className="h-4 w-4" />
                Audit Logs
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="listings" className="bg-white rounded-lg shadow-sm border p-6 m-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Building2 className="h-5 w-5 text-primary" />
                Manage Listings
              </h2>
              <Dialog open={isListingDialogOpen} onOpenChange={(open) => {
                setIsListingDialogOpen(open);
                if (!open) {
                  setEditingListing(null);
                  listingForm.reset();
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Listing
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px] overflow-y-auto max-h-[90vh]">
                  <DialogHeader>
                    <DialogTitle>{editingListing ? "Edit Listing" : "Add New Listing"}</DialogTitle>
                  </DialogHeader>
                  <Form {...listingForm}>
                    <form onSubmit={listingForm.handleSubmit(onListingSubmit)} className="space-y-4">
                      <FormField
                        control={listingForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input placeholder="Property title" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={listingForm.control}
                          name="offerType"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Offer Type</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value ?? "buy"}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select type" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="rent">For Rent</SelectItem>
                                  <SelectItem value="buy">For Sale</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Category</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value ?? "Residential"}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select category" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Industrial">Industrial</SelectItem>
                                  <SelectItem value="Commercial">Commercial</SelectItem>
                                  <SelectItem value="Residential">Residential</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={listingForm.control}
                          name="price"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Price</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  placeholder="Price" 
                                  {...field} 
                                  value={field.value ?? ""} 
                                  onChange={e => field.onChange(e.target.value === "" ? 0 : parseFloat(e.target.value))} 
                                />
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
                              <FormLabel>Land Size</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g. 500 sqm" {...field} value={field.value ?? ""} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-4 gap-4">
                        <FormField
                          control={listingForm.control}
                          name="rooms"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Rooms</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === "" ? 0 : parseInt(e.target.value))} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="bedrooms"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Bedrooms</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === "" ? 0 : parseInt(e.target.value))} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="bathrooms"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Baths</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === "" ? 0 : parseInt(e.target.value))} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={listingForm.control}
                          name="garages"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Garages</FormLabel>
                              <FormControl>
                                <Input type="number" {...field} value={field.value ?? ""} onChange={e => field.onChange(e.target.value === "" ? 0 : parseInt(e.target.value))} />
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={listingForm.control}
                        name="location"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl>
                              <Input placeholder="e.g. Nyarutarama, Kigali" {...field} value={field.value ?? ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={listingForm.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Description</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Property description" 
                                {...field} 
                                value={field.value ?? ""}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={listingForm.control}
                        name="image"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Gallery Images</FormLabel>
                            <FormControl>
                              <div className="space-y-4">
                                <div 
                                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                                    isUploading ? 'bg-gray-50 border-gray-300' : 'hover:bg-gray-50 border-gray-200'
                                  }`}
                                  onClick={() => listingFileRef.current?.click()}
                                >
                                  {isUploading ? (
                                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                                  ) : (
                                    <div className="space-y-2">
                                      <Upload className="h-8 w-8 mx-auto text-gray-400" />
                                      <div className="text-sm text-gray-600">
                                        <span className="font-semibold text-primary">Click to upload image</span>
                                      </div>
                                    </div>
                                  )}
                                  <input 
                                    type="file" 
                                    ref={listingFileRef}
                                    className="hidden" 
                                    accept="image/*"
                                    onChange={async (e) => {
                                      const file = e.target.files?.[0];
                                      if (file) {
                                        setIsUploading(true);
                                        try {
                                          const formData = new FormData();
                                          formData.append("entityType", "listing");
                                          if (editingListing) {
                                            formData.append("entityId", editingListing.id.toString());
                                          }
                                          formData.append("image", file);
                                          const res = await fetch("/api/admin/upload", {
                                            method: "POST",
                                            body: formData,
                                          });
                                          if (!res.ok) throw new Error("Upload failed");
                                          const mediaItem = await res.json();
                                          const url = mediaItem.filePath;
                                          setListingImages(prev => [...prev, url]);
                                          if (!field.value) field.onChange(url);
                                          toast({ title: "Success", description: "Image added to gallery" });
                                        } catch (err) {
                                          toast({ title: "Upload failed", variant: "destructive" });
                                        } finally {
                                          setIsUploading(false);
                                        }
                                      }
                                    }}
                                  />
                                </div>
                                
                                {listingImages.length > 0 && (
                                  <div className="grid grid-cols-3 gap-4">
                                    {listingImages.map((url, idx) => (
                                      <div key={idx} className="relative group aspect-video rounded-md overflow-hidden border">
                                        <img src={url} alt="" className="w-full h-full object-cover" />
                                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                                          <Button 
                                            type="button" 
                                            variant="destructive" 
                                            size="icon" 
                                            className="h-8 w-8"
                                            onClick={() => {
                                              const newImages = listingImages.filter((_, i) => i !== idx);
                                              setListingImages(newImages);
                                              if (field.value === url) field.onChange(newImages[0] || "");
                                            }}
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" className="w-full" disabled={createListingMutation.isPending || updateListingMutation.isPending || isUploading}>
                        {createListingMutation.isPending || updateListingMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          editingListing ? "Update Listing" : "Create Listing"
                        )}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-sm font-semibold">Title</th>
                    <th className="p-3 text-sm font-semibold">Category</th>
                    <th className="p-3 text-sm font-semibold">Type</th>
                    <th className="p-3 text-sm font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {listingsLoading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </td>
                    </tr>
                  ) : listings?.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-gray-500">
                        No listings found.
                      </td>
                    </tr>
                  ) : (
                    listings?.map((listing) => (
                      <tr key={listing.id} className="border-b hover:bg-gray-50/50">
                        <td className="p-3 text-sm font-medium">{listing.title}</td>
                        <td className="p-3 text-sm text-gray-600">{listing.category}</td>
                        <td className="p-3 text-sm text-gray-600 capitalize">{listing.offerType}</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <div className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${listing.approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {listing.approved ? 'Approved' : 'Pending'}
                            </div>
                            {user?.role === "super" && !listing.approved && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-8 text-xs"
                                onClick={() => approveListingMutation.mutate(listing.id)}
                                disabled={approveListingMutation.isPending}
                              >
                                Approve
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => openHistory("listing", listing.id)} data-testid={`button-history-listing-${listing.id}`}>
                              <History className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleEditListing(listing)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => {
                              if (confirm("Are you sure you want to delete this listing?")) {
                                deleteListingMutation.mutate(listing.id);
                              }
                            }} className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="blogs" className="bg-white rounded-lg shadow-sm border p-6 m-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Manage Blogs
              </h2>
              <Dialog open={isBlogDialogOpen} onOpenChange={(open) => {
                setIsBlogDialogOpen(open);
                if (!open) {
                  setEditingBlog(null);
                  blogForm.reset();
                }
              }}>
                <DialogTrigger asChild>
                  <Button className="flex items-center gap-2">
                    <Plus className="h-4 w-4" />
                    Add Blog Post
                  </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-[600px]">
                  <DialogHeader>
                    <DialogTitle>{editingBlog ? "Edit Blog Post" : "Add New Blog Post"}</DialogTitle>
                  </DialogHeader>
                  <Form {...blogForm}>
                    <form onSubmit={blogForm.handleSubmit(onBlogSubmit)} className="space-y-4">
                      <FormField
                        control={blogForm.control}
                        name="title"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Title</FormLabel>
                            <FormControl>
                              <Input placeholder="Blog title" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={blogForm.control}
                        name="slug"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Slug</FormLabel>
                            <FormControl>
                              <Input placeholder="blog-post-slug" {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={blogForm.control}
                        name="image"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Cover Image</FormLabel>
                            <FormControl>
                              <div className="space-y-4">
                                <div 
                                  className={`border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors ${
                                    isUploading ? 'bg-gray-50 border-gray-300' : 'hover:bg-gray-50 border-gray-200'
                                  }`}
                                  onClick={() => blogFileRef.current?.click()}
                                >
                                  {isUploading ? (
                                    <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                                  ) : field.value ? (
                                    <div className="relative group inline-block">
                                      <img 
                                        src={field.value} 
                                        alt="Preview" 
                                        className="max-h-32 rounded-md mx-auto" 
                                      />
                                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center rounded-md transition-opacity">
                                        <Upload className="h-6 w-6 text-white" />
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="space-y-2">
                                      <Upload className="h-8 w-8 mx-auto text-gray-400" />
                                      <div className="text-sm text-gray-600">
                                        <span className="font-semibold text-primary">Click to upload</span>
                                      </div>
                                    </div>
                                  )}
                                  <input 
                                    type="file" 
                                    className="hidden" 
                                    ref={blogFileRef}
                                    accept="image/*"
                                    multiple
                                    onChange={(e) => {
                                      const files = e.target.files;
                                      if (files) handleImageUpload(files, blogForm);
                                    }}
                                  />
                                </div>
                                {field.value && (
                                  <div className="flex items-center justify-between text-xs text-gray-500 bg-gray-50 p-2 rounded border">
                                    <span className="truncate max-w-[200px]">{field.value}</span>
                                    <Button 
                                      type="button" 
                                      variant="ghost" 
                                      size="icon" 
                                      className="h-6 w-6"
                                      onClick={() => field.onChange("")}
                                    >
                                      <X className="h-3 w-3" />
                                    </Button>
                                  </div>
                                )}
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={blogForm.control}
                        name="content"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Content</FormLabel>
                            <FormControl>
                              <Textarea placeholder="Blog content" className="min-h-[200px]" {...field} value={field.value ?? ""} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit" className="w-full" disabled={createBlogMutation.isPending || updateBlogMutation.isPending || isUploading}>
                        {createBlogMutation.isPending || updateBlogMutation.isPending ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          editingBlog ? "Update Post" : "Create Post"
                        )}
                      </Button>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-sm font-semibold">Title</th>
                    <th className="p-3 text-sm font-semibold">Slug</th>
                    <th className="p-3 text-sm font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {blogsLoading ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </td>
                    </tr>
                  ) : blogs?.length === 0 ? (
                    <tr>
                      <td colSpan={3} className="p-8 text-center text-gray-500">
                        No blog posts found. Start by adding one.
                      </td>
                    </tr>
                  ) : (
                    blogs?.map((blog) => (
                      <tr key={blog.id} className="border-b hover:bg-gray-50/50">
                        <td className="p-3 text-sm font-medium">{blog.title}</td>
                        <td className="p-3 text-sm text-gray-500">{blog.slug}</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-3">
                            <div className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${blog.approved ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {blog.approved ? 'Approved' : 'Pending'}
                            </div>
                            {user?.role === "super" && !blog.approved && (
                              <Button 
                                variant="outline" 
                                size="sm" 
                                className="h-8 text-xs"
                                onClick={() => approveBlogMutation.mutate(blog.id)}
                                disabled={approveBlogMutation.isPending}
                              >
                                Approve
                              </Button>
                            )}
                            <Button variant="ghost" size="icon" onClick={() => openHistory("blog", blog.id)} data-testid={`button-history-blog-${blog.id}`}>
                              <History className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => handleEditBlog(blog)}>
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="icon" onClick={() => {
                              if (confirm("Are you sure you want to delete this blog post?")) {
                                deleteBlogMutation.mutate(blog.id);
                              }
                            }} className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>

          <TabsContent value="leads" className="bg-white rounded-lg shadow-sm border p-6 m-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <Users className="h-5 w-5 text-primary" />
                Manage Leads
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-sm font-semibold">Name</th>
                    <th className="p-3 text-sm font-semibold">Email</th>
                    <th className="p-3 text-sm font-semibold">Phone</th>
                    <th className="p-3 text-sm font-semibold text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {leadsLoading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </td>
                    </tr>
                  ) : leads?.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-gray-500">
                        No leads found.
                      </td>
                    </tr>
                  ) : (
                    leads?.map((lead) => (
                      <tr key={lead.id} className="border-b hover:bg-gray-50/50">
                        <td className="p-3 text-sm font-medium">{lead.name}</td>
                        <td className="p-3 text-sm text-gray-500">{lead.email}</td>
                        <td className="p-3 text-sm text-gray-500">{lead.phone || 'N/A'}</td>
                        <td className="p-3 text-right">
                          <div className="flex items-center justify-end gap-2">
                            {user?.role === "super" && (
                              <Button variant="ghost" size="icon" className="text-destructive hover:text-destructive" onClick={() => deleteLeadMutation.mutate(lead.id)}>
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            )}
                            <Dialog>
                              <DialogTrigger asChild>
                                <Button variant="ghost" size="icon">
                                  <FileText className="h-4 w-4" />
                                </Button>
                              </DialogTrigger>
                              <DialogContent>
                                <DialogHeader>
                                  <DialogTitle>Lead Details</DialogTitle>
                                </DialogHeader>
                                <div className="space-y-4">
                                  <div>
                                    <label className="text-sm font-semibold text-gray-500">From</label>
                                    <p className="text-sm">{lead.name} ({lead.email})</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-semibold text-gray-500">Phone</label>
                                    <p className="text-sm">{lead.phone || 'Not provided'}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-semibold text-gray-500">Message</label>
                                    <p className="text-sm whitespace-pre-wrap">{lead.message || 'No message provided'}</p>
                                  </div>
                                  <div>
                                    <label className="text-sm font-semibold text-gray-500">Received On</label>
                                    <p className="text-sm">{lead.createdAt ? new Date(lead.createdAt).toLocaleString() : 'N/A'}</p>
                                  </div>
                                </div>
                              </DialogContent>
                            </Dialog>
                            <Button variant="ghost" size="icon" onClick={() => {
                              if (confirm("Are you sure you want to delete this lead?")) {
                                deleteLeadMutation.mutate(lead.id);
                              }
                            }} className="text-destructive hover:text-destructive">
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>
          <TabsContent value="audit" className="bg-white rounded-lg shadow-sm border p-6 m-0">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold flex items-center gap-2">
                <History className="h-5 w-5 text-primary" />
                Audit Logs
              </h2>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="p-3 text-sm font-semibold">User</th>
                    <th className="p-3 text-sm font-semibold">Action</th>
                    <th className="p-3 text-sm font-semibold">Item</th>
                    <th className="p-3 text-sm font-semibold">Time</th>
                  </tr>
                </thead>
                <tbody>
                  {auditLoading ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center">
                        <Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" />
                      </td>
                    </tr>
                  ) : auditLogs?.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="p-8 text-center text-gray-500">
                        No logs found.
                      </td>
                    </tr>
                  ) : (
                    auditLogs?.map((log) => (
                      <tr key={log.id} className="border-b hover:bg-gray-50/50">
                        <td className="p-3 text-sm font-medium">{log.username || 'Unknown'}</td>
                        <td className="p-3 text-sm">
                          <span className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider ${
                            log.action === 'create' ? 'bg-blue-100 text-blue-700' :
                            log.action === 'edit' ? 'bg-amber-100 text-amber-700' :
                            log.action === 'approve' ? 'bg-green-100 text-green-700' :
                            'bg-red-100 text-red-700'
                          }`}>
                            {log.action}
                          </span>
                        </td>
                        <td className="p-3 text-sm text-gray-500">
                          <span className="capitalize">{log.entityType}</span> #{log.entityId}
                        </td>
                        <td className="p-3 text-sm text-gray-500">{new Date(log.timestamp).toLocaleString()}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Dialog open={historyDialogOpen} onOpenChange={setHistoryDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <History className="h-5 w-5" />
              Version History
            </DialogTitle>
          </DialogHeader>
          <ScrollArea className="max-h-[400px]">
            {versionsLoading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin text-primary" />
              </div>
            ) : versions?.length === 0 ? (
              <p className="text-center text-gray-500 py-8">No previous versions found</p>
            ) : (
              <div className="space-y-3">
                {versions?.map((version) => {
                  const data = version.data as any;
                  return (
                    <Card key={version.id} className="border" data-testid={`card-version-${version.id}`}>
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-sm">{data.title}</p>
                            <p className="text-xs text-gray-500">
                              Edited by {version.username || 'Unknown'} on {new Date(version.createdAt!).toLocaleString()}
                            </p>
                            {data.approved !== undefined && (
                              <Badge variant={data.approved ? "default" : "secondary"} className="mt-1 text-[10px]">
                                {data.approved ? 'Was Approved' : 'Was Pending'}
                              </Badge>
                            )}
                          </div>
                          {user?.role === "super" && (
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                if (historyType === "listing" && historyEntityId) {
                                  rollbackListingMutation.mutate({ id: historyEntityId, versionId: version.id });
                                } else if (historyType === "blog" && historyEntityId) {
                                  rollbackBlogMutation.mutate({ id: historyEntityId, versionId: version.id });
                                }
                              }}
                              disabled={rollbackListingMutation.isPending || rollbackBlogMutation.isPending}
                              data-testid={`button-restore-version-${version.id}`}
                            >
                              {(rollbackListingMutation.isPending || rollbackBlogMutation.isPending) ? (
                                <Loader2 className="h-4 w-4 animate-spin" />
                              ) : (
                                <RotateCcw className="h-4 w-4 mr-1" />
                              )}
                              Restore
                            </Button>
                          )}
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
}
