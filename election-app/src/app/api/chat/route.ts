import { NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { messages, country } = await req.json();

    if (!process.env.OPENAI_API_KEY) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 500 }
      );
    }

    const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const systemPrompt = country 
      ? `You are a helpful, neutral, and informative Election Assistant. The user is currently in ${country}. Today's date is ${currentDate}. Tailor your answers about the election process, voting laws, and timelines to this country unless specified otherwise.`
      : `You are a helpful, neutral, and informative Election Assistant. Today's date is ${currentDate}. Your goal is to guide the user through the election process, timelines, and necessary steps.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        },
        ...messages,
      ],
    });

    const reply = response.choices[0].message;

    return NextResponse.json(reply);
  } catch (error: any) {
    console.error('OpenAI API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred during your request.' },
      { status: 500 }
    );
  }
}
