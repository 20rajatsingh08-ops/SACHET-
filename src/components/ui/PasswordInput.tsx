"use client";

import * as React from "react";
import { Eye, EyeOff, Lock } from "lucide-react";
import { cn } from "@/lib/utils";
import { Input, type InputProps } from "./Input";
import { PasswordStrengthBar } from "./PasswordStrengthBar";

export interface PasswordInputProps
  extends Omit<InputProps, "type" | "rightElement"> {
  showStrength?: boolean;
  showStrengthHint?: boolean;
  hideLeadingIcon?: boolean;
}

export const PasswordInput = React.forwardRef<HTMLInputElement, PasswordInputProps>(
  (
    {
      showStrength = false,
      showStrengthHint = false,
      hideLeadingIcon = false,
      leftIcon,
      value,
      onChange,
      className,
      ...props
    },
    ref
  ) => {
    const [visible, setVisible] = React.useState(false);
    const [internalValue, setInternalValue] = React.useState("");

    const currentValue = typeof value === "string" ? value : internalValue;

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
      if (value === undefined) {
        setInternalValue(event.target.value);
      }
      onChange?.(event);
    };

    return (
      <div className="flex w-full flex-col gap-2">
        <Input
          ref={ref}
          type={visible ? "text" : "password"}
          value={value}
          onChange={handleChange}
          leftIcon={
            hideLeadingIcon
              ? undefined
              : (leftIcon ?? <Lock className="h-4 w-4" />)
          }
          rightElement={
            <button
              type="button"
              onClick={() => setVisible((prev) => !prev)}
              aria-label={visible ? "Hide password" : "Show password"}
              aria-pressed={visible}
              className="inline-flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-surface-2 hover:text-text-primary focus-ring"
            >
              {visible ? (
                <EyeOff className="h-4 w-4" aria-hidden="true" />
              ) : (
                <Eye className="h-4 w-4" aria-hidden="true" />
              )}
            </button>
          }
          className={cn(className)}
          {...props}
        />

        {showStrength && (
          <PasswordStrengthBar value={currentValue} showHint={showStrengthHint} />
        )}
      </div>
    );
  }
);

PasswordInput.displayName = "PasswordInput";
