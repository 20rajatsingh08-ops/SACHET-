"use client";

import { ChevronDown, Download, FileCode2, FileText, Printer } from "lucide-react";
import { sanitizeForExport } from "@/lib/redaction-guard";
import { DropdownMenu } from "@/components/ui/DropdownMenu";
import { cn } from "@/lib/utils";

function triggerDownload(filename: string, content: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export interface ExportMenuProps {
  baseFilename: string;
  jsonData: unknown;
  markdownContent: string;
  label?: string;
  className?: string;
}

export function ExportMenu({
  baseFilename,
  jsonData,
  markdownContent,
  label = "Export",
  className,
}: ExportMenuProps) {
  return (
    <DropdownMenu
      align="right"
      widthClass="w-52"
      className={className}
      trigger={({ open, buttonProps }) => (
        <button
          type="button"
          className={cn(
            "inline-flex h-9 items-center gap-2 rounded-lg border px-3.5 text-xs font-medium transition-colors cursor-pointer focus-ring",
            open
              ? "border-border-cyan bg-cyan-softer text-cyan-300"
              : "border-border-default bg-surface-1 text-text-primary hover:border-border-strong hover:bg-surface-2"
          )}
          {...buttonProps}
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{label}</span>
          <ChevronDown
            className={cn("h-3.5 w-3.5 text-text-muted transition-transform", open && "rotate-180")}
            aria-hidden="true"
          />
        </button>
      )}
    >
      {({ close }) => (
        <div className="flex flex-col p-1.5">
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const safePayload = sanitizeForExport(jsonData);
              triggerDownload(
                `${baseFilename}.json`,
                JSON.stringify(safePayload, null, 2),
                "application/json"
              );
              close();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-surface-3 hover:text-text-primary focus-ring cursor-pointer"
          >
            <FileCode2 className="h-3.5 w-3.5 text-cyan-300" aria-hidden="true" />
            Export JSON
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              const safeMarkdown = sanitizeForExport(markdownContent);
              triggerDownload(
                `${baseFilename}.md`,
                safeMarkdown,
                "text/markdown"
              );
              close();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-surface-3 hover:text-text-primary focus-ring cursor-pointer"
          >
            <FileText className="h-3.5 w-3.5 text-purple-300" aria-hidden="true" />
            Export Markdown
          </button>

          <button
            type="button"
            role="menuitem"
            onClick={() => {
              close();
              window.print();
            }}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium text-text-secondary transition-colors hover:bg-surface-3 hover:text-text-primary focus-ring cursor-pointer"
          >
            <Printer className="h-3.5 w-3.5 text-text-muted" aria-hidden="true" />
            Print Report
          </button>
        </div>
      )}
    </DropdownMenu>
  );
}
