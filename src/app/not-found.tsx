import Link from "next/link";

export default function NotFound() {
  return (
    <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-4 py-16 text-center">
      <h1 className="font-serif text-2xl font-bold">Article not found</h1>
      <p className="mt-2 text-muted">It may have been removed or renamed.</p>
      <Link
        href="/"
        className="mt-6 flex min-h-11 items-center rounded-xl border border-border bg-surface px-5 font-medium"
      >
        Back to the feed
      </Link>
    </main>
  );
}
