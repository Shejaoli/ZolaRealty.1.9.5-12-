import { useRoute } from "wouter";
import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  MapPin, 
  Building2, 
  Ruler, 
  Phone, 
  Mail, 
  CheckCircle2, 
  ArrowLeft, 
  Loader2, 
  Home, 
  Share2, 
  Heart, 
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight,
  Maximize2
} from "lucide-react";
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

  const { data: media = [] } = useQuery<any[]>({
    queryKey: ["/api/public/media", "listing", id],
    enabled: !!listing,
    queryFn: async () => {
      const res = await fetch(`/api/admin/media/listing/${id}`); // Note: Using admin route for now as per previous turn, but should ideally be public
      if (!res.ok) return [];
      return res.json();
    }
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

  const images = listing ? (media.length > 0 
    ? media.map(m => m.filePath)
    : listing.images && listing.images.length > 0 
      ? listing.images.map(img => img.startsWith('http') || img.startsWith('/') ? img : `/uploads/original/${img}`)
      : listing.image ? [listing.image.startsWith('http') || listing.image.startsWith('/') ? listing.image : `/uploads/original/${listing.image}`] : ["https://images.unsplash.com/photo-1582407947304-fd86f028f716"]
  ) : ["https://images.unsplash.com/photo-1582407947304-fd86f028f716"];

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
      {/* Hero Gallery Section */}
      <section className="relative h-[60vh] md:h-[70vh] bg-slate-900 overflow-hidden">
        <div className="absolute inset-0 bg-slate-800 flex items-center justify-center">
          <img 
            src={images[activeImageIndex]} 
            alt={listing.title}
            className="max-w-full max-h-full object-contain transition-all duration-700 shadow-2xl"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-slate-900/60 via-transparent to-transparent pointer-events-none" />
        </div>

        {/* Gallery Controls */}
        <div className="absolute inset-0 flex flex-col justify-between p-4 md:p-8 pointer-events-none">
          <div className="flex justify-between items-start pointer-events-auto">
            <Link href="/listings">
              <Button variant="outline" className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back
              </Button>
            </Link>
            <div className="flex gap-2">
              <Button size="icon" variant="outline" className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20">
                <Share2 className="w-4 h-4" />
              </Button>
              <Button size="icon" variant="outline" className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20">
                <Heart className="w-4 h-4" />
              </Button>
            </div>
          </div>

          <div className="flex justify-between items-end pointer-events-auto">
            <div className="bg-slate-900/60 backdrop-blur-md text-white px-4 py-2 rounded-full text-sm font-medium flex items-center gap-2">
              <Camera className="w-4 h-4" />
              {activeImageIndex + 1} / {images.length}
            </div>
            <div className="flex gap-2">
              <Button 
                size="icon" 
                variant="outline" 
                className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20"
                onClick={() => setActiveImageIndex(prev => (prev === 0 ? images.length - 1 : prev - 1))}
              >
                <ChevronLeft className="w-5 h-5" />
              </Button>
              <Button 
                size="icon" 
                variant="outline" 
                className="bg-white/10 backdrop-blur-md border-white/20 text-white hover:bg-white/20"
                onClick={() => setActiveImageIndex(prev => (prev === images.length - 1 ? 0 : prev + 1))}
              >
                <ChevronRight className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Thumbnail Navigation */}
        {images.length > 1 && (
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2 p-2 bg-white/10 backdrop-blur-md rounded-xl border border-white/20">
            {images.slice(0, 6).map((img, idx) => (
              <button
                key={idx}
                onClick={() => setActiveImageIndex(idx)}
                className={`w-12 h-12 md:w-16 md:h-16 rounded-lg overflow-hidden border-2 transition-all ${
                  activeImageIndex === idx ? "border-accent scale-110" : "border-transparent opacity-60 hover:opacity-100"
                }`}
              >
                <img src={img} alt="" className="w-full h-full object-cover" />
              </button>
            ))}
            {images.length > 6 && (
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-lg bg-slate-900/60 flex items-center justify-center text-white text-xs font-bold border border-white/20">
                +{images.length - 6}
              </div>
            )}
          </div>
        )}
      </section>

      <div className="container mx-auto px-4 md:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Left Column: Property Details */}
          <div className="lg:col-span-2 space-y-12">
            {/* Header */}
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-3">
                <Badge variant="secondary" className="bg-accent/10 text-accent hover:bg-accent/20 font-bold px-3 py-1">
                  {listing.offerType === 'rent' ? 'FOR RENT' : 'FOR SALE'}
                </Badge>
                <Badge variant="outline" className="border-primary/20 text-primary font-medium px-3 py-1">
                  {listing.category}
                </Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-slate-900">{listing.title}</h1>
              <div className="flex items-center text-slate-500 gap-2">
                <MapPin className="w-5 h-5 text-accent" />
                <span className="text-lg">{listing.location || 'Kigali, Rwanda'}</span>
              </div>
              <div className="pt-4">
                <span className="text-4xl font-bold text-primary">
                  {listing.price ? `RWF ${listing.price.toLocaleString()}` : 'Price on request'}
                </span>
                {listing.offerType === 'rent' && <span className="text-slate-500 text-xl ml-2">/ month</span>}
              </div>
            </div>

            {/* Quick Specs Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-8 bg-slate-50 rounded-3xl border border-slate-100">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Ruler className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Land Size</span>
                </div>
                <p className="text-xl font-bold text-slate-900">{listing.size || 'N/A'}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Home className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Bedrooms</span>
                </div>
                <p className="text-xl font-bold text-slate-900">{listing.bedrooms || 0}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <CheckCircle2 className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Bathrooms</span>
                </div>
                <p className="text-xl font-bold text-slate-900">{listing.bathrooms || 0}</p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-slate-500 mb-2">
                  <Calendar className="w-5 h-5" />
                  <span className="text-xs font-bold uppercase tracking-wider">Listed Date</span>
                </div>
                <p className="text-xl font-bold text-slate-900">
                  {new Date(listing.createdAt || Date.now()).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                </p>
              </div>
            </div>

            {/* About the Property */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 pb-2 border-b-2 border-accent w-max">About This Property</h2>
              <div className="text-slate-600 leading-relaxed text-lg prose prose-slate max-w-none">
                <p className="whitespace-pre-wrap">{listing.description}</p>
              </div>
            </div>

            {/* Features/Amenities */}
            <div className="space-y-6">
              <h2 className="text-2xl font-bold text-slate-900 pb-2 border-b-2 border-accent w-max">Property Features</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { label: "Property Type", value: listing.category },
                  { label: "Rooms", value: listing.rooms },
                  { label: "Garages", value: listing.garages },
                  { label: "Location", value: "Kigali, Rwanda" }
                ].map((feature, i) => (
                  <div key={i} className="flex items-center justify-between p-4 bg-white border border-slate-100 rounded-xl">
                    <span className="text-slate-500 font-medium">{feature.label}</span>
                    <span className="text-slate-900 font-bold">{feature.value || 'None'}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column: Sticky Contact Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24 overflow-hidden border-none shadow-2xl rounded-[2rem]">
              <div className="bg-primary p-8 text-white">
                <h3 className="text-2xl font-bold mb-6">Contact Agent</h3>
                <div className="flex items-center gap-5">
                  <div className="relative">
                    <img 
                      src="/assets/ceo-portrait.jpg" 
                      alt="Marine Ndisanze" 
                      className="w-20 h-20 rounded-2xl object-cover border-2 border-white/20" 
                    />
                    <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-2 border-primary rounded-full" />
                  </div>
                  <div>
                    <p className="text-xl font-bold">Marine Ndisanze</p>
                    <p className="text-white/70 font-medium">Lead Property Advisory</p>
                  </div>
                </div>
              </div>
              
              <div className="p-8 space-y-6 bg-white">
                <div className="grid grid-cols-1 gap-4">
                  <Button variant="outline" asChild className="w-full justify-start h-12 border-slate-200 hover:border-accent hover:text-accent font-semibold rounded-xl">
                    <a href="tel:+250783690402">
                      <Phone className="w-5 h-5 mr-3 text-accent" /> +250 783 690 402
                    </a>
                  </Button>
                  <Button variant="outline" asChild className="w-full justify-start h-12 border-slate-200 hover:border-accent hover:text-accent font-semibold rounded-xl">
                    <a href="mailto:zolarealestateconsultancy@gmail.com">
                      <Mail className="w-5 h-5 mr-3 text-accent" /> Send Email
                    </a>
                  </Button>
                </div>

                <div className="relative py-4">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-slate-100" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-white px-2 text-slate-400 font-bold tracking-widest">Or Inquiry Below</span>
                  </div>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <Input 
                      placeholder="Your Full Name" 
                      className="h-12 bg-slate-50 border-transparent focus:bg-white rounded-xl"
                      {...form.register("name")} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Input 
                      placeholder="Email Address" 
                      type="email" 
                      className="h-12 bg-slate-50 border-transparent focus:bg-white rounded-xl"
                      {...form.register("email")} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Input 
                      placeholder="Phone (Optional)" 
                      className="h-12 bg-slate-50 border-transparent focus:bg-white rounded-xl"
                      {...form.register("phone")} 
                    />
                  </div>
                  <div className="space-y-2">
                    <Textarea 
                      placeholder="How can we help you?" 
                      className="min-h-[120px] bg-slate-50 border-transparent focus:bg-white rounded-xl resize-none"
                      {...form.register("message")}
                    />
                  </div>
                  <Button type="submit" className="w-full h-14 bg-accent hover:bg-accent/90 text-white font-bold text-lg rounded-xl shadow-lg shadow-accent/20 transition-all hover:-translate-y-1 active:translate-y-0" disabled={isPending}>
                    {isPending ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="w-5 h-5 animate-spin" /> Sending...
                      </span>
                    ) : "Submit Inquiry"}
                  </Button>
                </form>

                <p className="text-center text-xs text-slate-400 pt-4">
                  By clicking submit, you agree to our <Link href="/terms" className="underline hover:text-accent">Terms & Privacy</Link>
                </p>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
