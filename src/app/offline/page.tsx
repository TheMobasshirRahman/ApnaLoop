export default function OfflinePage() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center px-4 text-center">
      <div className="space-y-3">
        <div className="w-12 h-12 rounded-full bg-brand-400 flex items-center justify-center text-black font-black text-lg mx-auto">
          AL
        </div>
        <h1 className="text-xl font-bold text-white">You&apos;re offline</h1>
        <p className="text-sm text-slate-400 max-w-sm">
          ApnaLoop needs a connection to load fresh listings and messages. Reconnect and try again.
        </p>
      </div>
    </div>
  );
}
