import { useEffect, useRef } from 'react';

// Subtle physical 3D tilt wrapper for desktop fine-pointer devices only.
// Uses requestAnimationFrame + CSS variables so mousemove never triggers React re-renders.
export default function TiltCard({
  as = 'div',
  className = '',
  maxTilt = 4,
  children,
  ...props
}) {
  const ref = useRef(null);
  const frameRef = useRef(null);
  const canTiltRef = useRef(false);

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    canTiltRef.current = finePointer && !reduceMotion;
    return () => {
      if (frameRef.current) cancelAnimationFrame(frameRef.current);
    };
  }, []);

  const handleMove = (event) => {
    if (!canTiltRef.current || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;

    const px = (event.clientX - rect.left) / rect.width;
    const py = (event.clientY - rect.top) / rect.height;
    const rx = (0.5 - py) * (maxTilt * 2);
    const ry = (px - 0.5) * (maxTilt * 2);

    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    frameRef.current = requestAnimationFrame(() => {
      if (!ref.current) return;
      ref.current.style.setProperty('--rx', `${rx.toFixed(2)}deg`);
      ref.current.style.setProperty('--ry', `${ry.toFixed(2)}deg`);
      ref.current.style.setProperty('--sx', `${(px * 100).toFixed(1)}%`);
      ref.current.style.setProperty('--sy', `${(py * 100).toFixed(1)}%`);
      ref.current.classList.add('is-tilting');
    });
  };

  const handleLeave = () => {
    if (!ref.current) return;
    if (frameRef.current) cancelAnimationFrame(frameRef.current);
    ref.current.style.setProperty('--rx', '0deg');
    ref.current.style.setProperty('--ry', '0deg');
    ref.current.classList.remove('is-tilting');
  };

  const Tag = as;
  return (
    <Tag
      ref={ref}
      className={`tilt-surface ${className}`}
      onMouseMove={handleMove}
      onMouseLeave={handleLeave}
      {...props}
    >
      {children}
      <span className="tilt-sheen" aria-hidden="true" />
    </Tag>
  );
}
