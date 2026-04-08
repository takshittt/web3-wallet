import React, { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Card } from "../components/Card";
import { Alert } from "../components/Alert";

interface Props {
  onSubmit: (password: string) => void;
  onBack: () => void;
  error: string | null;
}

export function CreateWalletScreen({ onSubmit, onBack, error }: Props) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [localError, setLocalError] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      setLocalError("Password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setLocalError("Passwords don't match.");
      return;
    }
    setLocalError("");
    onSubmit(password);
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-6">
      <Card className="w-full max-w-sm flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Create Wallet</h2>
          <p className="text-sm text-gray-500">Set a strong password to protect your wallet.</p>
        </div>
        {(localError || error) && <Alert type="error">{localError || error}</Alert>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Min. 8 characters"
          />
          <Input
            label="Confirm Password"
            type="password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat password"
          />
          <Button type="submit" fullWidth>
            Generate Wallet
          </Button>
        </form>
        <Button variant="ghost" fullWidth onClick={onBack}>
          ← Back
        </Button>
      </Card>
    </div>
  );
}
