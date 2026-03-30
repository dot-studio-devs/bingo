import Link from "next/link";
import { Suspense } from "react";
import { AuthRegisterForm } from "@/components/auth-register-form";
import { card } from "@/lib/ui";

type PageProps = {
  searchParams?: Promise<{ next?: string | string[] }>;
};

export default async function AuthRegisterPage({ searchParams }: PageProps) {
  const q = await searchParams;
  const rawNext = q?.next;
  const nextParam = Array.isArray(rawNext) ? rawNext[0] : rawNext;

  return (
    <div className="flex min-h-full flex-col px-5 py-14 md:items-center md:justify-center md:py-24">
      <div className="mx-auto w-full max-w-[26rem]">
        <div className="mb-10 md:mb-12">
          <Link
            href="/"
            className="text-[0.8125rem] font-medium text-[var(--ink-soft)] transition hover:text-[var(--ink)]"
          >
            ← Partidas
          </Link>
          <h1 className="mt-8 text-[1.75rem] font-semibold tracking-tight text-[var(--ink)] md:text-[2rem]">
            Crear cuenta
          </h1>
          <p className="mt-2 text-[0.9375rem] leading-relaxed text-[var(--ink-soft)]">
            Un email y contraseña bastan.
          </p>
        </div>
        <div className={card}>
          <Suspense fallback={<div className="py-12 text-center text-[var(--ink-soft)]">…</div>}>
            <AuthRegisterForm nextPath={nextParam ?? null} />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
