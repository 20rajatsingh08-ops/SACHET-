'use client';

import type { CSSProperties } from 'react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  FolderOpen,
  Layers,
  Maximize2,
} from 'lucide-react';
import { Folder, type FolderItemData } from '@/components/effects/Folder';
import { Badge, ButtonLink } from '@/components/ui';

export interface PricingPlan {
  name: string;
  subtitle: string;
  price: string;
  period: string;
  quotaLabel: string;
  summary: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
  highlighted: boolean;
}

type TierIndex = 0 | 1 | 2 | null;
type PageIndex = 0 | 1 | 2;

interface PricingFoldersProps {
  plans: PricingPlan[];
}

const SHORT_OVERVIEW_BY_PLAN: Record<string, string> = {
  FREE: 'Essential URL, phishing, message & privacy protection at $0 forever.',
  PRO: 'Deep AI media, document privacy, threat intel & detailed reports.',
  ENTERPRISE: 'Customizable quotas, team workspaces, RBAC & dedicated deployment.',
};

const COMPACT_CORE_BY_PLAN: Record<string, string[]> = {
  FREE: ['URL & website checks', 'Phishing detection', 'Risk explanations'],
  PRO: ['Higher scan limits', 'Impersonation checks', 'Media authenticity'],
  ENTERPRISE: ['Team dashboard', 'Shared threat intel', 'Role-based access'],
};

const COMPACT_EXTENDED_BY_PLAN: Record<string, string[]> = {
  FREE: ['Chrome extension', 'Basic privacy checks'],
  PRO: ['Prompt privacy scan', 'Detailed reports'],
  ENTERPRISE: ['Custom integrations', 'Audit logs & SSO'],
};

