import { HDKey } from "@scure/bip32";
import { mnemonicToSeedSync } from "bip39";
import { privateKeyToAccount } from "viem/accounts";
import { decrypt } from "../crypto/encrypt";
import type { WalletData } from "./createWallet";

export interface UnlockedWallet {
  address: string;
  /** Signs a message with the derived private key */
  signMessage: (message: string) => Promise<string>;
  /** Returns the raw private key as a hex string — handle with care */
  privateKey: `0x${string}`;
}

/**
 * Decrypts the stored mnemonic and derives the account at the saved path.
 * Throws if the password is incorrect.
 */
export function unlockWallet(walletData: WalletData, password: string): UnlockedWallet {
  const mnemonic = decrypt(walletData.encryptedMnemonic, password);
  const seed = mnemonicToSeedSync(mnemonic);
  const hdKey = HDKey.fromMasterSeed(seed);
  const child = hdKey.derive(walletData.derivationPath);

  if (!child.privateKey) throw new Error("Failed to derive private key");

  const privateKey = ("0x" + Array.from(child.privateKey).map(b => b.toString(16).padStart(2, "0")).join("")) as `0x${string}`;
  const account = privateKeyToAccount(privateKey);

  return {
    address: account.address,
    privateKey,
    signMessage: (message: string) => account.signMessage({ message }),
  };
}
