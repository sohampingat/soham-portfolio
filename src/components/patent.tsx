export default function Patent() {
  return (
    <section id="patent" className="max-w-6xl mx-auto px-6 py-24">
      <h2 className="text-center text-4xl font-bold text-white mb-12">Patent Applications</h2>
      <div className="grid gap-6 md:grid-cols-2">
        <article className="rounded-2xl border border-indigo-500/40 bg-gradient-to-br from-indigo-950/60 to-zinc-900/50 p-8">
          <p className="font-mono text-sm text-indigo-300">South Africa · 2026/03734</p>
          <h3 className="my-5 text-2xl font-semibold text-white">An AI-Driven Emotion-Adaptive VR System for Recruitment and Employee Training</h3>
          <p className="mb-3 text-zinc-200">Co-inventor · Vishwakarma Institute of Technology, Pune</p>
          <p className="mb-6 leading-relaxed text-zinc-400">The system adapts virtual interviews and training sessions in response to emotional cues from the participant.</p>
          <a className="text-sm text-indigo-300 hover:underline" href="https://iponline.cipc.co.za/Publications/PublishedJournals/E_Journal_April%202026%20Part%202.pdf#page=61">CIPC Patent Journal · April 2026, page 61 ↗</a>
        </article>
        <article className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-8">
          <p className="font-mono text-sm text-indigo-300">India · 202421039921</p>
          <h3 className="my-5 text-2xl font-semibold text-white">Surveillance Drone for Security &amp; Disaster Management</h3>
          <p className="mb-3 text-zinc-200">Filed May 2024</p>
          <p className="leading-relaxed text-zinc-400">The drone combines thermal imaging and AI to help response teams identify threats during security and disaster relief operations.</p>
        </article>
      </div>
    </section>
  );
}
