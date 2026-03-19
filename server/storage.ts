import { db } from "./db";
import {
  users, products, cartItems, orders, orderItems,
  type User, type Product, type CartItem, type Order, type OrderItem,
  type InsertUser, type InsertProduct, type InsertCartItem,
  type CartItemWithProduct, type OrderWithItems, type CartResponse, type CheckoutRequest,
} from "@shared/schema";
import { eq, and } from "drizzle-orm";
import bcrypt from "bcrypt";

export interface IStorage {
  // Auth
  createUser(data: { email: string; password: string; name: string }): Promise<Omit<User, "password">>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserById(id: number): Promise<Omit<User, "password"> | undefined>;
  verifyPassword(password: string, hash: string): Promise<boolean>;

  // Products
  getProducts(filters?: { category?: string; featured?: boolean; search?: string }): Promise<Product[]>;
  getProductById(id: number): Promise<Product | undefined>;
  seedProducts(): Promise<void>;

  // Cart
  getCart(userId: number): Promise<CartResponse>;
  addToCart(userId: number, productId: number, quantity: number, size?: string): Promise<CartItemWithProduct>;
  updateCartItem(cartItemId: number, userId: number, quantity: number): Promise<CartItem>;
  removeFromCart(cartItemId: number, userId: number): Promise<void>;
  clearCart(userId: number): Promise<void>;

  // Orders
  getOrders(userId: number): Promise<OrderWithItems[]>;
  createOrder(userId: number, data: CheckoutRequest): Promise<OrderWithItems>;
}

export class DatabaseStorage implements IStorage {

