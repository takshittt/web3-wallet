import React, { useState } from "react";

interface AddressDisplayProps {
  address: string;
  short?: boolean;
}

export function AddressDisplay({ address, short = true }: AddressDisplayProps) {
  const [copied, setCopied] = useState(false);

  function copy() {
    navigator.clipboard.writeText(address);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  const display = short
    ? `${address.slice(0, 6)}...${address.slice(-4)}`
    : address;

  return (
    <button
      onClick={copy}
      title="Copy address"
      className="inline-flex items-center gap-1.5 rounded-lg bg-gray-100 px-3 py-1.5 text-sm font-mono text-gray-700 hover:bg-gray-200 transition"
    >
      {display}
      <span className="text-xs text-gray-400">{copied ? "✓" : "⎘"}</span>
    </button>
  );
}
