import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <span aria-hidden="true" className="fleuron mb-6">
        ❦
      </span>
      <h1 className="text-[1.75rem] font-medium [font-variation-settings:'opsz'_48]">
        This page is missing
      </h1>
      <p className="mt-2 italic text-muted">It may have been removed or renamed.</p>
      <Link href="/" className="smallcaps mt-6 flex min-h-11 items-center px-4 text-base text-accent">
        ‹ Back to contents
      </Link>
    </main>
  );
}
