import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Link, useLocation } from "wouter";
import { motion } from "framer-motion";
import { User, ShoppingBag, LogOut, Moon, Sun, ChevronRight, Package, Heart, HelpCircle, Settings } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { BottomNav } from "@/components/BottomNav";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "@/components/ThemeProvider";
import type { OrderWithItems } from "@shared/schema";

const ORDER_STATUS_COLORS: Record<string, string> = {
  pending: "bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400",
  confirmed: "bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400",
  shipped: "bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400",
  delivered: "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400",
};

function OrderCard({ order }: { order: OrderWithItems }) {
  const date = new Date(order.createdAt!).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
  const firstItem = order.items[0];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-card-border rounded-2xl p-4 space-y-3"
      data-testid={`card-order-${order.id}`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xs text-muted-foreground">Order #{order.id}</p>
          <p className="text-xs text-muted-foreground">{date}</p>
        </div>
        <span className={`text-xs font-bold px-3 py-1 rounded-full capitalize ${ORDER_STATUS_COLORS[order.status] || "bg-muted text-muted-foreground"}`}>
          {order.status}
        </span>
      </div>

      <div className="flex gap-3">
        {order.items.slice(0, 3).map(item => (
          <div key={item.id} className="w-16 h-16 rounded-xl overflow-hidden bg-muted flex-shrink-0">
            <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
          </div>
        ))}
        {order.items.length > 3 && (
          <div className="w-16 h-16 rounded-xl bg-muted flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-muted-foreground">+{order.items.length - 3}</span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-1 border-t border-border">
        <div>
          <p className="text-xs text-muted-foreground">{order.items.length} items</p>
          <p className="font-bold text-foreground">₹{order.total.toLocaleString()}</p>
        </div>
        <button className="text-xs text-accent font-semibold flex items-center gap-1" data-testid={`link-order-detail-${order.id}`}>
          View Details <ChevronRight size={14} />
        </button>
      </div>
    </motion.div>
  );
}

export default function ProfilePage() {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { theme, toggleTheme } = useTheme();

  const { data: authData, isLoading: authLoading } = useQuery<{ user: { id: number; name: string; email: string } | null }>({
    queryKey: ["/api/auth/me"],
  });

  const { data: orders, isLoading: ordersLoading } = useQuery<OrderWithItems[]>({
    queryKey: ["/api/orders"],
    enabled: !!authData?.user,
    retry: false,
  });

  const logoutMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/auth/logout"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/me"] });
      queryClient.invalidateQueries({ queryKey: ["/api/cart"] });
      toast({ title: "Logged out successfully" });
      navigate("/home");
    },
  });

  const user = authData?.user;
  const initials = user?.name?.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) || "PC";

  return (
    <div className="min-h-screen bg-background pb-24">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-4">
        <h1 className="text-lg font-bold text-foreground">Profile</h1>
      </div>

      {!user ? (
        <div className="flex flex-col items-center justify-center h-[60vh] gap-4 px-6 text-center">
          <div className="w-24 h-24 rounded-full bg-primary/10 flex items-center justify-center">
            <User size={36} className="text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-foreground">Not signed in</h2>
            <p className="text-sm text-muted-foreground mt-1">Sign in to view your profile and orders</p>
          </div>
          <Link href="/auth">
            <Button className="px-10 h-12" data-testid="button-sign-in">Sign In / Sign Up</Button>
          </Link>
        </div>
      ) : (
        <div className="px-4 pt-4 space-y-4">
          {/* Profile Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-gradient-to-br from-primary to-primary/80 rounded-3xl p-5 flex items-center gap-4"
          >
            <div className="w-16 h-16 rounded-2xl bg-accent flex items-center justify-center flex-shrink-0">
              <span className="text-xl font-black text-accent-foreground">{initials}</span>
            </div>
            <div className="flex-1 min-w-0">
              <h2 className="text-lg font-bold text-primary-foreground truncate">{user.name}</h2>
              <p className="text-sm text-primary-foreground/60 truncate">{user.email}</p>
            </div>
            <button className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center" data-testid="button-edit-profile">
              <Settings size={16} className="text-primary-foreground/70" />
            </button>
          </motion.div>

          {/* Quick actions */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: Package, label: "Orders", count: orders?.length || 0 },
              { icon: Heart, label: "Wishlist", count: 0 },
              { icon: ShoppingBag, label: "Cart", count: 0 },
            ].map(({ icon: Icon, label, count }) => (
              <div key={label} className="bg-card border border-card-border rounded-2xl p-3 flex flex-col items-center gap-1 shadow-sm">
                <Icon size={20} className="text-accent" />
                <span className="text-base font-bold text-foreground">{count}</span>
                <span className="text-xs text-muted-foreground">{label}</span>
              </div>
            ))}
          </div>

          {/* Settings Items */}
          <div className="bg-card border border-card-border rounded-2xl overflow-hidden shadow-sm">
            {[
              {
                icon: theme === "dark" ? Sun : Moon,
                label: theme === "dark" ? "Switch to Light Mode" : "Switch to Dark Mode",
                action: toggleTheme,
                testId: "button-toggle-theme",
              },
              {
                icon: HelpCircle,
                label: "Help & Support",
                action: () => {},
                testId: "button-help",
              },
              {
                icon: Settings,
                label: "Account Settings",
                action: () => {},
                testId: "button-settings",
              },
            ].map(({ icon: Icon, label, action, testId }, i) => (
              <motion.button
                key={label}
                whileTap={{ scale: 0.98 }}
                onClick={action}
                className={`w-full flex items-center gap-3 px-4 py-3.5 text-left ${i > 0 ? "border-t border-border" : ""}`}
                data-testid={testId}
              >
                <Icon size={18} className="text-muted-foreground" />
                <span className="flex-1 text-sm font-medium text-foreground">{label}</span>
                <ChevronRight size={16} className="text-muted-foreground" />
              </motion.button>
            ))}
          </div>

          {/* Order History */}
          <div>
            <h2 className="text-base font-bold text-foreground mb-3">Order History</h2>
            {ordersLoading ? (
              <div className="space-y-3">
                {[...Array(2)].map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-2xl" />)}
              </div>
            ) : orders && orders.length > 0 ? (
              <div className="space-y-3">
                {orders.map(order => <OrderCard key={order.id} order={order} />)}
              </div>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Package size={32} className="mx-auto mb-2 opacity-40" />
                <p className="text-sm">No orders yet</p>
              </div>
            )}
          </div>

          {/* Logout */}
          <Button
            variant="outline"
            onClick={() => logoutMutation.mutate()}
            disabled={logoutMutation.isPending}
            className="w-full h-12 text-destructive border-destructive/30 hover:bg-destructive/10"
            data-testid="button-logout"
          >
            <LogOut size={16} className="mr-2" />
            {logoutMutation.isPending ? "Logging out..." : "Log Out"}
          </Button>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
