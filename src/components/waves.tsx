'use client';

import { useEffect, useRef, useState } from 'react';
import { Pause, Play } from 'lucide-react';

function CursorHalo({ paused }: { paused: boolean }) {
  const holder = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!holder.current || paused) return;
    const layer = holder.current;
    const allowed = matchMedia('(any-hover: hover) and (any-pointer: fine) and (prefers-reduced-motion: no-preference)');
    const ring = layer.querySelector('svg')!;
    const pulse = layer.querySelector('span')!;
    let x = 0, y = 0, tx = 0, ty = 0;
    let frame = 0, last = 0, idle = 0, visible = false;

    function hide() {
      visible = false;
      cancelAnimationFrame(frame);
      frame = 0;
      clearTimeout(idle);
      layer.style.opacity = '0';
      pulse.getAnimations().forEach(animation => animation.cancel());
    }

    function paint(now: number) {
      const follow = 1 - Math.exp(-Math.min(64, now - last) / 44);
      last = now;
      x += (tx - x) * follow;
      y += (ty - y) * follow;
      const distance = Math.hypot(tx - x, ty - y);
      layer.style.transform = 'translate3d(' + (x - 32) + 'px,' + (y - 32) + 'px,0)';
      ring.style.rotate = Math.min(42, distance * .8) + 'deg';
      frame = distance > .15 ? requestAnimationFrame(paint) : 0;
    }

    function move(event: PointerEvent) {
      if (event.pointerType !== 'mouse' || !allowed.matches) {
        if (visible) hide();
        return;
      }
      tx = event.clientX;
      ty = event.clientY;
      const over = event.target instanceof Element && event.target.closest('a,button,[role="button"],summary');
      ring.style.transform = over ? 'scale(1.28) rotate(45deg)' : 'scale(.88)';
      ring.style.color = over ? '#66f5ff' : '#aba6ff';
      if (!visible) {
        visible = true;
        x = tx;
        y = ty;
        last = performance.now();
        layer.style.opacity = '1';
      }
      if (!frame) frame = requestAnimationFrame(paint);
      clearTimeout(idle);
      idle = window.setTimeout(hide, 1400);
    }

    function tap(event: PointerEvent) {
      if (event.button !== 0 || event.pointerType !== 'mouse' || !allowed.matches) return;
      move(event);
      x = tx;
      y = ty;
      pulse.getAnimations().forEach(animation => animation.cancel());
      pulse.animate([
        { transform: 'scale(.35)', opacity: .95 },
        { transform: 'scale(2)', opacity: 0 }
      ], { duration: 430, easing: 'cubic-bezier(.16,.72,.33,1)' });
    }

    allowed.addEventListener('change', hide);
    window.addEventListener('pointermove', move, { passive: true });
    window.addEventListener('pointerdown', tap, { passive: true });
    window.addEventListener('blur', hide);
    window.addEventListener('scroll', hide, { passive: true });
    document.documentElement.addEventListener('pointerleave', hide);
    document.addEventListener('visibilitychange', hide);
    return () => {
      hide();
      allowed.removeEventListener('change', hide);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerdown', tap);
      window.removeEventListener('blur', hide);
      window.removeEventListener('scroll', hide);
      document.documentElement.removeEventListener('pointerleave', hide);
      document.removeEventListener('visibilitychange', hide);
    };
  }, [paused]);

  return (
    <div ref={holder} aria-hidden="true" className="cursor-halo"
      style={{ position: 'fixed', top: 0, left: 0, width: 64, height: 64, pointerEvents: 'none',
        zIndex: 100, opacity: 0, transition: 'opacity 180ms ease' }}>
      <svg viewBox="0 0 64 64" width="64" height="64" fill="none"
        style={{ transition: 'transform 260ms cubic-bezier(.2,.8,.2,1), color 180ms', filter: 'drop-shadow(0 0 4px #65baff85)' }}>
        <circle cx="32" cy="32" r="17" stroke="currentColor" strokeOpacity=".27" />
        {[0, 90, 180, 270].map(angle => (
          <g key={angle} transform={'rotate(' + angle + ' 32 32)'}>
            <path d="M25 16.5 A17 17 0 0 1 39 16.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="32" cy="12" r="1.2" fill="#80f4ff" />
          </g>
        ))}
      </svg>
      <span style={{ position: 'absolute', inset: 16, borderRadius: '50%', border: '1px solid #83faff', opacity: 0 }} />
    </div>
  );
}

export default function MotionSwitch() {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const root = document.documentElement;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    function sync() { root.classList.toggle('motion-off', paused || reduce.matches); }
    sync();
    reduce.addEventListener('change', sync);
    return () => {
      reduce.removeEventListener('change', sync);
      root.classList.remove('motion-off');
    };
  }, [paused]);
  return (
    <>
    <CursorHalo paused={paused} />
    <button type="button" className="motion-switch fixed right-4 bottom-4 z-30 rounded-full border border-zinc-700 bg-zinc-950/90 p-3 text-zinc-300 hover:text-white"
      aria-label={paused ? 'Play animations' : 'Pause animations'} title={paused ? 'Play animations' : 'Pause animations'}
      onClick={() => setPaused(!paused)}>
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>
    </>
  );
}
