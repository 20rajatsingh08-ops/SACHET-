"use client";

import { useSearchParams } from "next/navigation";
import { InlineAlert } from "@/components/ui/InlineAlert";

export interface SessionExpiredBannerProps {
  visible?: boolean;
  className?: string;
}

export function SessionExpiredBanner({
  visible,
  className,
}: SessionExpiredBannerProps) {
  const searchParams = useSearchParams();
  const reason = searchParams.get("reason");
  const shouldShow = visible ?? reason === "session_expired";

  if (!shouldShow) return null;

  return (
    <InlineAlert
      severity="medium"
      title="Session expired"
      className={className}
    >
      Your previous session timed out or could not be refreshed. Please sign in
      again to continue.
    </InlineAlert>
  );
}
