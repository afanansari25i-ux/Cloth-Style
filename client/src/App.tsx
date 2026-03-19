import { Switch, Route, Redirect } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ThemeProvider } from "@/components/ThemeProvider";
import NotFound from "@/pages/not-found";
import SplashPage from "@/pages/splash";
import AuthPage from "@/pages/auth";
import HomePage from "@/pages/home";
import ProductDetailPage from "@/pages/product-detail";
import CartPage from "@/pages/cart";
import ProfilePage from "@/pages/profile";
import SearchPage from "@/pages/search";

function Router() {
  return (
    <Switch>
      <Route path="/" component={SplashPage} />
      <Route path="/auth" component={AuthPage} />
      <Route path="/home" component={HomePage} />
      <Route path="/product/:id" component={ProductDetailPage} />
      <Route path="/cart" component={CartPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/search" component={SearchPage} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
