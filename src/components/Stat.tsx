interface StatProps {
  label: string
  value: string | number
}

export function Stat({ label, value }: StatProps) {
  return (
    <div className="rounded-md border border-white/10 bg-white/[0.06] p-3">
      <div className="text-[11px] uppercase tracking-[0.14em] text-white/45">{label}</div>
      <div className="mt-1 text-lg font-semibold text-white">{value}</div>
    </div>
  )
}
