import React, { useState, useEffect } from "react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { AddressDisplay } from "../components/AddressDisplay";
import { Input } from "../components/Input";
import { Alert } from "../components/Alert";
import type { UnlockedWallet } from "@web3-wallet/wallet-core";

type Tab = "assets" | "send" | "receive" | "activity";

interface Props {
  wallet: UnlockedWallet;
  onLock: () => void;
  /** Injected by the app — calls viem sendTransaction and returns the tx hash */
  onSend: (to: string, amount: string) => Promise<string>;
}

export function DashboardScreen({ wallet, onLock, onSend }: Props) {
  const [tab, setTab] = useState<Tab>("assets");
  const [balance, setBalance] = useState<string | null>(null);
  const [sendTo, setSendTo] = useState("");
  const [sendAmount, setSendAmount] = useState("");
  const [sendError, setSendError] = useState("");
  const [sendSuccess, setSendSuccess] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [signMsg, setSignMsg] = useState("");
  const [signature, setSignature] = useState("");

  // Fetch ETH balance via public RPC
  useEffect(() => {
    async function fetchBalance() {
      try {
        const res = await fetch("https://eth.llamarpc.com", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            jsonrpc: "2.0",
            method: "eth_getBalance",
            params: [wallet.address, "latest"],
            id: 1,
          }),
        });
        const json = await res.json() as { result: string };
        const wei = BigInt(json.result);
        const eth = Number(wei) / 1e18;
        setBalance(eth.toFixed(6));
      } catch {
        setBalance("—");
      }
    }
    void fetchBalance();
  }, [wallet.address]);

  async function handleSign(e: React.FormEvent) {
    e.preventDefault();
    const sig = await wallet.signMessage(signMsg);
    setSignature(sig);
  }

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    setSendError("");
    setSendSuccess(null);
    if (!sendTo.startsWith("0x") || sendTo.length !== 42) {
      setSendError("Invalid Ethereum address.");
      return;
    }
    if (!sendAmount || isNaN(Number(sendAmount)) || Number(sendAmount) <= 0) {
      setSendError("Enter a valid amount.");
      return;
    }
    setSending(true);
    try {
      const hash = await onSend(sendTo, sendAmount);
      setSendSuccess(hash);
      setSendTo("");
      setSendAmount("");
    } catch (err) {
      setSendError((err as Error).message ?? "Transaction failed.");
    } finally {
      setSending(false);
    }
  }

  const tabs: { id: Tab; label: string }[] = [
    { id: "assets", label: "Assets" },
    { id: "send", label: "Send" },
    { id: "receive", label: "Receive" },
    { id: "activity", label: "Sign" },
  ];

  return (
    <div className="flex min-h-full flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-indigo-600 px-4 pt-6 pb-8 text-white">
        <div className="flex items-center justify-between mb-4">
          <span className="text-sm font-semibold opacity-80">My Wallet</span>
          <button onClick={onLock} className="text-xs opacity-70 hover:opacity-100 transition">
            🔒 Lock
          </button>
        </div>
        <div className="text-center">
          <p className="text-3xl font-bold">{balance !== null ? `${balance} ETH` : "Loading..."}</p>
          <div className="mt-2 flex justify-center">
            <AddressDisplay address={wallet.address} />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 bg-white">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`flex-1 py-3 text-sm font-medium transition ${
              tab === t.id
                ? "border-b-2 border-indigo-600 text-indigo-600"
                : "text-gray-500 hover:text-gray-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="flex-1 p-4">
        {tab === "assets" && (
          <Card className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-xl">
                Ξ
              </div>
              <div>
                <p className="font-semibold text-gray-900">Ethereum</p>
                <p className="text-xs text-gray-500">ETH · Mainnet</p>
              </div>
            </div>
            <p className="font-semibold text-gray-900">{balance ?? "..."} ETH</p>
          </Card>
        )}

        {tab === "send" && (
          <Card className="flex flex-col gap-3">
            <h3 className="font-semibold text-gray-900">Send ETH</h3>
            {sendError && <Alert type="error">{sendError}</Alert>}
            {sendSuccess && (
              <Alert type="success">
                Sent! Tx:{" "}
                <a
                  href={`https://etherscan.io/tx/${sendSuccess}`}
                  target="_blank"
                  rel="noreferrer"
                  className="underline break-all font-mono text-xs"
                >
                  {sendSuccess.slice(0, 18)}...
                </a>
              </Alert>
            )}
            <form onSubmit={handleSend} className="flex flex-col gap-3">
              <Input
                label="Recipient Address"
                value={sendTo}
                onChange={(e) => setSendTo(e.target.value)}
                placeholder="0x..."
              />
              <Input
                label="Amount (ETH)"
                type="number"
                step="0.0001"
                min="0"
                value={sendAmount}
                onChange={(e) => setSendAmount(e.target.value)}
                placeholder="0.0"
              />
              <Button type="submit" fullWidth loading={sending}>
                {sending ? "Sending..." : "Send"}
              </Button>
            </form>
          </Card>
        )}

        {tab === "receive" && (
          <Card className="flex flex-col items-center gap-4 text-center">
            <h3 className="font-semibold text-gray-900">Receive ETH</h3>
            <div className="flex h-40 w-40 items-center justify-center rounded-2xl bg-gray-100 text-gray-400 text-sm">
              QR placeholder
            </div>
            <div className="flex flex-col items-center gap-1">
              <p className="text-xs text-gray-500">Your address</p>
              <AddressDisplay address={wallet.address} short={false} />
            </div>
          </Card>
        )}

        {tab === "activity" && (
          <Card className="flex flex-col gap-3">
            <h3 className="font-semibold text-gray-900">Sign Message</h3>
            <form onSubmit={handleSign} className="flex flex-col gap-3">
              <Input
                label="Message"
                value={signMsg}
                onChange={(e) => setSignMsg(e.target.value)}
                placeholder="Enter a message to sign"
              />
              <Button type="submit" fullWidth>
                Sign
              </Button>
            </form>
            {signature && (
              <div className="rounded-xl bg-gray-50 p-3">
                <p className="text-xs font-medium text-gray-500 mb-1">Signature</p>
                <p className="break-all text-xs font-mono text-gray-700">{signature}</p>
              </div>
            )}
          </Card>
        )}
      </div>
    </div>
  );
}
