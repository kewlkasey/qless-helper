'use client';

import { Grid as GridType, WordPlacement } from '@/lib/types';

interface CrosswordGridProps {
  grid: GridType;
  placements: WordPlacement[];
}

export default function CrosswordGrid({ grid, placements }: CrosswordGridProps) {
  // Find the bounding box of the grid to trim empty space
  let minRow = grid.height;
  let maxRow = 0;
  let minCol = grid.width;
  let maxCol = 0;

  for (let row = 0; row < grid.height; row++) {
    for (let col = 0; col < grid.width; col++) {
      if (grid.cells[row][col]) {
        minRow = Math.min(minRow, row);
        maxRow = Math.max(maxRow, row);
        minCol = Math.min(minCol, col);
        maxCol = Math.max(maxCol, col);
      }
    }
  }

  // Adjust if grid is empty
  if (minRow > maxRow) {
    minRow = 0;
    maxRow = 2;
    minCol = 0;
    maxCol = 2;
  }

  const displayRows = maxRow - minRow + 1;
  const displayCols = maxCol - minCol + 1;

  // Determine which cells are part of which words
  const cellInfo: { [key: string]: { letter: string; words: string[]; isAcross: boolean; isDown: boolean } } = {};
  
  placements.forEach(placement => {
    const { word, start, direction } = placement;
    const adjustedStart = { row: start.row - minRow, col: start.col - minCol };
    
    for (let i = 0; i < word.length; i++) {
      const row = direction === 'down' ? adjustedStart.row + i : adjustedStart.row;
      const col = direction === 'across' ? adjustedStart.col + i : adjustedStart.col;
      const key = `${row}-${col}`;
      
      if (!cellInfo[key]) {
        cellInfo[key] = {
          letter: word[i],
          words: [],
          isAcross: false,
          isDown: false
        };
      }
      cellInfo[key].words.push(word);
      if (direction === 'across') cellInfo[key].isAcross = true;
      if (direction === 'down') cellInfo[key].isDown = true;
    }
  });

  return (
    <div style={{
      display: 'inline-block',
      backgroundColor: 'white',
      padding: '16px',
      borderRadius: '8px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      overflow: 'auto',
      maxWidth: '100%'
    }}>
      <div style={{
        display: 'grid',
        gridTemplateColumns: `repeat(${displayCols}, minmax(32px, 1fr))`,
        gap: '2px',
        minWidth: '200px'
      }}>
        {Array.from({ length: displayRows }, (_, row) =>
          Array.from({ length: displayCols }, (_, col) => {
            const actualRow = row + minRow;
            const actualCol = col + minCol;
            const cell = grid.cells[actualRow]?.[actualCol];
            const key = `${row}-${col}`;
            const info = cellInfo[key];
            
            let bgColor = '#f9f9f9';
            let borderColor = '#ddd';
            
            if (info) {
              // Cells that are part of words get colored
              if (info.isAcross && info.isDown) {
                bgColor = '#fff3cd'; // Yellow for intersections
                borderColor = '#ffc107';
              } else if (info.isAcross) {
                bgColor = '#d1ecf1'; // Light blue for across words
                borderColor = '#0dcaf0';
              } else if (info.isDown) {
                bgColor = '#d4edda'; // Light green for down words
                borderColor = '#198754';
              }
            }
            
            return (
              <div
                key={`${row}-${col}`}
                style={{
                  aspectRatio: '1',
                  minWidth: '32px',
                  minHeight: '32px',
                  backgroundColor: bgColor,
                  border: `2px solid ${borderColor}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '18px',
                  fontWeight: 'bold',
                  color: '#333',
                }}
              >
                {cell || ''}
              </div>
            );
          })
        )}
      </div>
      
      {/* Word list */}
      <div style={{ marginTop: '16px', fontSize: '14px' }}>
        <div style={{ fontWeight: '600', marginBottom: '8px' }}>Words:</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
          {placements.map((placement, idx) => (
            <span
              key={idx}
              style={{
                padding: '4px 8px',
                backgroundColor: placement.direction === 'across' ? '#d1ecf1' : '#d4edda',
                borderRadius: '4px',
                fontWeight: '500'
              }}
            >
              {placement.word} ({placement.direction})
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

