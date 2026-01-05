import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = "AIzaSyDPS7qWSecenE-Ff4tPVCfq0UfkEh4nHR4"; // .env로 관리 권장

// 1. 퀴즈 생성 함수 (사실 기반 심층 확장 & 고퀄리티 3문항)
export async function generateKoreanQuiz(articleText: string) {
  // 텍스트가 너무 길 경우 앞부분만 자르되, 충분히 길게 확보
  const truncatedText =
    articleText.length > 30000 ? articleText.substring(0, 30000) : articleText;

  const prompt = `
    Role: You are a Senior Editor for a prestigious academic journal.
    Task: Rewrite the provided English news article into a **massive, fact-based Korean academic essay**.

    Source Article: "${truncatedText}"

    [PART 1: KOREAN PASSAGE GENERATION - FACTUAL EXPANSION]
    **Objective:** Expand the text to at least **2,500~3,000 characters** by adding deep factual context.

    **CRITICAL RULES for Expansion (Do NOT invent facts, use Logic & Knowledge):**
    1. **Contextual Definitions:** If a technical term, organization, or economic concept appears, explain WHAT it is and HOW it works in detail using your general knowledge.
    2. **Causal Analysis:** Do not just state the event. Explain the **Causes (Background)** leading up to it and the **Consequences (Implications)**.
    3. **Historical/Global Context:** If a country or policy is mentioned, explain the historical precedent or global trend related to it.
    4. **No Fluff:** Do not repeat the same sentence. Fill the space with **informative content** (stats, definitions, mechanisms).
    5. **Structure:** - Must have 6~8 dense paragraphs.
       - **MANDATORY:** Use double line breaks (\\n\\n) between paragraphs.

    [PART 2: QUESTION GENERATION - CSAT EXPERT LEVEL]
    - Quantity: **Exactly 3 questions**.
    - Difficulty: High (Requires deep understanding, not just visual scanning).

    - **Question 1 (The Core Thesis):** - Ask about the **Main Title** or **Primary Argument**.
      - Options must be tricky (e.g., distinguishing between a 'cause' and a 'phenomenon').

    - **Question 2 (Factual Understanding & Detail):** - Ask "Which of the following is NOT consistent with the text?" (Content Match).
      - The answer should require understanding a specific mechanism or relationship explained in the text.

    - **Question 3 (Logical Inference):** - Create a "Fill in the Blank" question for the **Final Conclusion** or a **Key Logical Step**.
      - The student must infer the blank based on the flow of the entire passage.

    [Output Format]
    Return ONLY a valid JSON object.

    Required JSON Structure:
    {
      "koreanTitle": "Professional and Insightful Korean Title",
      "koreanSummary": "The expanded Korean essay. MUST use '\\n\\n' for paragraph breaks.",
      "multipleChoice": [
        {
          "question": "Question text (Korean)", 
          "options": ["Opt1", "Opt2", "Opt3", "Opt4", "Opt5"], 
          "answer": "Correct option text", 
          "explanation": "Detailed explanation of why this is correct and why others are wrong."
        }
      ]
    }
  `;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: prompt }] }],
          generationConfig: {
            maxOutputTokens: 6000, // 긴 텍스트 생성을 위해 토큰 수 여유 있게
            temperature: 0.3, // 사실 기반 유지를 위해 창의성(온도)을 낮춤
          },
        }),
      },
    );

    if (!response.ok) throw new Error(`API Error: ${response.status}`);
    const data = await response.json();

    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "";
    if (!rawText) throw new Error("No content generated");

    const jsonString = rawText
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(jsonString);

    // 정답 인덱스(answerIndex) 자동 계산
    const processedQuiz = (parsed.multipleChoice || []).map((q: any) => {
      const cleanAnswer = q.answer.trim();
      const index = q.options.findIndex(
        (opt: string) => opt.trim() === cleanAnswer,
      );

      return {
        ...q,
        answerIndex: index !== -1 ? index : 0,
      };
    });

    return {
      koreanTitle: parsed.koreanTitle || "심층 분석 리포트",
      koreanArticle: parsed.koreanSummary || "본문 생성 실패",
      quiz_data: { multipleChoice: processedQuiz },
      quiz: processedQuiz,
      multipleChoice: processedQuiz,
    };
  } catch (error) {
    console.error("Gemini Quiz Error:", error);
    return {
      koreanTitle: "분석 실패",
      koreanArticle:
        "죄송합니다. 기사를 심층 분석하는 과정에서 오류가 발생했습니다.\n\n" +
        error,
      quiz_data: { multipleChoice: [] },
      quiz: [],
      multipleChoice: [],
    };
  }
}

// 2. 제목 번역 함수 (기존 로직 유지)
export async function translateTitles(articles: any[]) {
  if (!articles || articles.length === 0) return [];

  // (기존과 동일하므로 생략하지 않고 안전하게 포함)
  const titles = articles.map((a, i) => `${i + 1}. ${a.title}`).join("\n");
  const prompt = `
    Translate these news headlines into professional Korean news titles.
    Output ONLY the translated titles, one per line.
    ${titles}
  `;

  try {
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      },
    );
    const data = await response.json();
    const translatedText =
      data.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || "";

    const translatedLines = translatedText
      .split("\n")
      .map((l) => l.trim())
      .filter((l) => l);

    return articles.map((article, index) => {
      let cleanTitle = translatedLines[index]
        ? translatedLines[index].replace(/^\d+[\.\)]\s*/, "")
        : article.title;

      return { ...article, koreanTitle: cleanTitle };
    });
  } catch (e) {
    return articles.map((a) => ({ ...a, koreanTitle: a.title }));
  }
}
