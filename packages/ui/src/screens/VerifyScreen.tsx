import React, { useState } from "react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { MnemonicGrid } from "../components/MnemonicGrid";
import { Alert } from "../components/Alert";

interface Props {
  onVerify: (words: string[]) => void;
  error: string | null;
}

export function VerifyScreen({ onVerify, error }: Props) {
  const [words, setWords] = useState<string[]>(Array(12).fill(""));

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onVerify(words);
  }

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-6">
      <Card className="w-full max-w-sm flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Verify Phrase</h2>
          <p className="text-sm text-gray-500">Enter your 12-word recovery phrase to confirm.</p>
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <MnemonicGrid words={words} editable onChange={setWords} />
          <Button type="submit" fullWidth>
            Confirm & Save Wallet
          </Button>
        </form>
      </Card>
    </div>
  );
}
