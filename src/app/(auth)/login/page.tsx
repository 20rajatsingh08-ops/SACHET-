import * as React from "react";
import { LoginForm, RouteGuard } from "@/components/auth";
import { SkeletonBlock } from "@/components/ui";

export default function LoginPage() {
  return (
    <RouteGuard requireAuth={false} redirectIfAuthenticated="/dashboard">
      <React.Suspense
        fallback={<SkeletonBlock variant="card" className="h-[460px] max-w-md" />}
      >
        <LoginForm />
      </React.Suspense>
    </RouteGuard>
  );
}
