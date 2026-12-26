import Space from './space';

const groups = [
  ['Languages', 'Java', 'JavaScript', 'Python', 'C#', 'SQL'],
  ['Backend', 'Node.js', 'Express', 'Flask', 'REST APIs', 'OpenAPI / Swagger'],
  ['Data and cloud', 'MongoDB', 'AWS S3', 'Datadog'],
  ['Testing', 'Selenium', 'REST Assured', 'TestNG', 'Cucumber', 'Postman'],
  ['Team tools', 'Git', 'GitHub', 'Bitbucket', 'Jira', 'Confluence'],
  ['Practices', 'Object-oriented programming', 'Agile', 'CI/CD', 'Integration testing'],
];

export default function Skills() {
  return (
    <section id="skills" className="max-w-6xl mx-auto px-6 py-24">
      <h2 className="text-center text-4xl font-bold text-white mb-12">Technical Skills</h2>
      <Space globe />
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {groups.map(([title, ...items]) => (
          <article key={title} className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6">
            <h3 className="mb-4 text-lg font-semibold text-indigo-300">{title}</h3>
            <ul className="flex flex-wrap gap-2">
              {items.map(item => <li key={item} className="text-sm rounded-md px-3 py-1.5 text-zinc-200 bg-zinc-800">{item}</li>)}
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
}
