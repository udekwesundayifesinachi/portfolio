import Link from 'next/link';
import { notFound } from 'next/navigation';
import { supabase } from '@/lib/supabaseClient';

export const revalidate = 0;

interface Project {
  id: string;
  title: string;
  slug: string;
  category: string;
  completion_date: string;
  short_description: string;
  tools?: string[] | string | null;
  overview?: string | null;
  objective?: string | null;
  methodology?: string | null;
  testing?: string | null;
  results?: string | null;
  challenges?: string | null;
  lessons_learned?: string | null;
  github_url?: string | null;
  pdf_url?: string | null;
  status: string;
}

interface PageProps {
  params: Promise<{
    slug: string;
  }>;
}

async function getProjectBySlug(slug: string): Promise<Project | null> {
  const { data, error } = await supabase
    .from('projects')
    .select('*')
    .eq('slug', slug)
    .eq('status', 'published')
    .single();

  if (error || !data) {
    return null;
  }

  return data as Project;
}

function parseTools(tools?: string[] | string | null): string[] {
  if (!tools) return [];
  if (Array.isArray(tools)) return tools.map((t) => t.trim()).filter(Boolean);
  return tools
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);
}

function renderBulletItems(bulletLines: string[], listItemClass: string) {
  return (
    <ul className={`list-disc pl-5 space-y-2 ${listItemClass}`}>
      {bulletLines.map((line, lineIndex) => {
        const cleanLine = line.replace(/^\*\s+/, '');
        const colonIndex = cleanLine.indexOf(':');

        if (colonIndex > 0 && colonIndex < 45) {
          const label = cleanLine.slice(0, colonIndex);
          const rest = cleanLine.slice(colonIndex + 1).trim();
          return (
            <li key={lineIndex}>
              <span className="font-semibold text-white">{label}:</span>{' '}
              <span>{rest}</span>
            </li>
          );
        }

        return <li key={lineIndex}>{cleanLine}</li>;
      })}
    </ul>
  );
}

function renderFormattedText(text: string, listItemClass = 'text-sm leading-relaxed') {
  const blocks = text.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="space-y-4">
      {blocks.map((block, blockIndex) => {
        const lines = block
          .split('\n')
          .map((line) => line.trim())
          .filter(Boolean);

        const isBulletBlock = lines.every((line) => line.startsWith('* '));

        if (isBulletBlock) {
          return (
            <div key={blockIndex}>
              {renderBulletItems(lines, listItemClass)}
            </div>
          );
        }

        const firstBulletIndex = lines.findIndex((line) => line.startsWith('* '));
        if (firstBulletIndex > 0) {
          const introLines = lines.slice(0, firstBulletIndex);
          const bulletLines = lines.slice(firstBulletIndex);

          return (
            <div key={blockIndex} className="space-y-3">
              {introLines.map((line, lineIndex) => (
                <p key={lineIndex} className="leading-relaxed">
                  {line}
                </p>
              ))}
              {renderBulletItems(bulletLines, listItemClass)}
            </div>
          );
        }

        return (
          <div key={blockIndex} className="space-y-2">
            {lines.map((line, lineIndex) => (
              <p key={lineIndex} className="leading-relaxed">
                {line}
              </p>
            ))}
          </div>
        );
      })}
    </div>
  );
}

