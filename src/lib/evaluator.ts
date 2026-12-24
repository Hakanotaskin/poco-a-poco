function stripPunctuationAndTrim(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .replace(/[¿?¡!.,;:()"']/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function normalizeSpanish(text: string): string {
  return stripPunctuationAndTrim(text)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');
}

function stripLeadingArticle(text: string): string {
  return text.replace(/^(el|la|los|las|un|una)\s+/i, '').trim();
}

export function evaluateTypedAnswer(
  input: string,
  expected: string
): { correct: boolean; accentWarning: boolean } {
  const cleanInput = stripPunctuationAndTrim(input);
  const cleanExpected = stripPunctuationAndTrim(expected);
  if (!cleanInput) return { correct: false, accentWarning: false };

  // Check exact match (with or without leading article)
  if (
    cleanInput === cleanExpected ||
    cleanInput === stripLeadingArticle(cleanExpected)
  ) {
    return { correct: true, accentWarning: false };
  }

  // Check accent-insensitive match (with or without leading article)
  const normInput = normalizeSpanish(input);
  const normExpected = normalizeSpanish(expected);
  if (
    normInput === normExpected ||
    normInput === stripLeadingArticle(normExpected)
  ) {
    return { correct: true, accentWarning: true };
  }

  return { correct: false, accentWarning: false };
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;

  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

function calcSimilarity(a: string, b: string): number {
  if (!a || !b) return 0;
  const maxLen = Math.max(a.length, b.length);
  const dist = levenshtein(a, b);
  return Number((1 - dist / maxLen).toFixed(2));
}

export function evaluateSpokenAnswer(
  transcript: string,
  expected: string
): { correct: boolean; similarity: number } {
  const normA = normalizeSpanish(transcript);
  const normB = normalizeSpanish(expected);
  if (!normA || !normB) return { correct: false, similarity: 0 };

  const fullSim = calcSimilarity(normA, normB);
  const strippedSim = calcSimilarity(stripLeadingArticle(normA), stripLeadingArticle(normB));
  const similarity = Math.max(fullSim, strippedSim);
  return {
    correct: similarity >= 0.8,
    similarity,
  };
}
