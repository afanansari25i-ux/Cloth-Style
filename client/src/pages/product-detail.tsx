import { useState } from "react";
import { useRoute, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { ArrowLeft, Star, ShoppingBag, Heart, Share2, Truck, Shield, RefreshCcw } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { Product } from "@shared/schema";

const SIZES = ["XS", "S", "M", "L", "XL", "XXL"];

export default function ProductDetailPage() {
  const [, params] = useRoute("/product/:id");
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [wishlisted, setWishlisted] = useState(false);

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", params?.id],
    queryFn: () => fetch(`/api/products/${params?.id}`).then(r => r.json()),
    enabled: !!params?.id,
  });

  const addToCartMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/cart", {
      productId: product!.id,
      quantity,
      size: selectedSize || undefined,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Added to cart! 🛍️", description: `${product?.name} added to your cart.` });
    },
    onError: () => {
      toast({ title: "Please sign in", description: "Sign in to add items to your cart.", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-24">
        <Skeleton className="w-full aspect-[4/5]" />
        <div className="p-4 space-y-3">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
          <Skeleton className="h-8 w-1/3" />
        </div>
      </div>
    );
  }

  if (!product) return null;

  const discount = product.originalPrice
    ? Math.round((1 - product.price / product.originalPrice) * 100)
    : null;

  return (
    <div className="min-h-screen bg-background pb-28">
      {/* Product Image */}
      <div className="relative">
        <div className="aspect-[4/5] w-full bg-muted overflow-hidden">
          <motion.img
            initial={{ scale: 1.05 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.5 }}
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Overlay buttons */}
        <div className="absolute top-12 left-4 right-4 flex justify-between items-center">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={() => window.history.back()}
            className="w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-md"
            data-testid="button-back"
          >
            <ArrowLeft size={20} />
          </motion.button>
          <div className="flex gap-2">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setWishlisted(w => !w)}
              className="w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-md"
              data-testid="button-wishlist"
            >
              <Heart size={18} className={wishlisted ? "fill-red-500 text-red-500" : ""} />
            </motion.button>
            <motion.button
              whileTap={{ scale: 0.9 }}
              className="w-10 h-10 rounded-full bg-background/90 backdrop-blur-sm flex items-center justify-center shadow-md"
              data-testid="button-share"
            >
              <Share2 size={18} />
            </motion.button>
          </div>
        </div>

        {/* Badges */}
        {product.badge && (
          <div className="absolute bottom-4 left-4">
            <span className="bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full">
              {product.badge}
            </span>
          </div>
        )}
        {discount && (
          <div className="absolute bottom-4 right-4">
            <span className="bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">
              -{discount}% OFF
            </span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4 }}
        className="px-4 pt-5 space-y-4"
      >
        {/* Name & Rating */}
        <div>
          <p className="text-xs text-muted-foreground capitalize font-medium">{product.category}</p>
          <h1 className="text-xl font-bold text-foreground mt-0.5">{product.name}</h1>
          <div className="flex items-center gap-2 mt-2">
            <div className="flex items-center gap-1 bg-amber-50 dark:bg-amber-900/20 px-2 py-1 rounded-lg">
              <Star size={13} className="fill-amber-400 text-amber-400" />
              <span className="text-sm font-bold text-amber-600 dark:text-amber-400">{product.rating}</span>
            </div>
            <span className="text-sm text-muted-foreground">({product.reviewCount} reviews)</span>
            <span className="text-sm text-green-600 dark:text-green-400 font-medium ml-auto">
              {product.stock > 20 ? "In Stock" : product.stock > 0 ? `Only ${product.stock} left!` : "Out of Stock"}
            </span>
          </div>
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-3">
          <span className="text-2xl font-black text-foreground">₹{product.price.toLocaleString()}</span>
          {product.originalPrice && (
            <span className="text-base text-muted-foreground line-through">₹{product.originalPrice.toLocaleString()}</span>
          )}
          {discount && (
            <span className="text-sm font-bold text-green-600 dark:text-green-400">Save {discount}%</span>
          )}
        </div>

        {/* Size Selection */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-semibold text-foreground text-sm">Select Size</h3>
            <button className="text-xs text-accent font-medium" data-testid="link-size-guide">Size Guide</button>
          </div>
          <div className="flex gap-2 flex-wrap">
            {SIZES.map(size => (
              <motion.button
                key={size}
                whileTap={{ scale: 0.92 }}
                onClick={() => setSelectedSize(size === selectedSize ? null : size)}
                className={`w-11 h-11 rounded-xl border-2 text-sm font-semibold transition-all ${
                  selectedSize === size
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-border text-foreground hover:border-primary/50"
                }`}
                data-testid={`button-size-${size}`}
              >
                {size}
              </motion.button>
            ))}
          </div>
        </div>

        {/* Quantity */}
        <div>
          <h3 className="font-semibold text-foreground text-sm mb-2">Quantity</h3>
          <div className="flex items-center gap-3">
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setQuantity(q => Math.max(1, q - 1))}
              className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-lg font-bold"
              data-testid="button-decrease-quantity"
            >
              −
            </motion.button>
            <span className="w-8 text-center font-bold text-lg" data-testid="text-quantity">{quantity}</span>
            <motion.button
              whileTap={{ scale: 0.9 }}
              onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
              className="w-10 h-10 rounded-xl bg-muted flex items-center justify-center text-lg font-bold"
              data-testid="button-increase-quantity"
            >
              +
            </motion.button>
          </div>
        </div>

        {/* Description */}
        <div>
          <h3 className="font-semibold text-foreground text-sm mb-2">Description</h3>
          <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
        </div>

        {/* Features */}
        <div className="grid grid-cols-3 gap-2">
          {[
            { icon: Truck, text: "Free Shipping" },
            { icon: Shield, text: "Secure Pay" },
            { icon: RefreshCcw, text: "Easy Returns" },
          ].map(({ icon: Icon, text }) => (
            <div key={text} className="flex flex-col items-center gap-1.5 bg-muted p-3 rounded-xl">
              <Icon size={18} className="text-accent" />
              <span className="text-xs text-muted-foreground text-center font-medium">{text}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Bottom CTA */}
      <div className="fixed bottom-20 left-0 right-0 px-4 z-40">
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Button
            onClick={() => addToCartMutation.mutate()}
            disabled={addToCartMutation.isPending || product.stock === 0}
            className="w-full h-14 text-base font-bold rounded-2xl shadow-lg"
            data-testid="button-add-to-cart"
          >
            <ShoppingBag size={20} className="mr-2" />
            {addToCartMutation.isPending ? "Adding..." : "Add to Cart"}
          </Button>
        </motion.div>
      </div>

      <BottomNav />
    </div>
  );
}
