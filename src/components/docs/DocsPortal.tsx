'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  Code2,
  Copy,
  Cpu,
  ExternalLink,
  Layers,
  Plug,
  Search,
  Shield,
  Terminal,
  Wrench,
  X,
} from 'lucide-react';
import {
  DOCS_FOOTER_CALLOUT,
  DOCS_HERO,
  DOC_CHAPTERS,
  SECURITY_GUARDRAILS,
  WORKFLOW_SUMMARY,
  type DocChapter,
  type DocChapterIcon,
  type DocItem,
  type HttpMethod,
} from '@/data/docs';
import { Badge, ButtonLink } from '@/components/ui';

function ChapterIcon({ icon, className }: { icon: DocChapterIcon; className?: string }) {
  switch (icon) {
    case 'book':
      return <BookOpen className={className} aria-hidden="true" />;
    case 'terminal':
      return <Terminal className={className} aria-hidden="true" />;
    case 'cpu':
      return <Cpu className={className} aria-hidden="true" />;
    case 'plug':
      return <Plug className={className} aria-hidden="true" />;
    case 'layers':
      return <Layers className={className} aria-hidden="true" />;
    case 'shield':
      return <Shield className={className} aria-hidden="true" />;
    case 'code':
      return <Code2 className={className} aria-hidden="true" />;
    case 'wrench':
      return <Wrench className={className} aria-hidden="true" />;
  }
}

function getMethodBadgeClasses(method: HttpMethod): string {
  switch (method) {
    case 'POST':
      return 'border-border-cyan bg-cyan-soft text-cyan-300';
    case 'GET':
      return 'border-border-success bg-success-soft text-success-400';
    case 'PATCH':
      return 'border-border-warning bg-warning-soft text-warning-400';
    case 'DELETE':
      return 'border-border-danger bg-danger-soft text-danger-300';
  }
}

function matchesQuery(item: DocItem, query: string): boolean {
  if (!query) return true;
  const hay = [
    item.title,
    item.description,
    item.badge ?? '',
    item.method ?? '',
    item.endpoint ?? '',
    ...(item.tags ?? []),
  ]
    .join(' ')
    .toLowerCase();
  return hay.includes(query);
}

