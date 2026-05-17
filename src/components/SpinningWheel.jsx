import { useRef, useState, useEffect, useCallback } from 'react';
import WinnerModal from './WinnerModal';

const SLICE_COLORS = [
  '#FF9900',
  '#232F3E',
  '#FFB84D',
  '#37475A',
  '#FF7B00',
  '#1A2533',
  '#FFD700',
  '#2C3E50',
];

function drawWheel(ctx, size, participants, rotation) {
  const cx = size / 2;
  const cy = size / 2;
  const radius = size / 2 - 14;

  ctx.clearRect(0, 0, size, size);

  ctx.save();
  ctx.translate(cx, cy);
  ctx.rotate(rotation);
  ctx.translate(-cx, -cy);

  const n = participants.length;
  const sliceAngle = (2 * Math.PI) / n;

  participants.forEach((p, i) => {
    const startAngle = -Math.PI / 2 + i * sliceAngle;
    const endAngle = startAngle + sliceAngle;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, radius, startAngle, endAngle);
    ctx.closePath();
    ctx.fillStyle = SLICE_COLORS[i % SLICE_COLORS.length];
    ctx.fill();

    ctx.strokeStyle = 'rgba(0, 0, 0, 0.3)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    if (n <= 50) {
      const midAngle = startAngle + sliceAngle / 2;
      const textRadius = radius * 0.62;
      const fontSize = Math.max(
        9,
        Math.min(sliceAngle * radius * 0.13, 18)
      );

      ctx.save();
      ctx.translate(
        cx + Math.cos(midAngle) * textRadius,
        cy + Math.sin(midAngle) * textRadius
      );
      ctx.rotate(midAngle + Math.PI / 2);

      ctx.font = `600 ${fontSize}px -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.8)';
      ctx.shadowBlur = 4;
      ctx.fillStyle = '#FFFFFF';

      const displayName =
        p.name.length > 18 ? p.name.slice(0, 16) + '\u2026' : p.name;
      ctx.fillText(displayName, 0, 0);
      ctx.restore();
    }
  });

  ctx.restore();

  const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, 32);
  grad.addColorStop(0, '#37475A');
  grad.addColorStop(1, '#232F3E');

  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, 2 * Math.PI);
  ctx.fillStyle = grad;
  ctx.fill();
  ctx.strokeStyle = '#FF9900';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#FF9900';
  ctx.font = 'bold 12px -apple-system, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;
  ctx.fillText('SPIN', cx, cy);
}

export default function SpinningWheel({ participants }) {
  const canvasRef = useRef(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [winner, setWinner] = useState(null);
  const [showWinner, setShowWinner] = useState(false);
  const angleRef = useRef(0);
  const rafRef = useRef(null);
  const [canvasSize, setCanvasSize] = useState(480);

  const attending = participants.filter((p) => p.attending);

  useEffect(() => {
    function handleResize() {
      const maxSize = Math.min(480, window.innerWidth - 48);
      setCanvasSize(Math.max(260, maxSize));
    }
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = window.devicePixelRatio || 1;
    canvas.width = canvasSize * dpr;
    canvas.height = canvasSize * dpr;
    canvas.style.width = canvasSize + 'px';
    canvas.style.height = canvasSize + 'px';

    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    drawWheel(ctx, canvasSize, attending, angleRef.current);
  }, [canvasSize, attending]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const validWinner =
    winner && attending.some((p) => p.name === winner.name);

  const selectWinnerIndex = useCallback(() => {
    const totalWeight = attending.reduce((s, p) => s + p.weight, 0);
    let r = Math.random() * totalWeight;
    for (let i = 0; i < attending.length; i++) {
      r -= attending[i].weight;
      if (r <= 0) return i;
    }
    return attending.length - 1;
  }, [attending]);

  function handleSpin() {
    if (isSpinning || attending.length < 2) return;

    const winnerIdx = selectWinnerIndex();
    const sliceAngle = (2 * Math.PI) / attending.length;
    const numSpins = 5 + Math.floor(Math.random() * 3);
    const randomOffset = (Math.random() - 0.5) * sliceAngle * 0.6;
    const targetSliceAngle =
      (attending.length - winnerIdx - 0.5) * sliceAngle + randomOffset;
    const totalDelta = numSpins * 2 * Math.PI + targetSliceAngle;

    const startAngle = angleRef.current;
    const endAngle = startAngle + totalDelta;

    setIsSpinning(true);
    setShowWinner(false);
    setWinner(null);

    const canvas = canvasRef.current;
    const dpr = window.devicePixelRatio || 1;
    const ctx = canvas.getContext('2d');

    const startTime = performance.now();
    const duration = 4000 + Math.random() * 1500;

    function animate(time) {
      const elapsed = time - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      const angle = startAngle + (endAngle - startAngle) * eased;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawWheel(ctx, canvasSize, attending, angle);

      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        angleRef.current = angle;
        setIsSpinning(false);
        setWinner(attending[winnerIdx]);
        setShowWinner(true);
      }
    }

    rafRef.current = requestAnimationFrame(animate);
  }

  return (
    <div className="wheel-page">
      <div className="wheel-view">
        <div className="wheel-wrapper">
          <div className="wheel-container">
            <div className="pointer" />
            <canvas ref={canvasRef} className="wheel-canvas" />
          </div>
        </div>

        <div className="wheel-controls">
          <button
            className="spin-button"
            onClick={handleSpin}
            disabled={isSpinning || attending.length < 2}
          >
            {isSpinning
              ? 'Spinning...'
              : attending.length < 2
                ? 'Need at least 2 participants'
                : 'SPIN'}
          </button>
          <p className="wheel-info">
            {attending.length} participant
            {attending.length !== 1 ? 's' : ''} &middot; weight range:{' '}
            {attending.length > 0
              ? Math.min(...attending.map((p) => p.weight)) +
                ' \u2013 ' +
                Math.max(...attending.map((p) => p.weight))
              : '\u2014'}
          </p>
        </div>
      </div>

      {validWinner && showWinner && (
        <WinnerModal
          winner={winner}
          onClose={() => {
            setShowWinner(false);
            setWinner(null);
          }}
        />
      )}
    </div>
  );
}
