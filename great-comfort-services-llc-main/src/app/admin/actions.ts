"use server";

import { revalidatePath } from "next/cache";
import { requireAdminSession } from "@/lib/admin-auth";
import { updateBookingAdminFields, updateContactRequestStatus } from "@/lib/db";

const bookingStatuses = new Set(["pending_confirmation", "pending_quote", "confirmed", "completed", "cancelled"]);
const contactStatuses = new Set(["new", "contacted", "booked", "closed"]);

function parseQuoteCents(value: FormDataEntryValue | null) {
  const raw = String(value ?? "").trim();
  if (!raw) return undefined;

  const dollars = Number(raw);
  if (!Number.isFinite(dollars) || dollars < 0) {
    throw new Error("Quote override must be a positive number.");
  }

  return Math.round(dollars * 100);
}

export async function updateBookingAction(formData: FormData) {
  await requireAdminSession();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !bookingStatuses.has(status)) {
    throw new Error("Invalid booking update.");
  }

  await updateBookingAdminFields({
    id,
    status,
    quoteCents: parseQuoteCents(formData.get("quoteDollars")),
  });

  revalidatePath("/admin");
}

export async function updateContactAction(formData: FormData) {
  await requireAdminSession();

  const id = String(formData.get("id") ?? "");
  const status = String(formData.get("status") ?? "");
  if (!id || !contactStatuses.has(status)) {
    throw new Error("Invalid contact request update.");
  }

  await updateContactRequestStatus(id, status);
  revalidatePath("/admin");
}
