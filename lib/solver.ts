// Core crossword solving algorithm

import { Position, WordPlacement, Grid, Solution, LetterCount } from './types';
import { isValidWord, getWordSet, getHintWordSet, loadHintDictionary } from './dictionary';

// Generate all valid words from available letters
// Limited to MAX_WORDS to prevent performance issues
const MAX_WORDS = 500;

export function generateValidWords(letters: string[]): string[] {
  const wordSet = getWordSet();
  if (!wordSet) {
    return [];
  }

  const letterCounts: LetterCount = {};
  letters.forEach(letter => {
    const upper = letter.toUpperCase();
    letterCounts[upper] = (letterCounts[upper] || 0) + 1;
  });

  const validWords: string[] = [];
  const checked = new Set<string>();
  let shouldStop = false;

  // Generate all possible words with early termination
  function generate(remaining: LetterCount, current: string) {
    // Early termination if we've found enough words
    if (shouldStop || validWords.length >= MAX_WORDS) {
      shouldStop = true;
      return;
    }

    if (current.length >= 3) {
      const upper = current.toUpperCase();
      if (!checked.has(upper) && wordSet.has(upper)) {
        validWords.push(upper);
        checked.add(upper);
        // Stop if we've reached the limit
        if (validWords.length >= MAX_WORDS) {
          shouldStop = true;
          return;
        }
      }
    }

    if (shouldStop || current.length >= 13) return; // Max length

    // Prioritize longer words by trying letters that form longer valid words first
    // Sort letters to try more common patterns first
    const sortedLetters = Object.keys(remaining).sort((a, b) => {
      // Try letters that appear more frequently first
      return remaining[b] - remaining[a];
    });

    for (const letter of sortedLetters) {
      if (shouldStop) break;
      if (remaining[letter] > 0) {
        const newRemaining = { ...remaining };
        newRemaining[letter]--;
        if (newRemaining[letter] === 0) {
          delete newRemaining[letter];
        }
        generate(newRemaining, current + letter);
      }
    }
  }

  generate(letterCounts, '');
  // Sort by length descending (longer words first) to prioritize better solutions
  return validWords.sort((a, b) => b.length - a.length);
}

// Generate hint words with aggressive timeout and length-based generation
// This is faster than generateValidWords() because it targets specific lengths
const HINT_MAX_WORDS = 200;
const HINT_TIMEOUT_MS = 5000; // 5 seconds

// Memoization cache for hints - key is sorted letters, value is hints array
const hintCache = new Map<string, string[]>();

// Check if a word can be made from available letters
function canMakeWord(word: string, availableLetters: LetterCount): boolean {
  const wordCounts: LetterCount = {};
  
  // Count letters needed for the word
  for (const letter of word) {
    wordCounts[letter] = (wordCounts[letter] || 0) + 1;
  }
  
  // Check if we have enough of each letter
  for (const letter in wordCounts) {
    const needed = wordCounts[letter];
    const available = availableLetters[letter] || 0;
    if (needed > available) {
      return false;
    }
  }
  
  return true;
}

