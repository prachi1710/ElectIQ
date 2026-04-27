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

    const currentDate = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

    const systemPrompt = `You are a helpful data assistant. The user is located in ${country || 'the United States'}. Today's date is ${currentDate}.
Provide a chronological timeline of the most important upcoming or recently past elections and their key stages for this country. 
Format your response STRICTLY as a JSON array of objects, with no markdown formatting around it. Each object must exactly match this interface:
{
  "id": "string (unique)",
  "date": "string (e.g., 'Nov 5, 2026')",
  "title": "string (e.g., 'General Election')",
  "description": "string (1-2 sentences explaining what it is)",
  "isPast": boolean (true if the date is strictly before ${currentDate}, false if future or today)
}
Limit the array to 4 or 5 key events. Return ONLY the JSON array.`;

    const response = await openai.chat.completions.create({
      model: 'gpt-3.5-turbo',
      messages: [
        {
          role: 'system',
          content: systemPrompt,
        }
      ],
      temperature: 0.2, // low temperature for more deterministic output
    });

    const content = response.choices[0].message?.content || '[]';
    
    // Attempt to parse the JSON
    let timelineEvents = [];
    try {
      // In case the model adds markdown code blocks like ```json ... ```
      const cleanContent = content.replace(/```json/g, '').replace(/```/g, '').trim();
      timelineEvents = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('Error parsing timeline JSON:', content);
      throw new Error('Failed to parse timeline data from AI.');
    }

    return NextResponse.json(timelineEvents);
  } catch (error: any) {
    console.error('Timeline API Error:', error);
    return NextResponse.json(
      { error: error.message || 'An error occurred fetching the timeline.' },
      { status: 500 }
    );
  }
}
