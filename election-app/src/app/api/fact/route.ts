import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { country } = await req.json();

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const systemPrompt = `You are a helpful election trivia assistant. 
Provide a short, fascinating, and lesser-known "Did you know?" fact about the elections, voting history, or electoral process in ${country || 'the United States'}.
Keep it to exactly 1 or 2 short sentences. Do not use markdown or quotes. Return ONLY the fact string.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        }
      ],
      temperature: 0.7, 
    });

    const fact = response.choices[0].message?.content?.trim() || 'Every vote counts in shaping the future of a democracy.';

    return NextResponse.json({ fact });
  } catch (error: any) {
    console.error('Fact API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred fetching the fact.' },
      { status: 500 }
    );
  }
}
