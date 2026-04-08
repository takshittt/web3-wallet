import { useState, useCallback, useEffect } from "react";
import type { WalletData, UnlockedWallet } from "@web3-wallet/wallet-core";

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

function sendMsg<T>(type: string, payload?: Record<string, unknown>): Promise<T & { error?: string }> {
  return chrome.runtime.sendMessage({ type, payload });
}

export function useWallet() {
  const [state, setState] = useState<WalletState>({
    screen: "welcome",
    walletData: null,
    unlockedWallet: null,
    pendingMnemonic: null,
    error: null,
  });

  // On mount, ask background for current state
  useEffect(() => {
    sendMsg<{ hasWallet: boolean; address: string | null; isUnlocked: boolean; sessionAddress: string | null }>(
      "GET_STATE"
    ).then((res) => {
      if (res.error) return;
      if (res.isUnlocked && res.sessionAddress) {
        // Service worker still alive with session
        const fakeUnlocked = makeFakeUnlocked(res.sessionAddress);
        setState((s) => ({ ...s, screen: "dashboard", unlockedWallet: fakeUnlocked }));
      } else if (res.hasWallet && res.address) {
        setState((s) => ({
          ...s,
          screen: "unlock",
          walletData: { encryptedMnemonic: "", derivationPath: "", address: res.address! },
        }));
      }
    });
  }, []);

  const setError = (error: string | null) => setState((s) => ({ ...s, error }));
  const goTo = (screen: WalletScreen) => setState((s) => ({ ...s, screen, error: null }));

  const handleCreate = useCallback(async (password: string) => {
    const res = await sendMsg<{ mnemonic: string; walletData: WalletData }>("CREATE_WALLET", { password });
    if (res.error) { setError(res.error); return; }
    setState((s) => ({
      ...s,
      walletData: res.walletData,
      pendingMnemonic: res.mnemonic,
      screen: "create-backup",
      error: null,
    }));
  }, []);

  const handleConfirmBackup = useCallback(() => {
    setState((s) => ({ ...s, screen: "create-verify" }));
  }, []);

  const handleVerifyAndSave = useCallback(
    async (inputWords: string[]) => {
      const s = await new Promise<WalletState>((resolve) => {
        setState((prev) => { resolve(prev); return prev; });
      });
      if (!s.pendingMnemonic || !s.walletData) return;
      const correct = s.pendingMnemonic.split(" ");
      const match = correct.every((w, i) => w === inputWords[i]);
      if (!match) { setError("Phrase doesn't match. Try again."); return; }

      const res = await sendMsg("SAVE_WALLET", s.walletData as unknown as Record<string, unknown>);
      if ((res as { error?: string }).error) { setError((res as { error?: string }).error!); return; }

      setState((prev) => ({ ...prev, pendingMnemonic: null, screen: "unlock", error: null }));
    },
    []
  );

  const handleImport = useCallback(async (mnemonic: string, password: string) => {
    const res = await sendMsg<{ walletData: WalletData }>("IMPORT_WALLET", { mnemonic, password });
    if (res.error) { setError(res.error); return; }
    setState((s) => ({ ...s, walletData: res.walletData, screen: "unlock", error: null }));
  }, []);

  const handleUnlock = useCallback(async (password: string) => {
    const res = await sendMsg<{ address: string }>("UNLOCK_WALLET", { password });
    if (res.error) { setError("Wrong password. Please try again."); return; }
    const fakeUnlocked = makeFakeUnlocked(res.address);
    setState((s) => ({ ...s, unlockedWallet: fakeUnlocked, screen: "dashboard", error: null }));
  }, []);

  const handleLock = useCallback(async () => {
    await sendMsg("LOCK_WALLET");
    setState((s) => ({ ...s, unlockedWallet: null, screen: "unlock", error: null }));
  }, []);

  const handleReset = useCallback(async () => {
    await sendMsg("RESET_WALLET");
    setState({ screen: "welcome", walletData: null, unlockedWallet: null, pendingMnemonic: null, error: null });
  }, []);

  const sendTransaction = useCallback(async (to: string, amount: string): Promise<string> => {
    const res = await sendMsg<{ hash: string }>("SEND_TRANSACTION", { to, amount });
    if (res.error) throw new Error(res.error);
    return res.hash;
  }, []);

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

/** Creates a minimal UnlockedWallet stub — private key stays in background */
function makeFakeUnlocked(address: string): UnlockedWallet {
  return {
    address,
    privateKey: "0x" as `0x${string}`, // never exposed to popup
    signMessage: async (message: string) => {
      const res = await chrome.runtime.sendMessage({ type: "SIGN_MESSAGE", payload: { message } });
      if (res.error) throw new Error(res.error);
      return res.signature;
    },
  };
}
