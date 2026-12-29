import { Settings2 } from "lucide-react";
import type { IntegrationStatus } from "@/types/app";
import { Badge, ButtonLink, Card } from "@/components/ui";
import { IntegrationChipCard } from "./IntegrationChipCard";

export interface IntegrationsStripProps {
  integrations: IntegrationStatus[];
}

export function IntegrationsStrip({ integrations }: IntegrationsStripProps) {
  const connectedCount = integrations.filter((i) => i.state === "connected").length;

  return (
    <Card variant="default" padding="md">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2.5">
          <h2 className="text-base font-semibold text-text-primary">
            Connected Integrations
          </h2>
          <Badge variant="success" size="sm" dot>
            {connectedCount}/{integrations.length} Active
          </Badge>
        </div>

        <ButtonLink
          href="/integrations"
          variant="outline"
          size="sm"
          leftIcon={<Settings2 className="h-3.5 w-3.5" aria-hidden="true" />}
        >
          Manage
        </ButtonLink>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {integrations.map((integration) => (
          <IntegrationChipCard key={integration.id} integration={integration} />
        ))}
      </div>
    </Card>
  );
}
