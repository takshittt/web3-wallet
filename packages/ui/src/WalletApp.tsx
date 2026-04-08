import React from "react";
import { useWallet } from "./hooks/useWallet";
import { WelcomeScreen } from "./screens/WelcomeScreen";
import { CreateWalletScreen } from "./screens/CreateWalletScreen";
import { BackupScreen } from "./screens/BackupScreen";
import { VerifyScreen } from "./screens/VerifyScreen";
import { ImportScreen } from "./screens/ImportScreen";
import { UnlockScreen } from "./screens/UnlockScreen";
import { DashboardScreen } from "./screens/DashboardScreen";

export function WalletApp() {
  const {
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
  } = useWallet();

  function onCreateSubmit(password: string) {
    handleCreate(password);
  }

  const { screen, walletData, unlockedWallet, pendingMnemonic, error } = state;

  if (screen === "welcome") {
    return (
      <WelcomeScreen
        onCreate={() => goTo("create-backup")}
        onImport={() => goTo("import")}
      />
    );
  }

  // We show CreateWalletScreen before generating — intercept welcome→create
  if (screen === "create-backup" && !pendingMnemonic) {
    return (
      <CreateWalletScreen
        onSubmit={onCreateSubmit}
        onBack={() => goTo("welcome")}
        error={error}
      />
    );
  }

  if (screen === "create-backup" && pendingMnemonic) {
    return (
      <BackupScreen
        mnemonic={pendingMnemonic}
        onConfirm={handleConfirmBackup}
      />
    );
  }

  if (screen === "create-verify") {
    return <VerifyScreen onVerify={handleVerifyAndSave} error={error} />;
  }

  if (screen === "import") {
    return (
      <ImportScreen
        onImport={handleImport}
        onBack={() => goTo("welcome")}
        error={error}
      />
    );
  }

  if (screen === "unlock" && walletData) {
    return (
      <UnlockScreen
        address={walletData.address}
        onUnlock={handleUnlock}
        onReset={handleReset}
        error={error}
      />
    );
  }

  if (screen === "dashboard" && unlockedWallet) {
    return <DashboardScreen wallet={unlockedWallet} onLock={handleLock} onSend={sendTransaction} />;
  }

  return null;
}
