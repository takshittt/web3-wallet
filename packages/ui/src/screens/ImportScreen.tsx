import React, { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Card } from "../components/Card";
import { Alert } from "../components/Alert";
import { MnemonicGrid } from "../components/MnemonicGrid";

interface Props {
  onImport: (mnemonic: string, password: string) => void;
  onBack: () => void;
  error: string | null;
}

export function ImportScreen({ onImport, onBack, error }: Props) {
  const [words, setWords] = useState<string[]>(Array(12).fill(""));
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
    onImport(words.join(" "), password);
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-6">
      <Card className="w-full max-w-sm flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Import Wallet</h2>
          <p className="text-sm text-gray-500">Enter your 12-word recovery phrase.</p>
        </div>
        {(localError || error) && <Alert type="error">{localError || error}</Alert>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <MnemonicGrid words={words} editable onChange={setWords} />
          <Input
            label="New Password"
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
            Import Wallet
          </Button>
        </form>
        <Button variant="ghost" fullWidth onClick={onBack}>
          ← Back
        </Button>
      </Card>
    </div>
  );
}
