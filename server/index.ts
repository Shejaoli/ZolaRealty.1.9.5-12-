import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { serveStatic } from "./static";
import { createServer } from "http";

const app = express();
const httpServer = createServer(app);

app.set("trust proxy", 1);

declare module "http" {
  interface IncomingMessage {
    rawBody: unknown;
  }
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  },
}));

export function log(message: string, source = "express") {
  const formattedTime = new Date().toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  console.log(`${formattedTime} [${source}] ${message}`);
}

app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;
  let capturedJsonResponse: Record<string, any> | undefined = undefined;

  const originalResJson = res.json;
  res.json = function (bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      let logLine = `${req.method} ${path} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }

      log(logLine);
    }
  });

  next();
});

async function seedDatabase() {
  const { storage } = await import("./storage");
  
  // Seed Listings
  const listingsCount = (await storage.getListings()).length;
  if (listingsCount === 0) {
    const sampleListings = [
      {
        title: "Modern Apartment in Kigali",
        description: "A beautiful 3-bedroom apartment with modern amenities in the heart of Kigali.",
        price: 1500,
        image: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?w=800&q=80",
      },
      {
        title: "Commercial Office Space",
        description: "Prime office space in the central business district, perfect for startups or established firms.",
        price: 3000,
        image: "https://images.unsplash.com/photo-1497366216548-37526070297c?w=800&q=80",
      },
      {
        title: "Luxury Villa in Gisenyi",
        description: "Stunning lakeside villa with private beach access and breathtaking views of Lake Kivu.",
        price: 5000,
        image: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?w=800&q=80",
      },
      {
        title: "Industrial Warehouse",
        description: "Spacious warehouse facility with easy truck access and high security.",
        price: 4500,
        image: "https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=800&q=80",
      },
      {
        title: "Retail Space at Kigali Heights",
        description: "High-traffic retail unit in a prestigious location, ideal for luxury brands.",
        price: 2500,
        image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80",
      },
    ];

    for (const listing of sampleListings) {
      await storage.createListing(listing as any);
    }
    console.log("Sample listings seeded successfully");
  }

  // Seed Blogs
  const blogsCount = (await storage.getBlogs()).length;
  if (blogsCount === 0) {
    const sampleBlogs = [
      {
        title: "Investing in Rwanda's Real Estate Market",
        slug: "investing-rwanda-real-estate",
        content: "Detailed guide on why Rwanda is becoming a top destination for property investors.",
        image: "https://images.unsplash.com/photo-1460472178825-e5240623abe5?w=800&q=80",
      },
      {
        title: "Finding Your Dream Home in Kigali",
        slug: "dream-home-kigali",
        content: "Tips and tricks for navigating the residential market in the capital city.",
        image: "https://images.unsplash.com/photo-1560518883-ce09059eeffa?w=800&q=80",
      },
      {
        title: "The Rise of Commercial Spaces in Rwanda",
        slug: "commercial-spaces-rwanda",
        content: "How the growing economy is driving demand for office and industrial properties.",
        image: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&q=80",
      },
    ];

    for (const blog of sampleBlogs) {
      await storage.createBlog(blog as any);
    }
    console.log("Sample blogs seeded successfully");
  }

  // Seed Leads
  const leadsCount = (await storage.getLeads()).length;
  if (leadsCount === 0) {
    const listings = await storage.getListings();
    if (listings.length > 0) {
      const sampleLeads = [
        {
          name: "John Doe",
          email: "john@example.com",
          phone: "+250 788 123 456",
          message: "I am interested in the Modern Apartment in Kigali.",
          listingId: listings[0].id,
        },
        {
          name: "Jane Smith",
          email: "jane@example.com",
          phone: "+250 788 654 321",
          message: "Can I get more details about the Commercial Office Space?",
          listingId: listings[1].id,
        },
      ];

      for (const lead of sampleLeads) {
        await storage.createLead(lead as any);
      }
      console.log("Sample leads seeded successfully");
    }
  }
}

(async () => {
  await registerRoutes(app);

  // Database initialization
  try {
    await seedDatabase();
  } catch (err) {
    console.error("Error during database seeding:", err);
  }

  // Add the admin user if it doesn't exist
  try {
    const { storage } = await import("./storage");
    const adminUsername = "admin";
    const existingUser = await storage.getUserByUsername(adminUsername);
    if (!existingUser) {
      const { hashPassword } = await import("./auth");
      const hashedPassword = await hashPassword("admin123zola");
      await storage.createUser({
        username: adminUsername,
        password: hashedPassword,
        role: "owner",
      } as any);
      console.log("Admin user created successfully with password admin123zola");
    }
  } catch (err) {
    console.error("Error creating admin user:", err);
  }

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    res.status(status).json({ message });
    throw err;
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (process.env.NODE_ENV === "production") {
    serveStatic(app);
  } else {
    const { setupVite } = await import("./vite");
    await setupVite(httpServer, app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 3000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || "3000", 10);
  
  // Basic global error handler
  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    console.error(`[error] ${status} - ${message}`);
    if (!res.headersSent) {
      res.status(status).json({ message });
    }
  });

  // Prevent crash on unhandled promise rejections
  process.on("unhandledRejection", (reason, promise) => {
    console.error("Unhandled Rejection at:", promise, "reason:", reason);
  });

  process.on("uncaughtException", (err) => {
    console.error("Uncaught Exception thrown:", err);
  });

  httpServer.listen(
    {
      port,
      host: "0.0.0.0",
    },
    () => {
      log(`serving on port ${port}`);
    },
  );
})();