export function PricingFolders({ plans }: PricingFoldersProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);

  const [focusedTierIndex, setFocusedTierIndex] = useState<TierIndex>(null);
  const [activePageIndex, setActivePageIndex] = useState<PageIndex>(0);
  const [openMap, setOpenMap] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(plans.map((p) => [p.name, false]))
  );
  const [folderScale, setFolderScale] = useState(1);

  const allOpen = plans.every((p) => Boolean(openMap[p.name]));
  const focusedPlan =
    focusedTierIndex !== null ? plans[focusedTierIndex] ?? null : null;

  useEffect(() => {
    const updateScale = () => {
      if (window.innerWidth < 480) {
        setFolderScale(0.86);
      } else if (window.innerWidth < 1024) {
        setFolderScale(0.94);
      } else {
        setFolderScale(1);
      }
    };
    updateScale();
    window.addEventListener('resize', updateScale);
    return () => window.removeEventListener('resize', updateScale);
  }, []);

  const closeSpotlight = useCallback(() => {
    setFocusedTierIndex(null);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (focusedTierIndex !== null) {
        if (spotlightRef.current && !spotlightRef.current.contains(target)) {
          closeSpotlight();
        }
        return;
      }
      if (containerRef.current && !containerRef.current.contains(target)) {
        setOpenMap((prev) => {
          const hasAnyOpen = Object.values(prev).some(Boolean);
          if (!hasAnyOpen) return prev;
          return Object.fromEntries(plans.map((p) => [p.name, false]));
        });
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (focusedTierIndex !== null) {
          closeSpotlight();
          return;
        }
        setOpenMap((prev) => {
          const hasAnyOpen = Object.values(prev).some(Boolean);
          if (!hasAnyOpen) return prev;
          return Object.fromEntries(plans.map((p) => [p.name, false]));
        });
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [plans, focusedTierIndex, closeSpotlight]);

  const toggleAll = () => {
    const next = !allOpen;
    setFocusedTierIndex(null);
    setOpenMap(Object.fromEntries(plans.map((p) => [p.name, next])));
  };

  const focusTier = (index: number) => {
    const validIndex = (index === 0 || index === 1 || index === 2
      ? index
      : null) as TierIndex;
    setFocusedTierIndex(validIndex);
    setActivePageIndex(0);
    const plan = plans[index];
    if (plan) {
      setOpenMap((prev) => ({ ...prev, [plan.name]: true }));
    }
  };

  const buildPlanItems = (plan: PricingPlan): FolderItemData[] => {
    const overviewCopy = SHORT_OVERVIEW_BY_PLAN[plan.name] ?? plan.summary;
    const coreItems =
      COMPACT_CORE_BY_PLAN[plan.name] ?? plan.features.slice(0, 3);
    const extendedItems =
      COMPACT_EXTENDED_BY_PLAN[plan.name] ?? plan.features.slice(3, 5);

    return [
      {
        id: `${plan.name}-overview`,
        title: `${plan.name} Overview`,
        content: (
          <div className="flex h-full flex-col justify-between gap-1.5 text-left">
            <div className="flex items-center justify-between gap-1.5">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
                {plan.name}
              </span>
              <span className="rounded-full border border-border-cyan bg-cyan-soft px-1.5 py-0.5 font-mono text-[9px] leading-none text-cyan-300">
                {plan.quotaLabel}
              </span>
            </div>
            <div>
              <div className="flex flex-wrap items-baseline gap-1">
                <span className="text-lg font-bold leading-tight text-text-primary">
                  {plan.price}
                </span>
                {plan.period ? (
                  <span className="text-[10px] text-text-muted">
                    {plan.period}
                  </span>
                ) : null}
              </div>
              <p className="mt-1 text-[10px] leading-snug text-text-secondary">
                {overviewCopy}
              </p>
            </div>
            <span className="font-mono text-[9px] text-text-muted">
              Page 01 / 03
            </span>
          </div>
        ),
      },
      {
        id: `${plan.name}-core`,
        title: `${plan.name} Core Capabilities`,
        content: (
          <div className="flex h-full flex-col justify-between gap-1.5 text-left">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
              Core Specs
            </span>
            <ul className="flex flex-col gap-1.5 text-[10px] leading-snug text-text-secondary">
              {coreItems.map((feat) => (
                <li key={feat} className="flex items-start gap-1.5">
                  <Check
                    className="mt-0.5 h-3 w-3 shrink-0 text-cyan-400"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <span className="font-mono text-[9px] text-text-muted">
              Page 02 / 03
            </span>
          </div>
        ),
      },
      {
        id: `${plan.name}-limits-cta`,
        title: `${plan.name} Action`,
        content: (
          <div className="flex h-full flex-col justify-between gap-1.5 text-left">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300">
              More &amp; Action
            </span>
            <ul className="flex flex-col gap-1 text-[10px] leading-snug text-text-secondary">
              {extendedItems.map((feat) => (
                <li key={feat} className="flex items-start gap-1.5">
                  <Check
                    className="mt-0.5 h-3 w-3 shrink-0 text-cyan-400"
                    aria-hidden="true"
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <div
              onClick={(e) => e.stopPropagation()}
              onKeyDown={(e) => e.stopPropagation()}
            >
              <ButtonLink
                href={plan.ctaHref}
                variant={plan.highlighted ? 'primary' : 'secondary'}
                size="sm"
                className="w-full justify-center whitespace-nowrap px-2 text-[11px]"
              >
                {plan.ctaLabel}
              </ButtonLink>
            </div>
          </div>
        ),
      },
    ];
  };

  const gridFolderStyle = {
    '--folder-spread-x': '1.55rem',
    '--folder-spread-y': '-2.9rem',
  } as CSSProperties;

  const spotlightFolderStyle = {
    '--folder-spread-x': '5.5rem',
    '--folder-spread-y': '-3.4rem',
  } as CSSProperties;

  return (
    <div ref={containerRef} className="flex flex-col gap-8 overflow-visible">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-text-muted">
          Click any tier card (or press Enter / Space) to center and inspect its
          folder pages. Press Escape to return to all 3 tiers.
        </p>
        <div className="flex items-center gap-2">
          {focusedTierIndex !== null ? (
            <button
              type="button"
              onClick={closeSpotlight}
              className="inline-flex items-center gap-1.5 rounded-full border border-border-default bg-surface-glass px-3.5 py-2 text-xs font-medium text-text-primary transition-colors hover:border-cyan-400 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
            >
              <ArrowLeft className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              <span>Back to All 3 Tiers</span>
            </button>
          ) : null}
          <button
            type="button"
            onClick={toggleAll}
            aria-pressed={allOpen}
            className="inline-flex items-center gap-2 rounded-full border border-border-cyan bg-surface-glass px-4 py-2 text-xs font-medium text-text-primary transition-colors hover:border-cyan-400 hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
          >
            {allOpen ? (
              <>
                <Layers
                  className="h-3.5 w-3.5 text-cyan-400"
                  aria-hidden="true"
                />
                <span>Collapse Tiers</span>
              </>
            ) : (
              <>
                <FolderOpen
                  className="h-3.5 w-3.5 text-cyan-400"
                  aria-hidden="true"
                />
                <span>Open All Tiers</span>
              </>
            )}
          </button>
        </div>
      </div>

      <AnimatePresence mode="wait" initial={false}>
        {focusedPlan ? (
          <motion.div
            key={`spotlight-${focusedPlan.name}`}
            ref={spotlightRef}
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 mx-auto flex w-full max-w-4xl flex-col items-center gap-8 overflow-visible rounded-3xl border border-border-cyan bg-surface-glass/65 p-6 shadow-[var(--shadow-xl)] backdrop-blur-xl sm:p-10"
          >
            <div className="flex w-full flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                  {focusedPlan.name}
                </span>
                {focusedPlan.highlighted ? (
                  <Badge variant="cyan" size="sm" dot>
                    Most Popular
                  </Badge>
                ) : (
                  <Badge variant="default" size="sm">
                    {focusedPlan.quotaLabel}
                  </Badge>
                )}
              </div>
              <div className="flex items-center gap-2">
                {plans.map((p, idx) => (
                  <button
                    key={p.name}
                    type="button"
                    onClick={() => focusTier(idx)}
                    aria-pressed={focusedTierIndex === idx}
                    className={
                      focusedTierIndex === idx
                        ? 'rounded-full border border-border-cyan bg-cyan-soft px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-cyan-300'
                        : 'rounded-full border border-border-subtle bg-transparent px-3 py-1 font-mono text-[10px] uppercase tracking-wider text-text-muted transition-colors hover:border-border-cyan hover:text-text-primary'
                    }
                  >
                    {p.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex min-h-[16.5rem] w-full items-center justify-center overflow-visible pt-12 pb-2">
              <Folder
                items={buildPlanItems(focusedPlan)}
                mode="flap"
                variant="glass"
                layout="spread"
                theme={focusedPlan.highlighted ? 'cyan' : 'dark'}
                open={Boolean(openMap[focusedPlan.name])}
                onOpenChange={(nextOpen) =>
                  setOpenMap((prev) => ({
                    ...prev,
                    [focusedPlan.name]: nextOpen,
                  }))
                }
                zoomOnClick={true}
                onItemClick={(_item, idx) =>
                  setActivePageIndex(idx === 1 ? 1 : idx === 2 ? 2 : 0)
                }
                size={folderScale}
                style={spotlightFolderStyle}
                label={focusedPlan.subtitle}
                sublabel={`${focusedPlan.price}${focusedPlan.period ? ` ${focusedPlan.period}` : ''}`}
                ariaLabel={`${focusedPlan.name} focused tier folder — ${focusedPlan.subtitle}`}
              />
            </div>

            {/* Synced focused sub-card page reader */}
            <div className="w-full rounded-2xl border border-border-cyan/60 bg-surface-2/85 p-5 shadow-[var(--shadow-md)]">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-subtle pb-3">
                <div className="flex items-center gap-2">
                  {([0, 1, 2] as PageIndex[]).map((pageIdx) => {
                    const labels = ['01 / 03 Overview', '02 / 03 Core', '03 / 03 Limits & CTA'];
                    const isActive = activePageIndex === pageIdx;
                    return (
                      <button
                        key={pageIdx}
                        type="button"
                        onClick={() => setActivePageIndex(pageIdx)}
                        aria-pressed={isActive}
                        className={
                          isActive
                            ? 'rounded-full border border-border-cyan bg-cyan-soft px-3 py-1 font-mono text-[10px] font-semibold text-cyan-300'
                            : 'rounded-full border border-border-subtle bg-transparent px-3 py-1 font-mono text-[10px] text-text-muted transition-colors hover:border-border-cyan hover:text-text-primary'
                        }
                      >
                        {labels[pageIdx]}
                      </button>
                    );
                  })}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      setActivePageIndex((prev) =>
                        prev === 0 ? 2 : ((prev - 1) as PageIndex)
                      )
                    }
                    aria-label="Previous plan page"
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface-1/80 px-2.5 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-border-cyan hover:text-text-primary"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Prev</span>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setActivePageIndex((prev) =>
                        prev === 2 ? 0 : ((prev + 1) as PageIndex)
                      )
                    }
                    aria-label="Next plan page"
                    className="inline-flex items-center gap-1 rounded-lg border border-border-subtle bg-surface-1/80 px-2.5 py-1 text-[11px] font-medium text-text-secondary transition-colors hover:border-border-cyan hover:text-text-primary"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="pt-4">
                {activePageIndex === 0 ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="text-2xl font-bold text-text-primary">
                        {focusedPlan.price}
                      </span>
                      {focusedPlan.period ? (
                        <span className="text-xs text-text-muted">
                          {focusedPlan.period}
                        </span>
                      ) : null}
                      <Badge variant="default" size="sm">
                        {focusedPlan.quotaLabel}
                      </Badge>
                    </div>
                    <h3 className="text-base font-semibold text-text-primary">
                      {focusedPlan.subtitle}
                    </h3>
                    <p className="text-xs leading-relaxed text-text-secondary sm:text-sm">
                      {focusedPlan.summary}
                    </p>
                  </div>
                ) : activePageIndex === 1 ? (
                  <div className="flex flex-col gap-2.5">
                    <h3 className="text-sm font-semibold text-text-primary">
                      Core Capabilities Included in {focusedPlan.name}
                    </h3>
                    <ul className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-text-secondary sm:grid-cols-2">
                      {focusedPlan.features
                        .slice(0, Math.ceil(focusedPlan.features.length / 2))
                        .map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                    </ul>
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    <h3 className="text-sm font-semibold text-text-primary">
                      Extended Limits &amp; Next Step
                    </h3>
                    <ul className="grid grid-cols-1 gap-2 text-xs leading-relaxed text-text-secondary sm:grid-cols-2">
                      {focusedPlan.features
                        .slice(Math.ceil(focusedPlan.features.length / 2))
                        .map((feat) => (
                          <li key={feat} className="flex items-start gap-2">
                            <Check
                              className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                              aria-hidden="true"
                            />
                            <span>{feat}</span>
                          </li>
                        ))}
                    </ul>
                    <div
                      className="pt-1"
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <ButtonLink
                        href={focusedPlan.ctaHref}
                        variant={focusedPlan.highlighted ? 'primary' : 'secondary'}
                        size="md"
                      >
                        {focusedPlan.ctaLabel}
                      </ButtonLink>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="grid w-full grid-cols-1 gap-6 border-t border-border-subtle pt-6 md:grid-cols-2">
              <div className="flex flex-col gap-2">
                <h2 className="text-xl font-bold text-text-primary">
                  {focusedPlan.subtitle}
                </h2>
                <div className="flex flex-wrap items-baseline gap-1.5">
                  <span className="text-3xl font-bold text-text-primary">
                    {focusedPlan.price}
                  </span>
                  {focusedPlan.period ? (
                    <span className="text-xs text-text-muted">
                      {focusedPlan.period}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-sm leading-relaxed text-text-secondary">
                  {focusedPlan.summary}
                </p>
                <div
                  className="mt-4 flex flex-wrap gap-3"
                  onClick={(e) => e.stopPropagation()}
                  onKeyDown={(e) => e.stopPropagation()}
                >
                  <ButtonLink
                    href={focusedPlan.ctaHref}
                    variant={focusedPlan.highlighted ? 'primary' : 'secondary'}
                    size="md"
                  >
                    {focusedPlan.ctaLabel}
                  </ButtonLink>
                  <button
                    type="button"
                    onClick={closeSpotlight}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-border-default px-4 py-2 text-xs font-medium text-text-secondary transition-colors hover:border-border-cyan hover:text-text-primary"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>All 3 Tiers</span>
                  </button>
                </div>
              </div>

              <ul className="flex flex-col gap-2 text-xs leading-relaxed text-text-secondary">
                {focusedPlan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="tier-grid"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-10 overflow-visible pt-12 lg:grid-cols-3 lg:gap-7 lg:pt-16"
          >
            {plans.map((plan, index) => {
              const isOpen = Boolean(openMap[plan.name]);
              return (
                <div
                  key={plan.name}
                  role="region"
                  aria-label={`${plan.name} pricing tier`}
                  onClick={() => focusTier(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      if (e.target === e.currentTarget) {
                        e.preventDefault();
                        focusTier(index);
                      }
                    }
                  }}
                  tabIndex={0}
                  className={
                    plan.highlighted
                      ? 'relative isolate z-10 flex cursor-pointer flex-col items-center gap-6 overflow-visible rounded-2xl border border-border-cyan bg-surface-glass/50 p-6 backdrop-blur-md transition-colors hover:bg-surface-glass/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400'
                      : 'relative isolate z-0 flex cursor-pointer flex-col items-center gap-6 overflow-visible rounded-2xl border border-border-subtle bg-surface-glass/45 p-6 backdrop-blur-md transition-colors hover:z-10 hover:border-border-cyan/60 hover:bg-surface-glass/65 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400'
                  }
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span className="font-mono text-xs font-semibold uppercase tracking-widest text-cyan-300">
                      {plan.name}
                    </span>
                    <div className="flex items-center gap-2">
                      {plan.highlighted ? (
                        <Badge variant="cyan" size="sm" dot>
                          Most Popular
                        </Badge>
                      ) : (
                        <Badge variant="default" size="sm">
                          {plan.quotaLabel}
                        </Badge>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          focusTier(index);
                        }}
                        aria-label={`Center and inspect ${plan.name} tier`}
                        className="rounded-md border border-border-subtle p-1 text-text-muted transition-colors hover:border-border-cyan hover:text-cyan-300"
                      >
                        <Maximize2 className="h-3 w-3" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div
                    className="flex min-h-[14.5rem] w-full items-center justify-center overflow-visible pt-6"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <Folder
                      items={buildPlanItems(plan)}
                      mode="flap"
                      variant="glass"
                      layout="spread"
                      theme={plan.highlighted ? 'cyan' : 'dark'}
                      open={isOpen}
                      onOpenChange={(nextOpen) => {
                        setOpenMap((prev) => ({
                          ...prev,
                          [plan.name]: nextOpen,
                        }));
                      }}
                      zoomOnClick={false}
                      size={folderScale}
                      style={gridFolderStyle}
                      label={plan.subtitle}
                      sublabel={`${plan.price}${plan.period ? ` ${plan.period}` : ''}`}
                      ariaLabel={`${plan.name} tier folder — ${plan.subtitle}, ${plan.price}${plan.period}`}
                    />
                  </div>

                  <div className="flex w-full flex-col gap-3 border-t border-border-subtle pt-4">
                    <p className="text-xs leading-relaxed text-text-secondary">
                      {plan.summary}
                    </p>
                    <ul className="flex flex-col gap-1.5 text-xs text-text-secondary">
                      {plan.features.slice(0, 4).map((feat) => (
                        <li key={feat} className="flex items-start gap-2">
                          <Check
                            className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400"
                            aria-hidden="true"
                          />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                    <div
                      onClick={(e) => e.stopPropagation()}
                      onKeyDown={(e) => e.stopPropagation()}
                    >
                      <ButtonLink
                        href={plan.ctaHref}
                        variant={plan.highlighted ? 'primary' : 'secondary'}
                        size="md"
                        className="mt-1 w-full justify-center"
                      >
                        {plan.ctaLabel}
                      </ButtonLink>
                    </div>
                  </div>
                </div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
