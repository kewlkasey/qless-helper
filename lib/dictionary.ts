// Dictionary loading and word validation

let wordSet: Set<string> | null = null;
let isLoading = false;

// Load the Enable1 word list
export async function loadDictionary(): Promise<Set<string>> {
  if (wordSet) {
    return wordSet;
  }

  if (isLoading) {
    // Wait for existing load
    while (isLoading) {
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    return wordSet!;
  }

  isLoading = true;
  try {
    const response = await fetch('/words.txt');
    const text = await response.text();
    const words = text
      .split('\n')
      .map(w => w.trim().toUpperCase())
      .filter(w => w.length >= 3); // Only 3+ letter words
    
    wordSet = new Set(words);
    return wordSet;
  } catch (error) {
    console.error('Failed to load dictionary:', error);
    // Fallback to a small word list if file fails to load
    wordSet = new Set(['THE', 'AND', 'FOR', 'ARE', 'BUT', 'NOT', 'YOU', 'ALL', 'CAN', 'HER', 'WAS', 'ONE', 'OUR', 'OUT', 'DAY', 'GET', 'HAS', 'HIM', 'HIS', 'HOW', 'MAN', 'NEW', 'NOW', 'OLD', 'SEE', 'TWO', 'WAY', 'WHO', 'BOY', 'DID', 'ITS', 'LET', 'PUT', 'SAY', 'SHE', 'TOO', 'USE']);
    return wordSet;
  } finally {
    isLoading = false;
  }
}

export function isValidWord(word: string): boolean {
  if (!wordSet) {
    return false;
  }
  return wordSet.has(word.toUpperCase());
}

export function getWordSet(): Set<string> | null {
  return wordSet;
}

