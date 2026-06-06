import { NextResponse } from "next/server";

function countryNameFromCode(code: string) {
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code.toUpperCase());
  } catch {
    return undefined;
  }
}

export async function GET(request: Request) {
  const countryCode =
    request.headers.get("x-vercel-ip-country") ||
    request.headers.get("cf-ipcountry") ||
    request.headers.get("x-country-code") ||
    "US";
  const safeCode = countryCode === "XX" ? "US" : countryCode;
  const country = countryNameFromCode(safeCode) ?? "United States";

  return NextResponse.json({ country, countryCode: safeCode.toUpperCase() });
}
