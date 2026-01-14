import { NextResponse } from "next/server";

export async function GET() {
  try {
    const apiKey = process.env.GEMINI_API_KEY;
    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;
    
    const res = await fetch(url);
    const data = await res.json();

    if (!res.ok) throw new Error(data.error?.message || "Failed to fetch models");

    // return list of models
    const modelNames = data.models.map((m) => m.name.replace("models/", ""));
    return NextResponse.json(modelNames);
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}