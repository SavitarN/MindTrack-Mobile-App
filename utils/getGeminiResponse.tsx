// src/utils/geminiChat.ts
import { GoogleGenerativeAI } from '@google/generative-ai';
import { GEMINI_API_KEY } from '@env';
type Message = {
  id: string;
  text: string;
  sender: 'user' | 'bot';
};

/**
 * Generates a response from Gemini for the chatbot.
 * @param userMessage - The latest message from the user.
 * @param mood - Optional: the latest mood logged by the user.
 * @param journalText - Optional: user's latest journal entry.
 * @param messages - Conversation history for context.
 * @returns The bot's response text.
 */
export const getGeminiResponse = async (
  userMessage: string,
  mood?: string,
  journalText?: string,
  messages?: Message[],
) => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

  // Build conversation history
  let historyText = '';
  if (messages && messages.length > 0) {
    historyText = messages
      .map(m => `${m.sender === 'user' ? 'User' : 'Bot'}: ${m.text}`)
      .join('\n');
  }

  // Construct detailed prompt
  const prompt = `
You are an empathetic and friendly mental health companion.
Conversation history:
${historyText || 'No previous conversation.'}

User's latest mood: ${mood ?? 'unknown'}
User's latest journal entry: "${journalText ?? 'No recent journal entry'}"
User said: "${userMessage}"

Respond in a **friendly, empathetic, and conversational** manner.
Acknowledge their feelings, give personalized encouragement or suggestions,
and avoid generic responses like "tell me more". Make it feel like a real companion.
`;

  try {
    const result = await model.generateContent(prompt);
    return result.response.text();
  } catch (err) {
    console.error('Gemini API Error:', err);
    return "I'm here to listen, but something went wrong. Could you try again?";
  }
};
