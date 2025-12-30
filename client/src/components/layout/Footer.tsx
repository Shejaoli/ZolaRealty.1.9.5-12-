import { Link } from "wouter";
import { Facebook, Twitter, Instagram, Linkedin, MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="container mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {/* Brand */}
          <div className="space-y-4">
            <h3 className="text-2xl font-display font-bold text-white">ZOLA<span className="text-accent">.</span></h3>
            <p className="text-primary-foreground/80 leading-relaxed">
              Leading women-owned industrial and commercial real estate consultancy in Rwanda. We bridge the gap between vision and value.
            </p>
            <div className="flex space-x-4 pt-2">
              <a href="#" className="hover:text-accent transition-colors"><Facebook className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Twitter className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Instagram className="w-5 h-5" /></a>
              <a href="#" className="hover:text-accent transition-colors"><Linkedin className="w-5 h-5" /></a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link href="/about"><a className="hover:text-accent transition-colors">About Us</a></Link></li>
              <li><Link href="/services"><a className="hover:text-accent transition-colors">Our Services</a></Link></li>
              <li><Link href="/listings"><a className="hover:text-accent transition-colors">Properties</a></Link></li>
              <li><Link href="/blog"><a className="hover:text-accent transition-colors">Insights</a></Link></li>
              <li><Link href="/contact"><a className="hover:text-accent transition-colors">Contact</a></Link></li>
            </ul>
          </div>

          {/* Services */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Services</h4>
            <ul className="space-y-2 text-primary-foreground/80">
              <li>Industrial Real Estate</li>
              <li>Commercial Advisory</li>
              <li>Property Management</li>
              <li>Investment Consultancy</li>
              <li>Market Analysis</li>
            </ul>
          </div>

          {/* Contact Info */}
          <div className="space-y-4">
            <h4 className="text-lg font-semibold text-white">Contact Us</h4>
            <ul className="space-y-4">
              <li className="flex items-start">
                <MapPin className="w-5 h-5 mr-3 mt-1 text-accent" />
                <span>Kigali, Rwanda</span>
              </li>
              <li className="flex items-center">
                <Phone className="w-5 h-5 mr-3 text-accent" />
                <span>+250 783 690 402</span>
              </li>
              <li className="flex items-center">
                <Mail className="w-5 h-5 mr-3 text-accent" />
                <span>ndisanzemarine@gmail.com</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
      <div className="border-t border-primary-foreground/10 bg-primary-foreground/5">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-primary-foreground/60">
          <p>&copy; {new Date().getFullYear()} Zola Real Estate Consultancy Rwanda Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
