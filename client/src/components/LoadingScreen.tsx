import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";

export function LoadingScreen() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        className="mb-8"
      >
        <Loader2 className="w-12 h-12 text-primary" />
      </motion.div>
      
      <h3 className="text-xl font-serif font-medium text-foreground mb-2">
        Analyzing Tech News...
      </h3>
      <p className="text-muted-foreground max-w-md mx-auto">
        Translating latest updates into an academic format and generating comprehension questions.
      </p>
    </div>
  );
}
