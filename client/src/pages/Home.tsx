import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { PropertyCard } from "@/components/PropertyCard";
import { useListings } from "@/hooks/use-listings";
import { ArrowRight, CheckCircle2, Factory, Building, ShieldCheck, Phone, Globe, TrendingUp, Search, Briefcase, Key } from "lucide-react";
import { Link } from "wouter";
import skylineImg from "@assets/generated_images/modern_kigali_skyline_panorama_at_golden_hour.png";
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
            Strategic Property Advisory for <br/>
            <span className="text-accent">Smart Investors in Rwanda</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-200 mb-8 max-w-2xl mx-auto leading-relaxed animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
            We help local and foreign investors acquire legally secure, high-growth property in Rwanda—backed by due diligence, zoning analysis, and market intelligence.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up" style={{ animationDelay: '0.4s' }}>
            <Link href="/contact">
              <Button size="lg" className="bg-accent hover:bg-accent/90 text-white min-w-[160px] h-14 text-lg">
                Book a Free Investment Consultation
              </Button>
            </Link>
            <Link href="/services">
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary min-w-[160px] h-14 text-lg">
                Request Property Due Diligence
              </Button>
            </Link>
          </div>
        </div>
      </section>
      {/* Trust Indicators / Why Zola */}
      <section className="py-12 bg-gray-50 border-b">
        <div className="container mx-auto px-4">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold mb-4">Why Zola Real Estate</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto">
              Not just transactions. Strategic decisions. We advise based on future development potential, legal compliance, and return on investment (ROI).
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-3 rounded-full bg-primary/10 text-primary mb-4">
                <Globe className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Location-first Strategy</h3>
              <p className="text-sm text-muted-foreground">Investment grounded in location potential</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-3 rounded-full bg-primary/10 text-primary mb-4">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Verified Ownership</h3>
              <p className="text-sm text-muted-foreground">NLA compliant due diligence & zoning analysis</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-3 rounded-full bg-primary/10 text-primary mb-4">
                <TrendingUp className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Investor-focused</h3>
              <p className="text-sm text-muted-foreground">Advisory driven, not sales pressure</p>
            </div>
            <div className="flex flex-col items-center text-center p-6 rounded-lg bg-white shadow-sm border hover:shadow-md transition-shadow">
              <div className="p-3 rounded-full bg-primary/10 text-primary mb-4">
                <Building className="w-8 h-8" />
              </div>
              <h3 className="font-bold text-lg mb-2">Specialized Expertise</h3>
              <p className="text-sm text-muted-foreground">Focus on foreign and diaspora investments</p>
            </div>
          </div>
        </div>
      </section>
      {/* About / CEO Section */}
      <section className="py-20 bg-white overflow-hidden">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center gap-12 lg:gap-20">
            <div className="md:w-1/2">
              <div className="relative aspect-square md:aspect-[4/5] max-w-md mx-auto rounded-2xl overflow-hidden shadow-2xl">
                 {/* Using the static CEO portrait provided */}
                <img 
                  src="/assets/ceo-portrait.jpg" 
                  alt="Marine Ndisanze" 
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="md:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold mb-6 font-display text-primary">Who We Are</h2>
              <p className="text-lg leading-relaxed text-gray-600 mb-6">
                Zola Real Estate Consultancy Rwanda LTD is a Rwanda-based real estate advisory firm providing investment guidance, land acquisition support, legal due diligence, and property management services.
              </p>
              <p className="text-gray-600 mb-6">
                We serve foreign investors & diaspora, developers & institutional buyers, serious local investors, and students & young professionals seeking real estate literacy.
              </p>
              <div className="bg-primary/5 p-6 rounded-xl border border-primary/10 mb-8">
                <h3 className="font-bold text-xl mb-2 text-primary">Our Mission</h3>
                <p className="text-gray-700">To eliminate risk, increase clarity, and help clients invest with confidence in Rwanda’s fast-growing property market.</p>
              </div>
              <div className="flex flex-col gap-1">
                <span className="text-xl font-bold text-primary">Marine Ndisanze</span>
                <span className="text-accent font-medium">Founder & CEO</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Our Philosophy Section */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Our Philosophy</h2>
            <p className="text-xl font-medium text-primary mb-8">"Price is temporary. Location is permanent."</p>
            <p className="text-muted-foreground">
              We evaluate urban expansion trends, infrastructure projects, zoning and land-use changes, and market absorption rates. This ensures every client decision is grounded in data, law, and long-term value.
            </p>
          </div>
        </div>
      </section>
      {/* Services Section */}
      <section className="py-20">
        <div className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Services</h2>
            <p className="text-muted-foreground">
              Comprehensive real estate solutions tailored for secure and profitable investment.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              { 
                title: "Property Investment Advisory", 
                desc: "Analysis of growth corridors, infrastructure influence, and demand projections. Ideal for investors seeking high ROI.", 
                icon: TrendingUp 
              },
              { 
                title: "Land & Property Acquisition", 
                desc: "Property identification, negotiation, transaction structuring, and NLA registration. Legally secure ownership.", 
                icon: MapPin 
              },
              { 
                title: "Due Diligence & Legal Verification", 
                desc: "Verification of title authenticity, zoning classification, and encumbrances. Protects from fraud and illegal developments.", 
                icon: ShieldCheck 
              },
              { 
                title: "Property Management", 
                desc: "Tenant sourcing, rent collection, maintenance coordination, and compliance oversight for rental portfolios.", 
                icon: Key 
              },
              { 
                title: "Market Research & Feasibility", 
                desc: "Site analysis, highest-and-best-use studies, financial projections, and risk assessments for developers.", 
                icon: Search 
              },
            ].map((service, idx) => (
              <div key={idx} className="group p-8 rounded-2xl border bg-card hover:shadow-lg transition-all hover:-translate-y-1">
                <div className="w-14 h-14 bg-primary/5 rounded-xl flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-white transition-colors">
                  <service.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-bold mb-3">{service.title}</h3>
                <p className="text-muted-foreground mb-6">{service.desc}</p>
                <Link href="/contact">
                  <a className="inline-flex items-center text-accent font-semibold hover:underline">
                    Inquire Now <ArrowRight className="w-4 h-4 ml-1" />
                  </a>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      {/* Foreign Investors Section */}
      <section className="py-20 bg-primary text-white">
        <div className="container mx-auto px-4">
          <div className="flex flex-col lg:flex-row gap-12 items-center">
            <div className="lg:w-1/2">
              <h2 className="text-3xl md:text-4xl font-bold mb-6">Investing in Rwanda—Done Correctly</h2>
              <p className="text-lg text-gray-200 mb-6">
                Rwanda is one of Africa’s fastest-growing real estate markets, but navigating ownership laws, zoning systems, and land registration procedures requires local expertise.
              </p>
              <ul className="space-y-4 mb-8">
                <li className="flex items-start">
                  <CheckCircle2 className="w-6 h-6 text-accent mr-3 mt-1 flex-shrink-0" />
                  <span>Full legal compliance and transparent transactions</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-6 h-6 text-accent mr-3 mt-1 flex-shrink-0" />
                  <span>Strategic location selection based on data</span>
                </li>
                <li className="flex items-start">
                  <CheckCircle2 className="w-6 h-6 text-accent mr-3 mt-1 flex-shrink-0" />
                  <span>From inquiry to registration—handled professionally</span>
                </li>
              </ul>
              <Link href="/contact">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-white">
                  Start Your Investment Journey
                </Button>
              </Link>
            </div>
            <div className="lg:w-1/2 relative">
               <div className="absolute inset-0 bg-accent/10 rounded-2xl transform rotate-3"></div>
               <div className="relative bg-white/5 p-8 rounded-2xl border border-white/10 backdrop-blur-sm">
                 <h3 className="text-2xl font-bold mb-4 text-[#ff9752]">Why Invest in Rwanda?</h3>
                 <div className="space-y-4">
                   <div className="flex items-center">
                     <div className="w-2 h-2 bg-accent rounded-full mr-3"></div>
                     <p>Stable governance and strong legal systems</p>
                   </div>
                   <div className="flex items-center">
                     <div className="w-2 h-2 bg-accent rounded-full mr-3"></div>
                     <p>Rapid urbanization and infrastructure development</p>
                   </div>
                   <div className="flex items-center">
                     <div className="w-2 h-2 bg-accent rounded-full mr-3"></div>
                     <p>Growing demand for residential, commercial, and mixed-use property</p>
                   </div>
                   <div className="flex items-center">
                     <div className="w-2 h-2 bg-accent rounded-full mr-3"></div>
                     <p>Investor-friendly regulatory environment</p>
                   </div>
                 </div>
                 <div className="mt-6 pt-6 border-t border-white/10 text-center">
                   <p className="text-xl font-display italic">"Rwanda is not speculative. It is strategic."</p>
                 </div>
               </div>
            </div>
          </div>
        </div>
      </section>
      {/* Our Process */}
      <section className="py-20 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">Our Process</h2>
            <p className="text-muted-foreground">Secure, high-value property ownership in 5 steps</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
            {[
              { step: "1", title: "Consultation", desc: "Understand your goals and budget" },
              { step: "2", title: "Market Analysis", desc: "Identify high-potential locations" },
              { step: "3", title: "Verification", desc: "Legal due diligence & zoning review" },
              { step: "4", title: "Acquisition", desc: "Negotiation and registration support" },
              { step: "5", title: "Management", desc: "Rental or asset management (Optional)" },
            ].map((item, idx) => (
              <div key={idx} className="relative flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-bold text-xl mb-4 z-10 relative">
                  {item.step}
                </div>
                {idx < 4 && (
                  <div className="hidden md:block absolute top-6 left-1/2 w-full h-0.5 bg-gray-200 -z-0"></div>
                )}
                <h3 className="font-bold text-lg mb-2">{item.title}</h3>
                <p className="text-sm text-muted-foreground px-2">{item.desc}</p>
              </div>
            ))}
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
      {/* Testimonial */}
      <section className="py-20 bg-accent text-white">
        <div className="container mx-auto px-4 text-center max-w-3xl">
          <div className="mb-8">
             <span className="text-6xl font-serif opacity-30">"</span>
          </div>
          <p className="text-2xl md:text-3xl font-medium mb-8 leading-relaxed">
            "Zola Real Estate helped us avoid a risky purchase by uncovering zoning restrictions we were not aware of. Their advisory approach saved us both time and capital."
          </p>
          <div className="font-bold text-lg">— Investment Client</div>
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
              Who We Work With
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8 text-gray-300">
               <div className="flex items-center"><Briefcase className="w-5 h-5 mr-3 text-accent"/> International investors & diaspora buyers</div>
               <div className="flex items-center"><Factory className="w-5 h-5 mr-3 text-accent"/> Developers & construction firms</div>
               <div className="flex items-center"><Building className="w-5 h-5 mr-3 text-accent"/> Corporate real estate buyers</div>
               <div className="flex items-center"><TrendingUp className="w-5 h-5 mr-3 text-accent"/> First-time investors seeking guidance</div>
            </div>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/contact">
                <Button size="lg" className="bg-accent hover:bg-accent/90 text-white h-14 px-8 text-lg">
                  Discuss Investment Opportunities
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary h-14 px-8 text-lg">
                <Phone className="mr-2 w-5 h-5" /> +250 783 690 402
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
