import express, { type Express } from "express";
import fs from "fs";
import path from "path";
import { log } from "./index";

export function serveStatic(app: Express) {
  const distPath = path.resolve(process.cwd(), "dist", "public");
  log(`Resolved absolute static path: ${distPath}`);
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`,
    );
  }

  // Middleware for cache control and security headers
  app.use((req, res, next) => {
    if (req.url.endsWith(".js")) {
      res.setHeader("Content-Type", "application/javascript; charset=utf-8");
    } else if (req.url.endsWith(".css")) {
      res.setHeader("Content-Type", "text/css; charset=utf-8");
    }
    
    // Cache immutable assets
    if (req.url.match(/\.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2)$/)) {
      res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
    }
    next();
  });

  app.use(express.static(distPath, {
    index: false,
    setHeaders: (res, path) => {
      if (path.endsWith(".html")) {
        res.setHeader("Cache-Control", "no-cache");
      }
    }
  }));

  // fall through to index.html if the file doesn't exist
  app.use("*", (req, res, next) => {
    // Skip API routes so they return proper 404s
    if (req.path.startsWith("/api")) {
      return next();
    }

    const indexPath = path.resolve(distPath, "index.html");
    if (!fs.existsSync(indexPath)) {
      log(`CRITICAL: index.html not found at ${indexPath}`, "error");
      return res.status(500).send("Production build missing index.html");
    }
    res.sendFile(indexPath);
  });
}
