'use client';

import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';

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
    <button type="button" className="motion-switch fixed right-4 bottom-4 z-30 rounded-full border border-zinc-700 bg-zinc-950/90 p-3 text-zinc-300 hover:text-white"
      aria-label={paused ? 'Play animations' : 'Pause animations'} title={paused ? 'Play animations' : 'Pause animations'}
      onClick={() => setPaused(!paused)}>
      {paused ? <Play size={16} /> : <Pause size={16} />}
    </button>
  );
}
