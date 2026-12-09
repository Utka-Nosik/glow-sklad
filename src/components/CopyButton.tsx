"use client";

import { useState } from "react";

export function CopyButton({ text, label = "Скопировать адрес" }: { text: string; label?: string }) {
  const [copied, setCopied] = useState(false);

  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setCopied(true);
          setTimeout(() => setCopied(false), 1800);
        } catch {}
      }}
      className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-berry hover:underline"
    >
      {copied ? "✓ Адрес скопирован" : label}
    </button>
  );
}
