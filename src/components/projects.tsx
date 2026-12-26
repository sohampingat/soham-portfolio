'use client';

import { motion } from 'framer-motion';
import { Users, Lock, Wallet, Server, ExternalLink } from 'lucide-react';
import { type LucideIcon } from 'lucide-react';

interface Project {
  title: string;
  link?: string;
  description: string;
  tech: string[];
  icon: LucideIcon;
  gradient: string;
  iconColor: string;
}

const projects: Project[] = [
  {
    title: 'Split App Backend',
    description: 'I built a REST API that tracks shared expenses, calculates balances and suggests who should pay whom. A Postman collection walks through the endpoints.',
    tech: ['Node.js', 'Express', 'MongoDB', 'Postman'],
    icon: Wallet, gradient: 'from-teal-500/20 to-emerald-500/10', iconColor: 'text-teal-400',
    link: 'https://github.com/sohampingat/split-app-backend',
  },
  {
    title: 'AI-Driven HR Management System',
    description: 'Our team connected a Unity interview simulation to a Flask service. The prototype uses sentiment analysis to adapt follow-up questions in virtual reality.',
    tech: ['Unity', 'C#', 'Python', 'Flask'],
    icon: Users, gradient: 'from-indigo-500/20 to-purple-500/20', iconColor: 'text-indigo-400',
    link: '#patent',
  },
  {
    title: 'AES Password Manager',
    description: 'I built a Java app that encrypts stored credentials with AES-256 and checks a one-time password before granting access.',
    tech: ['Java', 'AES-256', 'OTP'],
    icon: Lock, gradient: 'from-amber-500/20 to-orange-500/20', iconColor: 'text-amber-400',
  },
  {
    title: 'Expense Manager',
    description: 'A TypeScript backend for managing expenses. The API uses Fastify for routing, Prisma for database access and Zod for input validation.',
    tech: ['TypeScript', 'Fastify', 'Prisma', 'Zod'],
    icon: Server, gradient: 'from-sky-500/20 to-blue-500/10', iconColor: 'text-sky-400',
    link: 'https://github.com/sohampingat/expense-manager',
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.25, 0.46, 0.45, 0.94] as const },
  },
};

export default function Projects() {
  return (
    <section id="projects" className="py-24 md:py-32 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Section Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: '-100px' }}
          transition={{ duration: 0.6 }}
          className="text-center mb-16"
        >
          <span className="text-indigo-400 uppercase tracking-[0.2em] text-sm font-medium">
            Projects
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-white mt-4">
            Featured Work
          </h2>
        </motion.div>

        {/* Project Grid */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: '-100px' }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {projects.map((project) => {
            const Icon = project.icon;
            return (
              <motion.div
                key={project.title}
                variants={cardVariants}
                whileHover={{ y: -4 }}
                transition={{ duration: 0.3 }}
                className="group bg-zinc-900/50 border border-zinc-800 rounded-2xl overflow-hidden
                           hover:border-zinc-700 hover:shadow-lg hover:shadow-zinc-900/50
                           transition-colors duration-300"
              >
                {/* Gradient Header */}
                <div
                  className={`relative h-48 bg-gradient-to-br ${project.gradient} flex items-center justify-center`}
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(255,255,255,0.05),transparent_70%)]" />
                  <Icon
                    className={`${project.iconColor} relative z-10 opacity-60 group-hover:opacity-100 transition-opacity duration-300`}
                    size={48}
                    strokeWidth={1.5}
                  />
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-lg font-semibold text-white mb-2">
                    {project.title}
                  </h3>
                  <p className="text-zinc-400 text-sm leading-relaxed mb-4">
                    {project.description}
                  </p>

                  {/* Tech Stack */}
                  <div className="flex flex-wrap gap-2 mb-5">
                    {project.tech.map((t) => (
                      <span
                        key={t}
                        className="text-xs bg-zinc-800/80 text-zinc-300 px-2.5 py-1 rounded-md border border-zinc-700/50"
                      >
                        {t}
                      </span>
                    ))}
                  </div>

                  {project.link && (
                    <a href={project.link} className="inline-flex items-center gap-2 text-sm text-indigo-300 hover:underline">
                      {project.link === '#patent' ? 'View patent application' : 'View source on GitHub'}
                      <ExternalLink size={14} />
                    </a>
                  )}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
