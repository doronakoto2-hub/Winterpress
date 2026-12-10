import { useEffect, useRef } from 'react';
import { AnimationEffectId, AnimationIntensity } from '../types/card';

interface FestiveCanvasProps {
  effect: AnimationEffectId;
  intensity: AnimationIntensity;
  paused?: boolean;
  isDarkSurface?: boolean;
  className?: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
  spin: number;
  hue: string;
}

export function FestiveCanvas({
  effect,
  intensity,
  paused = false,
  isDarkSurface = true,
  className = '',
}: FestiveCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (effect === 'none') {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      return;
    }

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = canvas.clientWidth || 480;
    let height = canvas.clientHeight || 640;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      if (!canvas) return;
      width = canvas.clientWidth || 480;
      height = canvas.clientHeight || 640;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const observer = new ResizeObserver(() => {
      resize();
    });
    observer.observe(canvas);

    const countMultiplier = intensity === 'lively' ? 1.85 : 1;
    const baseCount =
      effect === 'snowfall'
        ? 52
        : effect === 'starlight'
          ? 42
          : effect === 'embers'
            ? 38
            : 28;
    const count = Math.round(baseCount * countMultiplier);

    const createParticle = (initial = false): Particle => {
      if (effect === 'snowfall') {
        const size = 1.4 + Math.random() * 3.1;
        return {
          x: Math.random() * width,
          y: initial ? Math.random() * height : -10,
          vx: (Math.random() - 0.5) * 0.45,
          vy: 0.45 + size * 0.28 + Math.random() * 0.35,
          size,
          alpha: isDarkSurface ? 0.45 + Math.random() * 0.45 : 0.35 + Math.random() * 0.4,
          phase: Math.random() * Math.PI * 2,
          spin: (Math.random() - 0.5) * 0.02,
          hue: isDarkSurface ? '255, 255, 255' : '215, 224, 232',
        };
      }

      if (effect === 'embers') {
        const size = 1.3 + Math.random() * 2.6;
        return {
          x: Math.random() * width,
          y: initial ? Math.random() * height : height + 10,
          vx: (Math.random() - 0.5) * 0.55,
          vy: -(0.5 + Math.random() * 0.9),
          size,
          alpha: 0.35 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          spin: 0.02,
          hue: Math.random() > 0.35 ? '245, 184, 81' : '226, 109, 60',
        };
      }

      // Starlight or Aurora dust
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.16,
        vy: -0.1 - Math.random() * 0.18,
        size: 1.2 + Math.random() * 2.5,
        alpha: 0.25 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        spin: 0.015 + Math.random() * 0.025,
        hue:
          effect === 'aurora'
            ? Math.random() > 0.5
              ? '145, 230, 198'
              : '214, 192, 128'
            : isDarkSurface
              ? '242, 209, 132'
              : '182, 141, 64',
      };
    };

    const particles: Particle[] = Array.from({ length: count }, () => createParticle(true));
    let frameId = 0;
    let t = 0;

    const drawAuroraBands = (time: number) => {
      const ribbonCount = intensity === 'lively' ? 3 : 2;
      for (let i = 0; i < ribbonCount; i++) {
        const yBase = height * (0.18 + i * 0.16);
        const grad = ctx.createLinearGradient(0, yBase - 65, width, yBase + 65);
        if (i % 2 === 0) {
          grad.addColorStop(0, 'rgba(64, 178, 140, 0)');
          grad.addColorStop(0.45, 'rgba(92, 206, 168, 0.16)');
          grad.addColorStop(0.75, 'rgba(216, 185, 114, 0.12)');
          grad.addColorStop(1, 'rgba(64, 178, 140, 0)');
        } else {
          grad.addColorStop(0, 'rgba(120, 165, 224, 0)');
          grad.addColorStop(0.5, 'rgba(125, 196, 194, 0.14)');
          grad.addColorStop(1, 'rgba(120, 165, 224, 0)');
        }

        ctx.save();
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(0, yBase);
        for (let x = 0; x <= width; x += 24) {
          const wave =
            Math.sin(x * 0.01 + time * 0.7 + i * 1.4) * 20 +
            Math.cos(x * 0.02 - time * 0.4) * 10;
          ctx.lineTo(x, yBase + wave);
        }
        ctx.lineTo(width, yBase + 95);
        ctx.lineTo(0, yBase + 95);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    };

    const drawStar = (x: number, y: number, r: number, alpha: number, rgb: string) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
      ctx.beginPath();
      // Crisp 4-point diamond star
      ctx.moveTo(0, -r * 2.1);
      ctx.quadraticCurveTo(r * 0.25, -r * 0.25, r * 2.1, 0);
      ctx.quadraticCurveTo(r * 0.25, r * 0.25, 0, r * 2.1);
      ctx.quadraticCurveTo(-r * 0.25, r * 0.25, -r * 2.1, 0);
      ctx.quadraticCurveTo(-r * 0.25, -r * 0.25, 0, -r * 2.1);
      ctx.fill();
      ctx.restore();
    };

    const renderFrame = (advance: boolean) => {
      ctx.clearRect(0, 0, width, height);

      if (effect === 'aurora') {
        drawAuroraBands(t);
      }

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (advance) {
          p.phase += 0.024;
          p.x += p.vx + Math.sin(p.phase) * (effect === 'snowfall' ? 0.35 : 0.18);
          p.y += p.vy;

          if (effect === 'snowfall' && p.y > height + 12) {
            particles[i] = createParticle(false);
          } else if (effect === 'embers' && p.y < -12) {
            particles[i] = createParticle(false);
          } else if (
            (effect === 'starlight' || effect === 'aurora') &&
            (p.y < -12 || p.x < -12 || p.x > width + 12)
          ) {
            p.x = Math.random() * width;
            p.y = height + 8;
          }
        }

        if (effect === 'starlight') {
          const twinkle = 0.35 + 0.65 * Math.abs(Math.sin(p.phase * 1.4));
          drawStar(p.x, p.y, p.size * 0.9, p.alpha * twinkle, p.hue);
        } else if (effect === 'embers') {
          const pulse = 0.55 + 0.45 * Math.sin(p.phase * 2);
          const radial = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 3.2);
          radial.addColorStop(0, `rgba(${p.hue}, ${p.alpha * pulse})`);
          radial.addColorStop(1, `rgba(${p.hue}, 0)`);
          ctx.fillStyle = radial;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 3.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          // Snowfall or aurora shimmer flakes
          const alpha =
            effect === 'aurora'
              ? p.alpha * (0.4 + 0.6 * Math.abs(Math.sin(p.phase)))
              : p.alpha;
          ctx.fillStyle = `rgba(${p.hue}, ${alpha})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      if (advance && !paused && !prefersReducedMotion) {
        t += 0.016;
        frameId = requestAnimationFrame(() => renderFrame(true));
      }
    };

    renderFrame(!paused && !prefersReducedMotion);

    return () => {
      cancelAnimationFrame(frameId);
      observer.disconnect();
    };
  }, [effect, intensity, paused, isDarkSurface]);

  if (effect === 'none') return null;

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none select-none ${className}`}
    />
  );
}