export function DocsPortal() {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeId, setActiveId] = useState<string>(DOC_CHAPTERS[0]?.id ?? 'getting-started');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const docsBodyRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLElement>(null);

  // Scroll-clamped desktop sidebar:
  // - Above docs body: static in-flow aligned with 01 Getting Started (never over hero)
  // - Inside docs body: fixed below navbar with maxHeight clamped above footer
  // - At footer (availableHeight <= 140): smoothly hidden (opacity-0 pointer-events-none)
  useEffect(() => {
    let rafId = 0;

    const updateRail = () => {
      rafId = 0;
      const bodyEl = docsBodyRef.current;
      const railEl = railRef.current;
      if (!bodyEl || !railEl) return;

      if (window.innerWidth < 1024) {
        railEl.style.position = '';
        railEl.style.top = '';
        railEl.style.left = '';
        railEl.style.width = '';
        railEl.style.maxHeight = '';
        railEl.style.opacity = '';
        railEl.style.pointerEvents = '';
        return;
      }

      const headerEl = document.querySelector('header');
      const footerEl = document.querySelector('footer');
      const rootNavRaw = getComputedStyle(document.documentElement)
        .getPropertyValue('--nav-height')
        .trim();
      const parsedNav = parseFloat(rootNavRaw);
      const fallbackNav = Number.isFinite(parsedNav)
        ? rootNavRaw.endsWith('rem')
          ? parsedNav * 16
          : parsedNav
        : 72;
      const navHeight = headerEl
        ? Math.max(headerEl.getBoundingClientRect().height, fallbackNav)
        : fallbackNav;

      const bodyRect = bodyEl.getBoundingClientRect();
      const footerRect = footerEl?.getBoundingClientRect();
      const railTop = navHeight + 24;
      const footerTop = footerRect ? footerRect.top : window.innerHeight;
      const availableHeight = Math.max(0, footerTop - railTop - 24);
      const maxHeight = Math.min(
        window.innerHeight - railTop - 24,
        availableHeight
      );

      if (bodyRect.top > railTop - 12) {
        // Top state: anchored cleanly inside docs column, never over hero
        railEl.style.position = 'static';
        railEl.style.top = '';
        railEl.style.left = '';
        railEl.style.width = '100%';
        railEl.style.maxHeight = `${Math.max(240, Math.round(window.innerHeight - bodyRect.top - 24))}px`;
        railEl.style.opacity = '1';
        railEl.style.pointerEvents = 'auto';
      } else if (availableHeight > 140) {
        // Middle state: fixed pinned rail clamped cleanly above footer
        railEl.style.position = 'fixed';
        railEl.style.top = `${Math.round(railTop)}px`;
        railEl.style.left = `${Math.round(bodyRect.left)}px`;
        railEl.style.width = '16.5rem';
        railEl.style.maxHeight = `${Math.round(maxHeight)}px`;
        railEl.style.opacity = '1';
        railEl.style.pointerEvents = 'auto';
      } else {
        // Bottom state: footer reached, fade out cleanly so it never overlaps footer
        railEl.style.position = 'fixed';
        railEl.style.top = `${Math.round(railTop)}px`;
        railEl.style.left = `${Math.round(bodyRect.left)}px`;
        railEl.style.width = '16.5rem';
        railEl.style.maxHeight = `${Math.round(Math.max(0, maxHeight))}px`;
        railEl.style.opacity = '0';
        railEl.style.pointerEvents = 'none';
      }
    };

    const scheduleUpdate = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(updateRail);
    };

    updateRail();
    window.addEventListener('scroll', scheduleUpdate, { passive: true });
    window.addEventListener('resize', scheduleUpdate, { passive: true });

    const footerEl = document.querySelector('footer');
    const footerObs =
      footerEl && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(() => scheduleUpdate(), { threshold: [0, 0.05, 0.2] })
        : null;
    if (footerEl) footerObs?.observe(footerEl);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleUpdate);
      window.removeEventListener('resize', scheduleUpdate);
      footerObs?.disconnect();
    };
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredChapters = useMemo<DocChapter[]>(() => {
    if (!normalizedQuery) return DOC_CHAPTERS;
    return DOC_CHAPTERS.map((chapter) => {
      const chapterMatches =
        chapter.title.toLowerCase().includes(normalizedQuery) ||
        chapter.description.toLowerCase().includes(normalizedQuery);
      const groups = chapter.groups
        .map((group) => {
          const groupMatches =
            group.title.toLowerCase().includes(normalizedQuery) ||
            group.description.toLowerCase().includes(normalizedQuery);
          const items =
            chapterMatches || groupMatches
              ? group.items
              : group.items.filter((item) => matchesQuery(item, normalizedQuery));
          return { ...group, items };
        })
        .filter((group) => group.items.length > 0);
      return { ...chapter, groups };
    }).filter((chapter) => chapter.groups.length > 0);
  }, [normalizedQuery]);

  const totalMatches = useMemo(
    () =>
      filteredChapters.reduce(
        (sum, ch) => sum + ch.groups.reduce((gSum, g) => gSum + g.items.length, 0),
        0
      ),
    [filteredChapters]
  );

  useEffect(() => {
    const ids = filteredChapters.map((c) => c.id);
    if (ids.length === 0) return;

    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);
    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-20% 0px -65% 0px',
        threshold: 0.01,
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [filteredChapters]);

  const handleJump = (id: string) => {
    setActiveId(id);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCopy = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(key);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === key ? null : prev));
      }, 1800);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <div className="flex flex-col gap-12 overflow-visible">
      {/* Hero */}
      <header className="flex flex-col gap-5">
        <Badge variant="cyan" size="sm" dot>
          {DOCS_HERO.badge}
        </Badge>
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-5xl">
            {DOCS_HERO.title}
          </h1>
          <p className="font-mono text-xs font-medium uppercase tracking-widest text-cyan-300 sm:text-sm">
            {DOCS_HERO.subtitle}
          </p>
        </div>
        <p className="max-w-3xl text-sm leading-relaxed text-text-secondary sm:text-base">
          {DOCS_HERO.summary}
        </p>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          {DOCS_HERO.ctas.map((cta) =>
            cta.external ? (
              <a
                key={cta.label}
                href={cta.href}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-cyan-400 to-accent-500 px-4 py-2.5 text-xs font-semibold text-text-inverse shadow-[var(--shadow-glow-cyan)] transition-opacity hover:opacity-90"
              >
                <span>{cta.label}</span>
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            ) : (
              <ButtonLink key={cta.label} href={cta.href} variant={cta.variant} size="md">
                {cta.label}
              </ButtonLink>
            )
          )}
        </div>
      </header>

      {/* Mobile horizontal TOC + search */}
      <div className="flex flex-col gap-3 lg:hidden">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter endpoints, AG-01..AG-12, or topics..."
            aria-label="Filter documentation"
            className="w-full rounded-xl border border-border-subtle bg-surface-glass px-9 py-2.5 text-xs text-text-primary placeholder:text-text-muted focus:border-border-cyan focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear filter"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted hover:text-text-primary"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          ) : null}
        </div>
        <nav
          aria-label="Documentation chapters"
          className="flex gap-2 overflow-x-auto pb-1"
        >
          {filteredChapters.map((chapter) => {
            const isActive = activeId === chapter.id;
            return (
              <button
                key={chapter.id}
                type="button"
                onClick={() => handleJump(chapter.id)}
                className={
                  isActive
                    ? 'shrink-0 rounded-full border border-border-cyan bg-cyan-soft px-3 py-1.5 font-mono text-[11px] font-medium text-cyan-300'
                    : 'shrink-0 rounded-full border border-border-subtle bg-surface-glass px-3 py-1.5 font-mono text-[11px] text-text-secondary hover:border-border-cyan hover:text-text-primary'
                }
              >
                {chapter.number} · {chapter.shortTitle}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main two-column layout */}
      <div
        ref={docsBodyRef}
        className="relative grid grid-cols-1 gap-8 overflow-visible lg:grid-cols-[16.5rem_minmax(0,1fr)] lg:items-start lg:gap-10"
      >
        {/* Reserved left column spacer + scroll-clamped desktop rail */}
        <div className="hidden lg:block lg:w-[16.5rem]">
          <aside
            ref={railRef}
            className="no-scrollbar z-20 w-[16.5rem] overflow-y-auto transition-opacity duration-150"
          >
            <div className="flex flex-col gap-4 rounded-2xl border border-border-subtle bg-surface-glass/65 p-4 backdrop-blur-md">
            <div className="relative">
              <Search
                className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search docs, AG-01..."
                aria-label="Filter documentation"
                className="w-full rounded-lg border border-border-subtle bg-surface-1/80 py-2 pl-8 pr-7 text-xs text-text-primary placeholder:text-text-muted focus:border-border-cyan focus:outline-none focus:ring-2 focus:ring-cyan-400/40"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear filter"
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-text-muted hover:text-text-primary"
                >
                  <X className="h-3 w-3" aria-hidden="true" />
                </button>
              ) : null}
            </div>

            {normalizedQuery ? (
              <p className="px-1 font-mono text-[10px] text-text-muted">
                {totalMatches} matching {totalMatches === 1 ? 'entry' : 'entries'}
              </p>
            ) : null}

            <nav aria-label="Table of contents" className="flex flex-col gap-1">
              {filteredChapters.map((chapter) => {
                const isActive = activeId === chapter.id;
                return (
                  <button
                    key={chapter.id}
                    type="button"
                    onClick={() => handleJump(chapter.id)}
                    aria-current={isActive ? 'location' : undefined}
                    className={
                      isActive
                        ? 'flex items-center gap-2.5 rounded-lg border border-border-cyan bg-cyan-soft/80 px-2.5 py-2 text-left text-xs font-medium text-text-primary transition-colors'
                        : 'flex items-center gap-2.5 rounded-lg border border-transparent px-2.5 py-2 text-left text-xs text-text-secondary transition-colors hover:border-border-subtle hover:bg-surface-2/60 hover:text-text-primary'
                    }
                  >
                    <span className="font-mono text-[10px] font-semibold text-cyan-300">
                      {chapter.number}
                    </span>
                    <span className="truncate">{chapter.shortTitle}</span>
                  </button>
                );
              })}
            </nav>

            <div className="border-t border-border-subtle pt-3">
              <button
                type="button"
                onClick={() => handleJump('how-sachet-works')}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:bg-surface-2/60 hover:text-text-primary"
              >
                <span>How SACHET Works</span>
                <ArrowRight className="h-3 w-3 text-cyan-400" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => handleJump('security-guardrails')}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-xs text-text-secondary transition-colors hover:bg-surface-2/60 hover:text-text-primary"
              >
                <span>Guardrails</span>
                <ArrowRight className="h-3 w-3 text-cyan-400" aria-hidden="true" />
              </button>
            </div>
          </div>
          </aside>
        </div>

        {/* Documentation chapters */}
        <div className="flex min-w-0 flex-col gap-10 overflow-visible lg:col-start-2">
          {filteredChapters.length === 0 ? (
            <div className="flex flex-col items-center gap-3 rounded-2xl border border-border-subtle bg-surface-glass/50 p-10 text-center backdrop-blur-md">
              <p className="text-sm font-medium text-text-primary">
                No documentation entries matched &ldquo;{searchQuery}&rdquo;
              </p>
              <p className="text-xs text-text-secondary">
                Try searching for an endpoint like `/api/v1/scans/url`, an agent ID like `AG-05`, or a topic such as `OAuth`.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="mt-1 rounded-full border border-border-cyan bg-cyan-soft px-4 py-1.5 text-xs font-medium text-cyan-300 transition-colors hover:bg-surface-2"
              >
                Reset filter
              </button>
            </div>
          ) : (
            filteredChapters.map((chapter) => (
              <section
                key={chapter.id}
                id={chapter.id}
                className="scroll-mt-[calc(var(--nav-height)+1.5rem)] rounded-2xl border border-border-subtle bg-surface-glass/50 p-6 backdrop-blur-md sm:p-7"
              >
                <div className="flex flex-col gap-2 border-b border-border-subtle pb-4">
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border-cyan bg-cyan-soft text-cyan-300">
                      <ChapterIcon icon={chapter.icon} className="h-3.5 w-3.5" />
                    </span>
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                      {chapter.number}
                    </span>
                    <h2 className="text-xl font-semibold text-text-primary sm:text-2xl">
                      {chapter.title}
                    </h2>
                  </div>
                  <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
                    {chapter.description}
                  </p>
                </div>

                <div className="mt-6 flex flex-col gap-7">
                  {chapter.groups.map((group) => {
                    const isAgentMatrix = group.id === 'agents-catalog';
                    return (
                      <div key={group.id} className="flex flex-col gap-3">
                        <div className="flex flex-col gap-0.5">
                          <h3 className="text-sm font-semibold text-text-primary">
                            {group.title}
                          </h3>
                          <p className="text-xs text-text-muted">
                            {group.description}
                          </p>
                        </div>

                        <div
                          className={
                            isAgentMatrix
                              ? 'grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
                              : 'grid grid-cols-1 gap-3 md:grid-cols-2'
                          }
                        >
                          {group.items.map((item) => {
                            const copyValue = item.endpoint
                              ? `${item.method ? `${item.method} ` : ''}${item.endpoint}`
                              : item.codeSample ?? '';
                            const isCopied = copiedId === item.id;
                            const isExternalHref = item.href?.startsWith('http');

                            return (
                              <article
                                key={item.id}
                                className="flex flex-col justify-between gap-2.5 rounded-xl border border-border-subtle bg-surface-1/65 p-4 transition-colors hover:border-border-cyan/60"
                              >
                                <div className="flex flex-col gap-2">
                                  <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                      {item.method ? (
                                        <span
                                          className={`rounded border px-1.5 py-0.5 font-mono text-[10px] font-semibold ${getMethodBadgeClasses(item.method)}`}
                                        >
                                          {item.method}
                                        </span>
                                      ) : null}
                                      {item.badge ? (
                                        <Badge variant="cyan" size="sm">
                                          {item.badge}
                                        </Badge>
                                      ) : null}
                                    </div>
                                    {item.endpoint ? (
                                      <button
                                        type="button"
                                        onClick={() => handleCopy(item.id, copyValue)}
                                        aria-label={`Copy ${copyValue}`}
                                        className="inline-flex items-center gap-1 rounded-md border border-border-subtle bg-surface-2/80 px-2 py-1 font-mono text-[10px] text-text-secondary transition-colors hover:border-border-cyan hover:text-cyan-300"
                                      >
                                        {isCopied ? (
                                          <>
                                            <Check className="h-3 w-3 text-success-400" aria-hidden="true" />
                                            <span className="text-success-400">Copied</span>
                                          </>
                                        ) : (
                                          <>
                                            <Copy className="h-3 w-3" aria-hidden="true" />
                                            <span>Copy</span>
                                          </>
                                        )}
                                      </button>
                                    ) : null}
                                  </div>

                                  {item.endpoint ? (
                                    <code className="break-all font-mono text-xs font-medium text-cyan-300">
                                      {item.endpoint}
                                    </code>
                                  ) : null}

                                  <h4 className="text-sm font-semibold text-text-primary">
                                    {item.title}
                                  </h4>
                                  <p className="text-xs leading-relaxed text-text-secondary">
                                    {item.description}
                                  </p>
                                </div>

                                {item.codeSample ? (
                                  <div className="relative mt-1 rounded-lg border border-border-subtle bg-bg-void/80 p-3">
                                    <button
                                      type="button"
                                      onClick={() => handleCopy(`${item.id}-code`, item.codeSample ?? '')}
                                      aria-label={`Copy snippet for ${item.title}`}
                                      className="absolute right-2 top-2 inline-flex items-center gap-1 rounded border border-border-subtle bg-surface-2/90 px-1.5 py-0.5 font-mono text-[9px] text-text-muted transition-colors hover:border-border-cyan hover:text-cyan-300"
                                    >
                                      {copiedId === `${item.id}-code` ? (
                                        <>
                                          <Check className="h-2.5 w-2.5 text-success-400" aria-hidden="true" />
                                          <span className="text-success-400">Copied</span>
                                        </>
                                      ) : (
                                        <>
                                          <Copy className="h-2.5 w-2.5" aria-hidden="true" />
                                          <span>Copy</span>
                                        </>
                                      )}
                                    </button>
                                    <pre className="overflow-x-auto pr-12 font-mono text-[11px] leading-relaxed text-text-primary">
                                      <code>{item.codeSample}</code>
                                    </pre>
                                  </div>
                                ) : null}

                                {item.href ? (
                                  <div className="pt-1">
                                    {isExternalHref ? (
                                      <a
                                        href={item.href}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-400"
                                      >
                                        <span>Open reference</span>
                                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                                      </a>
                                    ) : (
                                      <a
                                        href={item.href}
                                        className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 transition-colors hover:text-cyan-400"
                                      >
                                        <span>Configure</span>
                                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                                      </a>
                                    )}
                                  </div>
                                ) : null}
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            ))
          )}

          {/* How SACHET Works — 5-step pipeline */}
          <section
            id="how-sachet-works"
            className="scroll-mt-[calc(var(--nav-height)+1.5rem)] rounded-2xl border border-border-subtle bg-surface-glass/50 p-6 backdrop-blur-md sm:p-7"
          >
            <div className="flex flex-col gap-1.5 border-b border-border-subtle pb-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                Pipeline
              </span>
              <h2 className="text-xl font-semibold text-text-primary sm:text-2xl">
                {WORKFLOW_SUMMARY.heading}
              </h2>
              <p className="font-mono text-xs text-text-muted">
                {WORKFLOW_SUMMARY.chain}
              </p>
            </div>
            <ol className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
              {WORKFLOW_SUMMARY.steps.map((step) => (
                <li
                  key={step.step}
                  className="flex flex-col gap-2 rounded-xl border border-border-subtle bg-surface-1/65 p-4"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-cyan-300">
                      0{step.step}
                    </span>
                    <span className="rounded-full border border-border-cyan bg-cyan-soft px-2 py-0.5 font-mono text-[10px] text-cyan-300">
                      {step.stage}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold text-text-primary">
                    {step.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    {step.description}
                  </p>
                </li>
              ))}
            </ol>
          </section>

          {/* Security & Evidence Guardrails */}
          <section
            id="security-guardrails"
            className="scroll-mt-[calc(var(--nav-height)+1.5rem)] rounded-2xl border border-border-subtle bg-surface-glass/50 p-6 backdrop-blur-md sm:p-7"
          >
            <div className="flex flex-col gap-1.5 border-b border-border-subtle pb-4">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                Safety &amp; Evidence
              </span>
              <h2 className="text-xl font-semibold text-text-primary sm:text-2xl">
                Security &amp; Evidence Guardrails
              </h2>
              <p className="text-xs text-text-secondary sm:text-sm">
                Core principles enforced across every agent, API response, and report.
              </p>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
              {SECURITY_GUARDRAILS.map((guardrail) => (
                <div
                  key={guardrail.id}
                  className="flex flex-col gap-1.5 rounded-xl border border-border-subtle bg-surface-1/65 p-4"
                >
                  <div className="flex items-center gap-2">
                    <Shield className="h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
                    <h3 className="text-sm font-semibold text-text-primary">
                      {guardrail.title}
                    </h3>
                  </div>
                  <p className="text-xs font-medium text-text-primary/90">
                    {guardrail.principle}
                  </p>
                  <p className="text-xs leading-relaxed text-text-secondary">
                    {guardrail.enforcement}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Need Help? closing banner */}
          <section className="flex flex-col items-start justify-between gap-5 rounded-2xl border border-border-cyan bg-surface-glass/65 p-6 backdrop-blur-md sm:flex-row sm:items-center sm:p-8">
            <div className="flex flex-col gap-1.5">
              <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                {DOCS_FOOTER_CALLOUT.eyebrow}
              </span>
              <h2 className="text-xl font-bold text-text-primary sm:text-2xl">
                {DOCS_FOOTER_CALLOUT.heading}
              </h2>
              <p className="max-w-xl text-xs leading-relaxed text-text-secondary sm:text-sm">
                {DOCS_FOOTER_CALLOUT.summary}
              </p>
              <span className="pt-1 font-mono text-[11px] text-cyan-300">
                {DOCS_FOOTER_CALLOUT.tagline}
              </span>
            </div>
            <div className="flex shrink-0 flex-wrap gap-3">
              <ButtonLink
                href={DOCS_FOOTER_CALLOUT.primaryCta.href}
                variant="primary"
                size="md"
              >
                {DOCS_FOOTER_CALLOUT.primaryCta.label}
              </ButtonLink>
              <ButtonLink
                href={DOCS_FOOTER_CALLOUT.secondaryCta.href}
                variant="secondary"
                size="md"
              >
                {DOCS_FOOTER_CALLOUT.secondaryCta.label}
              </ButtonLink>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
