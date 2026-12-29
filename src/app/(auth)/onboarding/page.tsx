import { OnboardingWizard, RouteGuard } from "@/components/auth";

export default function OnboardingPage() {
  return (
    <RouteGuard requireAuth={true} requireOnboarding={false}>
      <OnboardingWizard />
    </RouteGuard>
  );
}
