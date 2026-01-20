import { useRoute } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { MapPin, Building2, Ruler, Phone, Mail, CheckCircle2, ArrowLeft, Loader2, Home } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertLeadSchema, Listing } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

const formSchema = insertLeadSchema;

type FormValues = z.infer<typeof formSchema>;

export default function ListingDetail() {
  const [match, params] = useRoute("/listings/:id");
  const id = parseInt(params?.id || "0");
  const { data: listing, isLoading } = useQuery<Listing>({
    queryKey: [`/api/public/listings/${id}`],
    queryFn: async () => {
      const res = await fetch(`/api/public/listings/${id}`);
      if (!res.ok) throw new Error("Listing not found");
      return res.json();
    }
  });
  const { toast } = useToast();
  const [isPending, setIsPending] = useState(false);
  
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      listingId: id,
      message: "I am interested in this property. Please contact me.",
    },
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

  if (!listing) {
    return (
      <Layout>
        <div className="h-[60vh] flex flex-col items-center justify-center">
          <h2 className="text-2xl font-bold mb-4">Listing not found</h2>
          <Link href="/listings">
            <Button>Back to Listings</Button>
          </Link>
        </div>
      </Layout>
    );
  }

  const images = listing.images && listing.images.length > 0 
    ? listing.images.map(img => img.startsWith('http') || img.startsWith('/') ? img : `/uploads/original/${img}`)
    : listing.image ? [listing.image.startsWith('http') || listing.image.startsWith('/') ? listing.image : `/uploads/original/${listing.image}`] : [];

  const features: string[] = [];

  const onSubmit = (data: FormValues) => {
    setIsPending(true);
    apiRequest("POST", "/api/public/contacts", { ...data, listingId: id })
      .then(() => {
        toast({ title: "Success", description: "Your inquiry has been sent." });
        form.reset();
      })
      .catch((err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      })
      .finally(() => setIsPending(false));
  };

  return (
    <Layout>
      <div className="container mx-auto px-4 py-8">
        <Link href="/listings" className="inline-flex items-center text-muted-foreground hover:text-primary mb-6 transition-colors">
          <ArrowLeft className="w-4 h-4 mr-2" /> Back to Listings
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            
            {/* Gallery */}
            <div className="space-y-4">
              <div className="aspect-video rounded-2xl overflow-hidden bg-muted relative border shadow-sm">
                <img 
                  src={images[activeImageIndex] || "https://images.unsplash.com/photo-1582407947304-fd86f028f716"} 
                  alt={listing.title}
                  className="w-full h-full object-cover transition-all duration-500"
                />
              </div>
              
              {images.length > 1 && (
                <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`aspect-square rounded-lg overflow-hidden border-2 transition-all ${
                        activeImageIndex === idx ? "border-primary ring-2 ring-primary/20" : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt={`${listing.title} ${idx + 1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Details */}
            <div>
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h1 className="text-3xl md:text-4xl font-bold font-display mb-2">{listing.title}</h1>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary">
                    {listing.price ? `RWF ${listing.price.toLocaleString()}` : 'Price on request'}
                  </div>
                  <div className="text-muted-foreground">Price</div>
                </div>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-8 border-y my-8">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <Building2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Type</p>
                    <p className="font-semibold">{listing.category}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <Ruler className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Land Size</p>
                    <p className="font-semibold">{listing.size}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <Home className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Rooms</p>
                    <p className="font-semibold">{listing.bedrooms || 0} Bed / {listing.bathrooms || 0} Bath</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/5 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground uppercase font-bold tracking-wider">Status</p>
                    <p className="font-semibold capitalize">{listing.offerType === 'rent' ? 'For Rent' : 'For Sale'}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">Description</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {listing.description}
                </p>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 shadow-lg border-t-4 border-t-accent">
              <div className="p-6">
                <h3 className="text-xl font-bold mb-6">Interested?</h3>
                
                <div className="flex items-center gap-4 mb-6">
                  <img src="/assets/ceo-portrait.jpg" alt="Agent" className="w-16 h-16 rounded-full object-cover border-2 border-white shadow-md" />
                  <div>
                    <p className="font-bold">Marine Ndisanze</p>
                    <p className="text-sm text-muted-foreground">Lead Consultant</p>
                  </div>
                </div>

                <div className="space-y-4 mb-6 text-sm">
                  <a href="tel:+250783690402" className="flex items-center hover:text-accent transition-colors">
                    <Phone className="w-4 h-4 mr-3" /> +250 783 690 402
                  </a>
                  <a href="mailto:zolarealestateconsultancy@gmail.com" className="flex items-center hover:text-accent transition-colors">
                    <Mail className="w-4 h-4 mr-3" /> zolarealestateconsultancy@gmail.com
                  </a>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <Input 
                    placeholder="Your Name" 
                    {...form.register("name")} 
                  />
                  <Input 
                    placeholder="Email Address" 
                    type="email" 
                    {...form.register("email")} 
                  />
                  <Input 
                    placeholder="Phone Number" 
                    {...form.register("phone")} 
                  />
                  <Textarea 
                    placeholder="Message" 
                    className="min-h-[100px]"
                    {...form.register("message")}
                  />
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90" disabled={isPending}>
                    {isPending ? "Sending..." : "Send Inquiry"}
                  </Button>
                </form>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
