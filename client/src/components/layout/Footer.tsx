import { Link } from "wouter";
import { Facebook, Instagram, Linkedin, MapPin, Phone, Mail, ArrowRight, Lock } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#001f3f] text-white">
      <div className="container mx-auto px-4 py-16 md:py-24">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-16 lg:gap-24">
          {/* Brand & About */}
          <div className="space-y-6">
            <h3 className="text-3xl font-display font-bold tracking-tight text-[#ffffff]">
              ZOLA<span className="text-[#f97015]">.</span>
            </h3>
            <p className="text-gray-400 leading-relaxed text-sm md:text-base max-w-sm">
              Rwanda's leading women-owned real estate consultancy. We provide strategic advisory for industrial and commercial investments, bridging the gap between vision and long-term value.
            </p>
            <div className="flex items-center space-x-5 pt-4">
              <a href="https://web.facebook.com/profile.php?id=100063836344871&locale=pt_PT#" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#f97015] transition-all transform hover:scale-110">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/zola_real_estate_rwanda/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#f97015] transition-all transform hover:scale-110">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.linkedin.com/in/ndisanze-marine/" target="_blank" rel="noopener noreferrer" className="text-gray-400 hover:text-[#f97015] transition-all transform hover:scale-110">
                <Linkedin className="w-5 h-5" />
              </a>
              <Link href="/admin?auto=admin">
                <a className="text-gray-400 hover:text-[#f97015] transition-all transform hover:scale-110 flex items-center gap-2" title="Admin Login">
                  <Lock className="w-4 h-4" />
                </a>
              </Link>
            </div>
          </div>

          {/* Core Services */}
          <div className="space-y-8">
            <h4 className="text-lg font-bold uppercase tracking-widest text-[#f97015]">Our Expertise</h4>
            <ul className="space-y-4">
              <li>
                <Link href="/blog">
                  <a className="text-gray-300 hover:text-white transition-colors">Our Blog</a>
                </Link>
              </li>
              {[
                "Industrial Real Estate",
                "Commercial Advisory",
                "Property Management",
                "Investment Consultancy",
                "Market Analysis"
              ].map((service) => (
                <li key={service} className="flex items-center group cursor-default h-6">
                  <span className="text-gray-300 group-hover:text-white transition-colors">{service}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact Details */}
          <div className="space-y-8">
            <h4 className="text-lg font-bold uppercase tracking-widest text-[#f97015]">Get In Touch</h4>
            <div className="space-y-6">
              <div className="flex items-start group">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mr-4 group-hover:bg-[#f97015]/20 transition-colors">
                  <MapPin className="w-5 h-5 text-[#f97015]" />
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-gray-500 mb-1">Location</p>
                  <p className="text-gray-300">Kigali, Rwanda</p>
                </div>
              </div>
              <div className="flex items-start group">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mr-4 group-hover:bg-[#f97015]/20 transition-colors">
                  <Phone className="w-5 h-5 text-[#f97015]" />
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-gray-500 mb-1">Call Us</p>
                  <a href="tel:+250783690402" className="text-gray-300 hover:text-white transition-colors">+250 783 690 402</a>
                </div>
              </div>
              <div className="flex items-start group">
                <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center mr-4 group-hover:bg-[#f97015]/20 transition-colors">
                  <Mail className="w-5 h-5 text-[#f97015]" />
                </div>
                <div>
                  <p className="text-xs uppercase font-bold text-gray-500 mb-1">Email</p>
                  <a href="mailto:zolarealestateconsultancy@gmail.com" className="text-gray-300 hover:text-white transition-colors break-all">zolarealestateconsultancy@gmail.com</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Bottom Bar */}
      <div className="border-t border-white/5 py-8">
        <div className="container mx-auto px-4 flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium text-gray-500 uppercase tracking-widest">
          <p>&copy; {new Date().getFullYear()} Zola Real Estate Consultancy Rwanda Ltd.</p>
          <div className="flex space-x-8">
            <Link href="/privacy"><a className="hover:text-white transition-colors">Privacy Policy</a></Link>
            <Link href="/terms"><a className="hover:text-white transition-colors">Terms of Service</a></Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
