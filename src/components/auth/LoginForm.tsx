"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Mail, Sparkles } from "lucide-react";
import { DEMO_CREDENTIALS_HINT } from "@/data/auth";
import { useAuth } from "@/context/AuthContext";
import {
  Button,
  FormField,
  InlineAlert,
  Input,
  PasswordInput,
} from "@/components/ui";
import { AuthCard } from "./AuthCard";
import { SessionExpiredBanner } from "./SessionExpiredBanner";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { login, isLoading, error, configError, clearError } = useAuth();

  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [fieldErrors, setFieldErrors] = React.useState<{
    email?: string;
    password?: string;
  }>({});

  const nextPath = searchParams.get("next");

  const handleFillDemo = () => {
    clearError();
    setFieldErrors({});
    setEmail(DEMO_CREDENTIALS_HINT.email);
    setPassword(DEMO_CREDENTIALS_HINT.password);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();

    const errors: { email?: string; password?: string } = {};
    if (!email.trim() || !email.includes("@")) {
      errors.email = "Enter a valid email address.";
    }
    if (password.length < 6) {
      errors.password = "Password must be at least 6 characters.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const result = await login({ email, password, rememberMe: true });
    if (result.ok) {
      const normalized = email.trim().toLowerCase();
      const target =
        nextPath && nextPath.startsWith("/")
          ? nextPath
          : normalized === DEMO_CREDENTIALS_HINT.email
            ? "/dashboard"
            : "/onboarding";
      router.push(target);
    }
  };

  return (
    <AuthCard
      badge="Sign In"
      title="Welcome back"
      subtitle="Sign in to access your SACHET dashboard, scan history, and policy controls."
      footer={
        <>
          Don&apos;t have an account?{" "}
          <Link
            href="/register"
            className="font-semibold text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
          >
            Create free account
          </Link>
        </>
      }
    >
      <div className="mb-5 flex items-center justify-between gap-2 rounded-lg border border-border-cyan/40 bg-cyan-softer px-3 py-2 text-xs text-text-secondary">
        <span className="truncate font-mono text-[11px]">
          Demo: {DEMO_CREDENTIALS_HINT.email}
        </span>
        <button
          type="button"
          onClick={handleFillDemo}
          className="inline-flex shrink-0 items-center gap-1 rounded px-2 py-0.5 text-[11px] font-medium text-cyan-300 transition-colors hover:bg-cyan-soft focus-ring cursor-pointer"
        >
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          Auto-fill
        </button>
      </div>

      {configError && (
        <InlineAlert severity="critical" title="Configuration Required" className="mb-4">
          {configError}
        </InlineAlert>
      )}

      {error && (
        <InlineAlert
          severity="high"
          onDismiss={clearError}
          className="mb-4"
        >
          {error}
        </InlineAlert>
      )}

      <SessionExpiredBanner className="mb-4" />

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormField
          label="Email address"
          htmlFor="login-email"
          required
          error={fieldErrors.email}
        >
          <Input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) {
                setFieldErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
            placeholder="you@company.com"
            leftIcon={<Mail className="h-4 w-4" />}
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.email)}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="login-password"
          required
          error={fieldErrors.password}
          actionSlot={
            <button
              type="button"
              onClick={handleFillDemo}
              className="text-[11px] font-medium text-text-muted transition-colors hover:text-cyan-300 focus-ring rounded-sm cursor-pointer"
            >
              Use demo password
            </button>
          }
        >
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) {
                setFieldErrors((prev) => ({ ...prev, password: undefined }));
              }
            }}
            placeholder="Enter your password"
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.password)}
          />
        </FormField>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="mt-2"
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>
    </AuthCard>
  );
}
