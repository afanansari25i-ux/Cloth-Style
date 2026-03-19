import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import session from "express-session";
import MemoryStore from "memorystore";

declare module "express-session" {
  interface SessionData {
    userId?: number;
  }
}

const MemoryStoreSession = MemoryStore(session);

function requireAuth(req: any, res: any, next: any) {
  if (!req.session.userId) {
    return res.status(401).json({ message: "Unauthorized" });
  }
  next();
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Session middleware
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "premium-cloth-secret-key",
      resave: false,
      saveUninitialized: false,
      store: new MemoryStoreSession({ checkPeriod: 86400000 }),
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
      },
    })
  );

  // Seed products at startup
  await storage.seedProducts();

  // ============================================
  // AUTH ROUTES
  // ============================================

  app.post(api.auth.register.path, async (req, res) => {
    try {
      const input = api.auth.register.input.parse(req.body);
      const existingUser = await storage.getUserByEmail(input.email);
      if (existingUser) {
        return res.status(400).json({ message: "Email already in use" });
      }
      const user = await storage.createUser(input);
      req.session.userId = user.id;
      res.status(201).json({ user });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message, field: err.errors[0].path.join(".") });
      }
      throw err;
    }
  });

  app.post(api.auth.login.path, async (req, res) => {
    try {
      const input = api.auth.login.input.parse(req.body);
      const user = await storage.getUserByEmail(input.email);
      if (!user) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      const valid = await storage.verifyPassword(input.password, user.password);
      if (!valid) {
        return res.status(401).json({ message: "Invalid email or password" });
      }
      req.session.userId = user.id;
      const { password, ...userWithoutPassword } = user;
      res.json({ user: userWithoutPassword });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.post(api.auth.logout.path, (req, res) => {
    req.session.destroy(() => {});
    res.json({ message: "Logged out" });
  });

  app.get(api.auth.me.path, async (req, res) => {
    if (!req.session.userId) {
      return res.json({ user: null });
    }
    const user = await storage.getUserById(req.session.userId);
    res.json({ user: user || null });
  });

  // ============================================
  // PRODUCT ROUTES
  // ============================================

  app.get(api.products.list.path, async (req, res) => {
    const { category, featured, search } = req.query as Record<string, string>;
    const prods = await storage.getProducts({
      category,
      featured: featured === "true" ? true : featured === "false" ? false : undefined,
      search,
    });
    res.json(prods);
  });

  app.get(api.products.get.path, async (req, res) => {
    const product = await storage.getProductById(Number(req.params.id));
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.json(product);
  });

  // ============================================
  // CART ROUTES
  // ============================================

  app.get(api.cart.get.path, requireAuth, async (req, res) => {
    const cart = await storage.getCart(req.session.userId!);
    res.json(cart);
  });

  app.post(api.cart.add.path, requireAuth, async (req, res) => {
    try {
      const input = api.cart.add.input.parse(req.body);
      const item = await storage.addToCart(req.session.userId!, input.productId, input.quantity, input.size);
      res.status(201).json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.cart.update.path, requireAuth, async (req, res) => {
    try {
      const input = api.cart.update.input.parse(req.body);
      const item = await storage.updateCartItem(Number(req.params.id), req.session.userId!, input.quantity);
      res.json(item);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.delete(api.cart.remove.path, requireAuth, async (req, res) => {
    await storage.removeFromCart(Number(req.params.id), req.session.userId!);
    res.status(204).end();
  });

  app.delete(api.cart.clear.path, requireAuth, async (req, res) => {
    await storage.clearCart(req.session.userId!);
    res.status(204).end();
  });

  // ============================================
  // ORDER ROUTES
  // ============================================

  app.get(api.orders.list.path, requireAuth, async (req, res) => {
    const userOrders = await storage.getOrders(req.session.userId!);
    res.json(userOrders);
  });

  app.post(api.orders.create.path, requireAuth, async (req, res) => {
    try {
      const input = api.orders.create.input.parse(req.body);
      const order = await storage.createOrder(req.session.userId!, input);
      res.status(201).json(order);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  return httpServer;
}
