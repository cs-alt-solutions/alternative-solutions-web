/* src/components/legal/LegalDocumentLayout.tsx */
import React from 'react';
import Link from 'next/link';
import ReactMarkdown, { type Components } from 'react-markdown';
import { ShieldCheck } from 'lucide-react';

type LegalDocId = 'terms' | 'privacy' | 'disclaimer';

interface LegalDocumentLayoutProps {
  activeDoc: LegalDocId;
  eyebrow: string;
  titleLead: string;
  titleAccent: string;
  subtitle: string;
  lastUpdated: string;
  content: string;
}

const LEGAL_TABS: { id: LegalDocId; label: string; href: string }[] = [
  { id: 'terms', label: 'Terms of Service', href: '/legal/terms' },
  { id: 'privacy', label: 'Privacy Policy', href: '/legal/privacy' },
  { id: 'disclaimer', label: 'Disclaimer', href: '/legal/disclaimer' },
];

const MARKDOWN_COMPONENTS: Components = {
  h1: ({ children }) => (
    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mt-2 mb-6">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="text-xl sm:text-2xl font-semibold tracking-tight text-white mt-12 mb-4 pt-8 border-t border-white/10 first:mt-0 first:pt-0 first:border-t-0">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="text-base sm:text-lg font-semibold text-cyan-300 mt-7 mb-3">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="text-sm sm:text-base text-zinc-300 leading-relaxed mb-4">
      {children}
    </p>
  ),
  ul: ({ children }) => (
    <ul className="list-disc pl-6 space-y-2.5 my-4 text-sm sm:text-base text-zinc-300 leading-relaxed marker:text-cyan-400">
      {children}
    </ul>
  ),
  ol: ({ children }) => (
    <ol className="list-decimal pl-6 space-y-2.5 my-4 text-sm sm:text-base text-zinc-300 leading-relaxed marker:text-cyan-400 marker:font-mono">
      {children}
    </ol>
  ),
  li: ({ children }) => <li className="pl-1">{children}</li>,
  strong: ({ children }) => (
    <strong className="font-semibold text-zinc-100">{children}</strong>
  ),
  hr: () => <hr className="border-white/10 my-10" />,
  blockquote: ({ children }) => (
    <blockquote className="my-6 rounded-xl bg-white/3 border border-white/8 border-l-2 border-l-cyan-400/70 px-5 py-4 text-sm text-zinc-300">
      {children}
    </blockquote>
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      className="text-cyan-400 underline underline-offset-4 decoration-cyan-400/40 hover:text-cyan-300 hover:decoration-cyan-300 transition-colors"
    >
      {children}
    </a>
  ),
};

export default function LegalDocumentLayout({
  activeDoc,
  eyebrow,
  titleLead,
  titleAccent,
  subtitle,
  lastUpdated,
  content,
}: LegalDocumentLayoutProps) {
  return (
    <main className="relative z-20 min-h-screen w-full bg-[#07080a] text-white font-sans pt-28 md:pt-36 pb-20 md:pb-28 overflow-x-hidden">
      {/* Subtle top ambient glow */}
      <div className="absolute -top-24 left-1/2 -translate-x-1/2 w-xl h-80 bg-linear-to-br from-cyan-500/10 via-fuchsia-500/8 to-transparent rounded-full blur-[130px] pointer-events-none" />

      <div className="max-w-4xl mx-auto px-6 relative z-10">
        {/* Header */}
        <header className="mb-10 pb-8 border-b border-white/10">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
            <p className="inline-flex items-center gap-2 text-xs font-mono font-semibold uppercase tracking-widest text-cyan-400">
              <ShieldCheck size={14} />
              {eyebrow}
            </p>

            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/4 border border-white/10 text-[11px] font-mono text-zinc-400">
              Updated {lastUpdated}
            </span>
          </div>

          <h1 className="text-3xl sm:text-5xl tracking-tight leading-[1.08] mb-4">
            <span className="font-light text-zinc-300">{titleLead}</span>{' '}
            <span className="font-bold text-white">{titleAccent}</span>
          </h1>

          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed max-w-2xl mb-7">
            {subtitle}
          </p>

          {/* Quick sibling switcher */}
          <nav
            aria-label="Legal documents"
            className="flex flex-wrap items-center gap-2"
          >
            {LEGAL_TABS.map((tab) => {
              const isActive = tab.id === activeDoc;
              return (
                <Link
                  key={tab.id}
                  href={tab.href}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors ${
                    isActive
                      ? 'bg-cyan-400/15 border border-cyan-400/40 text-cyan-300 font-semibold'
                      : 'bg-white/3 border border-white/10 text-zinc-400 hover:text-white hover:border-white/25'
                  }`}
                >
                  {tab.label}
                </Link>
              );
            })}
          </nav>
        </header>

        {/* Document Card */}
        <article className="rounded-2xl bg-[#0d1017] border border-white/10 p-7 sm:p-10 md:p-12 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <ReactMarkdown components={MARKDOWN_COMPONENTS}>
            {content}
          </ReactMarkdown>
        </article>
      </div>
    </main>
  );
}