import { useWallet } from "./hooks/useWallet";
import {
  WelcomeScreen,
  CreateWalletScreen,
  BackupScreen,
  VerifyScreen,
  ImportScreen,
  UnlockScreen,
  DashboardScreen,
} from "@web3-wallet/ui";

function WalletApp() {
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

  const { screen, walletData, unlockedWallet, pendingMnemonic, error } = state;

  if (screen === "welcome") {
    return <WelcomeScreen onCreate={() => goTo("create-backup")} onImport={() => goTo("import")} />;
  }

  if (screen === "create-backup" && !pendingMnemonic) {
    return <CreateWalletScreen onSubmit={handleCreate} onBack={() => goTo("welcome")} error={error} />;
  }

  if (screen === "create-backup" && pendingMnemonic) {
    return <BackupScreen mnemonic={pendingMnemonic} onConfirm={handleConfirmBackup} />;
  }

  if (screen === "create-verify") {
    return <VerifyScreen onVerify={handleVerifyAndSave} error={error} />;
  }

  if (screen === "import") {
    return <ImportScreen onImport={handleImport} onBack={() => goTo("welcome")} error={error} />;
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

export default function App() {
  return (
    <div className="w-[360px] h-[600px] overflow-y-auto bg-gray-50">
      <WalletApp />
    </div>
  );
}
