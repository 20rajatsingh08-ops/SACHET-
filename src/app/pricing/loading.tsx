import { Container, Section } from '@/components/layout';

export default function PricingLoading() {
  return (
    <Section spacing="md" surface="transparent" className="bg-transparent">
      <Container>
        <div className="flex animate-pulse flex-col gap-10">
          <div className="flex flex-col gap-3">
            <div className="h-5 w-28 rounded-full bg-surface-2/80" />
            <div className="h-9 w-full max-w-xl rounded-xl bg-surface-2/80" />
            <div className="h-4 w-full max-w-2xl rounded-lg bg-surface-2/60" />
          </div>
          <div className="grid grid-cols-1 gap-7 pt-8 lg:grid-cols-3">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-[28rem] rounded-2xl border border-border-subtle bg-surface-glass/40 p-6 backdrop-blur-md"
              />
            ))}
          </div>
        </div>
      </Container>
    </Section>
  );
}
