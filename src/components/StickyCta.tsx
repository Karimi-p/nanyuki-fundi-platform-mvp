import Link from "next/link";

/** Thumb-reach button on phones; hidden from md up where the header has one. */
export function StickyCta({ href, label }: { href: string; label: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 p-3 md:hidden">
      <Link href={href} className="btn btn-blue w-full">
        {label}
      </Link>
    </div>
  );
}