export default async function ProjectCaseStudyPage({ params }: PageProps) {
  const resolvedParams = await params;
  const project = await getProjectBySlug(resolvedParams.slug);

  if (!project) {
    notFound();
  }

  const toolList = parseTools(project.tools);

  return (
    <article className="max-w-4xl mx-auto px-6 py-12 space-y-12">
      <div>
        <Link
          href="/projects"
          className="text-xs font-mono text-gray-500 hover:text-blue-400 transition-colors flex items-center gap-2"
        >
          ← Back to All Projects
        </Link>
      </div>

      <header className="space-y-4 border-b border-gray-800 pb-8">
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-xs font-medium text-gray-400 bg-gray-800/60 border border-gray-700/50 px-3 py-1 rounded-full">
            {project.category}
          </span>
          <span className="text-xs font-mono text-gray-500">
            Completed: {project.completion_date}
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
          {project.title}
        </h1>

        <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
          {project.short_description}
        </p>

        {toolList.length > 0 && (
          <div className="flex flex-wrap gap-2 pt-1">
            {toolList.map((tool) => (
              <span
                key={tool}
                className="text-xs font-mono text-blue-300 bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 rounded-md"
              >
                {tool}
              </span>
            ))}
          </div>
        )}

        <div className="flex flex-wrap gap-4 pt-3">
          {project.github_url && (
            <a
              href={project.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-[#111622] border border-gray-800 hover:border-gray-700 text-gray-200 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <span>💻</span> GitHub Repository ↗
            </a>
          )}

          {project.pdf_url && (
            <a
              href={project.pdf_url}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 bg-blue-600/15 border border-blue-500/40 hover:bg-blue-600/25 text-blue-300 rounded-lg text-xs font-medium transition-colors flex items-center gap-2"
            >
              <span>📄</span> View Full Report (PDF) ↗
            </a>
          )}
        </div>
      </header>

      <section className="space-y-10 text-gray-300 text-sm leading-relaxed">
        {project.overview && (
          <div className="space-y-2">
            <h2 className="text-lg font-mono text-blue-400 font-bold">
              01. Executive Overview
            </h2>
            <div className="bg-[#111622] border border-gray-800/80 p-6 rounded-xl">
              {renderFormattedText(project.overview)}
            </div>
          </div>
        )}

        {project.objective && (
          <div className="space-y-2">
            <h2 className="text-lg font-mono text-blue-400 font-bold">
              02. Project Objective and Scope
            </h2>
            <div className="bg-[#111622] border border-gray-800/80 p-6 rounded-xl">
              {renderFormattedText(project.objective)}
            </div>
          </div>
        )}

        {project.methodology && (
          <div className="space-y-2">
            <h2 className="text-lg font-mono text-blue-400 font-bold">
              03. Architecture and Methodology
            </h2>
            <div className="bg-[#111622] border border-gray-800/80 p-6 rounded-xl">
              {renderFormattedText(project.methodology)}
            </div>
          </div>
        )}

        {project.testing && (
          <div className="space-y-2">
            <h2 className="text-lg font-mono text-blue-400 font-bold">
              04. Testing and Validation
            </h2>
            <div className="bg-[#111622] border border-gray-800/80 p-6 rounded-xl">
              {renderFormattedText(project.testing)}
            </div>
          </div>
        )}

        {project.results && (
          <div className="space-y-2">
            <h2 className="text-lg font-mono text-blue-400 font-bold">
              05. Key Results and Outcomes
            </h2>
            <div className="bg-[#111622] border border-gray-800/80 p-6 rounded-xl">
              {renderFormattedText(project.results)}
            </div>
          </div>
        )}

        {(project.challenges || project.lessons_learned) && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
            {project.challenges && (
              <div className="space-y-2">
                <h3 className="text-base font-mono text-amber-400 font-bold">
                  Challenges Overcome
                </h3>
                <div className="bg-[#111622] border border-gray-800/80 p-5 rounded-xl text-xs leading-relaxed">
                  {renderFormattedText(project.challenges, 'text-xs leading-relaxed')}
                </div>
              </div>
            )}

            {project.lessons_learned && (
              <div className="space-y-2">
                <h3 className="text-base font-mono text-emerald-400 font-bold">
                  Key Takeaways and Lessons
                </h3>
                <div className="bg-[#111622] border border-gray-800/80 p-5 rounded-xl text-xs leading-relaxed">
                  {renderFormattedText(project.lessons_learned, 'text-xs leading-relaxed')}
                </div>
              </div>
            )}
          </div>
        )}
      </section>

      <div className="border-t border-gray-800 pt-8 flex items-center justify-between">
        <Link
          href="/projects"
          className="text-xs font-mono text-blue-400 hover:text-blue-300 transition-colors"
        >
          ← Back to All Projects
        </Link>
        <a
          href="#"
          className="text-xs font-mono text-gray-500 hover:text-gray-300 transition-colors"
        >
          Back to Top ↑
        </a>
      </div>
    </article>
  );
}