"use client";

import * as React from "react";
import {
  ApiError,
  disconnectConnector,
  fetchCrossChannelCorrelations,
  fetchExtensionSettings,
  getConnectorsStatus,
  updateExtensionSettings,
  type ConnectorPlatform,
  type ConnectorStatusItem,
  type CorrelationsResponse,
  type ExtensionConfigResponse,
} from "@/lib/api";
import { Badge, SkeletonBlock } from "@/components/ui";
import { EvidenceDisclaimer } from "@/components/scanners/shared";
import { ApiStatusPill, ErrorBanner } from "@/components/system";
import { ChromeExtensionCard } from "./ChromeExtensionCard";
import { CrossChannelCorrelationsPanel } from "./CrossChannelCorrelationsPanel";
import { EmailConnectorsCard } from "./EmailConnectorsCard";
import { ExtensionSettingsCard } from "./ExtensionSettingsCard";
import { ExtensionSyncCard } from "./ExtensionSyncCard";
import { SmsProtectionCard } from "./SmsProtectionCard";
import { SocialShareCard } from "./SocialShareCard";
import { TelegramBotCard } from "./TelegramBotCard";
import { WhatsAppCard } from "./WhatsAppCard";
import { YouTubeAnalyzerCard } from "./YouTubeAnalyzerCard";

