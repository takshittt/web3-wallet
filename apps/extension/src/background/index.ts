import {
  createWallet,
  importWallet,
  unlockWallet,
  type WalletData,
} from "@web3-wallet/wallet-core";

const STORAGE_KEY = "web3_wallet_data";

// In-memory session: cleared when service worker is terminated
let sessionPrivateKey: `0x${string}` | null = null;
let sessionAddress: string | null = null;

async function getStoredWallet(): Promise<WalletData | null> {
  return new Promise((resolve) => {
    chrome.storage.local.get(STORAGE_KEY, (result) => {
      const data = result[STORAGE_KEY] as WalletData | undefined;
      resolve(data ?? null);
    });
  });
}

async function saveWallet(data: WalletData): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.set({ [STORAGE_KEY]: data }, resolve);
  });
}

async function clearWallet(): Promise<void> {
  return new Promise((resolve) => {
    chrome.storage.local.remove(STORAGE_KEY, resolve);
  });
}

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  handleMessage(message).then(sendResponse).catch((err) => {
    sendResponse({ error: (err as Error).message });
  });
  return true; // keep channel open for async response
});

async function handleMessage(message: { type: string; payload?: Record<string, string> }) {
  const { type, payload = {} } = message;

  switch (type) {
    case "GET_STATE": {
      const walletData = await getStoredWallet();
      return {
        hasWallet: !!walletData,
        address: walletData?.address ?? null,
        isUnlocked: !!sessionPrivateKey,
        sessionAddress: sessionAddress,
      };
    }

    case "CREATE_WALLET": {
      const result = createWallet(payload.password);
      const walletData: WalletData = {
        encryptedMnemonic: result.encryptedMnemonic,
        derivationPath: result.derivationPath,
        address: result.address,
      };
      // Don't save yet — wait for backup verification
      return { mnemonic: result.mnemonic, walletData };
    }

    case "SAVE_WALLET": {
      const data: WalletData = payload as unknown as WalletData;
      await saveWallet(data);
      return { ok: true };
    }

    case "IMPORT_WALLET": {
      const walletData = importWallet(payload.mnemonic.trim(), payload.password);
      await saveWallet(walletData);
      return { walletData };
    }

    case "UNLOCK_WALLET": {
      const walletData = await getStoredWallet();
      if (!walletData) throw new Error("No wallet found");
      const unlocked = unlockWallet(walletData, payload.password);
      sessionPrivateKey = unlocked.privateKey;
      sessionAddress = unlocked.address;
      return { address: unlocked.address };
    }

    case "LOCK_WALLET": {
      sessionPrivateKey = null;
      sessionAddress = null;
      return { ok: true };
    }

    case "RESET_WALLET": {
      sessionPrivateKey = null;
      sessionAddress = null;
      await clearWallet();
      return { ok: true };
    }

    case "SIGN_MESSAGE": {
      if (!sessionPrivateKey) throw new Error("Wallet is locked");
      const { privateKeyToAccount } = await import("viem/accounts");
      const account = privateKeyToAccount(sessionPrivateKey);
      const signature = await account.signMessage({ message: payload.message });
      return { signature };
    }

    case "SEND_TRANSACTION": {
      if (!sessionPrivateKey) throw new Error("Wallet is locked");
      // Dynamic import to keep background bundle lean
      const { createWalletClient, http, parseEther } = await import("viem");
      const { privateKeyToAccount } = await import("viem/accounts");
      const { mainnet } = await import("viem/chains");
      const account = privateKeyToAccount(sessionPrivateKey);
      const client = createWalletClient({ account, chain: mainnet, transport: http("https://eth.llamarpc.com") });
      const hash = await client.sendTransaction({
        to: payload.to as `0x${string}`,
        value: parseEther(payload.amount),
      } as Parameters<typeof client.sendTransaction>[0]);
      return { hash };
    }

    default:
      throw new Error(`Unknown message type: ${type}`);
  }
}
