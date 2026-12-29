"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Mail, User as UserIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import {
  Button,
  FormField,
  InlineAlert,
  Input,
  PasswordInput,
} from "@/components/ui";
import { AuthCard } from "./AuthCard";

interface RegisterErrors {
  name?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  terms?: string;
}

export function RegisterForm() {
  const router = useRouter();
  const { register, isLoading, error, clearError } = useAuth();

  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [acceptedTerms, setAcceptedTerms] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<RegisterErrors>({});

  const clearFieldError = (key: keyof RegisterErrors) => {
    setFieldErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    clearError();

    const errors: RegisterErrors = {};
    if (name.trim().length < 2) {
      errors.name = "Enter your full name (at least 2 characters).";
    }
    if (!email.trim() || !email.includes("@")) {
      errors.email = "Enter a valid email address.";
    }
    if (password.length < 8) {
      errors.password = "Use at least 8 characters for account security.";
    }
    if (confirmPassword !== password) {
      errors.confirmPassword = "Passwords do not match.";
    }
    if (!acceptedTerms) {
      errors.terms = "You must acknowledge the privacy & consent notice.";
    }

    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) return;

    const result = await register({
      name,
      email,
      password,
      acceptedTerms,
    });

    if (result.ok) {
      router.push("/onboarding");
    }
  };

  return (
    <AuthCard
      badge="Create Account"
      badgeVariant="purple"
      title="Start protecting your digital world"
      subtitle="Create your local SACHET workspace and configure privacy defaults in under a minute."
      footer={
        <>
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-cyan-300 transition-colors hover:text-cyan-400 focus-ring rounded-sm"
          >
            Sign in
          </Link>
        </>
      }
    >
      {error && (
        <InlineAlert
          severity="high"
          onDismiss={clearError}
          className="mb-4"
        >
          {error}
        </InlineAlert>
      )}

      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <FormField
          label="Full name"
          htmlFor="register-name"
          required
          error={fieldErrors.name}
        >
          <Input
            id="register-name"
            type="text"
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              clearFieldError("name");
            }}
            placeholder="Alex Morgan"
            leftIcon={<UserIcon className="h-4 w-4" />}
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.name)}
          />
        </FormField>

        <FormField
          label="Email address"
          htmlFor="register-email"
          required
          error={fieldErrors.email}
        >
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              clearFieldError("email");
            }}
            placeholder="alex@company.com"
            leftIcon={<Mail className="h-4 w-4" />}
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.email)}
          />
        </FormField>

        <FormField
          label="Password"
          htmlFor="register-password"
          required
          error={fieldErrors.password}
        >
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              clearFieldError("password");
            }}
            placeholder="Create a strong password"
            showStrength
            showStrengthHint
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.password)}
          />
        </FormField>

        <FormField
          label="Confirm password"
          htmlFor="register-confirm-password"
          required
          error={fieldErrors.confirmPassword}
        >
          <PasswordInput
            id="register-confirm-password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(e) => {
              setConfirmPassword(e.target.value);
              clearFieldError("confirmPassword");
            }}
            placeholder="Re-enter your password"
            disabled={isLoading}
            aria-invalid={Boolean(fieldErrors.confirmPassword)}
          />
        </FormField>

        <div className="flex flex-col gap-1.5 pt-1">
          <label
            htmlFor="register-terms"
            className="flex items-start gap-2.5 text-xs leading-relaxed text-text-secondary cursor-pointer select-none"
          >
            <input
              id="register-terms"
              type="checkbox"
              checked={acceptedTerms}
              onChange={(e) => {
                setAcceptedTerms(e.target.checked);
                clearFieldError("terms");
              }}
              className="sr-only"
            />
            <span
              aria-hidden="true"
              className={cn(
                "mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors",
                acceptedTerms
                  ? "border-cyan-300 bg-cyan-400 text-text-inverse"
                  : "border-border-strong bg-bg-elevated text-transparent"
              )}
            >
              <Check className="h-3 w-3 stroke-[3]" />
            </span>
            <span>
              I agree to the{" "}
              <Link
                href="/#privacy"
                className="text-cyan-300 underline decoration-border-cyan underline-offset-2 hover:text-cyan-400"
              >
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link
                href="/#privacy"
                className="text-cyan-300 underline decoration-border-cyan underline-offset-2 hover:text-cyan-400"
              >
                Privacy &amp; Zero-Retention Policy
              </Link>
              .
            </span>
          </label>
          {fieldErrors.terms && (
            <p role="alert" className="pl-6 text-xs text-danger-400">
              {fieldErrors.terms}
            </p>
          )}
        </div>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          fullWidth
          isLoading={isLoading}
          rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
          className="mt-2"
        >
          {isLoading ? "Creating account..." : "Create Account"}
        </Button>
      </form>
    </AuthCard>
  );
}
