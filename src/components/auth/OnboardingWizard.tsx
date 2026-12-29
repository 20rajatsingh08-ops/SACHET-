"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, CheckCircle2 } from "lucide-react";
import {
  DEFAULT_INTEGRATIONS,
  DEFAULT_ONBOARDING_PREFERENCES,
  PROTECTION_GOAL_OPTIONS,
} from "@/data/auth";
import { SCAN_MODALITIES, type ModalityId } from "@/data/home";
import { useAuth } from "@/context/AuthContext";
import type { OnboardingPreferences, ProtectionGoal } from "@/types/app";
import {
  Button,
  Chip,
  InlineAlert,
  Toggle,
} from "@/components/ui";
import { AuthCard } from "./AuthCard";
import { GoalOptionCard } from "./GoalOptionCard";
import { IntegrationPreviewRow } from "./IntegrationPreviewRow";
import { OnboardingStepper, type OnboardingStepMeta } from "./OnboardingStepper";

const STEPS: OnboardingStepMeta[] = [
  { id: "goals", label: "Goals", subtitle: "What to protect" },
  { id: "privacy", label: "Privacy", subtitle: "Redaction defaults" },
  { id: "integrations", label: "Integrations", subtitle: "Optional tools" },
];

export function OnboardingWizard() {
  const router = useRouter();
  const { user, completeOnboarding, isLoading, error } = useAuth();

  const [step, setStep] = React.useState(0);
  const [prefs, setPrefs] = React.useState<OnboardingPreferences>(
    DEFAULT_ONBOARDING_PREFERENCES
  );
  const [enabledIntegrations, setEnabledIntegrations] = React.useState<
    Record<string, boolean>
  >({
    "chrome-mv3": true,
    "gmail-guard": false,
    "slack-alerts": false,
    "rest-api": true,
  });

  const handleToggleGoal = (id: ProtectionGoal, next: boolean) => {
    setPrefs((prev) => ({
      ...prev,
      goals: next
        ? Array.from(new Set([...prev.goals, id]))
        : prev.goals.filter((g) => g !== id),
    }));
  };

  const handleToggleModality = (id: ModalityId) => {
    setPrefs((prev) => {
      const exists = prev.modalities.includes(id);
      return {
        ...prev,
        modalities: exists
          ? prev.modalities.filter((m) => m !== id)
          : [...prev.modalities, id],
      };
    });
  };

  const handleFinish = async () => {
    const result = await completeOnboarding(prefs);
    if (result.ok) {
      router.push("/dashboard");
    }
  };

  const handleSkip = async () => {
    const result = await completeOnboarding(DEFAULT_ONBOARDING_PREFERENCES);
    if (result.ok) {
      router.push("/dashboard");
    }
  };

  const isFirst = step === 0;
  const isLast = step === STEPS.length - 1;

  return (
    <AuthCard
      maxWidth="2xl"
      badge={user ? `Setup · ${user.name}` : "Workspace Setup"}
      badgeVariant="cyan"
      title={
        step === 0
          ? "Choose your protection goals"
          : step === 1
            ? "Configure privacy & redaction defaults"
            : "Preview optional integrations"
      }
      subtitle={
        step === 0
          ? "Select the threat areas you care about most so we can tailor your SACHET dashboard."
          : step === 1
            ? "Control how data is handled before scanning. Every setting remains editable inside Settings."
            : "Enable any companion tools you'd like previewed in your workspace."
      }
    >
      <OnboardingStepper
        steps={STEPS}
        currentStep={step}
        onStepClick={setStep}
        className="mb-6"
      />

      {error && (
        <InlineAlert severity="high" className="mb-5">
          {error}
        </InlineAlert>
      )}

      {/* Step 1: Primary Protection Goals */}
      {step === 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {PROTECTION_GOAL_OPTIONS.map((option) => (
            <GoalOptionCard
              key={option.id}
              option={option}
              selected={prefs.goals.includes(option.id)}
              onToggle={handleToggleGoal}
            />
          ))}
        </div>
      )}

      {/* Step 2: Privacy & Redaction Defaults */}
      {step === 1 && (
        <div className="flex flex-col gap-5">
          <div className="divide-y divide-border-subtle rounded-xl border border-border-default bg-surface-1 px-4 sm:px-5">
            <div className="py-4">
              <Toggle
                checked={prefs.zeroRetention}
                onChange={(zeroRetention) =>
                  setPrefs((prev) => ({ ...prev, zeroRetention }))
                }
                label="Strict Zero-Retention Mode"
                description="Automatically discard scanned payloads immediately after verdict synthesis."
                tone="cyan"
              />
            </div>
            <div className="py-4">
              <Toggle
                checked={prefs.browserAlerts}
                onChange={(browserAlerts) =>
                  setPrefs((prev) => ({ ...prev, browserAlerts }))
                }
                label="Real-Time Phishing Warnings"
                description="Show immediate high-risk alerts for lookalike URLs and disguised downloads."
                tone="purple"
              />
            </div>
            <div className="py-4">
              <Toggle
                checked={prefs.emailDigest}
                onChange={(emailDigest) =>
                  setPrefs((prev) => ({ ...prev, emailDigest }))
                }
                label="Weekly Posture Summary"
                description="Receive a concise digest of blocked threats and trust score changes."
                tone="cyan"
              />
            </div>
          </div>

          <div className="rounded-xl border border-border-subtle bg-bg-elevated p-4">
            <p className="mb-2.5 text-xs font-semibold uppercase tracking-wider text-text-muted">
              Default Quick-Scan Modalities
            </p>
            <div className="flex flex-wrap gap-2">
              {SCAN_MODALITIES.map((modality) => (
                <Chip
                  key={modality.id}
                  active={prefs.modalities.includes(modality.id)}
                  size="sm"
                  onClick={() => handleToggleModality(modality.id)}
                >
                  {modality.label}
                </Chip>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Step 3: Optional Integrations Preview */}
      {step === 2 && (
        <div className="flex flex-col gap-3">
          {DEFAULT_INTEGRATIONS.map((integration) => (
            <IntegrationPreviewRow
              key={integration.id}
              integration={integration}
              enabled={Boolean(enabledIntegrations[integration.id])}
              onToggle={(id, next) =>
                setEnabledIntegrations((prev) => ({ ...prev, [id]: next }))
              }
            />
          ))}
          <InlineAlert severity="info" className="mt-2">
            Preview toggles configure your mock dashboard state — no third-party
            OAuth permissions are requested during setup.
          </InlineAlert>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-7 flex flex-col-reverse gap-3 border-t border-border-subtle pt-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2">
          {!isFirst && (
            <Button
              type="button"
              variant="secondary"
              size="md"
              leftIcon={<ArrowLeft className="h-4 w-4" aria-hidden="true" />}
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={isLoading}
            >
              Back
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="md"
            onClick={handleSkip}
            disabled={isLoading}
          >
            Skip for now
          </Button>
        </div>

        {isLast ? (
          <Button
            type="button"
            variant="primary"
            size="md"
            isLoading={isLoading}
            rightIcon={<CheckCircle2 className="h-4 w-4" aria-hidden="true" />}
            onClick={handleFinish}
          >
            {isLoading ? "Saving workspace..." : "Finish & Open Dashboard"}
          </Button>
        ) : (
          <Button
            type="button"
            variant="primary"
            size="md"
            rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            onClick={() => setStep((s) => Math.min(STEPS.length - 1, s + 1))}
          >
            Continue
          </Button>
        )}
      </div>
    </AuthCard>
  );
}
