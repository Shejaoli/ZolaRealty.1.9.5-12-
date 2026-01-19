import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { insertListingSchema, insertPostSchema, type InsertListing, type InsertPost } from "@shared/schema";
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
import { Loader2, Building2, FileText, Plus, Image as ImageIcon } from "lucide-react";

export default function Admin() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("listing");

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

  const createListingMutation = useMutation({
    mutationFn: async (data: InsertListing) => {
      const res = await apiRequest("POST", "/api/listings", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Listing created successfully" });
      listingForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/listings"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  const createPostMutation = useMutation({
    mutationFn: async (data: InsertPost) => {
      const res = await apiRequest("POST", "/api/posts", data);
      return res.json();
    },
    onSuccess: () => {
      toast({ title: "Success", description: "Post created successfully" });
      postForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/posts"] });
    },
    onError: (error: Error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    },
  });

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="flex flex-col gap-8">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
            <p className="text-muted-foreground mt-2">Manage your property listings and blog posts.</p>
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-8">
              <TabsTrigger value="listing" className="flex items-center gap-2">
                <Building2 className="w-4 h-4" />
                Property Listing
              </TabsTrigger>
              <TabsTrigger value="post" className="flex items-center gap-2">
                <FileText className="w-4 h-4" />
                Blog Post
              </TabsTrigger>
            </TabsList>

            <TabsContent value="listing">
              <Card>
                <CardHeader>
                  <CardTitle>Create New Property Listing</CardTitle>
                  <CardDescription>Enter details about the industrial or commercial property.</CardDescription>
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
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                              <Select onValueChange={field.onChange} defaultValue={field.value || "available"}>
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
                          <Plus className="w-4 h-4 mr-2" />
                        )}
                        Create Listing
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="post">
              <Card className="border-none shadow-none bg-transparent">
                <CardHeader className="px-0">
                  <CardTitle className="text-2xl">Start a post</CardTitle>
                  <CardDescription>Share your professional insights with the Zola community.</CardDescription>
                </CardHeader>
                <CardContent className="px-0">
                  <Form {...postForm}>
                    <form onSubmit={postForm.handleSubmit((data) => createPostMutation.mutate(data))} className="space-y-4">
                      <Card className="overflow-hidden border-muted/20 shadow-sm">
                        <CardContent className="p-4 space-y-4">
                          <FormField
                            control={postForm.control}
                            name="title"
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Input 
                                    placeholder="Title of your insight..." 
                                    className="text-lg font-bold border-none focus-visible:ring-0 px-0 h-auto" 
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
                            name="content"
                            render={({ field }) => (
                              <FormItem>
                                <FormControl>
                                  <Textarea 
                                    placeholder="What do you want to talk about?" 
                                    className="min-h-[200px] border-none focus-visible:ring-0 px-0 resize-none text-base" 
                                    {...field} 
                                  />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </CardContent>
                        
                        <div className="px-4 py-3 bg-muted/30 border-t border-muted/20 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <Button variant="ghost" size="sm" type="button" className="text-muted-foreground hover:text-primary gap-2 h-9 px-3">
                              <ImageIcon className="w-5 h-5" />
                              <span className="hidden sm:inline">Media</span>
                            </Button>
                            <FormField
                              control={postForm.control}
                              name="slug"
                              render={({ field }) => (
                                <FormItem className="space-y-0">
                                  <FormControl>
                                    <Input 
                                      placeholder="url-slug" 
                                      className="h-8 w-32 text-xs border-muted/20 bg-background" 
                                      {...field} 
                                    />
                                  </FormControl>
                                </FormItem>
                              )}
                            />
                          </div>
                          
                          <div className="flex items-center gap-3">
                            <FormField
                              control={postForm.control}
                              name="published"
                              render={({ field }) => (
                                <FormItem className="flex items-center space-x-2 space-y-0">
                                  <FormControl>
                                    <Switch checked={!!field.value} onCheckedChange={field.onChange} className="scale-75" />
                                  </FormControl>
                                  <FormLabel className="text-xs font-medium text-muted-foreground cursor-pointer">Public</FormLabel>
                                </FormItem>
                              )}
                            />
                            <Button 
                              type="submit" 
                              size="sm"
                              className="rounded-full px-6 font-semibold" 
                              disabled={createPostMutation.isPending}
                              data-testid="button-create-post"
                            >
                              {createPostMutation.isPending ? (
                                <Loader2 className="w-4 h-4 animate-spin" />
                              ) : (
                                "Post"
                              )}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </Layout>
  );
}
