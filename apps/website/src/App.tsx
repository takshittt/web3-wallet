import { WalletApp } from "@web3-wallet/ui";

export default function App() {
  return (
    // Full-page centered layout for the web app
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 flex items-center justify-center">
      <div className="w-full max-w-md min-h-screen sm:min-h-0 sm:rounded-3xl sm:shadow-2xl overflow-hidden bg-gray-50">
        <WalletApp />
      </div>
    </div>
  );
}