function generateHintWords(letters: string[]): string[] {
  // Check memoization cache
  const cacheKey = [...letters].map(l => l.toUpperCase()).sort().join('');
  if (hintCache.has(cacheKey)) {
    return hintCache.get(cacheKey)!;
  }

  const hintWordSet = getHintWordSet();
  if (!hintWordSet) {
    // Try to load it (async, but we'll handle it)
    return [];
  }

  const letterCounts: LetterCount = {};
  letters.forEach(letter => {
    const upper = letter.toUpperCase();
    letterCounts[upper] = (letterCounts[upper] || 0) + 1;
  });

  // Pre-filter dictionary: only words that can be made from available letters
  const filteredWords: string[] = [];
  for (const word of hintWordSet) {
    if (canMakeWord(word, letterCounts)) {
      filteredWords.push(word);
    }
  }

  // If no filtered words, return empty and cache it
  if (filteredWords.length === 0) {
    hintCache.set(cacheKey, []);
    return [];
  }

  // Now use filtered words for recursive generation
  const validWords: string[] = [];
  const checked = new Set<string>();
  const filteredWordSet = new Set(filteredWords);
  const startTime = Date.now();
  let shouldStop = false;

  // Generate words of a specific target length
  function generateForLength(remaining: LetterCount, current: string, targetLength: number) {
    // Check timeout frequently
    if (Date.now() - startTime > HINT_TIMEOUT_MS) {
      shouldStop = true;
      return;
    }

    if (shouldStop || validWords.length >= HINT_MAX_WORDS) {
      shouldStop = true;
      return;
    }

    // If we've reached target length, check if it's valid
    if (current.length === targetLength) {
      const upper = current.toUpperCase();
      if (!checked.has(upper) && filteredWordSet.has(upper)) {
        validWords.push(upper);
        checked.add(upper);
        if (validWords.length >= HINT_MAX_WORDS) {
          shouldStop = true;
          return;
        }
      }
      return; // Don't continue past target length
    }

    // If we're past target, stop
    if (current.length > targetLength) {
      return;
    }

    // Generate recursively
    const sortedLetters = Object.keys(remaining).sort((a, b) => {
      // Try letters that appear more frequently first (helps find words faster)
      return remaining[b] - remaining[a];
    });

    for (const letter of sortedLetters) {
      if (shouldStop) break;
      if (remaining[letter] > 0) {
        const newRemaining = { ...remaining };
        newRemaining[letter]--;
        if (newRemaining[letter] === 0) {
          delete newRemaining[letter];
        }
        generateForLength(newRemaining, current + letter, targetLength);
      }
    }
  }

  // Generate words in reverse length order (8→7→6→5)
  // Start at 8 instead of 10 to avoid long generation times
  // This prioritizes longer words which are often better hints
  for (let targetLength = 8; targetLength >= 5 && !shouldStop && validWords.length < HINT_MAX_WORDS; targetLength--) {
    // Check timeout before starting each length
    if (Date.now() - startTime > HINT_TIMEOUT_MS) break;
    
    // Track time before generating this length
    const lengthStartTime = Date.now();
    generateForLength(letterCounts, '', targetLength);
    
    // If this length took too long or we have enough words, move on
    if (shouldStop || validWords.length >= HINT_MAX_WORDS) break;
    
    // If this length took more than 1 second and we have some words, skip remaining lengths
    if (Date.now() - lengthStartTime > 1000 && validWords.length >= 3) break;
  }
  
  // Sort by length descending and cache the result
  const result = validWords.sort((a, b) => b.length - a.length);
  hintCache.set(cacheKey, result);
  return result;
}

// Letter rarity scores (higher = rarer, more valuable)
// Based on English letter frequency - rare letters get higher scores
const LETTER_RARITY: { [letter: string]: number } = {
  'Q': 25, 'Z': 24, 'X': 23, 'J': 22, 'K': 20,
  'V': 18, 'W': 17, 'Y': 16, 'F': 15, 'B': 14,
  'G': 13, 'H': 12, 'M': 11, 'P': 10, 'D': 9,
  'U': 8, 'C': 7, 'L': 6, 'S': 5, 'N': 4,
  'T': 3, 'R': 2, 'I': 1, 'O': 1, 'A': 0, 'E': 0
};

// Generate hint words - fast function that returns good starting words
// without solving the full puzzle
export async function generateHints(letters: string[]): Promise<string[]> {
  // Ensure hint dictionary is loaded
  await loadHintDictionary();
  
  const hintWordSet = getHintWordSet();
  if (!hintWordSet) {
    return [];
  }

  // Use optimized hint word generation with timeout
  const candidateWords = generateHintWords(letters);
  
  // Return whatever we found - don't fallback to generateValidWords() as it can hang
  // Partial results are better than hanging indefinitely
  if (candidateWords.length === 0) {
    return [];
  }

  // Score each word based on letter rarity and characteristics
  const scoredWords = candidateWords.map(word => {
    let raritySum = 0;
    const uniqueLetters = new Set<string>();
    
    // Score based on letter rarity
    for (const letter of word) {
      const rarity = LETTER_RARITY[letter] || 0;
      raritySum += rarity;
      uniqueLetters.add(letter);
    }
    
    // Start with rarity sum as base score
    let score = raritySum;
    
    // Bonus for longer words (within 5-10 range)
    score += word.length * 2;
    
    // Bonus for using more unique letters (diversity)
    score += uniqueLetters.size * 3;
    
    // Prefer words that use rarer letters on average
    const avgRarity = raritySum / word.length;
    score += avgRarity * 2;
    
    return { word, score };
  });

  // Sort by score (highest first) and return top 3-5 words
  scoredWords.sort((a, b) => b.score - a.score);
  
  // Remove duplicates and return top words
  const seen = new Set<string>();
  const hints: string[] = [];
  for (const { word } of scoredWords) {
    if (!seen.has(word) && hints.length < 5) {
      hints.push(word);
      seen.add(word);
    }
  }

  // Return at least 3 words if available, but up to 5
  return hints.length >= 3 ? hints : hints.slice(0, Math.min(3, hints.length));
}

