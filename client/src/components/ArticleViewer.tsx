import { motion } from "framer-motion";

interface ArticleViewerProps {
  title: string;
  content: string;
}

export function ArticleViewer({ title, content }: ArticleViewerProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="max-w-3xl mx-auto mb-16"
    >
      <div className="bg-white dark:bg-card border border-border/40 shadow-sm rounded-none md:rounded-lg p-8 md:p-12 lg:p-16">
        <div className="mb-10 text-center border-b border-border/60 pb-8">
          <span className="text-xs font-bold tracking-widest text-muted-foreground uppercase mb-3 block">
            Reading Comprehension
          </span>
          <h1 className="text-3xl md:text-4xl font-bold text-foreground leading-tight">
            {title}
          </h1>
        </div>

        <div className="article-content text-foreground/90 whitespace-pre-wrap">
          {content}
        </div>
      </div>
    </motion.div>
  );
}
