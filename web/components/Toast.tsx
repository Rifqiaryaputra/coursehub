'use client';

export default function Toast({ message, visible }: { message: string; visible: boolean }) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`fixed bottom-5 right-5 z-[60] transform transition-all duration-300 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0 pointer-events-none'
      }`}
    >
      <div className="flex items-center gap-2.5 px-4 py-3 rounded-xl bg-[#141714] dark:bg-[#f2f4f1] text-[#f2f4f1] dark:text-[#141714] text-xs sm:text-sm font-medium shadow-lg">
        <span className="w-2 h-2 rounded-full bg-matcha-400 dark:bg-forest-600" />
        <span>{message}</span>
      </div>
    </div>
  );
}
