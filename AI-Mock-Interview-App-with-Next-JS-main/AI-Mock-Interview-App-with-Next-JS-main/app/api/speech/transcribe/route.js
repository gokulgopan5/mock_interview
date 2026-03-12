export const runtime = "nodejs";

export async function POST(req) {
  try {
    const formData = await req.formData();
    const file = formData.get("audio");

    if (!file) {
      return Response.json({ ok: false, error: "Missing audio file" }, { status: 400 });
    }

    if (typeof file === "string") {
      return Response.json({ ok: false, error: "Invalid audio file" }, { status: 400 });
    }

    const allowedTypes = ["audio/webm", "audio/mp4", "audio/mpeg", "audio/wav", "audio/ogg"];
    if (!allowedTypes.includes(file.type)) {
      return Response.json({ ok: false, error: "Unsupported audio type" }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Fallback: simple mock transcription for now (replace with Whisper/OpenAI/Google in future)
    const mockTranscription = "User provided audio answer via microphone.";
    console.log("🎤 Received audio:", {
      name: file.name,
      type: file.type,
      size: buffer.length,
    });

    // TODO: Replace with real transcription service
    // Example: OpenAI Whisper, Google Speech-to-Text, or Azure Speech
    // const transcription = await transcribeWithWhisper(buffer);

    return Response.json({
      ok: true,
      data: {
        transcript: mockTranscription,
        duration: 0, // seconds
      },
    });
  } catch (e) {
    return Response.json(
      { ok: false, error: e?.message || "Transcription failed" },
      { status: 500 }
    );
  }
}
