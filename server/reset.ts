// server/reset.ts

// [수정] "./lib/db" -> "./db" 로 변경 (db.ts가 server 폴더 바로 아래에 있음)
import { db } from "./db";
import { quizzes } from "@shared/schema";
import { sql } from "drizzle-orm";

async function main() {
  console.log("⏳ 퀴즈 데이터 초기화를 시작합니다...");

  try {
    // 1. quizzes 테이블의 모든 데이터를 삭제
    await db.delete(quizzes);

    // (옵션) 만약 위 코드로 안 지워지면 아래 주석을 풀고 실행하세요
    // await db.execute(sql`TRUNCATE TABLE ${quizzes} RESTART IDENTITY CASCADE`);

    console.log("✅ [성공] 모든 퀴즈 데이터가 삭제되었습니다.");
  } catch (error) {
    console.error("❌ [실패] 초기화 중 오류 발생:", error);
  } finally {
    process.exit(0);
  }
}

main();
