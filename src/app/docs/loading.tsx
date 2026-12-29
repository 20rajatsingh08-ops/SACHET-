import { Container, Section } from '@/components/layout';

export default function DocsLoading() {
  return (
    <Section spacing="md" surface="transparent" className="bg-transparent">
      <Container>
        <div className="flex animate-pulse flex-col gap-10">
          <div className="flex flex-col gap-3">
            <div className="h-5 w-32 rounded-full bg-surface-2/80" />
            <div className="h-10 w-full max-w-md rounded-xl bg-surface-2/80" />
            <div className="h-4 w-full max-w-2xl rounded-lg bg-surface-2/60" />
          </div>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-[16.5rem_minmax(0,1fr)]">
            <div className="hidden h-80 rounded-2xl border border-border-subtle bg-surface-glass/40 lg:block" />
            <div className="flex flex-col gap-6">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-56 rounded-2xl border border-border-subtle bg-surface-glass/40"
                />
              ))}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
