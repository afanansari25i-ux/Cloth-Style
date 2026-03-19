import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Bell, Sun, Moon, ChevronRight, Sparkles } from "lucide-react";
import { BottomNav } from "@/components/BottomNav";
import { ProductCard } from "@/components/ProductCard";
import { useTheme } from "@/components/ThemeProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { buildUrl } from "@shared/routes";
import type { Product } from "@shared/schema";

const CATEGORIES = [
  { id: "all", label: "All", emoji: "✨" },
  { id: "t-shirts", label: "T-Shirts", emoji: "👕" },
  { id: "jeans", label: "Jeans", emoji: "👖" },
  { id: "shirts", label: "Shirts", emoji: "👔" },
  { id: "kurta", label: "Kurta", emoji: "🧵" },
];

const BANNERS = [
  {
    bg: "from-slate-900 to-slate-700",
    title: "Summer Collection",
    subtitle: "Up to 40% off on selected items",
    badge: "🔥 Hot Deal",
    image: "https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=400&q=80",
  },
  {
    bg: "from-amber-900 to-amber-700",
    title: "Festive Wear",
    subtitle: "Celebrate in style with our kurtas",
    badge: "✨ New Arrivals",
    image: "https://images.unsplash.com/photo-1583391733981-8498408ee4b6?w=400&q=80",
  },
  {
    bg: "from-indigo-900 to-indigo-700",
    title: "Denim Essentials",
    subtitle: "Premium jeans for every occasion",
    badge: "💎 Premium",
    image: "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80",
  },
];

function BannerCarousel() {
  const [active, setActive] = useState(0);

  return (
    <div className="relative overflow-hidden">
      <AnimatePresence initial={false} mode="wait">
        <motion.div
          key={active}
          initial={{ opacity: 0, x: 60 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -60 }}
          transition={{ duration: 0.35 }}
          className={`relative rounded-3xl overflow-hidden bg-gradient-to-r ${BANNERS[active].bg} h-44 mx-4`}
        >
          <div className="absolute inset-0 flex items-center px-6">
            <div className="flex-1">
              <span className="text-xs font-semibold text-white/70 bg-white/10 px-2 py-0.5 rounded-full">
                {BANNERS[active].badge}
              </span>
              <h2 className="text-xl font-black text-white mt-2">{BANNERS[active].title}</h2>
              <p className="text-xs text-white/70 mt-1">{BANNERS[active].subtitle}</p>
              <Link href="/search">
                <motion.button
                  whileTap={{ scale: 0.95 }}
                  className="mt-3 bg-white text-gray-900 text-xs font-bold px-4 py-1.5 rounded-full"
                  data-testid="button-shop-now"
                >
                  Shop Now
                </motion.button>
              </Link>
            </div>
            <div className="w-28 h-28 rounded-2xl overflow-hidden opacity-80 flex-shrink-0">
              <img src={BANNERS[active].image} alt="" className="w-full h-full object-cover" />
            </div>
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Dots */}
      <div className="flex justify-center gap-1.5 mt-3">
        {BANNERS.map((_, i) => (
          <button
            key={i}
            onClick={() => setActive(i)}
            className={`h-1.5 rounded-full transition-all ${i === active ? "w-4 bg-primary" : "w-1.5 bg-border"}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [activeCategory, setActiveCategory] = useState("all");
  const { theme, toggleTheme } = useTheme();
  const [, navigate] = useLocation();

  const { data: user } = useQuery<{ user: { id: number; name: string } | null }>({
    queryKey: ["/api/auth/me"],
  });

  const { data: allProducts, isLoading } = useQuery<Product[]>({
    queryKey: ["/api/products"],
  });

  const { data: featuredProducts } = useQuery<Product[]>({
    queryKey: ["/api/products", { featured: "true" }],
    queryFn: () => fetch("/api/products?featured=true").then(r => r.json()),
  });

  const filteredProducts = allProducts?.filter(p =>
    activeCategory === "all" ? true : p.category === activeCategory
  ) ?? [];

  const firstName = user?.user?.name?.split(" ")[0] || "Guest";

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3 flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Good morning,</p>
          <h1 className="text-lg font-black text-foreground">{firstName} 👋</h1>
        </div>
        <div className="flex items-center gap-2">
          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={toggleTheme}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center"
            data-testid="button-toggle-theme"
          >
            {theme === "dark" ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.9 }}
            className="w-9 h-9 rounded-full bg-muted flex items-center justify-center relative"
            data-testid="button-notifications"
          >
            <Bell size={16} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
          </motion.button>
        </div>
      </div>

      <div className="space-y-6 pt-4">
        {/* Banner */}
        <BannerCarousel />

        {/* Categories */}
        <div>
          <div className="flex items-center justify-between px-4 mb-3">
            <h2 className="text-base font-bold text-foreground">Categories</h2>
          </div>
          <div className="flex gap-2 px-4 overflow-x-auto no-scrollbar pb-1">
            {CATEGORIES.map(cat => (
              <motion.button
                key={cat.id}
                whileTap={{ scale: 0.95 }}
                onClick={() => setActiveCategory(cat.id)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-semibold border transition-all ${
                  activeCategory === cat.id
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-card text-foreground border-card-border"
                }`}
                data-testid={`button-category-${cat.id}`}
              >
                <span>{cat.emoji}</span>
                <span>{cat.label}</span>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Featured Products */}
        {activeCategory === "all" && featuredProducts && featuredProducts.length > 0 && (
          <div>
            <div className="flex items-center justify-between px-4 mb-3">
              <div className="flex items-center gap-1.5">
                <Sparkles size={16} className="text-accent" />
                <h2 className="text-base font-bold text-foreground">Featured</h2>
              </div>
              <Link href="/search">
                <button className="text-xs text-accent font-semibold flex items-center gap-0.5" data-testid="link-see-all-featured">
                  See all <ChevronRight size={14} />
                </button>
              </Link>
            </div>
            <div className="flex gap-3 px-4 overflow-x-auto no-scrollbar pb-1">
              {featuredProducts.map(product => (
                <div key={product.id} className="flex-shrink-0 w-44">
                  <ProductCard product={product} layout="grid" />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* All / Filtered Products */}
        <div>
          <div className="flex items-center justify-between px-4 mb-3">
            <h2 className="text-base font-bold text-foreground">
              {activeCategory === "all" ? "All Products" : CATEGORIES.find(c => c.id === activeCategory)?.label}
            </h2>
            <span className="text-xs text-muted-foreground">{filteredProducts.length} items</span>
          </div>

          {isLoading ? (
            <div className="grid grid-cols-2 gap-3 px-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="rounded-2xl overflow-hidden">
                  <Skeleton className="aspect-[3/4] w-full" />
                  <div className="p-3 space-y-1.5">
                    <Skeleton className="h-3 w-1/2" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-2 gap-3 px-4"
            >
              <AnimatePresence>
                {filteredProducts.map(product => (
                  <motion.div
                    key={product.id}
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
