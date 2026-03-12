import {
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
} from "@google/generative-ai";

export const runtime = "nodejs";

function cleanJson(text) {
  return text.replace(/```json/gi, "").replace(/```/g, "").trim();
}

// Updated model names for latest SDK version - prioritize free tier models
const SAFE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.5-pro", 
  "gemini-2.0-flash",
  "gemini-2.0-flash-lite",
  "gemini-flash-latest",
  "gemini-pro-latest",
];

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        {
          ok: false,
          error:
            "Missing Gemini API key. Set GEMINI_API_KEY (recommended) or NEXT_PUBLIC_GEMINI_API_KEY in .env.local and restart the dev server.",
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const jobPosition = String(body?.jobPosition || "").trim();
    const jobDesc = String(body?.jobDesc || "").trim();
    const jobExperience = String(body?.jobExperience || "").trim();
    const questionCount = Math.min(Number(body?.questionCount) || 5, 5);

    if (!jobPosition || !jobDesc) {
      return Response.json(
        { ok: false, error: "Missing jobPosition/jobDesc" },
        { status: 400 }
      );
    }

    if (questionCount < 1 || questionCount > 5) {
      return Response.json(
        { ok: false, error: "Question count must be between 1 and 5" },
        { status: 400 }
      );
    }

    const safetySettings = [
      {
        category: HarmCategory.HARM_CATEGORY_HARASSMENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_HATE_SPEECH,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_SEXUALLY_EXPLICIT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
      {
        category: HarmCategory.HARM_CATEGORY_DANGEROUS_CONTENT,
        threshold: HarmBlockThreshold.BLOCK_MEDIUM_AND_ABOVE,
      },
    ];

    const genAI = new GoogleGenerativeAI(apiKey);
    
    const prompt = `You are an expert interview coach conducting a mock interview.

Job Position: ${jobPosition}
Job Description/Tech Stack: ${jobDesc}
Years of Experience: ${jobExperience || "N/A"}

Task:
Generate exactly ${questionCount} interview questions appropriate for this role and experience level.
Each question should be relevant, progressive (from basic to advanced), and help assess the candidate's skills.

For each question, also provide an ideal answer that demonstrates what a good response would look like.

Output rules:
- Return ONLY valid JSON array
- No markdown code blocks
- Exactly this format:
[
  {
    "question": "Your first question here",
    "answer": "Ideal answer for this question..."
  },
  {
    "question": "Your second question here",
    "answer": "Ideal answer for this question..."
  }
]

Important:
- Generate exactly ${questionCount} questions
- Questions should be diverse and cover different aspects of the role
- Answers should be comprehensive but concise (3-5 sentences)
- Make questions appropriate for ${jobExperience || "the specified"} years of experience`;

    const generationConfig = {
      temperature: 0.8,
      topP: 0.95,
      topK: 40,
      maxOutputTokens: 4000,
    };

    // Try each model until one works
    let result;
    let lastError;
    const errors = [];
    
    for (const modelName of SAFE_MODELS) {
      try {
        console.log(`Attempting to generate content with model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig,
          safetySettings,
        });
        
        console.log(`✅ Successfully generated content with model: ${modelName}`);
        break; // Success, exit loop
      } catch (e) {
        const errorMsg = e?.message || String(e);
        console.error(`❌ Failed with model ${modelName}:`, errorMsg);
        
        // Check if it's a quota/rate limit error
        if (errorMsg.includes('quota') || errorMsg.includes('429') || errorMsg.includes('rate limit')) {
          console.log(`⚠️ Quota exceeded for ${modelName}, trying next model...`);
        }
        
        errors.push(`${modelName}: ${errorMsg}`);
        lastError = e;
        continue; // Try next model
      }
    }

    if (!result) {
      const errorMessage = `Failed to generate content with any model. Tried: ${SAFE_MODELS.join(", ")}. Errors: ${errors.join("; ")}`;
      return Response.json(
        { ok: false, error: errorMessage },
        { status: 502 }
      );
    }

    const raw = result?.response?.text?.() || "";
    const cleaned = cleanJson(raw);

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (parseError) {
      // Try to extract JSON array if wrapped in text
      const jsonMatch = cleaned.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        try {
          parsed = JSON.parse(jsonMatch[0]);
        } catch {
          return Response.json(
            {
              ok: false,
              error: "AI did not return valid JSON",
              raw: cleaned.slice(0, 2000),
            },
            { status: 502 }
          );
        }
      } else {
        return Response.json(
          {
            ok: false,
            error: "AI did not return valid JSON",
            raw: cleaned.slice(0, 2000),
          },
          { status: 502 }
        );
      }
    }

    // Ensure it's an array
    if (!Array.isArray(parsed)) {
      return Response.json(
        {
          ok: false,
          error: "AI response is not an array",
          raw: cleaned.slice(0, 2000),
        },
        { status: 502 }
      );
    }

    // Validate and clean the questions
    const questions = parsed
      .map((item, index) => {
        const question = String(item?.question || "").trim();
        const answer = String(item?.answer || "").trim();
        if (!question || !answer) {
          return null;
        }
        return { question, answer };
      })
      .filter(Boolean);

    if (questions.length === 0) {
      return Response.json(
        {
          ok: false,
          error: "No valid questions generated",
          raw: cleaned.slice(0, 2000),
        },
        { status: 502 }
      );
    }

    // If we got fewer questions than requested, that's okay, but log it
    if (questions.length < questionCount) {
      console.warn(
        `Requested ${questionCount} questions but got ${questions.length}`
      );
    }

    return Response.json({ ok: true, data: questions });
  } catch (e) {
    console.error("Error generating questions:", e);
    return Response.json(
      {
        ok: false,
        error: e?.message || "Failed to generate interview questions",
      },
      { status: 500 }
    );
  }
}
