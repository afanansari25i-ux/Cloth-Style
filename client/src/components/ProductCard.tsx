import { motion } from "framer-motion";
import { Link } from "wouter";
import { Star, ShoppingBag } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import type { Product } from "@shared/schema";
import { Badge } from "@/components/ui/badge";

interface ProductCardProps {
  product: Product;
  layout?: "grid" | "horizontal";
}

const badgeColors: Record<string, string> = {
  "New": "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-400",
  "Sale": "bg-red-100 text-red-600 dark:bg-red-900/40 dark:text-red-400",
  "Hot": "bg-orange-100 text-orange-600 dark:bg-orange-900/40 dark:text-orange-400",
  "Bestseller": "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400",
  "Trending": "bg-purple-100 text-purple-600 dark:bg-purple-900/40 dark:text-purple-400",
  "Premium": "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/40 dark:text-yellow-400",
};

export function ProductCard({ product, layout = "grid" }: ProductCardProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const addToCartMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/cart", { productId: product.id, quantity: 1 }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Added to cart!", description: `${product.name} has been added.` });
    },
    onError: () => {
      toast({ title: "Please sign in", description: "You need to be logged in to add items to cart.", variant: "destructive" });
    },
  });

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  if (layout === "horizontal") {
    return (
      <motion.div
        whileTap={{ scale: 0.98 }}
        className="flex gap-3 bg-card border border-card-border rounded-2xl p-3 shadow-sm"
        data-testid={`card-product-${product.id}`}
      >
        <Link href={`/product/${product.id}`}>
          <div className="w-24 h-24 rounded-xl overflow-hidden bg-muted flex-shrink-0">
            <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          </div>
        </Link>
        <div className="flex-1 min-w-0">
          <Link href={`/product/${product.id}`}>
            <p className="text-xs text-muted-foreground capitalize">{product.category}</p>
            <h3 className="font-semibold text-sm text-foreground line-clamp-2">{product.name}</h3>
            <div className="flex items-center gap-1 mt-1">
              <Star size={11} className="fill-yellow-400 text-yellow-400" />
              <span className="text-xs text-muted-foreground">{product.rating} ({product.reviewCount})</span>
            </div>
          </Link>
          <div className="flex items-center justify-between mt-2">
            <div>
              <span className="font-bold text-foreground">₹{product.price.toLocaleString()}</span>
              {product.originalPrice && (
                <span className="text-xs text-muted-foreground line-through ml-1.5">₹{product.originalPrice.toLocaleString()}</span>
              )}
            </div>
            <motion.button
              whileTap={{ scale: 0.85 }}
              onClick={() => addToCartMutation.mutate()}
              disabled={addToCartMutation.isPending}
              className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm"
              data-testid={`button-add-to-cart-${product.id}`}
            >
              <ShoppingBag size={14} />
            </motion.button>
          </div>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileTap={{ scale: 0.97 }}
      className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm"
      data-testid={`card-product-${product.id}`}
    >
      <Link href={`/product/${product.id}`}>
        <div className="relative aspect-[3/4] bg-muted">
          <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
          {product.badge && (
            <span className={`absolute top-2 left-2 text-[10px] font-bold px-2 py-0.5 rounded-full ${badgeColors[product.badge] || "bg-gray-100 text-gray-600"}`}>
              {product.badge}
            </span>
          )}
          {discount && (
            <span className="absolute top-2 right-2 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-500 text-white">
              -{discount}%
            </span>
          )}
        </div>
      </Link>
      <div className="p-3">
        <Link href={`/product/${product.id}`}>
          <p className="text-[11px] text-muted-foreground capitalize font-medium">{product.category}</p>
          <h3 className="font-semibold text-sm text-foreground line-clamp-2 mt-0.5">{product.name}</h3>
          <div className="flex items-center gap-1 mt-1">
            <Star size={11} className="fill-yellow-400 text-yellow-400" />
            <span className="text-xs text-muted-foreground">{product.rating} ({product.reviewCount})</span>
          </div>
        </Link>
        <div className="flex items-center justify-between mt-2">
          <div>
            <span className="font-bold text-sm text-foreground">₹{product.price.toLocaleString()}</span>
            {product.originalPrice && (
              <span className="text-[11px] text-muted-foreground line-through ml-1">₹{product.originalPrice.toLocaleString()}</span>
            )}
          </div>
          <motion.button
            whileTap={{ scale: 0.85 }}
            onClick={() => addToCartMutation.mutate()}
            disabled={addToCartMutation.isPending}
            className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-sm"
            data-testid={`button-add-to-cart-${product.id}`}
          >
            <ShoppingBag size={14} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}
