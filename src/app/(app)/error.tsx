"use client";

export default function AppError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="rounded-2xl border border-red-200 bg-white p-8 text-center">
      <h1 className="text-lg font-semibold">Something went wrong</h1>
      <p className="mt-1 text-sm text-roast-600">We couldn&apos;t load this page. Please try again.</p>
      <button type="button" onClick={reset} className="mt-4 rounded-lg bg-roast-700 px-4 py-2 text-sm font-medium text-white">
        Try again
      </button>
    </div>
  );
}
