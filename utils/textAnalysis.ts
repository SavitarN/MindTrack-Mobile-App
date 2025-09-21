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
  'have',
  'its',
  'tomorrow',
]);

export interface JournalEntry {
  entryText: string;
  mood?: string;
}

export const analyzeText = (
  entries: JournalEntry[],
  maxSummarySentences = 2,
) => {
  if (!entries.length) return { topWords: [], summary: '', sentences: [] };

  const combinedText = entries
    .map(e => e.entryText)
    .join(' ')
    .toLowerCase();
  const words = combinedText.replace(/[.,!?]/g, '').split(/\s+/);
  const meaningfulWords = words.filter(w => !stopWords.has(w));

  const freqMap: Record<string, number> = {};
  meaningfulWords.forEach(w => {
    freqMap[w] = (freqMap[w] || 0) + 1;
  });

  const sortedWords = Object.entries(freqMap)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([word]) => word);

  const sentences = combinedText
    .split(/[.!?]/)
    .map(s => s.trim())
    .filter(Boolean);
  const summary = sentences.slice(0, maxSummarySentences).join('. ') + '.';

  return { topWords: sortedWords, summary, sentences };
};

// Smarter AI-style insights
export const generateInsightText = (entries: JournalEntry[], mood: string) => {
  if (!entries.length) return `No entries for mood "${mood}"`;

  const { topWords, sentences } = analyzeText(entries);

  const exampleThoughts: string[] = [];
  const seenSentences = new Set<string>();

  // Pick at most 1 sentence per top word
  topWords.forEach(word => {
    for (const sentence of sentences) {
      if (
        sentence.includes(word) &&
        !seenSentences.has(sentence) &&
        sentence.split(' ').length > 4
      ) {
        exampleThoughts.push(sentence);
        seenSentences.add(sentence);
        break; // stop after first sentence for this word
      }
    }
  });

  return `Insight for "${mood}" Mood:\n
You often mention: ${topWords.join(', ')}.\n
Example thoughts: ${exampleThoughts.join(' | ')}\n
Try reflecting on these patterns and consider actions to address them.`;
};
