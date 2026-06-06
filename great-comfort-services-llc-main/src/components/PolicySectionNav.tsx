"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Accessibility,
  Banknote,
  CalendarDays,
  Car,
  DollarSign,
  Handshake,
  Hourglass,
  Scale,
  UsersRound,
} from "lucide-react";

const policySections = [
  { id: "accessibility", label: "Accessibility", icon: Accessibility },
  { id: "pricing", label: "Fair pricing", icon: Banknote },
  { id: "driver-standards", label: "Driver standards", icon: Car },
  { id: "standby", label: "Standby rides", icon: Hourglass },
  { id: "ride-cost", label: "Ride costs", icon: DollarSign },
  { id: "texas-policies", label: "Texas policies", icon: Scale },
  { id: "scheduling", label: "Scheduling", icon: CalendarDays },
  { id: "ride-conduct", label: "Ride conduct", icon: UsersRound },
  { id: "inclusion", label: "Inclusion", icon: Handshake },
];

function currentSectionId() {
  const readingLine = window.innerHeight * 0.34;
  const sections = policySections
    .map((section) => document.getElementById(section.id))
    .filter((section): section is HTMLElement => Boolean(section));

  const sectionRects = sections.map((section) => {
    const rect = section.getBoundingClientRect();

    return {
      id: section.id,
      top: rect.top,
      bottom: rect.bottom,
      distance: Math.abs(rect.top - readingLine),
    };
  });
  const activeSection =
    sectionRects.find((section) => section.top <= readingLine && section.bottom >= readingLine) ??
    sectionRects
      .sort((a, b) => a.distance - b.distance)[0];

  return activeSection?.id ?? sections[0]?.id ?? policySections[0].id;
}

export function PolicySectionNav() {
  const [activeId, setActiveId] = useState(policySections[0].id);

  useEffect(() => {
    let animationFrame = 0;

    function updateActiveSection() {
      cancelAnimationFrame(animationFrame);
      animationFrame = requestAnimationFrame(() => {
        setActiveId(currentSectionId());
      });
    }

    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection);

    return () => {
      cancelAnimationFrame(animationFrame);
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, []);

  return (
    <nav className="sticky top-24 rounded-lg border border-slate-200 bg-white p-4 text-sm shadow-sm" aria-label="On this page">
      <p className="px-2 pb-3 text-xs font-black uppercase tracking-wide text-slate-400">On this page</p>
      <div className="space-y-1">
        {policySections.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;

          return (
            <Link
              key={item.id}
              href={`#${item.id}`}
              onClick={() => setActiveId(item.id)}
              aria-current={isActive ? "true" : undefined}
              className={[
                "flex items-center gap-2 rounded-md px-2 py-2 font-bold transition",
                isActive ? "bg-[#0a2647] text-white shadow-sm" : "text-slate-600 hover:bg-slate-50 hover:text-[#0a2647]",
              ].join(" ")}
            >
              <Icon className="size-4" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
