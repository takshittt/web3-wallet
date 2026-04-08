import React, { useState } from "react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";
import { MnemonicGrid } from "../components/MnemonicGrid";
import { Alert } from "../components/Alert";

interface Props {
  mnemonic: string;
  onConfirm: () => void;
}

export function BackupScreen({ mnemonic, onConfirm }: Props) {
  const [revealed, setRevealed] = useState(false);
  const words = mnemonic.split(" ");

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-6">
      <Card className="w-full max-w-sm flex flex-col gap-4">
        <div>
          <h2 className="text-lg font-bold text-gray-900">Back Up Your Wallet</h2>
          <p className="text-sm text-gray-500">
            Write down these 12 words in order. Never share them with anyone.
          </p>
        </div>
        <Alert type="warning">
          Anyone with this phrase can access your funds. Store it offline.
        </Alert>
        <div className="relative">
          {!revealed && (
            <div className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-gray-100/90 backdrop-blur-sm">
              <Button onClick={() => setRevealed(true)}>Reveal Phrase</Button>
            </div>
          )}
          <MnemonicGrid words={words} />
        </div>
        {revealed && (
          <Button fullWidth onClick={onConfirm}>
            I've Written It Down →
          </Button>
        )}
      </Card>
    </div>
  );
}
