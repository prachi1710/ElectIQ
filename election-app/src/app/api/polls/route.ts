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

    const currentDate = new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });

    const systemPrompt = `You are a helpful data assistant. The user is located in ${country || 'the United States'}. Today's date is ${currentDate}.
Provide a realistic summary of recent major election polling trends over the last 4-6 months for the top 2-4 candidates or political parties in this country.
Format your response STRICTLY as a JSON object, with no markdown formatting around it. The object must exactly match this interface:
{
  "candidates": [
    { "key": "candidate1", "name": "string (Candidate/Party Name)", "color": "string (e.g., '#3b82f6', '#ef4444', '#10b981', '#f59e0b')" }
  ],
  "data": [
    { 
      "month": "string (e.g., 'Jan')", 
      "candidate1": number (polling percentage),
      "candidate2": number (polling percentage)
      // include all keys defined in the candidates array
    }
  ]
}
Return ONLY the JSON object. Do not include any explanations.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        }
      ],
      temperature: 0.2, 
    });

    const content = response.choices[0].message?.content || '{}';
    
    let pollingData = {};
    try {
      const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
      pollingData = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('Error parsing polling JSON:', content);
      throw new Error('Failed to parse polling data from AI.');
    }

    return NextResponse.json(pollingData);
  } catch (error: any) {
    console.error('Polling API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred fetching polling data.' },
      { status: 500 }
    );
  }
}
