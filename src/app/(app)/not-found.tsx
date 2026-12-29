import { FileQuestion } from "lucide-react";
import { ButtonLink, Card } from "@/components/ui";
import { EmptyState } from "@/components/dashboard/EmptyState";

export default function AppNotFound() {
  return (
    <Card variant="default" padding="lg">
      <EmptyState
        icon={<FileQuestion className="h-5 w-5 text-warning-400" aria-hidden="true" />}
        title="Workspace route not found"
        description="That dashboard page or scan resource could not be located."
        action={
          <>
            <ButtonLink href="/dashboard" variant="primary" size="sm">
              Back to Dashboard
            </ButtonLink>
            <ButtonLink href="/scan" variant="secondary" size="sm">
              Open Scanner
            </ButtonLink>
          </>
        }
      />
    </Card>
  );
}
