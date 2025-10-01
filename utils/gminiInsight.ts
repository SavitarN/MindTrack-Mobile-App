import { GoogleGenerativeAI } from '@google/generative-ai';

export const getGeminiInsight = async (mood: string, text: string) => {
  console.log('mood', text);
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  const prompt = `
You are a caring and encouraging mental health companion.
The user is feeling "${mood}" and has written these journal entries:
"${text}"

Write a **brief (2–3 sentence)** insight that:
• Warmly acknowledges their current emotions in a natural, conversational tone  
• Gently reflects any helpful patterns, strengths, or positive moments you notice  
• Offers one small, uplifting next step or self-care idea they can try today  

Keep it supportive and human—like a trusted friend, not a therapist or AI assistant.
`;
  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('Gemini API Error:', err);
    return 'Could not generate insight right now. Please try again later.';
  }
};
