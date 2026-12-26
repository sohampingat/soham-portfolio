'use client';

import { useRef } from 'react';
import { motion, useInView } from 'framer-motion';
import { MapPin, Calendar, Briefcase } from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */

const companyInfo = {
  name: 'IDeaS (A SAS Company)',
  role: 'Associate Testing Engineer Intern',
  duration: 'January 2026 — June 2026',
  location: 'Pune, Maharashtra',
  techStack: ['Java', 'Selenium', 'Rest Assured', 'TestNG', 'Cucumber'],
};

interface Achievement {
  title: string;
  description: string;
  tags: string[];
}

const achievements: Achievement[] = [
  { title: 'UI and API automation', description: 'I wrote data-driven Java tests for web interfaces and REST APIs using Selenium, REST Assured, TestNG and Cucumber.', tags: ['Java', 'Selenium', 'REST Assured'] },
  { title: 'Backend integration', description: 'I checked API responses against their schemas and verified the records stored in MongoDB.', tags: ['MongoDB', 'OpenAPI', 'Postman'] },
  { title: 'Storage and monitoring', description: 'I verified that API payloads reached Amazon S3 and used Datadog to monitor application behavior.', tags: ['AWS S3', 'Datadog'] },
  { title: 'Team workflow', description: 'I worked with the team in Agile sprints, tracked issues in Jira and documented test results in Confluence.', tags: ['Git', 'Bitbucket', 'Jira', 'Confluence'] },
];

/* ------------------------------------------------------------------ */
/*  Sub-components                                                     */
/* ------------------------------------------------------------------ */

function TechBadge({ label }: { label: string }) {
  return (
    <span className="inline-block bg-zinc-800 text-zinc-300 px-3 py-1 rounded-full text-xs select-none">
      {label}
    </span>
  );
}

function CompanyCard() {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] as const }}
      className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-8 mb-12"
    >
      <div className="flex items-center gap-3 mb-1">
        <Briefcase className="w-5 h-5 text-indigo-400 shrink-0" />
        <h3 className="text-xl font-semibold text-white">{companyInfo.name}</h3>
      </div>

      <p className="text-indigo-400 mt-1 ml-8">{companyInfo.role}</p>

      <div className="flex flex-wrap gap-x-6 gap-y-1 mt-3 ml-8 text-sm text-zinc-500">
        <span className="flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {companyInfo.duration}
        </span>
        <span className="flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5" />
          {companyInfo.location}
        </span>
      </div>

      <div className="flex flex-wrap gap-2 mt-5 ml-8">
        {companyInfo.techStack.map((tech) => (
          <TechBadge key={tech} label={tech} />
        ))}
      </div>
    </motion.div>
  );
}

function AchievementCard({
  item,
  index,
}: {
  item: Achievement;
  index: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-40px' });

  return (
    <div ref={ref} className="relative pl-10 pb-10 last:pb-0">
      {/* timeline connector line */}
      {index < achievements.length - 1 && (
        <span
          aria-hidden
          className="absolute left-[5px] top-4 bottom-0 w-px bg-indigo-500/20"
        />
      )}

      {/* timeline dot */}
      <motion.span
        aria-hidden
        initial={{ scale: 0 }}
        animate={inView ? { scale: 1 } : {}}
        transition={{
          delay: 0.1,
          duration: 0.35,
          ease: [0.22, 1, 0.36, 1] as const,
        }}
        className="absolute left-0 top-[7px] w-3 h-3 rounded-full bg-indigo-500 ring-4 ring-zinc-950"
      />

      {/* card */}
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={inView ? { opacity: 1, x: 0 } : {}}
        transition={{
          delay: index * 0.08,
          duration: 0.5,
          ease: [0.22, 1, 0.36, 1] as const,
        }}
        className="bg-zinc-900/30 border border-zinc-800/50 rounded-xl p-6 transition-colors hover:border-zinc-700"
      >
        <h4 className="text-white font-medium">{item.title}</h4>
        <p className="text-zinc-400 text-sm leading-relaxed mt-2">
          {item.description}
        </p>
        <div className="flex flex-wrap gap-2 mt-4">
          {item.tags.map((tag) => (
            <TechBadge key={tag} label={tag} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main section                                                       */
/* ------------------------------------------------------------------ */

export default function Experience() {
  const headerRef = useRef<HTMLDivElement>(null);
  const headerInView = useInView(headerRef, { once: true, margin: '-60px' });

  return (
    <section id="experience" className="py-24 md:py-32">
      <div className="max-w-6xl mx-auto px-6">
        {/* ---- Section header ---- */}
        <motion.div
          ref={headerRef}
          initial={{ opacity: 0, y: 20 }}
          animate={headerInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] as const }}
          className="mb-16"
        >
          <span className="text-indigo-400 uppercase tracking-[0.2em] text-sm font-medium">
            Experience
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-3">
            Internship at IDeaS
          </h2>
        </motion.div>

        {/* ---- Company card ---- */}
        <CompanyCard />

        {/* ---- Achievement timeline ---- */}
        <div className="relative ml-2">
          {achievements.map((item, i) => (
            <AchievementCard key={item.title} item={item} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
