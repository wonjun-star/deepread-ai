import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { fetchHeadlines } from "./lib/rss";
import { generateKoreanQuiz, translateTitles } from "./lib/gemini";

export async function registerRoutes(
  httpServer: Server,
  app: Express,
): Promise<Server> {
  // 1. 헤드라인 가져오기 (기존 동일)
  app.post("/api/headlines", async (req, res) => {
    try {
      const category = req.body.category || "technology";
      const rawArticles = await fetchHeadlines(category);
      const translatedArticles = await translateTitles(rawArticles);
      res.json(translatedArticles);
    } catch (error) {
      console.error("Headlines Error:", error);
      res.status(500).json({ message: "Failed to fetch headlines" });
    }
  });

  // 2. 퀴즈 생성 및 조회 (수정됨)
  // [변경] 무조건 생성하는 것이 아니라, "있으면 가져오고 없으면 생성"
  app.post(api.generate.path, async (req, res) => {
    try {
      const { title, content, sourceName, pubDate, link } = req.body;

      // [Step 1] DB에 이미 이 기사(URL)로 만든 퀴즈가 있는지 확인
      if (link) {
        const existingQuiz = await storage.getQuizByUrl(link);

        if (existingQuiz) {
          console.log(`[Cache Hit] 이미 생성된 퀴즈를 반환합니다: ${title}`);

          // DB에 저장된 형식(JSON)을 프론트엔드가 기대하는 형식으로 맞춰서 반환
          // (storage.createQuiz 할 때 quizData 안에 sourceName, pubDate를 넣었으므로 그대로 꺼내 씀)
          const responseData = {
            koreanTitle: existingQuiz.koreanTitle,
            koreanArticle: existingQuiz.koreanArticle,
            quiz_data: existingQuiz.quizData, // 여기에 문제 배열 등이 들어있음
            // 아래 필드들은 quizData 안에 있을 수도 있지만, 안전하게 병합
            sourceName: (existingQuiz.quizData as any).sourceName || sourceName,
            pubDate: (existingQuiz.quizData as any).pubDate || pubDate,
          };

          return res.json(responseData);
        }
      }

      // [Step 2] DB에 없으면 Gemini 호출 (토큰 소모)
      console.log(`[Cache Miss] 새로운 퀴즈를 생성합니다: ${title}`);

      const safeContent =
        content && content.length > 50 ? content : `${title}.`;
      const fullContent = `Source: ${sourceName}\nTitle: ${title}\nContent: ${safeContent}`;

      const generatedData = await generateKoreanQuiz(fullContent);

      // [Step 3] 생성된 데이터를 DB에 저장 (다음 번 요청을 위해)
      try {
        await storage.createQuiz({
          koreanTitle: generatedData.koreanTitle,
          koreanArticle: generatedData.koreanArticle,
          originalUrl: link || "",
          quizData: {
            ...generatedData.quiz_data,
            sourceName: sourceName,
            pubDate: pubDate,
          },
        });
        console.log("DB 저장 완료");
      } catch (dbError) {
        console.error("DB 저장 실패 (중복 등):", dbError);
      }

      // 결과 반환
      res.json({ ...generatedData, sourceName, pubDate });
    } catch (error) {
      console.error("Quiz Generation Error:", error);
      res.status(500).json({ message: "Generation Failed" });
    }
  });

  return httpServer;
}
