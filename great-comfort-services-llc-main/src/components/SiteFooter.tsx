import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";

const publicOrigin = "https://greatcomfortservices.com";

export function SiteFooter() {
  return (
    <footer className="border-t border-[#183a5b] bg-[#0a2647] text-white">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 md:grid-cols-[1.3fr_0.8fr_1fr_1fr]">
        <div className="flex items-start gap-3">
          <Image src="/logo.png" alt={brand.name} width={54} height={48} className="h-12 w-auto" />
          <div>
            <div className="font-semibold">{brand.shortName}</div>
            <div className="text-sm text-[#d4af37]">SERVICES LLC</div>
            <p className="mt-2 max-w-md text-sm text-white/65">{brand.tagline}</p>
          </div>
        </div>
        <div>
          <div className="font-semibold">Hours</div>
          <p className="mt-2 text-sm text-white/65">{brand.phoneLabel}</p>
        </div>
        <div>
          <div className="font-semibold">Service areas</div>
          <p className="mt-2 text-sm text-white/65">{brand.serviceAreas.join(", ")}</p>
        </div>
        <div>
          <div className="font-semibold">Policies</div>
          <Link
            href={`${publicOrigin}/policies`}
            className="mt-3 inline-flex rounded-md border border-white/20 bg-white px-4 py-2 text-sm font-black text-[#0a2647] transition hover:bg-[#f4e8bd]"
          >
            Policies & information
          </Link>
        </div>
      </div>
      <div className="border-t border-white/10 px-5 py-4 text-center text-xs text-white/45">
        © 2026 {brand.name}. All rights reserved.
      </div>
    </footer>
  );
}
