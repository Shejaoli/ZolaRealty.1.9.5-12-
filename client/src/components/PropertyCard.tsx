import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, ArrowRight, Building2, Ruler } from "lucide-react";
import type { Listing } from "@shared/schema";
import { Link } from "wouter";

interface PropertyCardProps {
  listing: Listing;
}

export function PropertyCard({ listing }: PropertyCardProps) {
  const images = listing.images as string[];
  const rawImage = images && images.length > 0 ? images[0] : "/images/properties/property-fallback.jpg";
  const mainImage = rawImage.startsWith('http') || rawImage.startsWith('/') ? rawImage : `/uploads/large/${rawImage}`;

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
          {listing.status === 'available' ? 'For Rent/Sale' : listing.status}
        </Badge>
        <Badge variant="secondary" className="absolute top-4 left-4 z-20 backdrop-blur-md bg-white/90">
          {listing.type}
        </Badge>
        <div className="absolute bottom-4 left-4 z-20 text-white">
          <p className="font-bold text-lg">{listing.price}</p>
        </div>
      </div>
      
      <CardHeader>
        <CardTitle className="line-clamp-1">{listing.title}</CardTitle>
        <CardDescription className="flex items-center mt-2">
          <MapPin className="w-4 h-4 mr-1 text-accent" />
          <span className="line-clamp-1">{listing.location}</span>
        </CardDescription>
      </CardHeader>
      
      <CardContent className="flex-grow">
        <div className="grid grid-cols-2 gap-4 mb-4 text-sm text-muted-foreground">
          <div className="flex items-center">
            <Building2 className="w-4 h-4 mr-2" />
            {listing.type}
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
