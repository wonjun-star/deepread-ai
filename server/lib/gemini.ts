import { GoogleGenerativeAI } from "@google/generative-ai";
import { generateResponseSchema } from "@shared/schema";

// Initialize Gemini
// Note: User said they'd add GEMINI_API_KEY.
// We fallback to empty string to prevent crash on init, but it will fail on call if missing.
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || "");
// Use gemini-1.5-flash as it is faster and cheaper, or gemini-pro if flash not available.
// Template suggests 1.5 models are good.
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

export async function generateKoreanQuiz(articleText: string) {
  // Truncate article text to avoid token limits if it's extremely long, 
  // though 1.5 flash has large context window.
  const truncatedText = articleText.slice(0, 15000); 

  const prompt = `
    You are a professional exam writer for the Korean CSAT (수능). Analyze the provided English tech article.

    Rewrite the core content into a high-level 'Korean non-fiction (비문학)' passage. The tone should be dry, analytical, and academic, around 1000 characters.

    Create 3 multiple-choice questions (5 options each) based on the passage. The questions should test deep understanding, inference, and vocabulary.

    Provide a clear explanation for the correct answer.

    Output MUST be valid JSON with this structure: { "koreanTitle": string, "koreanArticle": string, "quiz": [{ "question": string, "options": string[], "answerIndex": number, "explanation": string }] }.
    Ensure the JSON is pure and not wrapped in markdown code blocks.

    Article Content:
    ${truncatedText}
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();
    
    // Clean up potential markdown code blocks
    const jsonString = text.replace(/```json/g, "").replace(/```/g, "").trim();
    const data = JSON.parse(jsonString);

    // Validate with Zod
    return generateResponseSchema.parse(data);
  } catch (error) {
    console.error("Gemini Generation Error:", error);
    throw new Error("Failed to generate content via Gemini");
  }
}
