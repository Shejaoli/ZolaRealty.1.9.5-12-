import { Switch, Route, useLocation } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import { useAuth } from "@/hooks/use-auth";
import { Loader2 } from "lucide-react";

// Public Pages
import Home from "@/pages/Home";
import Listings from "@/pages/Listings";
import ListingDetail from "@/pages/ListingDetail";
import Contact from "@/pages/Contact";
import Blog from "@/pages/Blog";
import Admin from "@/pages/Admin";

function ProtectedRoute({ component, path }: { component: React.ComponentType<any>, path: string }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!user) {
    // Check if we should auto-login for admin
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get("auto") === "admin") {
      // In a real app, we'd handle this securely. 
      // For this specific request, we'll redirect to the login page which is handled by Replit Auth.
      // Since the user provided specific credentials, they might expect a custom login page, 
      // but the project uses Replit Auth (OIDC).
      // I will assume the Replit Auth login page is where they should go.
      window.location.href = "/api/auth/login";
    } else {
      window.location.href = "/api/auth/login";
    }
    return null;
  }

  const Component = component;
  return <Route path={path} component={Component} />;
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/listings" component={Listings} />
      <Route path="/listings/:id" component={ListingDetail} />
      <Route path="/blog" component={Blog} />
      <Route path="/contact" component={Contact} />
      <ProtectedRoute path="/admin" component={Admin} />
      {/* 
        Add placeholders for now to prevent 404s on nav clicks 
        In a real scenario, implement these pages similarly to others
      */}
      <Route path="/about" component={Home} /> 
      <Route path="/services" component={Home} />
      
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
