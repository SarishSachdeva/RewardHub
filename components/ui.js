// Shared Tailwind class strings so every page looks consistent.
// Slate neutrals with indigo as the accent, white cards on a slate-50 page.

export const btn =
  "inline-flex items-center justify-center rounded-lg px-4 py-2 text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed";

export const btnPrimary = btn + " bg-indigo-600 text-white hover:bg-indigo-700";

export const btnGhost =
  btn + " bg-white text-slate-700 border border-slate-300 hover:bg-slate-50";

export const input =
  "w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500";

export const card = "bg-white rounded-xl border border-slate-200 p-4";