export function IntegrationsView() {
  const [extConfig, setExtConfig] =
    React.useState<ExtensionConfigResponse | null>(null);
  const [part1Status, setPart1Status] = React.useState<ConnectorStatusItem[]>([]);
  const [correlations, setCorrelations] =
    React.useState<CorrelationsResponse | null>(null);
  const [corrLoading, setCorrLoading] = React.useState(false);
  const [part1Busy, setPart1Busy] = React.useState(false);
  const [autoUrlCheck, setAutoUrlCheck] = React.useState(true);
  const [historySync, setHistorySync] = React.useState(true);
  const [isMocked, setIsMocked] = React.useState(false);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<ApiError | null>(null);

  const loadConfig = React.useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [response, part1Resp, corrResp] = await Promise.all([
        fetchExtensionSettings(),
        getConnectorsStatus(),
        fetchCrossChannelCorrelations(),
      ]);
      setExtConfig(response.data);
      setPart1Status(part1Resp.data);
      setCorrelations(corrResp.data);
      setIsMocked(response.mocked);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Failed to load extension settings.",
              retryable: true,
            })
      );
    } finally {
      setLoading(false);
    }
  }, []);

  React.useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  const handleToggleExtSetting = async (
    key: keyof ExtensionConfigResponse["settings"],
    next: boolean
  ) => {
    if (!extConfig) return;
    setError(null);
    const optimistic = {
      ...extConfig,
      settings: { ...extConfig.settings, [key]: next },
    };
    setExtConfig(optimistic);
    try {
      const updated = await updateExtensionSettings({ [key]: next });
      setExtConfig(updated.data);
    } catch (err) {
      setExtConfig(extConfig);
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Failed to sync extension settings.",
              retryable: true,
            })
      );
    }
  };

  const handleToggleExtInstalled = async () => {
    if (!extConfig) return;
    setError(null);
    const nextInstalled = !extConfig.installed;
    setExtConfig({ ...extConfig, installed: nextInstalled });
    try {
      const updated = await updateExtensionSettings({ installed: nextInstalled });
      setExtConfig(updated.data);
    } catch (err) {
      setExtConfig(extConfig);
      setError(
        err instanceof ApiError
          ? err
          : new ApiError({
              code: "UNKNOWN",
              message: "Failed to update extension connection status.",
              retryable: true,
            })
      );
    }
  };

  const handlePart1Toggle = async (
    platform: ConnectorPlatform,
    connect: boolean
  ) => {
    setPart1Busy(true);
    try {
      if (!connect) {
        await disconnectConnector(platform);
      }
      setPart1Status((prev) =>
        prev.map((item) =>
          item.platform === platform ? { ...item, enabled: connect } : item
        )
      );
    } finally {
      setPart1Busy(false);
    }
  };

  const refreshCorrelations = React.useCallback(async () => {
    setCorrLoading(true);
    try {
      const resp = await fetchCrossChannelCorrelations();
      setCorrelations(resp.data);
    } finally {
      setCorrLoading(false);
    }
  }, []);

  const telegramStatus = part1Status.find((s) => s.platform === "telegram");
  const youtubeStatus = part1Status.find((s) => s.platform === "youtube");
  const gmailStatus = part1Status.find((s) => s.platform === "gmail");
  const outlookStatus = part1Status.find((s) => s.platform === "outlook");
  const whatsappStatus = part1Status.find((s) => s.platform === "whatsapp");
  const smsStatus = part1Status.find((s) => s.platform === "sms");
  const instagramStatus = part1Status.find((s) => s.platform === "instagram");
  const facebookStatus = part1Status.find((s) => s.platform === "facebook");

  return (
    <div className="flex flex-col gap-6">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="purple" size="sm" dot>
            System · Connectors &amp; Extensions
          </Badge>
          <ApiStatusPill status={isMocked ? "mock" : "online"} />
        </div>
        <h1 className="mt-2.5 text-2xl font-bold tracking-tight text-text-primary sm:text-3xl">
          Integrations
        </h1>
        <p className="mt-1 max-w-2xl text-sm text-text-secondary">
          Manage Chrome Extension (Manifest V3), email/alert connectors, and
          threat-intelligence feeds with explicit permission scopes and consent toggles.
        </p>
      </div>

      {error && <ErrorBanner error={error} onRetry={loadConfig} />}

      {loading || !extConfig ? (
        <SkeletonBlock variant="card" className="h-64" />
      ) : (
        <>
          <ChromeExtensionCard />
          <ExtensionSettingsCard
            config={extConfig}
            onToggleSetting={handleToggleExtSetting}
            onToggleInstalled={handleToggleExtInstalled}
          />
          <ExtensionSyncCard
            connected={extConfig.installed}
            lastHeartbeat={extConfig.lastHeartbeat}
            autoUrlCheck={autoUrlCheck}
            historySync={historySync}
            onToggleAutoUrlCheck={setAutoUrlCheck}
            onToggleHistorySync={setHistorySync}
          />
          {telegramStatus || youtubeStatus ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              {telegramStatus ? (
                <TelegramBotCard
                  status={telegramStatus}
                  busy={part1Busy}
                  onToggleConnection={(connect) =>
                    handlePart1Toggle("telegram", connect)
                  }
                />
              ) : null}
              {youtubeStatus ? (
                <YouTubeAnalyzerCard
                  status={youtubeStatus}
                  busy={part1Busy}
                  onDisconnect={() => handlePart1Toggle("youtube", false)}
                />
              ) : null}
            </div>
          ) : null}
          {gmailStatus || outlookStatus || whatsappStatus ? (
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <EmailConnectorsCard
                gmailStatus={gmailStatus}
                outlookStatus={outlookStatus}
                busy={part1Busy}
                onDisconnect={(provider) => handlePart1Toggle(provider, false)}
              />
              {whatsappStatus ? (
                <WhatsAppCard
                  status={whatsappStatus}
                  busy={part1Busy}
                  onToggleConnection={(connect) =>
                    handlePart1Toggle("whatsapp", connect)
                  }
                />
              ) : null}
            </div>
          ) : null}
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <SmsProtectionCard
              status={smsStatus}
              busy={part1Busy}
              onDisconnect={() => handlePart1Toggle("sms", false)}
              onScanComplete={refreshCorrelations}
            />
            <SocialShareCard
              instagramStatus={instagramStatus}
              facebookStatus={facebookStatus}
              onScanComplete={refreshCorrelations}
            />
          </div>
          <CrossChannelCorrelationsPanel
            data={correlations}
            loading={corrLoading}
            onRefresh={refreshCorrelations}
          />
        </>
      )}

      <EvidenceDisclaimer
        title="Least-Privilege Integration Policy"
        notes={[
          "All toggles sync via live GET/PATCH /api/v1/extension/settings and /api/v1/integrations/* endpoints.",
          "Revoking consent immediately halts outbound enrichment for the corresponding connector.",
        ]}
      />
    </div>
  );
}
