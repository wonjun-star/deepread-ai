import { useState } from "react";
import { useGeneratePractice } from "@/hooks/use-practice";
import { ArticleViewer } from "@/components/ArticleViewer";
import { QuizSection } from "@/components/QuizSection";
import { LoadingScreen } from "@/components/LoadingScreen";
import { Button } from "@/components/ui/button";
import { BookOpen, Sparkles, ArrowRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

export default function Home() {
  // Use local state to hold the generated content so it persists until refresh
  const generateMutation = useGeneratePractice();
  
  // Start generation immediately on first load? 
  // Requirement says "Start Daily Practice button triggers generation".
  // So we start in an "empty" state.

  const handleStart = () => {
    generateMutation.mutate();
  };

  const data = generateMutation.data;
  const isIdle = generateMutation.isIdle;
  const isLoading = generateMutation.isPending;
  const isError = generateMutation.isError;

  return (
    <div className="min-h-screen bg-[#FAFAFA] dark:bg-background transition-colors duration-500">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-background/80 backdrop-blur-md border-b border-border/40">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-primary text-primary-foreground p-1.5 rounded-lg">
              <BookOpen className="w-5 h-5" />
            </div>
            <span className="font-serif font-bold text-lg tracking-tight">DeepRead</span>
          </div>
          {data && !isLoading && (
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleStart}
              className="text-muted-foreground hover:text-primary"
            >
              New Article
            </Button>
          )}
        </div>
      </header>

      <main className="container max-w-5xl mx-auto px-4 py-8 md:py-12">
        <AnimatePresence mode="wait">
          {/* STATE: IDLE (Landing) */}
          {isIdle && (
            <motion.div
              key="landing"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col items-center justify-center min-h-[70vh] text-center max-w-2xl mx-auto"
            >
              <div className="mb-6 relative">
                <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
                <BookOpen className="w-24 h-24 text-primary relative z-10" strokeWidth={1.5} />
              </div>
              
              <h1 className="text-4xl md:text-6xl font-serif font-black text-foreground mb-6 leading-tight">
                Advanced Korean <br />
                <span className="text-primary">Tech Literacy</span>
              </h1>
              
              <p className="text-lg md:text-xl text-muted-foreground mb-10 leading-relaxed max-w-lg">
                Master CSAT-level reading comprehension with daily articles generated from the latest global tech news.
              </p>

              <Button
                size="lg"
                onClick={handleStart}
                className="h-14 px-8 text-lg rounded-full shadow-xl shadow-primary/20 hover:shadow-2xl hover:shadow-primary/30 transition-all hover:-translate-y-1 group"
              >
                Start Daily Practice
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>

              <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-left w-full">
                <FeatureCard 
                  icon={<Sparkles className="w-5 h-5" />}
                  title="AI-Powered"
                  desc="Real-time translation of TechCrunch articles into academic Korean."
                />
                <FeatureCard 
                  icon={<BookOpen className="w-5 h-5" />}
                  title="CSAT Style"
                  desc="Passages formatted specifically for high-level reading exams."
                />
                <FeatureCard 
                  icon={<CheckCircle className="w-5 h-5" />}
                  title="Instant Feedback"
                  desc="Test your understanding with generated quiz questions."
                />
              </div>
            </motion.div>
          )}

          {/* STATE: LOADING */}
          {isLoading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <LoadingScreen />
            </motion.div>
          )}

          {/* STATE: SUCCESS (Content) */}
          {data && !isLoading && (
            <motion.div
              key="content"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <ArticleViewer 
                title={data.koreanTitle} 
                content={data.koreanArticle} 
              />
              <QuizSection 
                quiz={data.quiz} 
                onRefresh={handleStart} 
                isGenerating={isLoading}
              />
            </motion.div>
          )}

          {/* STATE: ERROR */}
          {isError && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center min-h-[50vh] text-center"
            >
              <div className="bg-destructive/10 p-4 rounded-full mb-4">
                <Sparkles className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-2xl font-bold mb-2">Generation Failed</h2>
              <p className="text-muted-foreground mb-6">
                We couldn't generate the practice set at this time. <br />
                {generateMutation.error?.message}
              </p>
              <Button onClick={handleStart}>Try Again</Button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}

function FeatureCard({ icon, title, desc }: { icon: React.ReactNode, title: string, desc: string }) {
  return (
    <div className="p-6 rounded-2xl bg-white dark:bg-card border border-border/50 shadow-sm hover:shadow-md transition-shadow">
      <div className="w-10 h-10 rounded-full bg-primary/5 flex items-center justify-center text-primary mb-4">
        {icon}
      </div>
      <h3 className="font-bold text-foreground mb-2">{title}</h3>
      <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
    </div>
  );
}

// Icon for feature card to avoid import error
function CheckCircle({ className }: { className?: string }) {
  return (
    <svg 
      xmlns="http://www.w3.org/2000/svg" 
      viewBox="0 0 24 24" 
      fill="none" 
      stroke="currentColor" 
      strokeWidth="2" 
      strokeLinecap="round" 
      strokeLinejoin="round" 
      className={className}
    >
      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
      <polyline points="22 4 12 14.01 9 11.01" />
    </svg>
  );
}
