import MotionSwitch from './waves';
import { Download, Mail, ArrowDown, ChevronDown } from 'lucide-react';

// The same paths provide the starting coordinates for the scroll animation.
const strokes = [
  'M61 14H21L10 25V41L20 51H50L61 62V79L50 90H9',
  'M83 6V90 M83 51H134 M134 14V97',
  'M171 14H197L211 28V76L197 90H171L157 76V28Z',
  'M228 90L254 14H263L289 90 M237 66H280',
  'M310 90V14L340 57L370 14V90',
  'M425 90V14H466L478 26V46L466 58H426',
  'M502 14H536 M519 14V90 M502 90H536',
  'M559 90V14L612 90V14',
  'M691 14H650L636 28V76L650 90H691V55H665',
  'M709 90L735 14H744L770 90 M718 66H761',
  'M782 14H842 M812 14V90',
];

export default function Hero() {
  return (
    <section id="hero" className="relative flex items-center justify-center overflow-hidden">
      <MotionSwitch />
      <div className="home-content relative flex w-full flex-col items-center text-center px-5">
        <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
          <span className="size-2 rounded-full bg-emerald-400" />
          Available for opportunities
        </div>
        <img
          src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/soham_profile.png`}
          alt="Soham Pingat"
          className="home-photo rounded-full object-cover"
        />
        <h1 className="nameplate">
          <span className="sr-only">Soham Pingat</span>
          <svg aria-hidden="true" viewBox="0 0 852 106" fill="none" className="block w-full">
            <g strokeWidth="13" strokeLinejoin="bevel" strokeLinecap="square">
              {strokes.map((d,i) => (
                <path key={d} data-glyph="" d={d} stroke={i<5 ? '#f6f7ff' : '#b8baff'} />
              ))}
            </g>
            <g stroke="#84f6ff" strokeWidth="2.4">
              <path d="M83 6V38L96 51H121L134 64V97 M184 14V34L176 42V62L184 70V90 M425 73V28L439 14H461 M812 83V30L828 14H842" />
              <path d="M394 76L405 28" strokeWidth="4" />
              {[[83,6],[134,97],[176,42],[184,70],[425,73],[461,14],[812,83],[842,14]].map(([cx,cy])=>(
                <circle key={cx+'-'+cy} cx={cx} cy={cy} r="4" fill="#091027" />
              ))}
            </g>
          </svg>
        </h1>
        <p className="mt-4 text-xl md:text-2xl text-zinc-100 font-medium">Software Developer</p>
        <p className="mt-3 font-mono text-xs md:text-sm text-zinc-400">Backend development · Java · Node.js · Python</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {/* Filled */}
          <a
            href={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/Soham_Pingat_Resume_Updated.pdf`}
            download
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-6 py-3 text-sm font-medium text-white transition-all duration-200 hover:scale-[1.03] hover:bg-indigo-500 active:scale-[0.98]"
          >
            <Download className="h-4 w-4" />
            Download Resume
          </a>

          {/* Outline */}
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 bg-transparent px-6 py-3 text-sm font-medium text-zinc-300 transition-all duration-200 hover:scale-[1.03] hover:border-zinc-500 hover:text-white active:scale-[0.98]"
          >
            <Mail className="h-4 w-4" />
            Contact Me
          </a>

          {/* Ghost */}
          <a
            href="#projects"
            className="inline-flex items-center gap-2 rounded-lg px-6 py-3 text-sm font-medium text-zinc-400 transition-all duration-200 hover:scale-[1.03] hover:text-white active:scale-[0.98]"
          >
            View Projects
            <ArrowDown className="h-4 w-4" />
          </a>
        </div>

        <a href="#about" className="scroll-hint inline-flex items-center gap-2 text-zinc-400 hover:text-white font-mono text-xs">
          <ChevronDown size={15} /> Scroll to explore
        </a>
      </div>
    </section>
  );
}
