import { GoogleGenerativeAI } from '@google/generative-ai';

export const getGeminiInsight = async (mood: string, text: string) => {
  console.log('mood', text);
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
You are an empathetic mental health companion.
Given the mood "${mood}" and these journal entries:
"${text}"

Provide a **brief, friendly, and actionable** insight
(2–3 sentences max) that reflects the user's emotions
and suggests a positive next step.
`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('Gemini API Error:', err);
    return 'Could not generate insight right now. Please try again later.';
  }
};
