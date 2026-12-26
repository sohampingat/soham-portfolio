'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

export default function Waves() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [paused, setPaused] = useState(false);

  const stopped = useRef(false);
  const update = useRef<() => void>(() => {});
  useEffect(() => {
    stopped.current = paused;
    update.current();
  }, [paused]);

  useEffect(() => {
    const el = canvas.current!;
    const ctx = el.getContext('2d');
    if (!ctx) return;
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    const hero = el.parentElement!;
    let w = 0, h = 0, time = 0, frame = 0, last = 0;
    let visible = false, target = 0, offset = 0;
    let ink: CanvasGradient;
    function draw(c: CanvasRenderingContext2D) {
      c.clearRect(0, 0, w, h);
      c.strokeStyle = ink;
      const count = w < 680 ? 22 : 38;
      for (let i = 0; i < count; i++) {
        const a = i / count;
        c.beginPath();
        c.lineWidth = i % 8 === 0 ? 1.45 : 0.8;
        c.globalAlpha = i % 8 === 0 ? .78 : .4;
        for (let x = 0; x <= w + 6; x += 6) {
          const u = x / w;
          const phase = u * 8 + time * .55 + a * 1.7;
          const y = h * (.49 + .17 * Math.sin(phase) + .09 * Math.cos(u * 13 - time * .42 + a * 3)
            + (a - .5) * .25 + offset * Math.cos(u * 6) * .1);
          c.lineTo(x, y);
        }
        c.stroke();
      }
      c.fillStyle = '#b4c9ff';
      for (let i = 1; i < (w < 680 ? 42 : 108); i++) {
        const x = w * ((i * .618034 + time * .003 * (i % 3 + 1)) % 1);
        const y = h * (.1 + .8 * ((i * .43215) % 1)) + Math.sin(i + time * .5) * 14;
        c.globalAlpha = (.42 + .3 * Math.sin(time + i)) * Math.min(1, Math.abs(x / w - .5) * 3);
        c.beginPath();
        c.arc(x, y, i % 7 ? .8 : 1.65, 0, Math.PI * 2);
        c.fill();
      }
      c.globalAlpha = 1;
    }
    function tick(now: number) {
      if (now - last >= 32) {
        time += Math.min(now - last, 64) / 1000;
        last = now;
        offset += (target - offset) * .08;
        draw(ctx!);
      }
      frame = requestAnimationFrame(tick);
    }
    function sync() {
      cancelAnimationFrame(frame);
      const still = stopped.current || reduce.matches;
      root.classList.toggle('motion-off', still);
      hero.classList.toggle('out-of-frame', !visible);
      if (visible && !document.hidden && !still) frame = requestAnimationFrame(tick);
    }
    function resize() {
      w = el.clientWidth;
      h = el.clientHeight;
      const scale = Math.min(devicePixelRatio, 1.5);
      el.width = w * scale;
      el.height = h * scale;
      ctx!.setTransform(scale, 0, 0, scale, 0, 0);
      ink = ctx!.createLinearGradient(0, 0, w, 0);
      ink.addColorStop(0, '#58caff');
      ink.addColorStop(.16, '#6570ff');
      ink.addColorStop(.42, 'rgba(95,100,255,.06)');
      ink.addColorStop(.58, 'rgba(135,75,255,.06)');
      ink.addColorStop(.84, '#a071ff');
      ink.addColorStop(1, '#e198ff');
      draw(ctx!);
    }
    function move(e: PointerEvent) {
      if (e.pointerType === 'mouse') target = (e.clientY / h - .5) * 2 + e.clientX / w - .5;
    }
    const size = new ResizeObserver(resize);
    const view = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; sync(); });
    update.current = sync;
    size.observe(el);
    view.observe(hero);
    hero.addEventListener('pointermove', move);
    reduce.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    sync();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      view.disconnect();
      hero.removeEventListener('pointermove', move);
      reduce.removeEventListener('change', sync);
      document.removeEventListener('visibilitychange', sync);
      root.classList.remove('motion-off');
    };
  }, []);

  return (
    <>
      <canvas ref={canvas} aria-hidden="true" className="absolute inset-0 w-full h-full pointer-events-none" />
      <button type="button" className="motion-switch fixed right-4 bottom-4 z-30 rounded-full border border-zinc-700 bg-zinc-950/90 p-3 text-zinc-300 hover:text-white"
        aria-label={paused ? 'Play animations' : 'Pause animations'} title={paused ? 'Play animations' : 'Pause animations'}
        onClick={() => setPaused(!paused)}>
        {paused ? <Play size={16} /> : <Pause size={16} />}
      </button>
    </>
  );
}
