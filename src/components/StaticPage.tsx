export function StaticPage({ title, kicker, children }: { title: string; kicker?: string; children: React.ReactNode }) {
  return (
    <div className="wrap max-w-[760px] pt-12">
      {kicker && <p className="kicker text-[var(--color-ambar)]">{kicker}</p>}
      <h1 className="headline-xl mt-2 border-b-[3px] border-[var(--ink)] pb-4 text-[2.6rem] uppercase md:text-[3.4rem]">{title}</h1>
      <div className="prose-cafe mt-8 [&>p:first-of-type]:first-letter:float-none [&>p:first-of-type]:first-letter:text-inherit">{children}</div>
    </div>
  )
}
