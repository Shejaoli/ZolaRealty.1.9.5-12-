import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, Building2, Ruler, Home } from "lucide-react";
import type { Listing } from "@shared/schema";
import { Link } from "wouter";

interface PropertyCardProps {
  listing: Listing;
}

export function PropertyCard({ listing }: PropertyCardProps) {
  // Use 'image' property from schema instead of 'images'
  const rawImage = listing.image || "/images/properties/property-fallback.jpg";
  const mainImage = rawImage.startsWith('http') || rawImage.startsWith('/') ? rawImage : `/uploads/original/${rawImage}`;

  return (
    <Card className="overflow-hidden group flex flex-col h-full border-border/50 hover:border-primary/20 hover:-translate-y-1">
      <div className="relative h-48 sm:h-64 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent z-10" />
        {/* Dynamic property image */}
        <img 
          src={mainImage} 
          alt={listing.title}
          onError={(e) => {
            e.currentTarget.src = "/images/properties/property-fallback.jpg";
          }}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
        <Badge className="absolute top-4 right-4 z-20 bg-accent hover:bg-accent/90">
          {listing.offerType === 'rent' ? 'For Rent' : 'For Sale'}
        </Badge>
        <Badge variant="secondary" className="absolute top-4 left-4 z-20 backdrop-blur-md bg-white/90">
          {listing.category}
        </Badge>
        <div className="absolute bottom-4 left-4 z-20 text-white">
          <p className="font-bold text-lg">
            {listing.price ? `RWF ${listing.price.toLocaleString()}` : 'Price on request'}
            {listing.offerType === 'rent' && <span className="text-sm font-normal"> /month</span>}
          </p>
        </div>
      </div>
      
      <CardHeader>
        <CardTitle className="line-clamp-1">{listing.title}</CardTitle>
        <CardDescription className="flex items-center mt-2">
          <Building2 className="w-4 h-4 mr-1 text-accent" />
          <span className="line-clamp-1">{listing.category}</span>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Home className="w-4 h-4 mr-2" />
            {listing.bedrooms || 0} Bed / {listing.bathrooms || 0} Bath
          </div>
          <div className="flex items-center">
            <Ruler className="w-4 h-4 mr-2" />
            {listing.size}
          </div>
        </div>
        <p className="text-sm text-muted-foreground line-clamp-2">
          {listing.description}
        </p>
      </CardContent>
      
      <CardFooter className="pt-0">
        <Link href={`/listings/${listing.id}`} className="w-full">
          <Button className="w-full group-hover:bg-primary group-hover:text-white" variant="outline">
            View Details 
            <ArrowRight className="w-4 h-4 ml-2 transition-transform group-hover:translate-x-1" />
          </Button>
        </Link>
      </CardFooter>
    </Card>
  );
}
