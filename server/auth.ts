import session from "express-session";
import connectPg from "connect-pg-simple";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import { Express } from "express";
import { pool } from "./db";
import { storage } from "./storage";
import bcrypt from "bcryptjs";
import { User } from "@shared/schema";

const PostgresStore = connectPg(session);

export function setupAuth(app: Express) {
  const sessionSettings: session.SessionOptions = {
    secret: process.env.SESSION_SECRET || "zola-secret-key",
    name: "repl.sid",
    resave: false,
    saveUninitialized: false,
    store: new PostgresStore({
      pool,
      tableName: "session",
      createTableIfMissing: false,
    }),
    proxy: true,
    cookie: {
      httpOnly: true,
      secure: app.get("env") === "production",
      maxAge: 6 * 60 * 60 * 1000, // 6 hours
      sameSite: app.get("env") === "production" ? "none" : "lax",
    },
  };

  if (app.get("env") === "production") {
    app.set("trust proxy", 1);
  }

  app.use(session(sessionSettings));
  app.use(passport.initialize());
  app.use(passport.session());

  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "Invalid credentials" });
        }
        const match = await bcrypt.compare(password, user.passwordHash);
        if (!match) {
          return done(null, false, { message: "Invalid credentials" });
        }
        return done(null, user);
      } catch (err) {
        return done(err);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (err) {
      done(err);
    }
  });

  app.post("/api/admin/login", (req, res, next) => {
    passport.authenticate("local", (err: any, user: User, info: any) => {
      if (err) return next(err);
      if (!user) return res.status(401).json({ message: info.message || "Invalid credentials" });
      req.logIn(user, (err) => {
        if (err) return next(err);
        req.session.save((err) => {
          if (err) return next(err);
          return res.json({ 
            message: "Login successful", 
            user: { id: user.id, username: user.username, role: user.role } 
          });
        });
      });
    })(req, res, next);
  });

  app.post("/api/admin/logout", (req, res, next) => {
    req.logout((err) => {
      if (err) return next(err);
      res.json({ message: "Logout successful" });
    });
  });

  app.get("/api/admin/me", (req, res) => {
    if (!req.isAuthenticated()) return res.status(401).json({ message: "Not authenticated" });
    res.json(req.user);
  });
}

export function requireAdmin(req: any, res: any, next: any) {
  if (req.isAuthenticated()) return next();
  res.status(401).json({ message: "Unauthorized" });
}

export function requireSuper(req: any, res: any, next: any) {
  if (req.isAuthenticated() && req.user.role === "super") return next();
  res.status(403).json({ message: "Forbidden: Super Admin access required" });
}
