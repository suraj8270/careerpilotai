import { useEffect, useRef } from 'react';

export default function CursorOrb({ initialYRatio = 0.35 }) {
  const orbRef = useRef(null);

  useEffect(() => {
    const orb = orbRef.current;
    if (!orb) return;

    const prefersReducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia?.('(pointer: fine)').matches;

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * initialYRatio;
    let currentX = targetX;
    let currentY = targetY;
    let rafId = null;

    orb.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;

    if (prefersReducedMotion || !finePointer) return;

    const animate = () => {
      const dx = targetX - currentX;
      const dy = targetY - currentY;
      currentX += dx * 0.16;
      currentY += dy * 0.16;
      orb.style.transform = `translate3d(${currentX - 240}px, ${currentY - 240}px, 0)`;

      if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
        rafId = requestAnimationFrame(animate);
      } else {
        rafId = null;
      }
    };

    const onMove = (e) => {
      targetX = e.clientX;
      targetY = e.clientY;
      if (rafId === null) {
        rafId = requestAnimationFrame(animate);
      }
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      if (rafId !== null) cancelAnimationFrame(rafId);
    };
  }, [initialYRatio]);

  return <div ref={orbRef} className="cursor-orb" />;
}
