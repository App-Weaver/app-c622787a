import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 p-12 text-center">
      <h1 className="text-2xl font-semibold">Not found</h1>
      <p className="text-roast-600">That page or recipe doesn&apos;t exist.</p>
      <Link href="/drinks" className="font-medium underline">
        Go to My Drinks
      </Link>
    </div>
  );
}
