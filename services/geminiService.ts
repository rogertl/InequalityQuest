
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Difficulty, Question, GuidedProblem } from '../types';

// Initialize Gemini AI
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Helper to clean potential markdown
function cleanJSON(text: string): string {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) {
    cleaned = cleaned.replace(/^```json/, '').replace(/```$/, '');
  } else if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```/, '').replace(/```$/, '');
  }
  return cleaned.trim();
}

// --- Standard Question Schema ---
const questionSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    text: {
      type: Type.STRING,
      description: "The math problem text. Use Unicode math symbols (e.g., √, ², ³, ≥, ≤, ·, /, α, β) for formulas. Do NOT use LaTeX syntax.",
    },
    options: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "A list of 4 possible answers for multiple choice. Use Unicode math symbols.",
    },
    correctOptionIndex: {
      type: Type.INTEGER,
      description: "The index (0-3) of the correct option.",
    },
    explanation: {
      type: Type.STRING,
      description: "A detailed step-by-step explanation in Chinese.",
    },
    hint: {
      type: Type.STRING,
      description: "A short hint in Chinese.",
    }
  },
  required: ["text", "options", "correctOptionIndex", "explanation", "hint"],
};

// --- Guided Problem Schema ---
const guidedProblemSchema: Schema = {
  type: Type.OBJECT,
  properties: {
    title: { type: Type.STRING, description: "Short title of the problem (e.g. '和的最小值')" },
    problemText: { type: Type.STRING, description: "The full problem statement in Chinese." },
    summary: { type: Type.STRING, description: "A final summary of the key takeaways from this problem in Chinese." },
    steps: {
      type: Type.ARRAY,
      description: "A list of 3-4 logical steps to solve the problem.",
      items: {
        type: Type.OBJECT,
        properties: {
          id: { type: Type.INTEGER },
          instruction: { type: Type.STRING, description: "What should the student do in this step? (e.g. '第一步：变形公式') in Chinese" },
          options: { type: Type.ARRAY, items: { type: Type.STRING }, description: "3-4 options for this specific step." },
          correctOptionIndex: { type: Type.INTEGER },
          explanation: { type: Type.STRING, description: "Why is this correct? What is the logic? In Chinese." },
          wrongFeedback: { 
             type: Type.ARRAY, 
             items: { type: Type.STRING }, 
             description: "Specific feedback for EACH option in order. Index 0 corresponds to option 0. Explain WHY that specific wrong option is incorrect in Chinese." 
          }
        },
        required: ["id", "instruction", "options", "correctOptionIndex", "explanation", "wrongFeedback"]
      }
    }
  },
  required: ["title", "problemText", "steps", "summary"]
};

const getPromptForDifficulty = (difficulty: Difficulty): string => {
  const basePrompt = "Generate a high-quality Grade 10 math problem about the Basic Inequality (AM-GM Inequality / 基本不等式). The output MUST be valid JSON. The text must be in Simplified Chinese.";
  
  switch (difficulty) {
    case Difficulty.CONCEPT:
      return `${basePrompt} Difficulty: Beginner. Focus on definition a+b >= 2sqrt(ab).`;
    case Difficulty.PRACTICE:
      return `${basePrompt} Difficulty: Medium. Standard textbook problems.`;
    case Difficulty.ADVANCED:
      return `${basePrompt} Difficulty: Hard. Substitution or splitting terms.`;
    case Difficulty.CHALLENGE:
      return `${basePrompt} Difficulty: Expert. Complex variations.`;
    default:
      return `${basePrompt}`;
  }
};

