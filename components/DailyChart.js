// Plain Tailwind bar chart: two bars per day (indigo = issued,
// amber = redeemed). Heights are percentages of the series maximum.
export default function DailyChart({ series }) {
  const max = Math.max(1, ...series.map((d) => Math.max(d.issued, d.redeemed)));
  return (
    <div>
      <div className="flex gap-4 text-xs text-slate-500 mb-3">
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-indigo-500 rounded-sm inline-block" />
          Issued
        </span>
        <span className="flex items-center gap-1">
          <span className="w-3 h-3 bg-amber-400 rounded-sm inline-block" />
          Redeemed
        </span>
      </div>
      <div className="flex items-end gap-1 h-40">
        {series.map((d) => (
          <div
            key={d.day}
            className="flex-1 h-full flex items-end justify-center gap-0.5"
          >
            <div
              className="w-2 bg-indigo-500 rounded-t-sm"
              style={{ height: `${(d.issued / max) * 100}%` }}
              title={`${d.day}: issued ${d.issued}`}
            />
            <div
              className="w-2 bg-amber-400 rounded-t-sm"
              style={{ height: `${(d.redeemed / max) * 100}%` }}
              title={`${d.day}: redeemed ${d.redeemed}`}
            />
          </div>
        ))}
      </div>
      <div className="flex gap-1 mt-1">
        {series.map((d) => (
          <div
            key={d.day}
            className="flex-1 text-center text-[10px] text-slate-400"
          >
            {d.day.slice(5)}
          </div>
        ))}
      </div>
    </div>
  );
}
