import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/PropertyCard";
import { useListings } from "@/hooks/use-listings";
import { ArrowRight, CheckCircle2, Factory, Building, ShieldCheck, Phone } from "lucide-react";
import { Link } from "wouter";
import skylineImg from "@assets/skyline-banner.jpg";
import marketingImg from "@assets/marketing-banner.jpg";

export default function Home() {
  const { data: listings, isLoading } = useListings();
  const featuredListings = listings?.slice(0, 3) || [];

  return (
    <Layout>
      {/* Hero Section */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center justify-center overflow-hidden">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img 
            src={skylineImg} 
            alt="Kigali Skyline" 
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-primary/70 mix-blend-multiply" />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
        </div>

        {/* Content */}
        <div className="container relative z-10 px-4 text-center">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-display font-bold text-white mb-6 leading-tight animate-fade-in-up">
            Building the Future of <br/>
            <span className="text-accent">Rwanda's Industry</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            A women-owned consultancy specializing in industrial and commercial real estate. We guide you from vision to reality.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <Link href="/listings">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-white min-w-[160px] h-14 text-lg">
                View Properties
              </Button>
            </Link>
            <Link href="/contact">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary min-w-[160px] h-14 text-lg">
                Contact Us
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Trust Indicators */}
      <section className="py-12 bg-gray-50 border-b">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center space-x-4 p-4 rounded-lg bg-white shadow-sm border">
              <div className="p-3 rounded-full bg-primary/10 text-primary">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Women-Owned</h3>
                <p className="text-sm text-muted-foreground">Leading with integrity & inclusivity</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 rounded-lg bg-white shadow-sm border">
              <div className="p-3 rounded-full bg-primary/10 text-primary">
                <Factory className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Industrial Focus</h3>
                <p className="text-sm text-muted-foreground">Specialized in warehouses & land</p>
              </div>
            </div>
            <div className="flex items-center space-x-4 p-4 rounded-lg bg-white shadow-sm border">
              <div className="p-3 rounded-full bg-primary/10 text-primary">
                <Building className="w-8 h-8" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Commercial Expert</h3>
                <p className="text-sm text-muted-foreground">Premium office & retail spaces</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Properties */}
      <section className="py-20 md:py-24">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-end mb-12">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold mb-4">Featured Properties</h2>
              <p className="text-muted-foreground max-w-xl">
                Explore our handpicked selection of premium industrial and commercial properties available for sale and rent.
              </p>
            </div>
            <Link href="/listings">
              <Button variant="ghost" className="hidden md:flex text-primary">
                View All <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-[400px] rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {featuredListings.map((listing) => (
                <PropertyCard key={listing.id} listing={listing} />
              ))}
            </div>
          )}

          <div className="mt-12 text-center md:hidden">
            <Link href="/listings">
              <Button variant="outline" className="w-full">
                View All Properties
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* About / CEO Section */}
      <section className="py-20 bg-primary text-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
            <div className="md:w-1/2 relative">
              <div className="absolute -top-10 -left-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl" />
              <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-white/10 rounded-full blur-3xl" />
              <h2 className="text-3xl md:text-4xl font-bold mb-6 font-display">A Note from Our CEO</h2>
              <p className="text-lg leading-relaxed text-gray-300 mb-8">
                "At Zola Real Estate, we believe that industrial growth is the backbone of Rwanda's economy. Our mission is to provide transparent, professional, and inclusive real estate services that empower businesses to thrive."
              </p>
              <div className="flex flex-col gap-1">
                <span className="text-xl font-bold text-white">Marine Ndisanze</span>
                <span className="text-accent font-medium">Founder & CEO</span>
              </div>
              <Link href="/about">
                <Button variant="outline" className="mt-8 border-white text-white hover:bg-white hover:text-primary">
                  Read Our Story
                </Button>
              </Link>
            </div>
            <div className="md:w-1/2">
              <div className="relative aspect-square md:aspect-[4/5] max-w-md mx-auto rounded-2xl overflow-hidden border-8 border-white/5 shadow-2xl">
                 {/* Using the static CEO portrait provided */}
                <img 
                  src="/assets/ceo-portrait.jpg" 
                  alt="Marine Ndisanze" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Preview */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Expertise</h2>
            <p className="text-muted-foreground">
              Comprehensive real estate solutions tailored for industrial and commercial growth.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { title: "Industrial Real Estate", desc: "Warehousing, manufacturing plants, and logistics hubs.", icon: Factory },
              { title: "Commercial Advisory", desc: "Strategic advice for office spaces, retail, and mixed-use developments.", icon: Building },
              { title: "Land Acquisition", desc: "Securing prime land for development and investment projects.", icon: MapPin },
            ].map((service, idx) => (
              <div key={idx} className="group p-8 rounded-2xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1">
                <div className="w-14 h-14 bg-primary/5 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                  <service.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-muted-foreground mb-6">{service.desc}</p>
                <Link href="/services">
                  <a className="inline-flex items-center text-accent font-semibold hover:underline">
                    Learn More <ArrowRight className="w-4 h-4 ml-1" />
                  </a>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="relative py-24 bg-gray-900 overflow-hidden">
        <div className="absolute inset-0">
          <img 
            src={marketingImg} 
            alt="Consultancy Meeting" 
            className="w-full h-full object-cover opacity-30"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-primary via-primary/90 to-transparent" />
        </div>
        
        <div className="container relative z-10 mx-auto px-4">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-5xl font-display font-bold text-white mb-6">
              Ready to find your <br/>
              <span className="text-accent">Perfect Space?</span>
            </h2>
            <p className="text-xl text-gray-300 mb-8">
              Whether you need a warehouse for logistics or a modern office for your team, we have the expertise to help you succeed.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-white h-14 px-8 text-lg">
                  Schedule Consultation
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary h-14 px-8 text-lg">
                <Phone className="mr-2 w-5 h-5" /> Call Now
              </Button>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
}

// Helper icon component since Lucide MapPin clashes
function MapPin(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
      <circle cx="12" cy="10" r="3" />
    </svg>
  )
}
