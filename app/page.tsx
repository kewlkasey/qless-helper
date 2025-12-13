'use client';

import { useState, useEffect } from 'react';
import LetterInput from '@/components/LetterInput';
import SolutionDisplay from '@/components/SolutionDisplay';
import HintDisplay from '@/components/HintDisplay';
import { Solution } from '@/lib/types';
import { loadDictionary, getWordSet, loadHintDictionary } from '@/lib/dictionary';
import { solveCrossword, generateHints } from '@/lib/solver';

// Version number - increment this when making changes
const VERSION = '1.3.1';

export default function Home() {
  const [letters, setLetters] = useState<string[]>(Array(13).fill(''));
  const [solutions, setSolutions] = useState<Solution[]>([]);
  const [hints, setHints] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [operation, setOperation] = useState<'solving' | 'hinting' | null>(null);
  const [dictionaryLoaded, setDictionaryLoaded] = useState(false);

  // Load dictionaries on mount
  useEffect(() => {
    Promise.all([
      loadDictionary(),
      loadHintDictionary() // Pre-load hint dictionary
    ]).then(() => {
      setDictionaryLoaded(true);
    });
  }, []);

  const handleFindSolutions = async () => {
    const validLetters = letters.filter(l => l.length === 1);
    if (validLetters.length !== 13) {
      alert('Please enter all 13 letters');
      return;
    }

    if (!dictionaryLoaded || !getWordSet()) {
      alert('Dictionary is still loading, please wait...');
      return;
    }

    setIsLoading(true);
    setOperation('solving');
    setSolutions([]);
    setHints([]); // Clear hints when finding solutions

    // Use setTimeout to allow UI to update
    setTimeout(() => {
      try {
        const foundSolutions = solveCrossword(validLetters, 3, 8000);
        setSolutions(foundSolutions);
      } catch (error) {
        console.error('Error solving:', error);
        alert('An error occurred while solving. Please try again.');
      } finally {
        setIsLoading(false);
        setOperation(null);
      }
    }, 100);
  };

  const handleGetHint = async () => {
    const validLetters = letters.filter(l => l.length === 1);
    if (validLetters.length !== 13) {
      alert('Please enter all 13 letters');
      return;
    }

    if (!dictionaryLoaded || !getWordSet()) {
      alert('Dictionary is still loading, please wait...');
      return;
    }

    setIsLoading(true);
    setOperation('hinting');
    setSolutions([]);
    setHints([]);

    // Use setTimeout to allow UI to update
    setTimeout(async () => {
      try {
        const hintWords = await generateHints(validLetters);
        setHints(hintWords);
      } catch (error) {
        console.error('Error getting hint:', error);
        alert('An error occurred. Please try again.');
      } finally {
        setIsLoading(false);
        setOperation(null);
      }
    }, 100);
  };

  const allLettersFilled = letters.every(l => l.length === 1);

  return (
    <main style={{
      minHeight: '100vh',
      padding: '20px 0',
    }}>
      <div style={{
        textAlign: 'center',
        marginBottom: '30px',
        color: 'white'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          marginBottom: '10px',
          textShadow: '2px 2px 4px rgba(0,0,0,0.2)'
        }}>
          🎲 Dice Crossword Solver
        </h1>
        <p style={{
          fontSize: '18px',
          opacity: 0.9
        }}>
          Enter your 13 dice letters and find solutions!
        </p>
      </div>

      <LetterInput onLettersChange={setLetters} />

      <div style={{
        maxWidth: '600px',
        margin: '20px auto',
        display: 'flex',
        gap: '12px',
        justifyContent: 'center',
        flexWrap: 'wrap'
      }}>
        <button
          onClick={handleFindSolutions}
          disabled={!allLettersFilled || isLoading || !dictionaryLoaded}
          style={{
            flex: '1',
            minWidth: '150px',
            padding: '14px 24px',
            fontSize: '16px',
            fontWeight: '600',
            color: 'white',
            backgroundColor: allLettersFilled && !isLoading && dictionaryLoaded ? '#667eea' : '#ccc',
            border: 'none',
            borderRadius: '8px',
            cursor: allLettersFilled && !isLoading && dictionaryLoaded ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
          onMouseOver={(e) => {
            if (allLettersFilled && !isLoading && dictionaryLoaded) {
              e.currentTarget.style.backgroundColor = '#5568d3';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseOut={(e) => {
            if (allLettersFilled && !isLoading && dictionaryLoaded) {
              e.currentTarget.style.backgroundColor = '#667eea';
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
        >
          🔍 Find Solutions
        </button>

        <button
          onClick={handleGetHint}
          disabled={!allLettersFilled || isLoading || !dictionaryLoaded}
          style={{
            flex: '1',
            minWidth: '150px',
            padding: '14px 24px',
            fontSize: '16px',
            fontWeight: '600',
            color: 'white',
            backgroundColor: allLettersFilled && !isLoading && dictionaryLoaded ? '#ff9800' : '#ccc',
            border: 'none',
            borderRadius: '8px',
            cursor: allLettersFilled && !isLoading && dictionaryLoaded ? 'pointer' : 'not-allowed',
            transition: 'all 0.2s',
            boxShadow: '0 2px 4px rgba(0,0,0,0.2)'
          }}
          onMouseOver={(e) => {
            if (allLettersFilled && !isLoading && dictionaryLoaded) {
              e.currentTarget.style.backgroundColor = '#e68900';
              e.currentTarget.style.transform = 'translateY(-1px)';
            }
          }}
          onMouseOut={(e) => {
            if (allLettersFilled && !isLoading && dictionaryLoaded) {
              e.currentTarget.style.backgroundColor = '#ff9800';
              e.currentTarget.style.transform = 'translateY(0)';
            }
          }}
        >
          💡 Get Hint
        </button>
      </div>

      {!dictionaryLoaded && (
        <div style={{
          textAlign: 'center',
          color: 'white',
          marginTop: '20px',
          fontSize: '14px'
        }}>
          Loading dictionary...
        </div>
      )}

      <SolutionDisplay solutions={solutions} isLoading={isLoading && operation === 'solving'} />
      
      <HintDisplay hints={hints} isLoading={isLoading && operation === 'hinting'} />

      <div style={{
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '12px',
        padding: '24px',
        maxWidth: '600px',
        margin: '40px auto 20px',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <h3 style={{
          fontSize: '18px',
          fontWeight: '600',
          marginBottom: '12px',
          color: '#333'
        }}>
          How to use:
        </h3>
        <ul style={{
          listStyle: 'none',
          padding: 0,
          color: '#666',
          lineHeight: '1.8'
        }}>
          <li style={{ marginBottom: '8px' }}>✓ Enter the 13 letters from your dice roll</li>
          <li style={{ marginBottom: '8px' }}>✓ Click "Find Solutions" to see possible word combinations</li>
          <li style={{ marginBottom: '8px' }}>✓ Click "Get Hint" for 3-5 suggested starting words</li>
          <li>✓ All words must be 3+ letters and use letters from your roll</li>
        </ul>
      </div>

      <div style={{
        textAlign: 'center',
        marginTop: '30px',
        marginBottom: '20px',
        color: 'rgba(255, 255, 255, 0.7)',
        fontSize: '12px'
      }}>
        Version {VERSION}
      </div>
    </main>
  );
}

