import { RegisterForm, RouteGuard } from "@/components/auth";

export default function RegisterPage() {
  return (
    <RouteGuard requireAuth={false} redirectIfAuthenticated="/dashboard">
      <RegisterForm />
    </RouteGuard>
  );
}
