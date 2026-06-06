import { NextResponse } from "next/server";
import { createContactRequest, isDatabaseConfigured } from "@/lib/db";
import { contactRequestSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!isDatabaseConfigured()) {
    return NextResponse.json(
      { error: "DATABASE_URL is missing. Add a Postgres connection string before saving contact requests." },
      { status: 503 },
    );
  }

  const payload = await request.json();
  const parsed = contactRequestSchema.safeParse(payload);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Invalid contact request." }, { status: 400 });
  }

  try {
    const requestRow = await createContactRequest(parsed.data);
    return NextResponse.json({ request: requestRow });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ error: "Could not save contact request." }, { status: 500 });
  }
}
