import type { Metadata } from 'next';
import { Container, Section } from '@/components/layout';
import { DocsPortal } from '@/components/docs/DocsPortal';

export const metadata: Metadata = {
  title: 'SACHET Documentation — Developer & API Reference',
  description:
    "Explore SACHET's cybersecurity platform, REST APIs, 12 specialized AI agents, integration connectors, and security architecture.",
};

export default function DocsPage() {
  return (
    <Section
      spacing="md"
      surface="transparent"
      className="bg-transparent overflow-visible"
    >
      <Container className="overflow-visible">
        <DocsPortal />
      </Container>
    </Section>
  );
}
