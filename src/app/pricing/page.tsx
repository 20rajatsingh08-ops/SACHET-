import { Container, Section } from '@/components/layout';
import {
  PricingFolders,
  type PricingPlan,
} from '@/components/pricing/PricingFolders';
import { Badge, ButtonLink, Card } from '@/components/ui';

const PRO_PRICE = process.env.NEXT_PUBLIC_PRO_PRICE?.trim() || '$29';

const PLANS: PricingPlan[] = [
  {
    name: 'FREE',
    subtitle: 'Essential Digital Protection',
    price: '$0',
    period: '/ forever',
    quotaLabel: 'Personal Quota',
    summary:
      'Protect yourself against common online threats with essential cybersecurity tools.',
    features: [
      'Basic URL and website safety checks',
      'Phishing and suspicious message detection',
      'Basic threat analysis and risk explanations',
      'Essential Chrome extension protection',
      'Basic privacy and sensitive-data checks',
      'Limited scan history',
    ],
    ctaLabel: 'Get Started Free',
    ctaHref: '/dashboard',
    highlighted: false,
  },
  {
    name: 'PRO',
    subtitle: 'Advanced AI Security Intelligence',
    price: PRO_PRICE,
    period: PRO_PRICE.toLowerCase() === 'custom' ? '' : '/ month',
    quotaLabel: 'Extended Limits',
    summary:
      'Go beyond basic security checks with deeper analysis, advanced privacy protection and more powerful threat intelligence.',
    features: [
      'Everything included in Free',
      'Higher monthly security scan limits',
      'Advanced phishing and impersonation detection',
      'AI-generated media authenticity analysis',
      'Advanced document and AI prompt privacy scanning',
      'Detailed security reports and recommendations',
      'Extended scan history',
      'Advanced Chrome extension protection',
      'Connected threat intelligence insights',
      'Priority processing, where available',
    ],
    ctaLabel: 'Upgrade to Pro',
    ctaHref: '/register?plan=pro',
    highlighted: true,
  },
  {
    name: 'ENTERPRISE',
    subtitle: 'Unified Security for Teams',
    price: 'Custom pricing',
    period: '',
    quotaLabel: 'Team Workspaces',
    summary:
      'Give your organization a centralized platform for managing digital security intelligence and responding to emerging threats.',
    features: [
      'Everything included in Pro',
      'Centralized team security dashboard',
      'Multiple users and team workspaces',
      'Shared threat intelligence and alerts',
      'Organization-wide security reporting',
      'Role-based access management',
      'Audit logs and administrative controls',
      'Custom integrations',
      'Dedicated deployment options',
      'Onboarding and security support',
    ],
    ctaLabel: 'Contact Sales',
    ctaHref: '/docs',
    highlighted: false,
  },
];

export default function PricingPage() {
  return (
    <Section spacing="md" surface="transparent" className="bg-transparent overflow-visible">
      <Container className="overflow-visible">
        <div className="flex flex-col gap-10 overflow-visible">
          <div className="flex flex-col gap-3">
            <Badge variant="purple" size="sm" dot>
              SACHET Plans
            </Badge>
            <h1 className="text-3xl font-bold tracking-tight text-text-primary sm:text-4xl">
              Find the Right Protection for Your Digital World
            </h1>
            <p className="max-w-2xl text-sm text-text-secondary">
              Choose a SACHET plan that matches your security needs. Start with
              essential protection for free or unlock advanced AI-powered
              security intelligence.
            </p>
          </div>

          <PricingFolders plans={PLANS} />

          <Card
            variant="elevated"
            padding="lg"
            className="flex flex-col items-start justify-between gap-4 border-border-subtle sm:flex-row sm:items-center"
          >
            <div>
              <h2 className="text-lg font-semibold text-text-primary">
                Your Security. Your Choice. Your SACHET.
              </h2>
              <p className="mt-1 text-xs text-text-secondary">
                Start with essential protection and expand your security
                capabilities as your needs grow.
              </p>
            </div>
            <ButtonLink href="/dashboard" variant="primary" size="md">
              Get Started Free
            </ButtonLink>
          </Card>
        </div>
      </Container>
    </Section>
  );
}
