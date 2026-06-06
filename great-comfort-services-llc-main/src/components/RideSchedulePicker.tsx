"use client";

import { CalendarIcon, Check, ChevronDown, Clock, Minus } from "lucide-react";
import { DatePickerField } from "@/components/DatePickerField";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type RideSchedulePickerProps = {
  date: string;
  time: string;
  compact?: boolean;
  onDateChange: (value: string) => void;
  onTimeChange: (value: string) => void;
};

const timeOptions = Array.from({ length: 24 * 6 }, (_, index) => {
  const minutes = index * 10;
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  const value = `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
  const label = new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2026, 0, 1, hour, minute));

  return { value, label };
});

function displayDate(value: string) {
  if (!value) return "Today";
  const [year, month, day] = value.split("-").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  }).format(new Date(year, month - 1, day));
}

function displayTime(value: string) {
  if (!value) return "Now";
  const [hour, minute] = value.split(":").map(Number);
  return new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
  }).format(new Date(2026, 0, 1, hour, minute));
}

export function RideSchedulePicker({ date, time, compact = false, onDateChange, onTimeChange }: RideSchedulePickerProps) {
  const scheduled = Boolean(date || time);
  const label = scheduled ? `Pickup: ${displayDate(date)}, ${displayTime(time)}` : "Pickup now";

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="secondary"
          className={cn(
            "w-full min-w-0 justify-start rounded-full bg-[#f2f2f2] px-4 text-base font-bold text-black hover:bg-neutral-200",
            compact ? "h-11" : "h-12",
          )}
        >
          <Clock className="size-4 shrink-0" />
          <span className="min-w-0 truncate">{label}</span>
          <ChevronDown className="ml-auto size-4" />
        </Button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[min(92vw,390px)] rounded-xl border-neutral-200 p-0 shadow-2xl">
        <div className="grid gap-3 p-4">
          <button
            type="button"
            onClick={() => {
              onDateChange("");
              onTimeChange("");
            }}
            className="flex items-center justify-between rounded-lg px-3 py-3 text-left transition hover:bg-neutral-100"
          >
            <span className="flex items-center gap-3 text-base font-bold text-black">
              <Clock className="size-5" />
              Pickup now
            </span>
            {!scheduled ? <Check className="size-4" /> : null}
          </button>

          <div className="rounded-lg bg-neutral-100 p-3">
            <div className="mb-3 flex items-center gap-3 text-base font-bold text-black">
              <CalendarIcon className="size-5" />
              Schedule later
            </div>
            <div className="grid gap-3">
              <DatePickerField value={date} onChange={onDateChange} placeholder="Choose date" />
              <select
                value={time}
                onChange={(event) => onTimeChange(event.target.value)}
                className="h-11 rounded-lg border border-transparent bg-white px-3 text-base font-medium text-black outline-none focus:border-black"
              >
                <option value="">Now</option>
                {timeOptions.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="divide-y divide-neutral-100 text-sm text-neutral-700">
            <div className="flex gap-4 py-3">
              <CalendarIcon className="size-4 shrink-0 text-black" />
              <span>Choose your pickup time up to 30 days in advance</span>
            </div>
            <div className="flex gap-4 py-3">
              <Clock className="size-4 shrink-0 text-black" />
              <span>Extra wait time included to meet your ride</span>
            </div>
            <div className="flex gap-4 py-3">
              <Minus className="size-4 shrink-0 text-black" />
              <span>Cancel at no charge up to 60 minutes in advance</span>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
