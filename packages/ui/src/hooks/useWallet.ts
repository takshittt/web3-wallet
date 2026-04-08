import { useState, useCallback } from "react";
import {
  createWallet,
  importWallet,
  unlockWallet,
  type WalletData,
  type UnlockedWallet,
} from "@web3-wallet/wallet-core";
import { createWalletClient, http, parseEther } from "viem";
import { mainnet } from "viem/chains";
import { privateKeyToAccount } from "viem/accounts";

export type WalletScreen =
  | "welcome"
  | "create-backup"
  | "create-verify"
  | "import"
  | "unlock"
  | "dashboard";

export interface WalletState {
  screen: WalletScreen;
  walletData: WalletData | null;
  unlockedWallet: UnlockedWallet | null;
  pendingMnemonic: string | null;
  error: string | null;
}

const STORAGE_KEY = "web3_wallet_data";

function loadWalletData(): WalletData | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WalletData) : null;
  } catch {
    return null;
  }
}

function saveWalletData(data: WalletData) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function useWallet() {
  const stored = loadWalletData();

  const [state, setState] = useState<WalletState>({
    screen: stored ? "unlock" : "welcome",
    walletData: stored,
    unlockedWallet: null,
    pendingMnemonic: null,
    error: null,
  });

  const setError = (error: string | null) =>
    setState((s) => ({ ...s, error }));

  const goTo = (screen: WalletScreen) =>
    setState((s) => ({ ...s, screen, error: null }));

  const handleCreate = useCallback((password: string) => {
    try {
      const result = createWallet(password);
      const walletData: WalletData = {
        encryptedMnemonic: result.encryptedMnemonic,
        derivationPath: result.derivationPath,
        address: result.address,
      };
      setState((s) => ({
        ...s,
        walletData,
        pendingMnemonic: result.mnemonic,
        screen: "create-backup",
        error: null,
      }));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  const handleConfirmBackup = useCallback(() => {
    setState((s) => ({ ...s, screen: "create-verify" }));
  }, []);

  const handleVerifyAndSave = useCallback(
    (inputWords: string[]) => {
      setState((s) => {
        if (!s.pendingMnemonic || !s.walletData) return s;
        const correct = s.pendingMnemonic.split(" ");
        const match = correct.every((w, i) => w === inputWords[i]);
        if (!match) return { ...s, error: "Phrase doesn't match. Try again." };
        saveWalletData(s.walletData);
        return {
          ...s,
          pendingMnemonic: null,
          screen: "unlock",
          error: null,
        };
      });
    },
    []
  );

  const handleImport = useCallback((mnemonic: string, password: string) => {
    try {
      const walletData = importWallet(mnemonic.trim(), password);
      saveWalletData(walletData);
      setState((s) => ({
        ...s,
        walletData,
        screen: "unlock",
        error: null,
      }));
    } catch (e) {
      setError((e as Error).message);
    }
  }, []);

  const handleUnlock = useCallback(
    (password: string) => {
      try {
        if (!state.walletData) throw new Error("No wallet found");
        const unlocked = unlockWallet(state.walletData, password);
        setState((s) => ({
          ...s,
          unlockedWallet: unlocked,
          screen: "dashboard",
          error: null,
        }));
      } catch {
        setError("Wrong password. Please try again.");
      }
    },
    [state.walletData]
  );

  const handleLock = useCallback(() => {
    setState((s) => ({ ...s, unlockedWallet: null, screen: "unlock", error: null }));
  }, []);

  const handleReset = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setState({
      screen: "welcome",
      walletData: null,
      unlockedWallet: null,
      pendingMnemonic: null,
      error: null,
    });
  }, []);

  const sendTransaction = useCallback(
    async (to: string, amount: string): Promise<string> => {
      if (!state.unlockedWallet) throw new Error("Wallet is locked");
      const account = privateKeyToAccount(state.unlockedWallet.privateKey);
      const client = createWalletClient({
        account,
        chain: mainnet,
        transport: http("https://eth.llamarpc.com"),
      });
      const hash = await client.sendTransaction({
        to: to as `0x${string}`,
        value: parseEther(amount),
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
      } as any);
      return hash;
    },
    [state.unlockedWallet]
  );

  return {
    state,
    goTo,
    handleCreate,
    handleConfirmBackup,
    handleVerifyAndSave,
    handleImport,
    handleUnlock,
    handleLock,
    handleReset,
    sendTransaction,
  };
}
