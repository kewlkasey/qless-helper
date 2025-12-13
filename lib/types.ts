// Type definitions for the crossword solver

export interface Position {
  row: number;
  col: number;
}

export interface WordPlacement {
  word: string;
  start: Position;
  direction: 'across' | 'down';
}

export interface Grid {
  cells: (string | null)[][];
  width: number;
  height: number;
}

export interface Solution {
  placements: WordPlacement[];
  grid: Grid;
}

export interface LetterCount {
  [letter: string]: number;
}

