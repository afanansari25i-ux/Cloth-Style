import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { ShoppingBag, Trash2, ArrowLeft, Plus, Minus, ChevronRight, PackageOpen } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import type { CartResponse } from "@shared/schema";
import { buildUrl } from "@shared/routes";

export default function CartPage() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, navigate] = useLocation();

  const { data: cart, isLoading, error } = useQuery<CartResponse>({
    queryKey: ["/api/cart"],
    retry: false,
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, quantity }: { id: number; quantity: number }) =>
      apiRequest("PUT", buildUrl("/api/cart/:id", { id }), { quantity }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/cart"] }),
  });

  const removeMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", buildUrl("/api/cart/:id", { id })),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Item removed" });
    },
  });

  const checkoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/orders", {
      items: cart!.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        size: item.size,
        price: item.product.price,
      })),
      total: cart!.total,
    }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      queryClient.invalidateQueries({ queryKey: ["/api/orders"] });
      toast({ title: "Order placed! 🎉", description: "Your order has been confirmed." });
      navigate("/profile");
    },
    onError: () => {
      toast({ title: "Checkout failed", description: "Please try again.", variant: "destructive" });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background pb-24 px-4 pt-16">
        <Skeleton className="h-6 w-32 mb-6" />
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex gap-3 mb-4">
            <Skeleton className="w-24 h-24 rounded-xl" />
            <div className="flex-1 space-y-2">
              <Skeleton className="h-4 w-full" />
              <Skeleton className="h-3 w-2/3" />
              <Skeleton className="h-6 w-1/2" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const notLoggedIn = (error as any)?.status === 401 || !cart;
  const isEmpty = cart?.items?.length === 0;

  return (
    <div className="min-h-screen bg-background pb-28">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-4 flex items-center gap-3">
        <button onClick={() => navigate("/home")} data-testid="button-back">
          <ArrowLeft size={22} />
        </button>
        <h1 className="text-lg font-bold text-foreground flex-1">My Cart</h1>
        {cart && cart.count > 0 && (
          <span className="text-sm text-muted-foreground">{cart.count} items</span>
        )}
      </div>

      {notLoggedIn ? (
        <div className="flex flex-col items-center justify-center h-[70vh] gap-4 px-6 text-center">
          <div className="w-24 h-24 rounded-full bg-muted flex items-center justify-center">
            <ShoppingBag size={36} className="text-muted-foreground" />
          </div>
          <h2 className="text-xl font-bold text-foreground">Sign in to view cart</h2>
          <p className="text-sm text-muted-foreground">You need to be logged in to see your cart.</p>
          <Link href="/auth">
            <Button className="px-8" data-testid="button-sign-in">Sign In</Button>
          </Link>
        </div>
      ) : isEmpty ? (
        <div className="flex flex-col items-center justify-center h-[70vh] gap-4 px-6 text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 rounded-full bg-muted flex items-center justify-center"
          >
            <PackageOpen size={36} className="text-muted-foreground" />
          </motion.div>
          <h2 className="text-xl font-bold text-foreground">Your cart is empty</h2>
          <p className="text-sm text-muted-foreground">Explore our collection and add items you love!</p>
          <Link href="/home">
            <Button className="px-8" data-testid="button-shop-now">Shop Now</Button>
          </Link>
        </div>
      ) : (
        <div className="px-4 pt-4 space-y-3">
          <AnimatePresence>
            {cart.items.map(item => (
              <motion.div
                key={item.id}
                layout
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="flex gap-3 bg-card border border-card-border rounded-2xl p-3 shadow-sm"
                data-testid={`card-cart-item-${item.id}`}
              >
                <Link href={`/product/${item.productId}`}>
                  <div className="w-24 h-28 rounded-xl overflow-hidden bg-muted flex-shrink-0">
                    <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                  </div>
                </Link>
                <div className="flex-1 min-w-0">
                  <p className="text-[11px] text-muted-foreground capitalize">{item.product.category}</p>
                  <h3 className="font-semibold text-sm text-foreground line-clamp-2 mt-0.5">{item.product.name}</h3>
                  {item.size && (
                    <span className="text-xs bg-muted px-2 py-0.5 rounded-md font-medium mt-1 inline-block">
                      Size: {item.size}
                    </span>
                  )}
                  <div className="flex items-center justify-between mt-2">
                    <span className="font-bold text-foreground">₹{(item.product.price * item.quantity).toLocaleString()}</span>
                    <div className="flex items-center gap-2">
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => {
                          if (item.quantity <= 1) {
                            removeMutation.mutate(item.id);
                          } else {
                            updateMutation.mutate({ id: item.id, quantity: item.quantity - 1 });
                          }
                        }}
                        className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center"
                        data-testid={`button-decrease-${item.id}`}
                      >
                        <Minus size={12} />
                      </motion.button>
                      <span className="w-5 text-center text-sm font-semibold">{item.quantity}</span>
                      <motion.button
                        whileTap={{ scale: 0.85 }}
                        onClick={() => updateMutation.mutate({ id: item.id, quantity: item.quantity + 1 })}
                        className="w-7 h-7 rounded-lg bg-muted flex items-center justify-center"
                        data-testid={`button-increase-${item.id}`}
                      >
                        <Plus size={12} />
                      </motion.button>
                    </div>
                  </div>
                </div>
                <motion.button
                  whileTap={{ scale: 0.85 }}
                  onClick={() => removeMutation.mutate(item.id)}
                  className="self-start mt-1 text-muted-foreground hover:text-destructive transition-colors"
                  data-testid={`button-remove-${item.id}`}
                >
                  <Trash2 size={16} />
                </motion.button>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Order Summary */}
          <div className="bg-card border border-card-border rounded-2xl p-4 mt-4 space-y-3">
            <h3 className="font-bold text-foreground">Order Summary</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal ({cart.count} items)</span>
                <span>₹{cart.total.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery</span>
                <span className="text-green-600 dark:text-green-400 font-medium">FREE</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Discount</span>
                <span className="text-red-500">-₹0</span>
              </div>
              <div className="border-t border-border pt-2 flex justify-between font-bold text-base text-foreground">
                <span>Total</span>
                <span>₹{cart.total.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <Button
            onClick={() => checkoutMutation.mutate()}
            disabled={checkoutMutation.isPending}
            className="w-full h-14 text-base font-bold rounded-2xl shadow-lg"
            data-testid="button-checkout"
          >
            {checkoutMutation.isPending ? "Placing Order..." : `Checkout — ₹${cart.total.toLocaleString()}`}
            {!checkoutMutation.isPending && <ChevronRight size={20} className="ml-1" />}
          </Button>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
