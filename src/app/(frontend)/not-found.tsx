import Link from 'next/link'
import { Coffee } from 'lucide-react'
export default function NotFound() {
  return (
    <div className="wrap flex flex-col items-center py-24 text-center">
      <span className="grid h-28 w-28 rotate-[-8deg] place-items-center rounded-full border-[3px] border-[var(--color-cafe)] bg-[var(--color-ambar)] text-[var(--color-cafe)] shadow-[5px_5px_0_0_var(--ink)]">
        <Coffee size={56} strokeWidth={2} />
      </span>
      <h1 className="headline-xl mt-8 text-[3rem] uppercase">Esse café esfriou</h1>
      <p className="mt-3 max-w-md font-serif text-lg text-[var(--ink-soft)]">A página que você procura não existe ou mudou de endereço.</p>
      <Link href="/" className="mt-8 rounded-full border-2 border-[var(--color-cafe)] bg-[var(--color-ambar)] px-6 py-3 font-extrabold text-[var(--color-cafe)] shadow-[3px_3px_0_0_var(--ink)]">Voltar para a capa</Link>
    </div>
  )
}
