import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { fetchLatestTechCrunchArticle } from "./lib/rss";
import { generateKoreanQuiz } from "./lib/gemini";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.generate.path, async (req, res) => {
    try {
      console.log("Starting generation process...");
      
      // Check API Key existence first
      if (!process.env.GEMINI_API_KEY) {
        throw new Error("GEMINI_API_KEY is missing in environment variables.");
      }

      // 1. Fetch RSS
      console.log("Fetching RSS...");
      const article = await fetchLatestTechCrunchArticle();
      console.log(`Fetched article: ${article.title}`);

      // 2. Generate Content
      console.log("Calling Gemini...");
      const generatedData = await generateKoreanQuiz(article.content || article.title || "");
      console.log("Gemini generation successful.");

      // 3. Store in DB (Optional but good for history/debugging)
      try {
        await storage.createQuiz({
          koreanTitle: generatedData.koreanTitle,
          koreanArticle: generatedData.koreanArticle,
          originalUrl: article.link || "https://techcrunch.com",
          quizData: generatedData.quiz
        });
      } catch (dbError) {
        console.error("Failed to save quiz to DB:", dbError);
        // Continue anyway, as persistence isn't strictly critical for the user flow
      }

      // 4. Return response
      res.json(generatedData);
    } catch (error) {
      console.error("Generation Error:", error);
      res.status(500).json({ 
        message: error instanceof Error ? error.message : "Internal Server Error" 
      });
    }
  });

  return httpServer;
}
