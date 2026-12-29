import { TRUST_EVIDENCE_ITEMS } from "@/data/trust";
import { Section, SectionHeader } from "@/components/layout";
import { TrustCard } from "./TrustCard";

export function TrustEvidenceSection() {
  return (
    <Section id="trust" spacing="md" surface="elevated" borderedBottom>
      <SectionHeader
        badge="Trust & Evidence"
        badgeVariant="success"
        title="Explainable Security You Can Verify"
        description="Built to earn trust through calibrated confidence, traceable citations, transparent limits, and user-controlled privacy defaults."
      />

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {TRUST_EVIDENCE_ITEMS.map((item) => (
          <TrustCard key={item.id} item={item} />
        ))}
      </div>
    </Section>
  );
}
