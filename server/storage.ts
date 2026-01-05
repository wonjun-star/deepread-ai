import { db } from "./db";
import { quizzes, type InsertQuiz, type Quiz } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getLatestQuiz(): Promise<Quiz | undefined>;
  // [추가] URL로 퀴즈 찾기 인터페이스 정의
  getQuizByUrl(url: string): Promise<Quiz | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(insertQuiz).returning();
    return quiz;
  }

  async getLatestQuiz(): Promise<Quiz | undefined> {
    const [quiz] = await db
      .select()
      .from(quizzes)
      .orderBy(quizzes.createdAt)
      .limit(1);
    return quiz;
  }

  // [추가] 실제 구현: originalUrl이 일치하는 퀴즈가 있는지 확인
  async getQuizByUrl(url: string): Promise<Quiz | undefined> {
    if (!url) return undefined;
    const [quiz] = await db
      .select()
      .from(quizzes)
      .where(eq(quizzes.originalUrl, url));
    return quiz;
  }
}

export const storage = new DatabaseStorage();
