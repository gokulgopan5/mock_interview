import {
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
} from "@google/generative-ai";

export const runtime = "nodejs";

function cleanJson(text) {
  // Remove markdown and clean up the response
  let cleaned = text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  
  // Try to extract JSON from the response
  const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
  if (jsonMatch) {
    cleaned = jsonMatch[0];
  }
  
  // If incomplete, try to fix it
  if (cleaned.includes('"question"') && !cleaned.includes('"answer"')) {
    // Handle incomplete JSON more aggressively
    if (!cleaned.endsWith('}')) {
      // Find the last complete quote
      const quotes = cleaned.match(/"/g);
      if (quotes && quotes.length % 2 === 1) {
        // Odd number of quotes, need to close the last one
        cleaned += '"';
      }
      
      // Find where the question value ends
      const questionMatch = cleaned.match(/"question":\s*"([^"]*(?:\\"[^"]*)*)"/);
      if (questionMatch) {
        const questionText = questionMatch[1];
        // Rebuild the JSON properly
        cleaned = `{\n  "question": "${questionText}",\n  "answer": "Please provide a detailed answer to this question."\n}`;
      } else {
        // Fallback: close and add answer
        cleaned = cleaned.replace(/\}$/, ',\n  "answer": "Please provide a detailed answer to this question."\n}');
      }
    }
  }
  
  return cleaned;
}

// Updated model names for latest SDK version
const SAFE_MODELS = [
  "gemini-2.5-flash",
  "gemini-2.0-flash",
  "gemini-flash-latest",
  "gemini-pro-latest",
  "gemini-2.0-flash-lite",
];

export async function POST(req) {
  try {
    const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
    if (!apiKey) {
      return Response.json(
        {
          ok: false,
          error:
            "Missing GEMINI_API_KEY. Set GEMINI_API_KEY in .env.local (server-side) and restart the dev server.",
        },
        { status: 500 }
      );
    }

    const body = await req.json();
    const jobPosition = String(body?.jobPosition || "").trim();
    const jobDesc = String(body?.jobDesc || "").trim();
    const jobExperience = String(body?.jobExperience || "").trim();
    const history = Array.isArray(body?.history) ? body.history : [];

    if (!jobPosition || !jobDesc) {
      return Response.json(
        { ok: false, error: "Missing jobPosition/jobDesc" },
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

    const askedQuestions = history
      .map((h) => String(h?.question || "").trim())
      .filter(Boolean)
      .slice(0, 30);

    const prompt = `You are an interview coach.

Job Position: ${jobPosition}
Job Description/Tech Stack: ${jobDesc}
Years of Experience: ${jobExperience || "N/A"}

Already asked questions (do NOT repeat):
${askedQuestions.length ? askedQuestions.map((q, i) => `${i + 1}. ${q}`).join("\n") : "None"}

Task:
Generate exactly ONE next interview question appropriate for the role and experience.
Also provide an ideal answer.

Output rules:
- Return ONLY valid JSON
- No markdown formatting
- No explanations, just the JSON
- Exactly this shape:
{
  "question": "...",
  "answer": "..."
}`;

    const generationConfig = {
      temperature: 0.1,
      topP: 0.5,
      topK: 20,
      maxOutputTokens: 300,
    };

    // Try each model until one works
    let result;
    let lastError;
    const errors = [];
    
    for (const modelName of SAFE_MODELS) {
      try {
        console.log(`Attempting to generate next question with model: ${modelName}`);
        const model = genAI.getGenerativeModel({ 
          model: modelName,
        });
        
        result = await model.generateContent({
          contents: [{ role: "user", parts: [{ text: prompt }] }],
          generationConfig,
          safetySettings,
        });
        
        console.log(`✅ Successfully generated next question with model: ${modelName}`);
        break; // Success, exit loop
      } catch (e) {
        const errorMsg = e?.message || String(e);
        console.error(`❌ Failed with model ${modelName}:`, errorMsg);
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
    console.log("Raw AI Response:", raw);
    
    let cleaned = cleanJson(raw);
    console.log("Cleaned Response:", cleaned);

    let parsed;
    try {
      parsed = JSON.parse(cleaned);
    } catch (e) {
      console.error("JSON Parse Error:", e.message);
      
      // Try to fix incomplete JSON
      if (cleaned.includes('"question"') && !cleaned.includes('"answer"')) {
        // Add missing answer field
        cleaned = cleaned.replace(/\}$/, ',\n  "answer": "Please provide a detailed answer to this question."\n}');
        try {
          parsed = JSON.parse(cleaned);
          console.log("Fixed incomplete JSON");
        } catch (e2) {
          console.error("Could not fix JSON:", e2.message);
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

    const next = {
      question: String(parsed?.question || "").trim(),
      answer: String(parsed?.answer || "").trim(),
    };

    if (!next.question || !next.answer) {
      return Response.json(
        { ok: false, error: "AI response missing question/answer" },
        { status: 502 }
      );
    }

    return Response.json({ ok: true, data: next });
  } catch (e) {
    return Response.json(
      { ok: false, error: e?.message || "Failed to generate next question" },
      { status: 500 }
    );
  }
}