// Create an empty grid
function createGrid(width: number, height: number): Grid {
  return {
    cells: Array(height).fill(null).map(() => Array(width).fill(null)),
    width,
    height
  };
}

// Check if we can place a word at a position
function canPlaceWord(grid: Grid, word: string, start: Position, direction: 'across' | 'down'): boolean {
  const { row, col } = start;
  
  if (direction === 'across') {
    if (col + word.length > grid.width) return false;
    for (let i = 0; i < word.length; i++) {
      const cell = grid.cells[row]?.[col + i];
      if (cell && cell !== word[i]) return false;
    }
  } else {
    if (row + word.length > grid.height) return false;
    for (let i = 0; i < word.length; i++) {
      const cell = grid.cells[row + i]?.[col];
      if (cell && cell !== word[i]) return false;
    }
  }
  
  return true;
}

// Place a word on the grid
function placeWord(grid: Grid, word: string, start: Position, direction: 'across' | 'down'): Grid {
  const newGrid: Grid = {
    cells: grid.cells.map(row => [...row]),
    width: grid.width,
    height: grid.height
  };

  const { row, col } = start;
  
  if (direction === 'across') {
    for (let i = 0; i < word.length; i++) {
      newGrid.cells[row][col + i] = word[i];
    }
  } else {
    for (let i = 0; i < word.length; i++) {
      newGrid.cells[row + i][col] = word[i];
    }
  }
  
  return newGrid;
}

// Count letters used in grid
function getUsedLetters(grid: Grid): LetterCount {
  const counts: LetterCount = {};
  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      const letter = grid.cells[row][col];
      if (letter) {
        counts[letter] = (counts[letter] || 0) + 1;
      }
    }
  }
  return counts;
}

// Check if all required letters are used exactly once
function areAllLettersUsed(grid: Grid, requiredLetters: string[]): boolean {
  const used = getUsedLetters(grid);
  const required: LetterCount = {};
  requiredLetters.forEach(letter => {
    const upper = letter.toUpperCase();
    required[upper] = (required[upper] || 0) + 1;
  });

  for (const letter in required) {
    if (used[letter] !== required[letter]) {
      return false;
    }
  }

  for (const letter in used) {
    if (!required[letter]) {
      return false;
    }
  }

  return true;
}

// Extract words from grid and validate them
function extractWords(grid: Grid): string[] {
  const words: string[] = [];

  // Extract horizontal words
  for (let row = 0; row < grid.height; row++) {
    let current = '';
    for (let col = 0; col < grid.width; col++) {
      const cell = grid.cells[row][col];
      if (cell) {
        current += cell;
      } else {
        if (current.length >= 3) {
          words.push(current);
        }
        current = '';
      }
    }
    if (current.length >= 3) {
      words.push(current);
    }
  }

  // Extract vertical words
  for (let col = 0; col < grid.width; col++) {
    let current = '';
    for (let row = 0; row < grid.height; row++) {
      const cell = grid.cells[row][col];
      if (cell) {
        current += cell;
      } else {
        if (current.length >= 3) {
          words.push(current);
        }
        current = '';
      }
    }
    if (current.length >= 3) {
      words.push(current);
    }
  }

  return words;
}

// Validate all words in grid are valid
function validateGrid(grid: Grid): boolean {
  const words = extractWords(grid);
  return words.every(word => isValidWord(word));
}

// Main solving function
export function solveCrossword(letters: string[], maxSolutions: number = 3, timeout: number = 8000): Solution[] {
  const validWords = generateValidWords(letters);
  if (validWords.length === 0) {
    return [];
  }

  const solutions: Solution[] = [];
  const startTime = Date.now();

  // Try building solutions starting with each word
  for (const firstWord of validWords.slice(0, 20)) { // Limit initial words to avoid timeout
    if (Date.now() - startTime > timeout) break;
    if (solutions.length >= maxSolutions) break;

    // Try placing first word horizontally
    const grid = createGrid(20, 20);
    const start: Position = { row: 10, col: 10 };
    
    if (!canPlaceWord(grid, firstWord, start, 'across')) continue;
    
    const newGrid = placeWord(grid, firstWord, start, 'across');
    const placements: WordPlacement[] = [{ word: firstWord, start, direction: 'across' }];
    
    // Try to add more words (start at depth 1 since we have one word already)
    const result = tryBuildSolution(newGrid, placements, letters, validWords, startTime, timeout, 1);
    if (result && areAllLettersUsed(result.grid, letters) && validateGrid(result.grid)) {
      solutions.push(result);
    }
  }

  return solutions;
}

