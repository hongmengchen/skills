import { useEffect, useRef } from 'react';

// Branch growth adapted from Anthony Fu's antfu.me (MIT). Dots use a dependency-free smooth flow field.
type Branch = { x: number; y: number; angle: number; depth: number };
type Dot = { x: number; y: number; phase: number; opacity: number };

export function AmbientArt({ variant }: { variant: 'dots' | 'branches' }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext('2d');
    if (!canvas || !context) return;

    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let width = 0;
    let height = 0;
    let frameId = 0;
    let resizeTimer = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let segments = 0;
    let disposed = false;
    let branches: Branch[] = [];
    let dots: Dot[] = [];

    function drawDots(time: number) {
      context!.clearRect(0, 0, width, height);
      for (const dot of dots) {
        const angle = Math.sin(dot.x / 200 + time * 0.13)
          + Math.cos(dot.y / 210 - time * 0.11)
          + Math.sin((dot.x + dot.y) / 280 + time * 0.09);
        const drift = 2.5 + Math.sin(time * 0.17 + dot.phase) * 1.5;
        context!.beginPath();
        context!.fillStyle = `rgba(136,136,136,${dot.opacity * (0.7 + Math.abs(Math.cos(angle)) * 0.3)})`;
        context!.arc(dot.x + Math.cos(angle) * drift, dot.y + Math.sin(angle) * drift, 0.8, 0, Math.PI * 2);
        context!.fill();
      }
    }

    function growBranches() {
      const previous = branches;
      branches = [];
      for (const branch of previous) {
        if (segments >= 12000) break;
        if (Math.random() < 0.5) {
          branches.push(branch);
          continue;
        }
        const length = Math.random() * 6;
        const x = branch.x + Math.cos(branch.angle) * length;
        const y = branch.y + Math.sin(branch.angle) * length;
        context!.beginPath();
        context!.moveTo(branch.x, branch.y);
        context!.lineTo(x, y);
        context!.stroke();
        segments++;
        if (x < -50 || x > width + 50 || y < -50 || y > height + 50) continue;
        const depth = branch.depth + 1;
        const rate = depth < 30 ? 0.8 : 0.48;
        for (const direction of [-1, 1]) {
          if (Math.random() < rate && branches.length < 160) {
            branches.push({ x, y, depth, angle: branch.angle + direction * Math.random() * Math.PI / 12 });
          }
        }
      }
    }

    function stop() {
      window.cancelAnimationFrame(frameId);
      frameId = 0;
      lastFrame = 0;
    }

    function frame(now: number) {
      frameId = 0;
      if (disposed || document.hidden || motion.matches) return;
      if (!lastFrame || now - lastFrame >= 1000 / 30) {
        elapsed += lastFrame ? Math.min(now - lastFrame, 100) / 1000 : 1 / 30;
        lastFrame = now;
        if (variant === 'dots') drawDots(elapsed);
        else growBranches();
      }
      if (variant === 'dots' || (branches.length > 0 && segments < 12000)) {
        frameId = window.requestAnimationFrame(frame);
      }
    }

    function resume() {
      if (!disposed && !document.hidden && !motion.matches && !frameId
        && (variant === 'dots' || (branches.length > 0 && segments < 12000))) {
        frameId = window.requestAnimationFrame(frame);
      }
    }

    function reset() {
      stop();
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas!.width = Math.round(width * dpr);
      canvas!.height = Math.round(height * dpr);
      context!.setTransform(dpr, 0, 0, dpr, 0, 0);
      context!.strokeStyle = 'rgba(136,136,136,0.09)';
      context!.lineWidth = 0.8;
      elapsed = 0;
      segments = 0;
      dots = [];
      if (variant === 'dots') {
        for (let x = -7.5; x < width + 15; x += 15) {
          for (let y = -7.5; y < height + 15; y += 15) {
            dots.push({ x, y, phase: Math.random() * Math.PI * 2, opacity: 0.12 + Math.random() * 0.1 });
          }
        }
        drawDots(0);
      } else {
        const middle = () => 0.2 + Math.random() * 0.6;
        branches = [
          { x: middle() * width, y: -5, angle: Math.PI / 2, depth: 0 },
          { x: middle() * width, y: height + 5, angle: -Math.PI / 2, depth: 0 },
          ...(width >= 500 ? [
            { x: -5, y: middle() * height, angle: 0, depth: 0 },
            { x: width + 5, y: middle() * height, angle: Math.PI, depth: 0 },
          ] : []),
        ];
        const initialSteps = motion.matches ? 100 : 8;
        for (let i = 0; i < initialSteps; i++) growBranches();
      }
      resume();
    }

    function onVisibility() {
      if (document.hidden) stop();
      else resume();
    }

    function onResize() {
      stop();
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(reset, 150);
    }

    reset();
    motion.addEventListener('change', reset);
    window.addEventListener('resize', onResize, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      disposed = true;
      stop();
      window.clearTimeout(resizeTimer);
      motion.removeEventListener('change', reset);
      window.removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [variant]);

  const mask = 'radial-gradient(ellipse at 50% 40%, transparent 5%, rgba(0,0,0,.3) 40%, black 85%)';
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="ambient-art"
      style={{
        position: 'fixed',
        inset: 0,
        width: '100%',
        height: '100%',
        zIndex: -1,
        pointerEvents: 'none',
        maskImage: mask,
        WebkitMaskImage: mask,
      }}
    />
  );
}
