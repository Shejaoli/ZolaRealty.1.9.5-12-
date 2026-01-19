import { Layout } from "@/components/layout/Layout";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Search, Building, Factory, Home, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Listing } from "@shared/schema";

export default function Listings() {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const { data: listings, isLoading } = useQuery<Listing[]>({
    queryKey: ["/api/public/listings"],
  });

  const filteredListings = listings?.filter(l => {
    const matchesType = typeFilter === "all" || l.type.toLowerCase().includes(typeFilter.toLowerCase());
    const matchesSearch = l.title.toLowerCase().includes(search.toLowerCase()) || 
                          l.location.toLowerCase().includes(search.toLowerCase());
    return matchesType && matchesSearch;
  });

  return (
    <Layout>
      <div className="bg-primary text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl font-bold font-display mb-4">Property Listings</h1>
          <p className="text-primary-foreground/80 max-w-2xl mx-auto">
            Explore our curated selection of high-growth industrial, commercial, and residential properties in Rwanda.
          </p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        <div className="flex flex-col md:flex-row gap-4 mb-12 bg-white p-6 rounded-xl border shadow-sm">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
            <Input 
              placeholder="Search by location or title..." 
              className="pl-10 h-11" 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex flex-wrap gap-2">
            <Button 
              variant={typeFilter === "all" ? "accent" : "outline"}
              onClick={() => setTypeFilter("all")}
              size="sm"
            >
              All
            </Button>
            <Button 
              variant={typeFilter === "industrial" ? "accent" : "outline"}
              onClick={() => setTypeFilter("industrial")}
              size="sm"
            >
              <Factory className="w-4 h-4 mr-2" /> Industrial
            </Button>
            <Button 
              variant={typeFilter === "commercial" ? "accent" : "outline"}
              onClick={() => setTypeFilter("commercial")}
              size="sm"
            >
              <Building className="w-4 h-4 mr-2" /> Commercial
            </Button>
            <Button 
              variant={typeFilter === "residential" ? "accent" : "outline"}
              onClick={() => setTypeFilter("residential")}
              size="sm"
            >
              <Home className="w-4 h-4 mr-2" /> Residential
            </Button>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredListings && filteredListings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredListings.map((listing) => (
              <PropertyCard key={listing.id} listing={listing} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-muted-foreground">
            No properties found matching your criteria.
          </div>
        )}
      </div>
    </Layout>
  );
}
