import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { brand } from "@/lib/brand";

const publicOrigin = "https://greatcomfortservices.com";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-slate-100 bg-white/95 text-[#0a2647] shadow-sm backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-3">
        <Link href={publicOrigin} className="flex shrink-0 items-center">
          <Image src="/logo.png" alt={brand.name} width={150} height={132} className="h-12 w-auto" priority />
        </Link>

        <div className="flex items-center gap-5">
          <nav className="hidden items-center gap-6 text-sm font-black md:flex">
            <Link href={`${publicOrigin}/#fleet`} className="transition hover:text-[#d4a90f]">
              Fleet
            </Link>
            <Link href={`${publicOrigin}/#contact`} className="transition hover:text-[#d4a90f]">
              Contact
            </Link>
          </nav>

          <Link
            href={`${publicOrigin}/book`}
            className="inline-flex h-11 items-center gap-2 rounded-md bg-[#d8a80f] px-5 text-sm font-black text-[#0a2647] shadow-[0_4px_0_#a87f08] transition hover:bg-[#e3b51f] active:translate-y-px active:shadow-[0_2px_0_#a87f08]"
          >
            Book a ride
            <ArrowRight className="size-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}
