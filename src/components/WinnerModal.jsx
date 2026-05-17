import { useEffect, useState } from 'react';

const CONFETTI_COLORS = ['#FF9900', '#FFB84D', '#FF7B00', '#FFFFFF', '#FFD700'];

function generateConfetti() {
  return Array.from({ length: 50 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 2,
    duration: 2 + Math.random() * 2,
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
    size: 6 + Math.random() * 8,
    round: Math.random() > 0.5,
  }));
}

export default function WinnerModal({ winner, onClose }) {
  const [confetti] = useState(generateConfetti);

  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  return (
    <>
      <div className="confetti-container" aria-hidden="true">
        {confetti.map((c) => (
          <div
            key={c.id}
            className="confetti-piece"
            style={{
              left: `${c.left}%`,
              width: c.size + 'px',
              height: c.size + 'px',
              borderRadius: c.round ? '50%' : '2px',
              background: c.color,
              animationDelay: `${c.delay}s`,
              animationDuration: `${c.duration}s`,
            }}
          />
        ))}
      </div>

      <div className="modal-overlay" onClick={onClose}>
        <div className="modal-content" onClick={(e) => e.stopPropagation()}>
          <p className="modal-title">And the winner is...</p>
          <h2 className="modal-winner-name">{winner.name}</h2>
          <button className="modal-close-btn" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </>
  );
}
