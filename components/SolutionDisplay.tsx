'use client';

import { Solution } from '@/lib/types';
import CrosswordGrid from './CrosswordGrid';

interface SolutionDisplayProps {
  solutions: Solution[];
  isLoading?: boolean;
}

export default function SolutionDisplay({ solutions, isLoading }: SolutionDisplayProps) {
  if (isLoading) {
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '40px',
        textAlign: 'center',
        maxWidth: '600px',
        margin: '20px auto',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ fontSize: '18px', color: '#666', marginBottom: '10px' }}>
          Finding solutions...
        </div>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #667eea',
          borderRadius: '50%',
          animation: 'spin 1s linear infinite',
          margin: '0 auto'
        }}></div>
        <style>{`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    );
  }

  if (solutions.length === 0) {
    return (
      <div style={{
        backgroundColor: 'white',
        borderRadius: '12px',
        padding: '40px',
        textAlign: 'center',
        maxWidth: '600px',
        margin: '20px auto',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
      }}>
        <div style={{ fontSize: '18px', color: '#666' }}>
          No solutions found. Try different letters or check if all letters are valid.
        </div>
      </div>
    );
  }

  return (
    <div style={{
      maxWidth: '800px',
      margin: '20px auto',
      padding: '0 10px'
    }}>
      <h2 style={{
        fontSize: '24px',
        fontWeight: '600',
        color: 'white',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        Found {solutions.length} Solution{solutions.length !== 1 ? 's' : ''}
      </h2>
      
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '30px'
      }}>
        {solutions.map((solution, idx) => (
          <div
            key={idx}
            style={{
              backgroundColor: 'white',
              borderRadius: '12px',
              padding: '24px',
              boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
            }}
          >
            <h3 style={{
              fontSize: '20px',
              fontWeight: '600',
              marginBottom: '16px',
              color: '#333'
            }}>
              Solution {idx + 1}
            </h3>
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'flex-start',
              flexWrap: 'wrap',
              gap: '20px'
            }}>
              <CrosswordGrid grid={solution.grid} placements={solution.placements} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

