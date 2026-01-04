import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { CheckCircle2, XCircle, HelpCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import confetti from "canvas-confetti";
import type { z } from "zod";
import type { quizQuestionSchema } from "@shared/schema";

type Question = z.infer<typeof quizQuestionSchema>;

interface QuizSectionProps {
  quiz: Question[];
  onRefresh: () => void;
  isGenerating: boolean;
}

export function QuizSection({ quiz, onRefresh, isGenerating }: QuizSectionProps) {
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  const handleSelect = (questionIndex: number, optionIndex: number) => {
    if (submitted) return;
    setSelectedAnswers((prev) => ({
      ...prev,
      [questionIndex]: optionIndex,
    }));
  };

  const handleSubmit = () => {
    setSubmitted(true);
    
    // Calculate score
    const correctCount = quiz.filter((q, i) => selectedAnswers[i] === q.answerIndex).length;
    const isPerfect = correctCount === quiz.length;

    if (isPerfect) {
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#264653', '#2a9d8f', '#e9c46a', '#f4a261', '#e76f51']
      });
    }
  };

  const isAllAnswered = quiz.length > 0 && Object.keys(selectedAnswers).length === quiz.length;

  return (
    <div className="max-w-3xl mx-auto pb-20 px-4 md:px-0">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-2xl font-serif font-bold text-foreground">
          Comprehension Check
        </h2>
        {submitted && (
          <Button 
            onClick={onRefresh} 
            disabled={isGenerating}
            variant="outline"
            className="border-primary/20 text-primary hover:text-primary hover:bg-primary/5"
          >
            {isGenerating ? "Generating..." : "Next Article"}
          </Button>
        )}
      </div>

      <div className="space-y-8">
        {quiz.map((q, qIndex) => (
          <motion.div
            key={qIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: qIndex * 0.1 }}
            className="bg-white dark:bg-card border border-border rounded-xl p-6 shadow-sm"
          >
            <div className="flex gap-4">
              <span className="flex-none flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold text-sm">
                {qIndex + 1}
              </span>
              <div className="flex-1">
                <h3 className="font-medium text-lg mb-4 text-foreground/90">
                  {q.question}
                </h3>

                <div className="space-y-3">
                  {q.options.map((option, oIndex) => {
                    const isSelected = selectedAnswers[qIndex] === oIndex;
                    const isCorrect = q.answerIndex === oIndex;
                    const isWrongSelection = submitted && isSelected && !isCorrect;
                    const showCorrect = submitted && isCorrect;

                    let containerClass = "border-border hover:bg-secondary/50";
                    if (isSelected) containerClass = "border-primary bg-primary/5 ring-1 ring-primary/20";
                    if (isWrongSelection) containerClass = "border-destructive bg-destructive/5 ring-1 ring-destructive/20";
                    if (showCorrect) containerClass = "border-green-500 bg-green-50 ring-1 ring-green-500/20";

                    return (
                      <div
                        key={oIndex}
                        onClick={() => handleSelect(qIndex, oIndex)}
                        className={cn(
                          "relative p-4 rounded-lg border cursor-pointer transition-all duration-200",
                          containerClass,
                          submitted && "cursor-default"
                        )}
                      >
                        <div className="flex items-start gap-3">
                          <div className={cn(
                            "mt-0.5 w-4 h-4 rounded-full border border-current flex-none",
                            isSelected ? "bg-primary border-primary" : "border-muted-foreground",
                            isWrongSelection && "bg-destructive border-destructive",
                            showCorrect && "bg-green-500 border-green-500"
                          )} />
                          <span className="text-sm md:text-base">{option}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <AnimatePresence>
                  {submitted && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      className="mt-6 pt-4 border-t border-border/50"
                    >
                      <div className="flex gap-2 text-muted-foreground">
                        <HelpCircle className="w-5 h-5 flex-none" />
                        <div>
                          <p className="text-sm font-semibold mb-1">Explanation</p>
                          <p className="text-sm leading-relaxed">{q.explanation}</p>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {!submitted && (
        <div className="mt-12 text-center">
          <Button
            size="lg"
            onClick={handleSubmit}
            disabled={!isAllAnswered}
            className={cn(
              "px-12 py-6 text-lg font-semibold rounded-full shadow-lg transition-all",
              isAllAnswered 
                ? "bg-primary text-primary-foreground hover:shadow-xl hover:-translate-y-1" 
                : "opacity-50 cursor-not-allowed"
            )}
          >
            Submit Answers
          </Button>
        </div>
      )}
    </div>
  );
}
