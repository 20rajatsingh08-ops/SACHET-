import { RouteGuard } from "@/components/auth";
import { AppShell } from "@/components/layout/app";

export default function AppGroupLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <RouteGuard requireAuth requireOnboarding>
      <AppShell>{children}</AppShell>
    </RouteGuard>
  );
}
