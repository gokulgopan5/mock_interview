import {
  GoogleGenerativeAI,
  HarmBlockThreshold,
  HarmCategory,
} from "@google/generative-ai";

export const runtime = "nodejs";

// Set temp directory for pdf-parse
process.env.TMPDIR = require('os').tmpdir();

function cleanJson(text) {
  return text
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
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
            "Missing GEMINI_API_KEY. Set GEMINI_API_KEY in .env.local (server-side) and restart the dev server.",
        },
        { status: 500 }
      );
    }

    const formData = await req.formData();
    const file = formData.get("file");

    if (!file) {
      return Response.json({ ok: false, error: "Missing file" }, { status: 400 });
    }

    if (typeof file === "string") {
      return Response.json(
        { ok: false, error: "Invalid file" },
        { status: 400 }
      );
    }

    if (file.type !== "application/pdf") {
      return Response.json(
        { ok: false, error: "Only PDF is supported" },
        { status: 400 }
      );
    }

    const buf = Buffer.from(await file.arrayBuffer());
    if (buf.length > 5 * 1024 * 1024) {
      return Response.json(
        { ok: false, error: "PDF is too large. Please upload a file under 5MB." },
        { status: 413 }
      );
    }
    
    // Import pdf-parse v1.1.1 using callback approach
    let parsePdf;
    try {
      const pdfParse = require("pdf-parse");
      if (typeof pdfParse === 'function') {
        parsePdf = (buffer) => {
          return new Promise((resolve, reject) => {
            pdfParse(buffer, (err, data) => {
              if (err) reject(err);
              else resolve(data);
            });
          });
        };
      } else {
        throw new Error('pdf-parse is not a function');
      }
    } catch (e) {
      console.error('PDF import error details:', {
        message: e.message,
        stack: e.stack,
        code: e.code
      });
      return Response.json(
        { ok: false, error: `PDF parsing library not available: ${e.message}` },
        { status: 500 }
      );
    }
    
    // Parse PDF using pdf-parse callback
    let parsed;
    try {
      parsed = await parsePdf(buf);
    } catch (parseError) {
      return Response.json(
        { ok: false, error: `PDF parsing failed: ${parseError.message}` },
        { status: 422 }
      );
    }
    
    const resumeText = (parsed?.text || "").trim();
    if (!resumeText || resumeText.length < 50) {
      return Response.json(
        {
          ok: false,
          error:
            "Could not extract text from this PDF. If it is scanned (image-only), please upload a text-based PDF or use manual entry.",
        },
        { status: 422 }
      );
    }

    const genAI = new GoogleGenerativeAI(apiKey);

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

    const prompt = `Analyze the resume text below and extract job information.

Resume Text:
${resumeText.slice(0, 12000)}

Return ONLY valid JSON with exactly these fields:
{
  "jobPosition": "most suitable job title",
  "jobDescription": "brief role/stack summary",
  "jobExperience": "years of experience (number only)",
  "skills": "comma-separated key technical skills"
}

Rules:
- Return JSON only (no markdown)
- jobExperience must be a number string like "3" or "7"`;

    const contents = [
      {
        role: "user",
        parts: [{ text: prompt }],
      },
    ];

    // Try each model until one works
    let result;
    let lastError;
    const errors = [];
    
    for (const modelName of SAFE_MODELS) {
      try {
        console.log(`Attempting to analyze CV with model: ${modelName}`);
        const model = genAI.getGenerativeModel({ model: modelName });
        result = await model.generateContent({
          contents,
          safetySettings,
        });
        console.log(`✅ Successfully analyzed CV with model: ${modelName}`);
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
      const errorMessage = `Failed to analyze CV with any model. Tried: ${SAFE_MODELS.join(", ")}. Errors: ${errors.join("; ")}`;
      return Response.json(
        {
          ok: false,
          error: errorMessage,
        },
        { status: 502 }
      );
    }

    const raw = result?.response?.text?.() ?? "";
    const cleaned = cleanJson(raw);

    let data;
    try {
      data = JSON.parse(cleaned);
    } catch {
      return Response.json(
        {
          ok: false,
          error: "Failed to parse AI response as JSON",
          raw,
        },
        { status: 502 }
      );
    }

    return Response.json({ ok: true, data });
  } catch (e) {
    return Response.json(
      { ok: false, error: e?.message || "Unknown error" },
      { status: 500 }
    );
  }
}
