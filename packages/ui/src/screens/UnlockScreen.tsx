import React, { useState } from "react";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { Card } from "../components/Card";
import { Alert } from "../components/Alert";

interface Props {
  address: string;
  onUnlock: (password: string) => void;
  onReset: () => void;
  error: string | null;
}

export function UnlockScreen({ address, onUnlock, onReset, error }: Props) {
  const [password, setPassword] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    onUnlock(password);
  }

  const short = `${address.slice(0, 6)}...${address.slice(-4)}`;

  return (
    <div className="flex min-h-full flex-col items-center justify-center p-6">
      <Card className="w-full max-w-sm flex flex-col gap-4">
        <div className="text-center">
          <div className="mb-2 text-4xl">🔒</div>
          <h2 className="text-lg font-bold text-gray-900">Welcome Back</h2>
          <p className="text-sm text-gray-500 font-mono">{short}</p>
        </div>
        {error && <Alert type="error">{error}</Alert>}
        <form onSubmit={handleSubmit} className="flex flex-col gap-3">
          <Input
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            autoFocus
          />
          <Button type="submit" fullWidth>
            Unlock
          </Button>
        </form>
        <button
          onClick={onReset}
          className="text-xs text-center text-red-400 hover:text-red-600 transition"
        >
          Forgot password? Reset wallet
        </button>
      </Card>
    </div>
  );
}
