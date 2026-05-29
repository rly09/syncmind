interface MemorySectionProps {
  title: string
  items: string[]
}

export function MemorySection({ title, items }: MemorySectionProps) {
  if (!items.length) return null
  return (
    <section className="space-y-2">
      <h2 className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-400">{title}</h2>
      <ul className="space-y-2">
        {items.map((item, index) => (
          <li key={`${title}-${index}`} className="rounded-md border border-white/10 bg-white/[0.05] p-3 text-sm leading-5 text-white/80">
            {item}
          </li>
        ))}
      </ul>
    </section>
  )
}
