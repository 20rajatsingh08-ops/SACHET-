"use client";

import * as React from "react";
import { Check, Save } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Badge, Button, Card, Input } from "@/components/ui";

export function ProfileSettingsTab() {
  const { user } = useAuth();
  const [name, setName] = React.useState(user?.name ?? "Alex Morgan");
  const [org, setOrg] = React.useState(user?.organization ?? "SACHET Labs");
  const [saved, setSaved] = React.useState(false);

  const handleSave = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <Card variant="default" padding="md">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-subtle pb-4">
        <div>
          <h2 className="text-base font-semibold text-text-primary">
            Profile Settings
          </h2>
          <p className="text-xs text-text-muted">
            Local mock account metadata used across your workspace.
          </p>
        </div>
        <Badge variant="cyan" size="sm">
          Role: {user?.role ?? "analyst"}
        </Badge>
      </div>

      <form onSubmit={handleSave} className="mt-5 flex max-w-xl flex-col gap-4">
        <Input
          label="Full Name"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            setSaved(false);
          }}
        />
        <Input
          label="Email Address"
          value={user?.email ?? "demo@cyberguard.ai"}
          disabled
          hint="Email changes require identity provider re-verification."
        />
        <Input
          label="Organization"
          value={org}
          onChange={(e) => {
            setOrg(e.target.value);
            setSaved(false);
          }}
        />

        <div className="flex items-center gap-3 pt-2">
          <Button
            type="submit"
            variant="primary"
            size="sm"
            leftIcon={
              saved ? (
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <Save className="h-3.5 w-3.5" aria-hidden="true" />
              )
            }
          >
            {saved ? "Saved" : "Save Profile"}
          </Button>
          {saved && (
            <span className="text-xs text-success-400">
              Preferences updated in session.
            </span>
          )}
        </div>
      </form>
    </Card>
  );
}
