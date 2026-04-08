import React from "react";
import { Button } from "../components/Button";
import { Card } from "../components/Card";

interface Props {
  onCreate: () => void;
  onImport: () => void;
}

export function WelcomeScreen({ onCreate, onImport }: Props) {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-6 p-6">
      <div className="text-center">
        <div className="mb-3 text-5xl">🔐</div>
        <h1 className="text-2xl font-bold text-gray-900">Web3 Wallet</h1>
        <p className="mt-1 text-sm text-gray-500">Your keys, your crypto.</p>
      </div>
      <Card className="w-full max-w-sm flex flex-col gap-3">
        <Button fullWidth onClick={onCreate}>
          Create New Wallet
        </Button>
        <Button fullWidth variant="secondary" onClick={onImport}>
          Import Existing Wallet
        </Button>
      </Card>
    </div>
  );
}
