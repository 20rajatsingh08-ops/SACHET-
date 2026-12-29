"use client";

import * as React from "react";
import { Activity, Database, Lock, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui";
import { DataRetentionTab } from "./DataRetentionTab";
import { DiagnosticsTab } from "./DiagnosticsTab";
import { PrivacyDefaultsTab } from "./PrivacyDefaultsTab";
import { ProfileSettingsTab } from "./ProfileSettingsTab";

type SettingsTabId = "profile" | "privacy" | "retention" | "diagnostics";

const TABS: { id: SettingsTabId; label: string; icon: React.ReactNode }[] = [
  { id: "profile", label: "Profile", icon: <User className="h-4 w-4" aria-hidden="true" /> },
  { id: "privacy", label: "Privacy & Redaction", icon: <Lock className="h-4 w-4" aria-hidden="true" /> },
  { id: "retention", label: "Data Retention", icon: <Database className="h-4 w-4" aria-hidden="true" /> },
  { id: "diagnostics", label: "API Diagnostics", icon: <Activity className="h-4 w-4" aria-hidden="true" /> },
];

export function SettingsView() {
  const [activeTab, setActiveTab] = React.useState<SettingsTabId>("profile");

  const handleTabKeyDown = (event: React.KeyboardEvent, index: number) => {
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveTab(TABS[(index + 1) % TABS.length].id);
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveTab(TABS[(index - 1 + TABS.length) % TABS.length].id);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <Badge variant="cyan" size="sm" dot>
          System · Workspace Preferences
        </Badge>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Settings
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Manage your profile, privacy &amp; redaction defaults, data retention,
          and API diagnostics from one modular workspace.
        </p>
      </div>

      {/* Accessible Tab Bar */}
      <div
        role="tablist"
        aria-label="Settings sections"
        className="flex flex-wrap gap-2 border-b border-border-subtle pb-3"
      >
        {TABS.map((tab, index) => {
          const isSelected = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              id={`settings-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isSelected}
              aria-controls={`settings-panel-${tab.id}`}
              tabIndex={isSelected ? 0 : -1}
              onClick={() => setActiveTab(tab.id)}
              onKeyDown={(e) => handleTabKeyDown(e, index)}
              className={cn(
                "inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer focus-ring",
                isSelected
                  ? "border-border-cyan bg-cyan-soft text-cyan-300"
                  : "border-transparent bg-surface-1 text-text-secondary hover:border-border-default hover:text-text-primary"
              )}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Active Tab Panel */}
      <div
        role="tabpanel"
        id={`settings-panel-${activeTab}`}
        aria-labelledby={`settings-tab-${activeTab}`}
      >
        {activeTab === "profile" && <ProfileSettingsTab />}
        {activeTab === "privacy" && <PrivacyDefaultsTab />}
        {activeTab === "retention" && <DataRetentionTab />}
        {activeTab === "diagnostics" && <DiagnosticsTab />}
      </div>
    </div>
  );
}
