import { z } from "zod";
import { insertCartItemSchema, insertUserSchema } from "./schema";

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({ message: z.string(), field: z.string().optional() }),
  notFound: z.object({ message: z.string() }),
  unauthorized: z.object({ message: z.string() }),
  internal: z.object({ message: z.string() }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  auth: {
    register: {
      method: "POST" as const,
      path: "/api/auth/register" as const,
      input: z.object({ email: z.string().email(), password: z.string().min(6), name: z.string().min(1) }),
      responses: {
        201: z.object({ user: z.object({ id: z.number(), email: z.string(), name: z.string() }) }),
        400: errorSchemas.validation,
      },
    },
    login: {
      method: "POST" as const,
      path: "/api/auth/login" as const,
      input: z.object({ email: z.string().email(), password: z.string() }),
      responses: {
        200: z.object({ user: z.object({ id: z.number(), email: z.string(), name: z.string() }) }),
        401: errorSchemas.unauthorized,
      },
    },
    logout: {
      method: "POST" as const,
      path: "/api/auth/logout" as const,
      responses: {
        200: z.object({ message: z.string() }),
      },
    },
    me: {
      method: "GET" as const,
      path: "/api/auth/me" as const,
      responses: {
        200: z.object({ user: z.object({ id: z.number(), email: z.string(), name: z.string() }).nullable() }),
      },
    },
  },

  products: {
    list: {
      method: "GET" as const,
      path: "/api/products" as const,
      input: z.object({
        category: z.string().optional(),
        featured: z.string().optional(),
        search: z.string().optional(),
      }).optional(),
      responses: {
        200: z.array(z.any()),
      },
    },
    get: {
      method: "GET" as const,
      path: "/api/products/:id" as const,
      responses: {
        200: z.any(),
        404: errorSchemas.notFound,
      },
    },
  },

  cart: {
    get: {
      method: "GET" as const,
      path: "/api/cart" as const,
      responses: {
        200: z.object({
          items: z.array(z.any()),
          total: z.number(),
          count: z.number(),
        }),
        401: errorSchemas.unauthorized,
      },
    },
    add: {
      method: "POST" as const,
      path: "/api/cart" as const,
      input: z.object({ productId: z.number(), quantity: z.number().default(1), size: z.string().optional() }),
      responses: {
        201: z.any(),
        401: errorSchemas.unauthorized,
      },
    },
    update: {
      method: "PUT" as const,
      path: "/api/cart/:id" as const,
      input: z.object({ quantity: z.number().min(1) }),
      responses: {
        200: z.any(),
        401: errorSchemas.unauthorized,
        404: errorSchemas.notFound,
      },
    },
    remove: {
      method: "DELETE" as const,
      path: "/api/cart/:id" as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
      },
    },
    clear: {
      method: "DELETE" as const,
      path: "/api/cart" as const,
      responses: {
        204: z.void(),
        401: errorSchemas.unauthorized,
      },
    },
  },

  orders: {
    list: {
      method: "GET" as const,
      path: "/api/orders" as const,
      responses: {
        200: z.array(z.any()),
        401: errorSchemas.unauthorized,
      },
    },
    create: {
      method: "POST" as const,
      path: "/api/orders" as const,
      input: z.object({
        items: z.array(z.object({
          productId: z.number(),
          quantity: z.number(),
          size: z.string().optional(),
          price: z.number(),
        })),
        total: z.number(),
      }),
      responses: {
        201: z.any(),
        401: errorSchemas.unauthorized,
      },
    },
  },
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type ValidationError = z.infer<typeof errorSchemas.validation>;
export type NotFoundError = z.infer<typeof errorSchemas.notFound>;
export type UnauthorizedError = z.infer<typeof errorSchemas.unauthorized>;