export const generateQuestion = async (difficulty: Difficulty): Promise<Question> => {
  const modelId = 'gemini-2.5-flash';
  const prompt = getPromptForDifficulty(difficulty);

  try {
    const response = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: questionSchema,
        systemInstruction: "You are an expert High School Math Teacher in China. Output ONLY valid JSON. Use UNICODE characters for math formulas so they render correctly in a web browser without LaTeX. Ensure all text is in Simplified Chinese.",
      },
    });

    const text = response.text;
    if (!text) throw new Error("No response from AI");
    const cleanedText = cleanJSON(text);
    const data = JSON.parse(cleanedText);
    
    return {
      id: Date.now().toString(),
      difficulty,
      ...data
    };

  } catch (error) {
    console.error("Error generating question:", error);
    return {
      id: "fallback-1",
      text: "若 x > 0，求 x + 9/x 的最小值。",
      options: ["3", "6", "9", "4.5"],
      correctOptionIndex: 1,
      explanation: "根据基本不等式 a+b ≥ 2√ab，当且仅当 a=b 时取等号。\n这里 a=x, b=9/x。\n所以 x + 9/x ≥ 2√(x * 9/x) = 2√9 = 2*3 = 6。\n等号成立条件为 x = 9/x，即 x²=9，因为 x>0，所以 x=3。",
      hint: "使用基本不等式：积为定值，和有最小值。",
      difficulty: Difficulty.PRACTICE
    };
  }
};

export const generateGuidedProblem = async (): Promise<GuidedProblem> => {
    const modelId = 'gemini-2.5-flash';
    const prompt = "Create a 'Step-by-Step' guided practice problem for AM-GM Inequality (基本不等式). Break the solution down into 3 to 4 distinct steps (e.g., Transformation, Application, Equality Condition). For each step, provide multiple choice options. Crucially, provide 'wrongFeedback' for each distractor explaining the specific mistake made. All text MUST be in Simplified Chinese.";

    try {
        const response = await ai.models.generateContent({
            model: modelId,
            contents: prompt,
            config: {
                responseMimeType: "application/json",
                responseSchema: guidedProblemSchema,
                systemInstruction: "You are a patient tutor helping a student solve a problem step-by-step. Use Simplified Chinese. Use UNICODE for math. Ensure 'wrongFeedback' array has the same length as 'options'.",
            }
        });

        const text = response.text;
        if (!text) throw new Error("No response");
        const cleanedText = cleanJSON(text);
        return JSON.parse(cleanedText) as GuidedProblem;

    } catch (error) {
        console.error("Error generating guided problem:", error);
        // Fallback
        return {
            id: "fallback-guided",
            title: "凑项法的应用",
            problemText: "已知 x > 1，求 x + 4/(x-1) 的最小值。",
            summary: "对于形如 x + a/(x-b) 的题目，必须通过凑项将 x 变为 (x-b) + b，使得积为定值。",
            steps: [
                {
                    id: 1,
                    instruction: "为了使用基本不等式，我们需要保证两项的积是定值。现在的积是 x * 4/(x-1)，不是定值。请问应该如何变形？",
                    options: ["直接使用基本不等式", "将 x 拆分为 (x-1) + 1", "展开分式"],
                    correctOptionIndex: 1,
                    explanation: "我们需要分母 (x-1) 在分子中也出现，这样相乘时才能约掉 x。所以将 x 写成 (x-1)+1。",
                    wrongFeedback: ["直接相乘 x 和 4/(x-1) 无法消去 x，积不是定值。", "展开分式会变得更复杂，无法利用 AM-GM。"]
                },
                {
                    id: 2,
                    instruction: "变形后得到：(x-1) + 4/(x-1) + 1。现在对前两项使用基本不等式。a = x-1, b = 4/(x-1)。请计算前两项的最小值。",
                    options: ["2", "4", "5"],
                    correctOptionIndex: 1,
                    explanation: "根据 AM-GM: (x-1) + 4/(x-1) ≥ 2√((x-1) * 4/(x-1)) = 2√4 = 4。",
                    wrongFeedback: ["这只是 √ab 的值，公式是 2√ab。", "计算正确，最小值是 4。"]
                },
                {
                    id: 3,
                    instruction: "前两项最小值为 4，别忘了后面还有一个常数 +1。整个式子的最小值是多少？",
                    options: ["4", "5", "6"],
                    correctOptionIndex: 1,
                    explanation: "整个式子 = ((x-1) + 4/(x-1)) + 1 ≥ 4 + 1 = 5。",
                    wrongFeedback: ["这是前两项的最小值，你忘了加常数 1。", "计算错误。"]
                }
            ]
        };
    }
}
