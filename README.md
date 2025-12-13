# Dice Crossword Solver

A web-based helper tool for solving dice crossword puzzles. Enter 13 letters from your dice roll and get valid crossword arrangements that use all letters.

## Features

- 📝 Enter 13 dice letters in an intuitive grid interface
- 🔍 Find complete solutions using all 13 letters
- 💡 Get hints with single-word starting suggestions
- 📱 Mobile-friendly design for playing on the go
- ⚡ Fast client-side solving algorithm

## Getting Started

### Prerequisites

- Node.js 18+ installed ([Download here](https://nodejs.org/))
- npm (comes with Node.js) or yarn package manager

### Installation

1. **Navigate to the project directory:**
   ```bash
   cd qless-helper
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```
   
   This will install Next.js, React, and TypeScript. It may take a minute or two.

3. **Set up the word dictionary:**
   
   A sample word dictionary is already included in `public/words.txt` that will work for testing.
   
   **Optional: For better results, download the full Enable1 word list:**
   - Download from: https://www.wordgamedictionary.com/enable/download/enable1.txt
   - Replace the existing `public/words.txt` file with the downloaded file
   - The file should contain one word per line

4. **Run the development server:**
   ```bash
   npm run dev
   ```
   
   You should see output like:
   ```
   ▲ Next.js 14.0.0
   - Local:        http://localhost:3000
   ```

5. **Open your browser:**
   - Go to [http://localhost:3000](http://localhost:3000)
   - You should see the Dice Crossword Solver interface

## Usage

1. Enter your 13 dice letters in the input grid (one letter per die)
2. Click **"Find Solutions"** to see up to 3 complete crossword arrangements
3. Click **"Get Hint"** to get a single starting word suggestion
4. All solutions use all 13 letters exactly once with valid 3+ letter words

## Deployment to Vercel

1. Push your code to GitHub
2. Connect your repository to Vercel at https://vercel.com
3. Vercel will automatically detect Next.js and deploy
4. Make sure `public/words.txt` is included in your repository (it should be, as it's needed at runtime)

## Project Structure

```
qless-helper/
├── app/
│   ├── layout.tsx       # Root layout
│   ├── page.tsx         # Main page component
│   └── globals.css      # Global styles
├── components/
│   ├── LetterInput.tsx  # 13-letter input grid
│   ├── CrosswordGrid.tsx # Visual grid display
│   └── SolutionDisplay.tsx # Solution results
├── lib/
│   ├── types.ts         # TypeScript types
│   ├── dictionary.ts    # Word dictionary loading
│   └── solver.ts        # Crossword solving algorithm
├── public/
│   └── words.txt        # Word dictionary (sample included, can be replaced with full Enable1 list)
└── package.json
```

## Technical Details

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: CSS-in-JS (inline styles)
- **Algorithm**: Backtracking solver with early pruning
- **Dictionary**: Enable1 word list (public domain)

## Future Enhancements

- Layout validation mode
- Solvability checker
- Difficulty indicator
- Web Worker for non-blocking solving
- Solution caching

## License

MIT
