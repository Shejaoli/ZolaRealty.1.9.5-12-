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
    sendMessage(data, {
      onSuccess: () => form.reset(),
    });
  };

  return (
    <Layout>
      <div className="bg-primary text-white py-20">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-5xl font-bold font-display mb-6">Contact Us</h1>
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
        <div className="flex flex-col lg:flex-row gap-12 items-start">
          
          {/* Form */}
          <div className="w-full lg:w-1/2">
            <h2 className="text-3xl font-bold mb-6">Send us a Message</h2>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Name</label>
                  <Input 
                    placeholder="Your Name" 
                    {...form.register("name")} 
                    className={form.formState.errors.name ? "border-destructive" : ""}
                  />
                  {form.formState.errors.name && <span className="text-xs text-destructive">{form.formState.errors.name.message}</span>}
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Phone</label>
                  <Input 
                    placeholder="+250..." 
                    {...form.register("phone")} 
                    className={form.formState.errors.phone ? "border-destructive" : ""}
                  />
                  {form.formState.errors.phone && <span className="text-xs text-destructive">{form.formState.errors.phone.message}</span>}
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Email</label>
                <Input 
                  placeholder="name@example.com" 
                  type="email" 
                  {...form.register("email")} 
                  className={form.formState.errors.email ? "border-destructive" : ""}
                />
                {form.formState.errors.email && <span className="text-xs text-destructive">{form.formState.errors.email.message}</span>}
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Message</label>
                <Textarea 
                  placeholder="How can we help you?" 
                  className={`min-h-[150px] ${form.formState.errors.message ? "border-destructive" : ""}`}
                  {...form.register("message")}
                />
                {form.formState.errors.message && <span className="text-xs text-destructive">{form.formState.errors.message.message}</span>}
              </div>

              <Button type="submit" size="lg" className="w-full" disabled={isPending}>
                {isPending ? "Sending..." : "Send Message"}
              </Button>
            </form>
          </div>

          {/* Map Placeholder */}
          <div className="w-full lg:w-1/2 h-[500px] bg-muted rounded-2xl overflow-hidden relative">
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