  async createUser(data: { email: string; password: string; name: string }): Promise<Omit<User, "password">> {
    const hashed = await bcrypt.hash(data.password, 10);
    const [user] = await db.insert(users).values({ email: data.email, password: hashed, name: data.name }).returning();
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email));
    return user;
  }

  async getUserById(id: number): Promise<Omit<User, "password"> | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    if (!user) return undefined;
    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  async getProducts(filters?: { category?: string; featured?: boolean; search?: string }): Promise<Product[]> {
    let query = db.select().from(products).$dynamic();
    const conditions = [];

    if (filters?.category) {
      conditions.push(eq(products.category, filters.category));
    }
    if (filters?.featured !== undefined) {
      conditions.push(eq(products.featured, filters.featured));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query;

    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      return results.filter(p =>
        p.name.toLowerCase().includes(searchLower) ||
        p.description.toLowerCase().includes(searchLower)
      );
    }

    return results;
  }

  async getProductById(id: number): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product;
  }

  async seedProducts(): Promise<void> {
    const existing = await db.select().from(products);
    if (existing.length > 0) return;

    const seed: Omit<Product, "id">[] = [
      {
        name: "Classic White Oxford Shirt",
        price: 1299,
        originalPrice: 1999,
        description: "A timeless white Oxford shirt crafted from premium 100% cotton. Perfect for formal occasions or smart-casual looks. Features a button-down collar and a tailored fit.",
        image: "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?w=600&q=80",
        category: "shirts",
        featured: true,
        badge: "Sale",
        rating: 4.7,
        reviewCount: 128,
        stock: 50,
      },
      {
        name: "Slim Fit Dark Indigo Jeans",
        price: 2499,
        originalPrice: 3499,
        description: "Premium dark indigo denim with a slim fit silhouette. Made with stretch technology for all-day comfort. These jeans pair perfectly with any top for a versatile everyday look.",
        image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=600&q=80",
        category: "jeans",
        featured: true,
        badge: "Bestseller",
        rating: 4.8,
        reviewCount: 215,
        stock: 80,
      },
      {
        name: "Essential Crew Neck T-Shirt",
        price: 699,
        originalPrice: null,
        description: "A wardrobe staple. This crew neck tee is made from soft, breathable cotton blend fabric that keeps you comfortable all day. Available in a classic relaxed fit.",
        image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&q=80",
        category: "t-shirts",
        featured: true,
        badge: "New",
        rating: 4.5,
        reviewCount: 89,
        stock: 150,
      },
      {
        name: "Embroidered Festive Kurta",
        price: 1899,
        originalPrice: 2499,
        description: "Beautifully hand-embroidered kurta perfect for festivities and cultural occasions. Made from premium cotton-silk blend with intricate threadwork on the collar and cuffs.",
        image: "https://images.unsplash.com/photo-1583391733981-8498408ee4b6?w=600&q=80",
        category: "kurta",
        featured: true,
        badge: "Sale",
        rating: 4.9,
        reviewCount: 176,
        stock: 40,
      },
      {
        name: "Oversized Graphic Tee",
        price: 899,
        originalPrice: null,
        description: "Street-style inspired oversized graphic tee with bold print. Made from heavy-weight cotton for a premium feel. Drop shoulders and relaxed fit for that effortless cool look.",
        image: "https://images.unsplash.com/photo-1503341504253-dff4815485f1?w=600&q=80",
        category: "t-shirts",
        featured: false,
        badge: "New",
        rating: 4.4,
        reviewCount: 54,
        stock: 120,
      },
      {
        name: "Distressed Skinny Jeans",
        price: 1999,
        originalPrice: 2799,
        description: "Fashion-forward distressed skinny jeans with artfully placed rips. High-waist cut with a zip fly and five-pocket styling. Comfortable stretch denim that moves with you.",
        image: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=600&q=80",
        category: "jeans",
        featured: false,
        badge: "Trending",
        rating: 4.6,
        reviewCount: 102,
        stock: 60,
      },
      {
        name: "Linen Blend Casual Shirt",
        price: 1599,
        originalPrice: null,
        description: "Lightweight linen-blend shirt perfect for warm weather. Features a relaxed fit, subtle texture, and a versatile color that pairs with both casual and smart-casual outfits.",
        image: "https://images.unsplash.com/photo-1596755389378-c31d21fd1273?w=600&q=80",
        category: "shirts",
        featured: false,
        badge: null,
        rating: 4.3,
        reviewCount: 67,
        stock: 75,
      },
      {
        name: "Straight Fit Cotton Kurta",
        price: 1299,
        originalPrice: null,
        description: "Clean and elegant straight-cut kurta for everyday wear or casual occasions. Made from breathable cotton with mandarin collar and side slits for ease of movement.",
        image: "https://images.unsplash.com/photo-1585487000160-6ebcfceb0d03?w=600&q=80",
        category: "kurta",
        featured: false,
        badge: null,
        rating: 4.6,
        reviewCount: 93,
        stock: 85,
      },
      {
        name: "Striped Polo T-Shirt",
        price: 999,
        originalPrice: 1299,
        description: "Smart casual striped polo shirt made from premium pique cotton. Features a two-button placket and ribbed collar and cuffs. Perfect for a polished yet relaxed look.",
        image: "https://images.unsplash.com/photo-1618517351616-38fb9c5210c6?w=600&q=80",
        category: "t-shirts",
        featured: false,
        badge: "Sale",
        rating: 4.5,
        reviewCount: 78,
        stock: 100,
      },
      {
        name: "Wide Leg Palazzo Pants",
        price: 2199,
        originalPrice: 2999,
        description: "Effortlessly stylish wide-leg pants crafted from flowing fabric. High waist with an elastic band for comfort. Versatile piece that transitions from daywear to evening effortlessly.",
        image: "https://images.unsplash.com/photo-1509551388413-e18d0ac5d495?w=600&q=80",
        category: "jeans",
        featured: false,
        badge: "New",
        rating: 4.4,
        reviewCount: 45,
        stock: 55,
      },
      {
        name: "Nehru Collar Silk Kurta",
        price: 2799,
        originalPrice: 3499,
        description: "Luxurious Nehru collar kurta crafted from premium silk blend fabric. Features subtle self-embroidery and a sophisticated drape. Perfect for weddings and special occasions.",
        image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=600&q=80",
        category: "kurta",
        featured: false,
        badge: "Premium",
        rating: 4.8,
        reviewCount: 134,
        stock: 30,
      },
      {
        name: "Slim Fit Dress Shirt",
        price: 1799,
        originalPrice: null,
        description: "Sharp slim-fit dress shirt with wrinkle-resistant finish. Features a spread collar, single-button cuffs, and a clean back yoke. Professional and polished for any formal occasion.",
        image: "https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=600&q=80",
        category: "shirts",
        featured: false,
        badge: null,
        rating: 4.7,
        reviewCount: 156,
        stock: 65,
      },
    ];

    await db.insert(products).values(seed);
  }

  async getCart(userId: number): Promise<CartResponse> {
    const items = await db.query.cartItems.findMany({
      where: eq(cartItems.userId, userId),
      with: { product: true },
    });

    const total = items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
    const count = items.reduce((sum, item) => sum + item.quantity, 0);

    return { items: items as CartItemWithProduct[], total, count };
  }

  async addToCart(userId: number, productId: number, quantity: number, size?: string): Promise<CartItemWithProduct> {
    const existing = await db.select().from(cartItems)
      .where(and(eq(cartItems.userId, userId), eq(cartItems.productId, productId)));

    let cartItem: CartItem;
    if (existing.length > 0 && existing[0].size === (size ?? null)) {
      const [updated] = await db.update(cartItems)
        .set({ quantity: existing[0].quantity + quantity })
        .where(eq(cartItems.id, existing[0].id))
        .returning();
      cartItem = updated;
    } else {
      const [created] = await db.insert(cartItems)
        .values({ userId, productId, quantity, size })
        .returning();
      cartItem = created;
    }

    const product = await this.getProductById(productId);
    return { ...cartItem, product: product! };
  }

  async updateCartItem(cartItemId: number, userId: number, quantity: number): Promise<CartItem> {
    const [updated] = await db.update(cartItems)
      .set({ quantity })
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)))
      .returning();
    return updated;
  }

  async removeFromCart(cartItemId: number, userId: number): Promise<void> {
    await db.delete(cartItems)
      .where(and(eq(cartItems.id, cartItemId), eq(cartItems.userId, userId)));
  }

  async clearCart(userId: number): Promise<void> {
    await db.delete(cartItems).where(eq(cartItems.userId, userId));
  }

  async getOrders(userId: number): Promise<OrderWithItems[]> {
    const userOrders = await db.query.orders.findMany({
      where: eq(orders.userId, userId),
      with: {
        items: {
          with: { product: true },
        },
      },
      orderBy: (orders, { desc }) => [desc(orders.createdAt)],
    });
    return userOrders as OrderWithItems[];
  }

  async createOrder(userId: number, data: CheckoutRequest): Promise<OrderWithItems> {
    const [order] = await db.insert(orders)
      .values({ userId, total: data.total, status: "confirmed" })
      .returning();

    await db.insert(orderItems).values(
      data.items.map(item => ({
        orderId: order.id,
        productId: item.productId,
        quantity: item.quantity,
        price: item.price,
        size: item.size,
      }))
    );

    await this.clearCart(userId);

    const fullOrder = await db.query.orders.findFirst({
      where: eq(orders.id, order.id),
      with: {
        items: { with: { product: true } },
      },
    });

    return fullOrder as OrderWithItems;
  }
}

export const storage = new DatabaseStorage();
