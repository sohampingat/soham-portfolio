'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { Briefcase, GraduationCap, FileText, Award } from 'lucide-react';

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const fadeUpVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

const scaleInVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: 0.5, ease: [0.25, 0.4, 0.25, 1] as const },
  },
};

const stats = [
  {
    value: '6',
    label: 'Months at IDeaS',
    icon: Briefcase,
  },
  {
    value: '8.33',
    label: 'CGPA',
    icon: GraduationCap,
  },
  {
    value: '2026',
    label: 'B.Tech · VIT Pune',
    icon: FileText,
  },
  {
    value: '2',
    label: 'Patent applications',
    icon: Award,
  },
];

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const isInView = useInView(sectionRef, { once: true, margin: '-100px' });

  return (
    <section
      id="about"
      ref={sectionRef}
      className="relative bg-zinc-950 py-24 md:py-32"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* ── Section header ── */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={isInView ? 'visible' : 'hidden'}
        >
          <motion.p
            variants={fadeUpVariants}
            className="text-sm font-medium uppercase tracking-[0.2em] text-indigo-400"
          >
            About
          </motion.p>

          <motion.h2
            variants={fadeUpVariants}
            className="mt-4 text-3xl font-bold text-white md:text-4xl"
          >
            From expense APIs to virtual interviews
          </motion.h2>
        </motion.div>

        {/* ── Two-column layout ── */}
        <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-2">
          {/* Left — narrative paragraphs */}
          <motion.div
            className="space-y-6"
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            <motion.p
              variants={fadeUpVariants}
              className="leading-relaxed text-zinc-400"
            >
              I graduated from Vishwakarma Institute of Technology, Pune, with a B.Tech in Information Technology (2022–2026). I build backend services with Node.js, Express and Flask.
            </motion.p>

            <motion.p
              variants={fadeUpVariants}
              className="leading-relaxed text-zinc-400"
            >
              At IDeaS, I wrote Java tests for web interfaces and APIs. I followed requests through the backend to check what landed in MongoDB and Amazon S3.
            </motion.p>

            <motion.p
              variants={fadeUpVariants}
              className="leading-relaxed text-zinc-400"
            >
              At VIT, my team built a VR interview prototype that adapts its questions to a candidate’s responses. I’m a co-inventor on the South African patent application for that work.
            </motion.p>
          </motion.div>

          {/* Right — stats cards */}
          <motion.div
            className="grid grid-cols-2 gap-4"
            variants={containerVariants}
            initial="hidden"
            animate={isInView ? 'visible' : 'hidden'}
          >
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <motion.div
                  key={stat.label}
                  variants={scaleInVariants}
                  className="group rounded-xl border border-zinc-800 bg-zinc-900/50 p-6 transition-colors duration-200 hover:border-zinc-700"
                >
                  <Icon className="mb-4 h-5 w-5 text-indigo-400" />
                  <p className="text-3xl font-bold text-white">{stat.value}</p>
                  <p className="mt-1 text-sm text-zinc-400">{stat.label}</p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
