import { useRoute } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useCreateContact } from "@/hooks/use-contacts";
import { MapPin, Building2, Ruler, Phone, Mail, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactSchema, Listing } from "@shared/schema";
import { useQuery } from "@tanstack/react-query";

const formSchema = insertContactSchema.extend({
  propertyId: z.number().optional(),
});

type FormValues = z.infer<typeof formSchema>;

export default function ListingDetail() {
  const [match, params] = useRoute("/listings/:id");
  const id = parseInt(params?.id || "0");
  const { data: listing, isLoading } = useQuery<Listing>({
    queryKey: [`/api/listings/${id}`],
  });
  const { mutate: sendMessage, isPending } = useCreateContact();
  const { toast } = useToast();
  
  // Use first image as main, others as gallery
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      propertyId: id,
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

  const images = (listing.images as string[]) || [];
  const features = (listing.features as string[]) || [];

  const onSubmit = (data: FormValues) => {
    const payload = { ...data, listingId: id };
    apiRequest("POST", "/api/public/leads", payload)
      .then(() => {
        toast({ title: "Success", description: "Your inquiry has been sent." });
        form.reset();
      })
      .catch((err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      });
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
              <div className="aspect-video rounded-2xl overflow-hidden bg-muted relative">
                <img 
                  src={images[activeImageIndex] || "https://images.unsplash.com/photo-1582407947304-fd86f028f716"} 
                  alt={listing.title}
                  className="w-full h-full object-cover"
                />
                <Badge className="absolute top-4 left-4 text-lg py-1 px-3 bg-accent text-white">
                  {listing.status}
                </Badge>
              </div>
              {images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2">
                  {images.map((img, idx) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImageIndex(idx)}
                      className={`relative flex-shrink-0 w-24 h-24 rounded-lg overflow-hidden border-2 transition-all ${
                        activeImageIndex === idx ? "border-accent ring-2 ring-accent/20" : "border-transparent opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img src={img} alt={`View ${idx}`} className="w-full h-full object-cover" />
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
                  <div className="flex items-center text-muted-foreground text-lg">
                    <MapPin className="w-5 h-5 mr-2" />
                    {listing.location}
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-3xl font-bold text-primary">{listing.price}</div>
                  <div className="text-muted-foreground">Price</div>
                </div>
              </div>

              <div className="flex gap-6 py-6 border-y border-border">
                <div className="flex items-center">
                  <div className="p-3 bg-muted rounded-full mr-3">
                    <Building2 className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Type</p>
                    <p className="font-semibold">{listing.type}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <div className="p-3 bg-muted rounded-full mr-3">
                    <Ruler className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Size</p>
                    <p className="font-semibold">{listing.size}</p>
                  </div>
                </div>
              </div>

              <div className="mt-8">
                <h3 className="text-xl font-bold mb-4">Description</h3>
                <p className="text-muted-foreground leading-relaxed whitespace-pre-wrap">
                  {listing.description}
                </p>
              </div>

              {features.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-xl font-bold mb-4">Features</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {features.map((feature, idx) => (
                      <div key={idx} className="flex items-center text-muted-foreground">
                        <CheckCircle2 className="w-5 h-5 mr-2 text-accent" />
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              )}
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
                  <a href="mailto:ndisanzemarine@gmail.com" className="flex items-center hover:text-accent transition-colors">
                    <Mail className="w-4 h-4 mr-3" /> ndisanzemarine@gmail.com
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
