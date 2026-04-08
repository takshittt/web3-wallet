import { HDKey } from "@scure/bip32";
import { mnemonicToSeedSync } from "bip39";
import { publicKeyToAddress } from "viem/accounts";
import { decrypt } from "../crypto/encrypt";
import type { WalletData } from "../wallet/createWallet";

/**
 * Derives the Ethereum address at a given account index (BIP-44).
 * Does not expose the private key.
 */
export function getAddress(
  walletData: WalletData,
  password: string,
  accountIndex = 0
): string {
  const mnemonic = decrypt(walletData.encryptedMnemonic, password);
  const seed = mnemonicToSeedSync(mnemonic);
  const hdKey = HDKey.fromMasterSeed(seed);
  const path = `m/44'/60'/0'/0/${accountIndex}`;
  const child = hdKey.derive(path);

  if (!child.publicKey) throw new Error("Failed to derive public key");

  return publicKeyToAddress(
    ("0x" + Array.from(child.publicKey).map(b => b.toString(16).padStart(2, "0")).join("")) as `0x${string}`
  );
}

/**
 * Derives multiple addresses starting from index 0.
 */
export function getAddresses(
  walletData: WalletData,
  password: string,
  count = 5
): string[] {
  return Array.from({ length: count }, (_, i) => getAddress(walletData, password, i));
}
