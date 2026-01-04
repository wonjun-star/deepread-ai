import { db } from "./db";
import { quizzes, type InsertQuiz, type Quiz } from "@shared/schema";
import { eq } from "drizzle-orm";

export interface IStorage {
  createQuiz(quiz: InsertQuiz): Promise<Quiz>;
  getLatestQuiz(): Promise<Quiz | undefined>;
}

export class DatabaseStorage implements IStorage {
  async createQuiz(insertQuiz: InsertQuiz): Promise<Quiz> {
    const [quiz] = await db.insert(quizzes).values(insertQuiz).returning();
    return quiz;
  }

  async getLatestQuiz(): Promise<Quiz | undefined> {
    const [quiz] = await db.select().from(quizzes).orderBy(quizzes.createdAt).limit(1);
    return quiz;
  }
}

export const storage = new DatabaseStorage();
