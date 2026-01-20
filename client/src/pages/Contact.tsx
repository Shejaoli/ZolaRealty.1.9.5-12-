import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useCreateContact } from "@/hooks/use-contacts";
import { MapPin, Phone, Mail, Clock } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertContactSchema, type InsertContact } from "@shared/schema";

export default function Contact() {
  const { mutate: sendMessage, isPending } = useCreateContact();
  
  const form = useForm<InsertContact>({
    resolver: zodResolver(insertContactSchema),
    defaultValues: {
      name: "",
      email: "",
      phone: "",
      message: "",
    },
  });

  const onSubmit = (data: InsertContact) => {
    apiRequest("POST", "/api/public/leads", data)
      .then(() => {
        toast({ title: "Success", description: "Your message has been sent." });
        form.reset();
      })
      .catch((err) => {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      });
  };

  return (
    <Layout>
      <div className="bg-primary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-display mb-6 text-[#ff954f]">Contact Us</h1>
          <p className="text-xl text-primary-foreground/80 max-w-2xl mx-auto">
            Ready to start your real estate journey? We're here to help you every step of the way.
          </p>
        </div>
      </div>
      <div className="container mx-auto px-4 py-16 -mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Info Cards */}
          <Card className="p-8 text-center hover:shadow-lg transition-all">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 text-accent">
              <Phone className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Call Us</h3>
            <p className="text-muted-foreground mb-1">Mon-Fri from 8am to 6pm</p>
            <a href="tel:+250783690402" className="text-primary font-semibold hover:text-accent">+250 783 690 402</a>
          </Card>

          <Card className="p-8 text-center hover:shadow-lg transition-all">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 text-accent">
              <Mail className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Email Us</h3>
            <p className="text-muted-foreground mb-1">We usually reply within 24 hours</p>
            <a href="mailto:ndisanzemarine@gmail.com" className="text-primary font-semibold hover:text-accent">zolarealestateconsultancy@gmail.com</a>
          </Card>

          <Card className="p-8 text-center hover:shadow-lg transition-all">
            <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center mx-auto mb-4 text-accent">
              <MapPin className="w-6 h-6" />
            </div>
            <h3 className="font-bold text-lg mb-2">Visit Us</h3>
            <p className="text-muted-foreground">Kigali, Rwanda</p>
            <p className="text-muted-foreground text-sm mt-2">By Appointment Only</p>
          </Card>

        </div>
      </div>
      <div className="container mx-auto px-4 py-12 mb-12">
        <div className="flex flex-col lg:flex-row gap-12 items-start justify-center">
          {/* Map Placeholder */}
          <div className="w-full lg:w-2/3 h-[500px] bg-muted rounded-2xl overflow-hidden relative">
             <iframe 
               src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d127630.93043232675!2d30.0538947!3d-1.9431948!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x19dca4258ed8e797%3A0xf3290951e932741!2sKigali!5e0!3m2!1sen!2srw!4v1709238472892!5m2!1sen!2srw" 
               width="100%" 
               height="100%" 
               style={{ border: 0 }} 
               allowFullScreen 
               loading="lazy" 
               referrerPolicy="no-referrer-when-downgrade"
             ></iframe>
          </div>
        </div>
      </div>
    </Layout>
  );
}
