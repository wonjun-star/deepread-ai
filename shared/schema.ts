import { pgTable, text, serial, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const quizzes = pgTable("quizzes", {
  id: serial("id").primaryKey(),
  koreanTitle: text("korean_title").notNull(),
  koreanArticle: text("korean_article").notNull(),
  originalUrl: text("original_url").notNull(),
  // Storing quiz questions as JSONB for simplicity since they are generated together
  quizData: jsonb("quiz_data").$type<{
    question: string;
    options: string[];
    answerIndex: number;
    explanation: string;
  }[]>().notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertQuizSchema = createInsertSchema(quizzes).omit({ id: true, createdAt: true });

export type Quiz = typeof quizzes.$inferSelect;
export type InsertQuiz = z.infer<typeof insertQuizSchema>;

// API Schemas
export const generateRequestSchema = z.object({});

export const quizQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()),
  answerIndex: z.number(),
  explanation: z.string(),
});

export const generateResponseSchema = z.object({
  koreanTitle: z.string(),
  koreanArticle: z.string(),
  quiz: z.array(quizQuestionSchema),
});