// Maximum recursion depth to prevent excessive search
const MAX_DEPTH = 10;

// Recursive function to build solutions
function tryBuildSolution(
  grid: Grid,
  placements: WordPlacement[],
  letters: string[],
  validWords: string[],
  startTime: number,
  timeout: number,
  depth: number = 0
): { grid: Grid; placements: WordPlacement[] } | null {
  // Early termination checks
  if (Date.now() - startTime > timeout) {
    return null;
  }

  // Limit recursion depth
  if (depth >= MAX_DEPTH) {
    return null;
  }

  const used = getUsedLetters(grid);
  const required: LetterCount = {};
  letters.forEach(letter => {
    const upper = letter.toUpperCase();
    required[upper] = (required[upper] || 0) + 1;
  });

  // Check if we've used all letters
  let allUsed = true;
  for (const letter in required) {
    if ((used[letter] || 0) < required[letter]) {
      allUsed = false;
      break;
    }
  }

  if (allUsed) {
    return { grid, placements };
  }

  // Calculate remaining letters needed
  const remainingNeeded: LetterCount = {};
  let totalRemaining = 0;
  for (const letter in required) {
    const needed = required[letter] - (used[letter] || 0);
    if (needed > 0) {
      remainingNeeded[letter] = needed;
      totalRemaining += needed;
    }
  }

  // Pruning: If we can't possibly use all remaining letters with available words, skip
  // (heuristic: need at least some words to use remaining letters)
  if (totalRemaining > 0 && placements.length >= MAX_DEPTH - 1) {
    // Too deep and still need letters - unlikely to complete
    return null;
  }

  // Try adding words that intersect with existing words
  // Limit the number of words we try at each level to improve performance
  const wordsToTry = validWords.slice(0, Math.min(100, validWords.length));
  
  for (const word of wordsToTry) {
    if (Date.now() - startTime > timeout) break;

    // Check if we have enough letters for this word
    const wordCounts: LetterCount = {};
    for (const letter of word) {
      wordCounts[letter] = (wordCounts[letter] || 0) + 1;
    }

    let canUse = true;
    for (const letter in wordCounts) {
      const needed = wordCounts[letter];
      const available = (required[letter] || 0) - (used[letter] || 0);
      if (needed > available) {
        canUse = false;
        break;
      }
    }

    if (!canUse) continue;

    // Pruning: Skip words that use letters we don't need (unless they help complete the puzzle)
    // This is a heuristic optimization

    // Try placing this word to intersect with existing words
    for (const placement of placements) {
      for (let i = 0; i < placement.word.length; i++) {
        for (let j = 0; j < word.length; j++) {
          if (placement.word[i] === word[j]) {
            // Try placing word across intersecting with placement
            if (placement.direction === 'down') {
              const newStart: Position = {
                row: placement.start.row + i,
                col: placement.start.col - j
              };
              if (canPlaceWord(grid, word, newStart, 'across')) {
                const newGrid = placeWord(grid, word, newStart, 'across');
                const newPlacements = [...placements, { word, start: newStart, direction: 'across' }];
                const result = tryBuildSolution(newGrid, newPlacements, letters, validWords, startTime, timeout, depth + 1);
                if (result) return result;
              }
            }
            // Try placing word down intersecting with placement
            if (placement.direction === 'across') {
              const newStart: Position = {
                row: placement.start.row - j,
                col: placement.start.col + i
              };
              if (canPlaceWord(grid, word, newStart, 'down')) {
                const newGrid = placeWord(grid, word, newStart, 'down');
                const newPlacements = [...placements, { word, start: newStart, direction: 'down' }];
                const result = tryBuildSolution(newGrid, newPlacements, letters, validWords, startTime, timeout, depth + 1);
                if (result) return result;
              }
            }
          }
        }
      }
    }
  }

  return null;
}

