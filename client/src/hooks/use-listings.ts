import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl } from "@shared/routes";
import type { Listing, InsertListing } from "@shared/schema";
import { useToast } from "@/hooks/use-toast";

export function useListings(filters?: { type?: string; location?: string }) {
  return useQuery({
    queryKey: [api.listings.list.path, filters],
    queryFn: async () => {
      const url = filters 
        ? buildUrl(api.listings.list.path) + `?${new URLSearchParams(filters as any).toString()}`
        : api.listings.list.path;
        
      const res = await fetch(url, { credentials: "same-origin" });
      if (res.status === 401 && url.startsWith("/api/admin")) {
        window.location.href = "/admin/login";
        return null;
      }
      if (!res.ok) throw new Error("Failed to fetch listings");
      return await res.json() as Listing[];
    },
  });
}

export function useListing(id: number) {
  return useQuery({
    queryKey: [api.listings.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.listings.get.path, { id });
      const res = await fetch(url, { credentials: "same-origin" });
      if (res.status === 401 && url.startsWith("/api/admin")) {
        window.location.href = "/admin/login";
        return null;
      }
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch listing");
      return api.listings.get.responses[200].parse(await res.json());
    },
  });
}

export function useCreateListing() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (data: InsertListing) => {
      const res = await fetch(api.listings.create.path, {
        method: api.listings.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
        credentials: "same-origin",
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        throw new Error("Unauthorized");
      }
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create listing");
      }
      return api.listings.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.listings.list.path] });
      toast({ title: "Success", description: "Listing created successfully" });
    },
    onError: (error) => {
      toast({ 
        title: "Error", 
        description: error.message, 
        variant: "destructive" 
      });
    },
  });
}

export function useDeleteListing() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.listings.delete.path, { id });
      const res = await fetch(url, { 
        method: api.listings.delete.method,
        credentials: "same-origin" 
      });
      if (res.status === 401) {
        window.location.href = "/admin/login";
        throw new Error("Unauthorized");
      }
      if (!res.ok) throw new Error("Failed to delete listing");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.listings.list.path] });
      toast({ title: "Success", description: "Listing deleted" });
    },
  });
}
