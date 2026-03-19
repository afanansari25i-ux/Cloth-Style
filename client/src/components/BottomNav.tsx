import { useLocation, Link } from "wouter";
import { Home, ShoppingBag, User, Search } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import type { CartResponse } from "@shared/schema";

export function BottomNav() {
  const [location] = useLocation();

  const { data: cart } = useQuery<CartResponse>({
    queryKey: ["/api/cart"],
    retry: false,
  });

  const tabs = [
    { path: "/home", icon: Home, label: "Home" },
    { path: "/search", icon: Search, label: "Search" },
    { path: "/cart", icon: ShoppingBag, label: "Cart" },
    { path: "/profile", icon: User, label: "Profile" },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-background/95 backdrop-blur-md border-t border-border">
      <div className="flex items-center justify-around px-2 py-2 pb-safe max-w-md mx-auto">
        {tabs.map(({ path, icon: Icon, label }) => {
          const isActive = location === path || (path === "/home" && location === "/");
          return (
            <Link key={path} href={path}>
              <motion.button
                data-testid={`nav-${label.toLowerCase()}`}
                whileTap={{ scale: 0.9 }}
                className="relative flex flex-col items-center gap-0.5 px-4 py-1.5 rounded-xl"
              >
                <div className="relative">
                  <Icon
                    size={22}
                    className={isActive ? "text-accent" : "text-muted-foreground"}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />
                  {path === "/cart" && cart && cart.count > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-accent text-accent-foreground text-[9px] font-bold rounded-full w-4 h-4 flex items-center justify-center">
                      {cart.count > 9 ? "9+" : cart.count}
                    </span>
                  )}
                </div>
                <span
                  className={`text-[10px] font-medium ${isActive ? "text-accent" : "text-muted-foreground"}`}
                >
                  {label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute -bottom-1.5 w-4 h-0.5 bg-accent rounded-full"
                  />
                )}
              </motion.button>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
