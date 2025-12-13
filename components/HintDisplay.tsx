'use client';

interface HintDisplayProps {
  hints: string[];
  isLoading?: boolean;
}

export default function HintDisplay({ hints, isLoading }: HintDisplayProps) {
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
          Finding hints...
        </div>
        <div style={{ fontSize: '14px', color: '#999', marginTop: '10px' }}>
          Searching dictionary...
        </div>
        <div style={{
          width: '40px',
          height: '40px',
          border: '4px solid #f3f3f3',
          borderTop: '4px solid #ff9800',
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

  if (hints.length === 0) {
    return null;
  }

  return (
    <div style={{
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      maxWidth: '600px',
      margin: '20px auto',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
    }}>
      <h2 style={{
        fontSize: '22px',
        fontWeight: '600',
        marginBottom: '16px',
        color: '#333',
        textAlign: 'center'
      }}>
        💡 Suggested Starting Words
      </h2>
      <p style={{
        fontSize: '14px',
        color: '#666',
        marginBottom: '20px',
        textAlign: 'center'
      }}>
        Try these words to get started. They prioritize using harder letters!
      </p>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '12px'
      }}>
        {hints.map((word, idx) => (
          <div
            key={idx}
            style={{
              padding: '16px',
              backgroundColor: '#fff3cd',
              borderRadius: '8px',
              border: '2px solid #ffc107',
              fontSize: '20px',
              fontWeight: 'bold',
              textAlign: 'center',
              color: '#856404',
              letterSpacing: '2px'
            }}
          >
            {word}
          </div>
        ))}
      </div>
    </div>
  );
}

