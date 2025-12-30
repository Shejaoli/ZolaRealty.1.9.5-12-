import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";

// Public Pages
import Home from "@/pages/Home";
import Listings from "@/pages/Listings";
import ListingDetail from "@/pages/ListingDetail";
import Contact from "@/pages/Contact";
// import About from "@/pages/About"; // You would implement this
// import Services from "@/pages/Services"; // You would implement this
// import Blog from "@/pages/Blog"; // You would implement this

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/listings" component={Listings} />
      <Route path="/listings/:id" component={ListingDetail} />
      <Route path="/contact" component={Contact} />
      {/* 
        Add placeholders for now to prevent 404s on nav clicks 
        In a real scenario, implement these pages similarly to others
      */}
      <Route path="/about" component={Home} /> 
      <Route path="/services" component={Home} />
      <Route path="/blog" component={Home} />
      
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
