import { Layout } from "@/components/layout/Layout";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { Search, Building, Factory, Home, Loader2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Listing } from "@shared/schema";

import { Layout } from "@/components/layout/Layout";
import { PropertyCard } from "@/components/PropertyCard";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { Search, Building, Factory, Home, Loader2, ChevronLeft, ChevronRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Listing } from "@shared/schema";

interface ListingsResponse {
  data: Listing[];
  page: number;
  totalPages: number;
  totalResults: number;
}

export default function Listings() {
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [search, setSearch] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [page, setPage] = useState(1);

  // Use a debounced search term for the query
  const [debouncedSearch, setDebouncedSearch] = useState("");
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 500);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useQuery<ListingsResponse>({
    queryKey: ["/api/public/listings", { q: debouncedSearch, minPrice, maxPrice, page }],
    queryFn: async ({ queryKey }) => {
      const [_path, params] = queryKey as [string, any];
      const searchParams = new URLSearchParams();
      if (params.q) searchParams.set("q", params.q);
      if (params.minPrice) searchParams.set("minPrice", params.minPrice);
      if (params.maxPrice) searchParams.set("maxPrice", params.maxPrice);
      searchParams.set("page", params.page.toString());
      
      const res = await fetch(`/api/public/listings?${searchParams.toString()}`);
      if (!res.ok) throw new Error("Failed to fetch listings");
      return res.json();
    }
  });

  // Reset page when filters change
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch, minPrice, maxPrice, typeFilter]);

  const listings = data?.data;
  const filteredListings = listings?.filter(l => {
    const matchesType = typeFilter === "all" || l.type.toLowerCase().includes(typeFilter.toLowerCase());
    return matchesType;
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
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 mb-12">
          <div className="lg:col-span-3 space-y-4">
            <div className="flex flex-col md:flex-row gap-4 bg-white p-6 rounded-xl border shadow-sm">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input 
                  placeholder="Search by title or description..." 
                  className="pl-10 h-11" 
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  data-testid="input-search"
                />
              </div>
              <div className="flex gap-2">
                <Input 
                  placeholder="Min Price" 
                  type="number"
                  className="h-11 w-32" 
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  data-testid="input-min-price"
                />
                <Input 
                  placeholder="Max Price" 
                  type="number"
                  className="h-11 w-32" 
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  data-testid="input-max-price"
                />
              </div>
            </div>
            
            <div className="flex flex-wrap gap-2">
              <Button 
                variant={typeFilter === "all" ? "accent" : "outline"}
                onClick={() => setTypeFilter("all")}
                size="sm"
                data-testid="button-filter-all"
              >
                All
              </Button>
              <Button 
                variant={typeFilter === "industrial" ? "accent" : "outline"}
                onClick={() => setTypeFilter("industrial")}
                size="sm"
                data-testid="button-filter-industrial"
              >
                <Factory className="w-4 h-4 mr-2" /> Industrial
              </Button>
              <Button 
                variant={typeFilter === "commercial" ? "accent" : "outline"}
                onClick={() => setTypeFilter("commercial")}
                size="sm"
                data-testid="button-filter-commercial"
              >
                <Building className="w-4 h-4 mr-2" /> Commercial
              </Button>
              <Button 
                variant={typeFilter === "residential" ? "accent" : "outline"}
                onClick={() => setTypeFilter("residential")}
                size="sm"
                data-testid="button-filter-residential"
              >
                <Home className="w-4 h-4 mr-2" /> Residential
              </Button>
            </div>
          </div>
          
          <div className="bg-muted/30 p-6 rounded-xl border flex flex-col justify-center items-center text-center">
            <p className="text-sm text-muted-foreground mb-1">Results Found</p>
            <p className="text-3xl font-bold text-primary">{data?.totalResults || 0}</p>
          </div>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : filteredListings && filteredListings.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {filteredListings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
            
            {data && data.totalPages > 1 && (
              <div className="flex justify-center items-center gap-4 mt-12">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                  data-testid="button-pagination-prev"
                >
                  <ChevronLeft className="w-4 h-4 mr-1" /> Previous
                </Button>
                <span className="text-sm font-medium">
                  Page {page} of {data.totalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(p => Math.min(data.totalPages, p + 1))}
                  disabled={page === data.totalPages}
                  data-testid="button-pagination-next"
                >
                  Next <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-24 bg-white rounded-2xl border border-dashed">
            <Search className="w-12 h-12 mx-auto text-muted-foreground/30 mb-4" />
            <h3 className="text-lg font-bold">No properties found</h3>
            <p className="text-muted-foreground">Try adjusting your filters or search terms.</p>
            <Button 
              variant="link" 
              onClick={() => {
                setSearch("");
                setMinPrice("");
                setMaxPrice("");
                setTypeFilter("all");
              }}
              className="mt-2"
            >
              Clear all filters
            </Button>
          </div>
        )}
      </div>
    </Layout>
  );
}
