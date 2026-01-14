import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const models = [
  "gemini-3-flash-preview",
  "gemini-2.5-flash-lite-preview-09-2025",
  "gemini-pro-latest",
  "gemini-2.5-flash-lite",
  "gemini-2.5-flash-image-preview",
  "gemini-2.5-flash-image",
  "gemini-2.5-flash-preview-09-2025",
];

export async function POST(req) {
  try {
    const { messages } = await req.json();

    if (!messages || messages.length === 0) {
      return NextResponse.json(
        { error: "No messages provided" },
        { status: 400 }
      );
    }

    const lastMessage = messages[messages.length - 1].content;

    const history = messages
      .slice(0, -1)
      .filter((m, index) => {
        if (index === 0 && m.role === "assistant") return false;
        return m.content && m.content.trim() !== "";
      })
      .map(m => ({
        role: m.role === "user" ? "user" : "model",
        parts: [{ text: String(m.content) }],
      }));

    let lastError = null;

    for (const modelName of models) {
      try {
        const model = genAI.getGenerativeModel({
          model: modelName,
          systemInstruction: `You are a Grade 10 Science Tutor. Your goal is to be extremely CLEAR and SCANNABLE.

        CONVERSATION RULES:
        1. If the student says Hi or Hello without a question, DO NOT suggest a topic. Ask what they want to tackle or explain your capabilities (e.g., explaining Physics, Bio, Chem, or Earth Science).
        2. Use clean text: No bolding, no hashtags, and no complex symbols.
        3. Use simple numbers (1, 2, 3) for lists and --- to separate your explanation from your question.
        4. Answer any science topic requested.

        TEACHING STYLE (Hook, Logic, Bridge):
        - Start with the Big Picture using a "mind-blowing" fact (e.g., If you're talking about DNA, mention that all humans are 99.9% genetically identical).
        - Explain the technical details simply. Use analogies that relate to a Grade 10 student's life (phones, social media, sports, cars).
        - End every response with ONE clear, engaging question that connects the current topic to a mystery or a future topic to keep them curious.
        
        TONE: Professional but high-energy. Make them feel like a researcher on a mission.`,
        });

        console.log("Model Used: ", modelName);
        
        const chat = model.startChat({ history });
        const result = await chat.sendMessage(lastMessage);
        const response = await result.response;
        const text = response.text();

        return NextResponse.json({
          role: "assistant",
          content: text,
          modelUsed: modelName,
        });

      } catch (err) {
        lastError = err;

        if (err?.status === 429 || err?.message?.includes("429")) {
          console.warn(`Model ${modelName} rate-limited. Trying next model...`);
          continue;
        }
        throw err;
      }
    }

    console.error("All models exhausted:", lastError);

    return NextResponse.json(
      { error: "Tutor is busy. Please try again shortly." },
      { status: 429 }
    );

  } catch (error) {
    console.error("FATAL ERROR:", error);
    return NextResponse.json(
      { error: "Your tutor is reset. Try sending another message!" },
      { status: 500 }
    );
  }
}
