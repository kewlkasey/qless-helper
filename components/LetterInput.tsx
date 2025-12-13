'use client';

import { useState } from 'react';

interface LetterInputProps {
  onLettersChange: (letters: string[]) => void;
}

export default function LetterInput({ onLettersChange }: LetterInputProps) {
  const [letters, setLetters] = useState<string[]>(Array(13).fill(''));

  const handleChange = (index: number, value: string) => {
    const newLetters = [...letters];
    // Only allow single uppercase letter
    const upperValue = value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 1);
    newLetters[index] = upperValue;
    setLetters(newLetters);
    onLettersChange(newLetters);
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    // Auto-advance to next input on letter entry
    if (e.key.match(/[a-zA-Z]/) && index < 12) {
      setTimeout(() => {
        const nextInput = document.getElementById(`letter-${index + 1}`);
        nextInput?.focus();
      }, 10);
    }
    // Allow backspace to go to previous input
    if (e.key === 'Backspace' && !letters[index] && index > 0) {
      const prevInput = document.getElementById(`letter-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleClear = () => {
    const empty = Array(13).fill('');
    setLetters(empty);
    onLettersChange(empty);
  };

  const allFilled = letters.every(l => l.length === 1);

  return (
    <div style={{ 
      backgroundColor: 'white', 
      borderRadius: '12px', 
      padding: '24px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxWidth: '600px',
      margin: '0 auto'
    }}>
      <h2 style={{ 
        fontSize: '20px', 
        fontWeight: '600', 
        marginBottom: '20px',
        color: '#333',
        textAlign: 'center'
      }}>
        Your 13 Dice Letters
      </h2>
      
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(7, 1fr)',
        gap: '10px',
        marginBottom: '20px'
      }}>
        {letters.map((letter, index) => (
          <input
            key={index}
            id={`letter-${index}`}
            type="text"
            value={letter}
            onChange={(e) => handleChange(index, e.target.value)}
            onKeyDown={(e) => handleKeyDown(index, e)}
            maxLength={1}
            style={{
              width: '100%',
              aspectRatio: '1',
              minWidth: '44px',
              fontSize: '24px',
              fontWeight: 'bold',
              textAlign: 'center',
              border: '2px solid #e0e0e0',
              borderRadius: '8px',
              textTransform: 'uppercase',
              outline: 'none',
              transition: 'all 0.2s',
            }}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = letter ? '#4caf50' : '#e0e0e0';
              e.target.style.boxShadow = 'none';
            }}
          />
        ))}
      </div>

      <button
        onClick={handleClear}
        style={{
          width: '100%',
          padding: '12px',
          backgroundColor: '#f5f5f5',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '500',
          color: '#666',
          cursor: 'pointer',
          transition: 'background-color 0.2s',
        }}
        onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#eeeeee'}
        onMouseOut={(e) => e.currentTarget.style.backgroundColor = '#f5f5f5'}
      >
        Clear
      </button>
    </div>
  );
}

