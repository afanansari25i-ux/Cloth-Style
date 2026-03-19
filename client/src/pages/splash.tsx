import { useEffect } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";

export default function SplashPage() {
  const [, navigate] = useLocation();

  useEffect(() => {
    const timer = setTimeout(() => {
      navigate("/home");
    }, 2800);
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-primary flex flex-col items-center justify-center overflow-hidden">
      {/* Decorative background elements */}
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 2.5, opacity: 0.06 }}
        transition={{ duration: 2, ease: "easeOut" }}
        className="absolute w-72 h-72 rounded-full bg-accent"
      />
      <motion.div
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1.8, opacity: 0.04 }}
        transition={{ duration: 2, delay: 0.3, ease: "easeOut" }}
        className="absolute w-96 h-96 rounded-full bg-accent"
      />

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3, ease: "easeOut" }}
        className="flex flex-col items-center gap-4 z-10"
      >
        {/* Logo / Icon */}
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.2, type: "spring", bounce: 0.4 }}
          className="w-24 h-24 bg-accent rounded-3xl flex items-center justify-center shadow-2xl"
        >
          <span className="text-4xl font-black text-primary">P</span>
        </motion.div>

        {/* Brand name */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="text-center"
        >
          <h1 className="text-4xl font-black text-primary-foreground tracking-tight">
            Premium Cloth
          </h1>
          <p className="text-sm text-primary-foreground/60 mt-1.5 tracking-widest uppercase font-medium">
            Wear Your Style
          </p>
        </motion.div>
      </motion.div>

      {/* Loading dots */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2 }}
        className="absolute bottom-16 flex gap-2"
      >
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ scale: [1, 1.4, 1], opacity: [0.4, 1, 0.4] }}
            transition={{ duration: 0.9, delay: i * 0.2, repeat: Infinity }}
            className="w-2 h-2 rounded-full bg-accent"
          />
        ))}
      </motion.div>
    </div>
  );
}
