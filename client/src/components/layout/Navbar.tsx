import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Menu, Phone, Mail, User } from "lucide-react";
import { FaLinkedin, FaInstagram, FaFacebook } from "react-icons/fa";
import { useState } from "react";
import { useAuth } from "@/hooks/use-auth";

// Import Logo (Assuming no logo image provided, text fallback for now)
const Logo = () => (
  <div className="font-display font-bold text-2xl text-primary tracking-tight">
    ZOLA<span className="text-accent">.</span>
  </div>
);

export function Navbar() {
  const [location] = useLocation();
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const navItems = [
    { label: "Home", href: "/" },
    { label: "Our Services", href: "/#services", isScroll: true },
    { label: "Listings", href: "/listings" },
    { label: "Blog", href: "/blog" },
  ];

  if (user?.isAdmin) {
    navItems.push({ label: "Admin", href: "/admin" });
  }

  const socialLinks = [
    { icon: FaLinkedin, href: "https://www.linkedin.com/in/ndisanze-marine/" },
    { icon: FaInstagram, href: "https://www.instagram.com/zola_real_estate_rwanda/" },
    { icon: FaFacebook, href: "https://web.facebook.com/profile.php?id=100063836344871&locale=pt_PT#" },
  ];

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, item: { href: string; isScroll?: boolean }) => {
    if (item.isScroll && location === "/") {
      e.preventDefault();
      const element = document.getElementById("services");
      if (element) {
        element.scrollIntoView({ behavior: "smooth" });
        setIsOpen(false);
      }
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-white/95 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      {/* Top Bar */}
      <div className="hidden md:block bg-primary text-primary-foreground py-2 text-xs">
        <div className="container mx-auto px-4 flex justify-between items-center">
          <div className="flex items-center space-x-6">
            <span className="flex items-center"><Phone className="w-3 h-3 mr-2" /> +250 783 690 402</span>
            <span className="flex items-center"><Mail className="w-3 h-3 mr-2" /> zolarealestateconsultancy@gmail.com</span>
          </div>
          <div className="flex items-center space-x-4">
            <span>Kigali, Rwanda</span>
            <div className="flex items-center space-x-3 border-l border-primary-foreground/20 pl-4 ml-4">
              {socialLinks.map((social, idx) => (
                <a 
                  key={idx}
                  href={social.href} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="hover:text-accent transition-colors"
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-4 h-20 flex items-center justify-between">
        <Link href="/" className="hover:opacity-80 transition-opacity">
          <Logo />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center space-x-8">
          {navItems.map((item) => (
            <Link 
              key={item.href} 
              href={item.href}
              onClick={(e: React.MouseEvent<HTMLAnchorElement>) => handleNavClick(e, item)}
              className={`text-sm font-medium transition-colors hover:text-accent ${
                location === item.href ? "text-accent font-semibold" : "text-foreground"
              }`}
            >
              {item.label}
            </Link>
          ))}
          <Link href="/admin">
            <Button variant="ghost" size="icon" className="text-foreground hover:text-accent">
              <User className="w-5 h-5" />
            </Button>
          </Link>
          <Link href="/contact">
            <Button variant="accent" size="sm">Get in Touch</Button>
          </Link>
        </nav>

        {/* Mobile Nav */}
        <Sheet open={isOpen} onOpenChange={setIsOpen}>
          <SheetTrigger asChild className="md:hidden">
            <Button variant="ghost" size="icon">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="w-[300px] sm:w-[400px]">
            <div className="flex flex-col gap-8 mt-8">
              <Logo />
              <nav className="flex flex-col gap-4">
                {navItems.map((item) => (
                  <Link 
                    key={item.href} 
                    href={item.href}
                    onClick={(e: React.MouseEvent<HTMLAnchorElement>) => {
                      handleNavClick(e, item);
                      if (!item.isScroll || location !== "/") {
                        setIsOpen(false);
                      }
                    }}
                    className={`text-lg font-medium hover:text-accent flex items-center gap-2 ${
                      location === item.href ? "text-accent" : "text-foreground"
                    }`}
                  >
                    {item.label === "Admin" && <User className="w-5 h-5" />}
                    {item.label}
                  </Link>
                ))}
              </nav>
              <div className="flex space-x-4">
                {socialLinks.map((social, idx) => (
                  <a 
                    key={idx}
                    href={social.href} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="p-2 rounded-full bg-primary/5 text-primary hover:bg-primary hover:text-white transition-colors"
                  >
                    <social.icon className="w-5 h-5" />
                  </a>
                ))}
              </div>
              <div className="mt-auto border-t pt-8">
                <div className="flex flex-col gap-4 text-sm text-muted-foreground">
                  <span className="flex items-center"><Phone className="w-4 h-4 mr-2" /> +250 783 690 402</span>
                  <span className="flex items-center"><Mail className="w-4 h-4 mr-2" /> zolarealestateconsultancy@gmail.com</span>
                </div>
              </div>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
