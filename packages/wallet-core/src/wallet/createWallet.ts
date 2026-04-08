import { generateMnemonic, mnemonicToSeedSync, validateMnemonic } from "bip39";
import { HDKey } from "@scure/bip32";
import { publicKeyToAddress } from "viem/accounts";
import { encrypt } from "../crypto/encrypt";

export interface WalletData {
  /** Encrypted mnemonic (hex) */
  encryptedMnemonic: string;
  /** BIP-44 Ethereum derivation path used */
  derivationPath: string;
  /** The first derived account address */
  address: string;
}

const DEFAULT_PATH = "m/44'/60'/0'/0/0";

/**
 * Creates a new HD wallet from a fresh mnemonic.
 * The mnemonic is encrypted with the provided password before storage.
 */
export function createWallet(password: string): WalletData & { mnemonic: string } {
  const mnemonic = generateMnemonic(128); // 12 words
  const wallet = deriveWallet(mnemonic);
  const encryptedMnemonic = encrypt(mnemonic, password);

  return {
    mnemonic, // caller should display once and discard
    encryptedMnemonic,
    derivationPath: DEFAULT_PATH,
    address: wallet.address,
  };
}

/**
 * Imports an existing wallet from a mnemonic phrase.
 */
export function importWallet(mnemonic: string, password: string): WalletData {
  if (!validateMnemonic(mnemonic)) {
    throw new Error("Invalid mnemonic phrase");
  }

  const wallet = deriveWallet(mnemonic);
  const encryptedMnemonic = encrypt(mnemonic, password);

  return {
    encryptedMnemonic,
    derivationPath: DEFAULT_PATH,
    address: wallet.address,
  };
}

/** Internal: derive address from mnemonic at the default path */
function deriveWallet(mnemonic: string): { address: string } {
  const seed = mnemonicToSeedSync(mnemonic);
  const hdKey = HDKey.fromMasterSeed(seed);
  const child = hdKey.derive(DEFAULT_PATH);

  if (!child.publicKey) throw new Error("Failed to derive public key");

  const address = publicKeyToAddress(
    ("0x" + Array.from(child.publicKey).map(b => b.toString(16).padStart(2, "0")).join("")) as `0x${string}`
  );

  return { address };
}
