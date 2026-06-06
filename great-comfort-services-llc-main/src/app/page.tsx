import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BadgeCheck, Clock3, UserRoundCheck } from "lucide-react";
import { ContactForm } from "@/components/ContactForm";
import { HeroBookingStarter } from "@/components/HeroBookingStarter";
import { brand, vehicles } from "@/lib/brand";

const heroHighlights = [
  {
    icon: Clock3,
    title: "Reliable & Punctual",
    text: "On time, every time",
  },
  {
    icon: UserRoundCheck,
    title: "Professional Drivers",
    text: "Trained & courteous",
  },
  {
    icon: BadgeCheck,
    title: "Clean & Comfortable",
    text: "Well-maintained vehicles",
  },
];

export default function Home() {
  return (
    <main>
      <section className="relative overflow-hidden bg-white">
        <Image
          src="/landing-car.png"
          alt="Black private transport sedan"
          width={900}
          height={900}
          priority
          className="pointer-events-none absolute bottom-0 right-[-58vw] z-0 h-auto w-[118vw] max-w-none select-none sm:right-[-40vw] sm:w-[92vw] md:right-[-32vw] md:w-[78vw] lg:right-[calc((100vw-72rem)/2-230px)] lg:top-20 lg:w-[760px]"
        />
        <div className="relative z-10 mx-auto min-h-[680px] max-w-6xl px-5 py-12 lg:py-16">
          <div className="max-w-[620px]">
            <p className="text-sm font-black uppercase tracking-wide text-[#e5a900] md:text-base">{brand.tagline}</p>
            <h1 className="mt-6 max-w-2xl text-5xl font-black leading-[1.07] tracking-normal text-[#071b3a] md:text-6xl">
              Travel in comfort. Arrive with ease.
            </h1>
            <p className="mt-6 max-w-md text-lg leading-8 text-slate-600">
              Safe, punctual, and courteous private transport for all your travel needs.
            </p>

            <div className="mt-10 w-full max-w-[462px] rounded-xl border border-slate-100 bg-white/95 p-4">
              <HeroBookingStarter compact />
            </div>

            <div className="mt-8 grid gap-5 sm:grid-cols-3">
              {heroHighlights.map((item) => (
                <div key={item.title} className="flex items-start gap-3">
                  <item.icon className="mt-1 size-6 shrink-0 text-[#071b3a]" />
                  <div>
                    <div className="text-sm font-black text-[#071b3a]">{item.title}</div>
                    <p className="mt-1 text-xs font-medium text-slate-500">{item.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="fleet" className="mx-auto max-w-6xl px-5 py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#b8902e]">Fleet</p>
            <h2 className="mt-1 text-3xl font-black text-[#0a2647]">Vehicle options</h2>
          </div>
          <Link href="/book" className="hidden text-sm font-bold text-[#0a2647] hover:text-[#b8902e] md:block">
            Book a vehicle
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {(Object.entries(vehicles) as Array<[keyof typeof vehicles, (typeof vehicles)[keyof typeof vehicles]]>).map(([type, vehicle]) => (
            <article
              key={vehicle.label}
              className="group relative min-h-[300px] overflow-hidden rounded-md border border-slate-200 bg-white p-5 pb-16 transition hover:border-[#d8a80f] hover:shadow-md focus-within:border-[#d8a80f] focus-within:shadow-md"
            >
              <Image
                src={vehicle.imagePath}
                alt={`${vehicle.label} private transport vehicle`}
                width={260}
                height={180}
                className="mb-4 h-36 w-full object-contain"
              />
              <h3 className="text-xl font-bold text-[#0a2647]">{vehicle.label}</h3>
              <p className="mt-2 text-sm text-slate-600">{vehicle.capacity} passengers</p>
              <p className="mt-4 text-lg font-black tracking-wide text-[#b8902e]">{vehicle.priceRange}</p>
              <Link
                href={`/book?vehicleType=${type}`}
                className="absolute bottom-5 right-5 inline-flex h-10 translate-y-1 items-center gap-2 rounded-md bg-[#0a2647] px-4 text-sm font-black text-white opacity-100 shadow-sm transition hover:bg-[#123a63] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d8a80f] sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100"
              >
                Book now
                <ArrowRight className="size-4" />
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section id="contact" className="bg-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="text-sm font-bold uppercase tracking-wide text-[#b8902e]">Contact</p>
            <h2 className="mt-1 text-3xl font-black text-[#0a2647]">Contact Our Team</h2>
            <p className="mt-4 text-slate-600">
              Tell us what you need and our team will follow up with trip details, quotes, or special promotion information.
            </p>
          </div>
          <ContactForm />
        </div>
      </section>
    </main>
  );
}
