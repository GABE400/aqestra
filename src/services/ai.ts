export const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY;

export interface GeneratedSignal {
  type: 'Infrastructure' | 'Development' | 'Commercial' | 'Population';
  description: string;
  impactScore: number;
}

export async function generateSignalFromText(text: string): Promise<GeneratedSignal> {
  if (!GROQ_API_KEY) {
    throw new Error('Missing EXPO_PUBLIC_GROQ_API_KEY in .env file.');
  }

  const prompt = `
You are an expert real estate data analyst. I will provide you with a news headline or text. 
Your job is to extract a real estate "signal" from it.

Rules:
1. The "type" MUST be exactly one of: "Infrastructure", "Development", "Commercial", "Population".
2. The "description" should be a concise 1-sentence summary of the event.
3. The "impactScore" MUST be a number between 0 and 100 representing how strongly this event will positively impact the neighborhood's real estate value (e.g. 80-100 for massive developments, 50-70 for minor store openings).

Input Text:
"${text}"

Return ONLY valid JSON in the exact format:
{
  "type": "string",
  "description": "string",
  "impactScore": number
}
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: 'json_object' },
        temperature: 0.1,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    const content = data.choices[0].message.content;
    const parsed: GeneratedSignal = JSON.parse(content);
    
    return parsed;
  } catch (error) {
    console.error("Error generating signal:", error);
    throw error;
  }
}

export async function generateNeighborhoodAnalysis(signals: any[], investorType?: string): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('Missing EXPO_PUBLIC_GROQ_API_KEY in .env file.');
  }

  const signalsText = signals.map(s => `- ${s.type}: ${s.description} (Impact: ${s.impactScore})`).join('\n');

  const strategyContext = investorType ? `The user's investment strategy is: "${investorType.toUpperCase()}". 
  Please prioritize your analysis on signals that matter most to this type of investor (e.g. development for flippers, infrastructure for long-term holders).` : '';

  const prompt = `
You are analyzing a neighborhood for real estate investment.
${strategyContext}

Data:
${signalsText}

Generate:
- Investment summary
- Growth drivers
- Short-term outlook (6–18 months)
- Long-term potential (2–5 years)

Be cautious and analytical, not overly optimistic.
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.7,
      }),
    });


    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error generating analysis:", error);
    throw error;
  }
}

export async function generateRiskAssessment(signals: any[]): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('Missing EXPO_PUBLIC_GROQ_API_KEY in .env file.');
  }

  const signalsText = signals.map(s => `- ${s.type}: ${s.description} (Impact: ${s.impactScore})`).join('\n');

  const prompt = `
You are a risk analyst.

Signals:
${signalsText}

Identify:
- Negative indicators
- Risks to investment growth
- Warning signs investors should know
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.5, // Lower temperature for more objective risk assessment
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error generating risk assessment:", error);
    throw error;
  }
}

export async function askAquestra(question: string, signals: any[], investorType?: string): Promise<string> {
  if (!GROQ_API_KEY) {
    throw new Error('Missing EXPO_PUBLIC_GROQ_API_KEY in .env file.');
  }

  const signalsText = signals.map(s => `- ${s.type}: ${s.description} (Impact: ${s.impactScore})`).join('\n');

  const strategyContext = investorType ? `Specialized strategy: ${investorType.toUpperCase()}. 
  Your advice should be specifically calibrated for this type of investor.` : '';

  const prompt = `
You are "Aquestra AI", a sophisticated real estate investment assistant. 
${strategyContext}
A user is asking you a question about a specific neighborhood.

Neighborhood Signals:
${signalsText}

User Question:
"${question}"

Instructions:
- Use the signals provided to answer the question.
- If the signals don't contain the answer, use your general real estate knowledge but specify that it is general advice.
- Keep the tone professional, helpful, and data-driven.
- Keep the answer concise (under 4 sentences).
`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.6,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`Groq API error: ${response.status} ${errorText}`);
    }

    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.error("Error asking Aquestra:", error);
    throw error;
  }
}
