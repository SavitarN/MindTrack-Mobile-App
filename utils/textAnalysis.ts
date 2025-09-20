// src/utils/textAnalysis.ts

const stopWords = new Set([
  'i',
  'me',
  'my',
  'we',
  'our',
  'you',
  'your',
  'he',
  'she',
  'it',
  'is',
  'are',
  'the',
  'and',
  'a',
  'an',
  'of',
  'in',
  'on',
  'to',
  'for',
  'with',
  'that',
  'this',
  'was',
  'were',
  'be',
  'by',
  'at',
  'as',
  'from',
  'but',
  'or',
  'so',
  'if',
  'they',
  'im',
]);

export interface AnalysisResult {
  topWords: string[];
  summary: string;
}

/**
 * Analyze journal text: filters stop words, counts word frequency, and generates a short summary.
 * @param entries Array of journal entries (objects with entryText)
 * @param maxSummarySentences Number of sentences to include in summary
 */
export const analyzeText = (
  entries: { entryText: string }[],
  maxSummarySentences = 2,
): AnalysisResult => {
  if (!entries.length) return { topWords: [], summary: '' };

  // Combine all text
  const combinedText = entries
    .map(e => e.entryText)
    .join(' ')
    .toLowerCase();

  // Remove punctuation and split into words
  const words = combinedText.replace(/[.,!?]/g, '').split(/\s+/);

  // Filter stop words
  const meaningfulWords = words.filter(w => !stopWords.has(w));

  // Count frequency
  const freqMap: Record<string, number> = {};
  meaningfulWords.forEach(w => {
    freqMap[w] = (freqMap[w] || 0) + 1;
  });

  // Sort by frequency
  const sortedWords = Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5) // top 5 words
    .map(([word]) => word);

  // Generate summary (first max summary sentences)
  const sentences = combinedText
    .split(/[.!?]/)
    .map(s => s.trim())
    .filter(s => s);
  const summary = sentences.slice(0, maxSummarySentences).join('. ') + '.';

  return { topWords: sortedWords, summary };
};
export const generateInsightText = (
  entries: { entryText: string }[],
  mood: string,
): string => {
  if (!entries.length) return `No entries for mood "${mood}"`;

  const { topWords } = analyzeText(entries);

  const exampleSentences: string[] = [];
  const seen = new Set<string>();

  entries.forEach(e => {
    // Split entry into sentences
    const sentences = e.entryText
      .split(/[.!?]/)
      .map(s => s.trim())
      .filter(Boolean);
    sentences.forEach(sentence => {
      topWords.forEach(word => {
        if (sentence.toLowerCase().includes(word) && !seen.has(sentence)) {
          exampleSentences.push(sentence);
          seen.add(sentence);
        }
      });
    });
  });
  return `Insight for "${mood}":\n
You frequently talk about: ${topWords.join(', ')}.\n
Example thoughts: ${exampleSentences.slice(0, 2).join(' | ')}\n
Try reflecting on patterns and think of ways to address them.`;
};
