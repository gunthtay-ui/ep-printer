import { NextResponse } from "next/server";

/**
 * Dev-only: confirms whether EASYPOST_API_KEY is loaded (never exposes full key).
 * DELETE this route before production if you add one.
 */
export async function GET() {
  if (process.env.NODE_ENV !== "development") {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const key = process.env.EASYPOST_API_KEY;
  if (!key) {
    return NextResponse.json({
      loaded: false,
      hint: "No EASYPOST_API_KEY. Put web/.env.local next to package.json, restart npm run dev.",
    });
  }

  const trimmed = key.trim();
  const looksWrong =
    trimmed.includes(" ") ||
    trimmed.includes("\n") ||
    trimmed.includes('"') ||
    trimmed === "REPLACE_ME_PASTE_YOUR_EASYPOST_TEST_KEY_HERE";

  return NextResponse.json({
    loaded: true,
    length: trimmed.length,
    prefix: trimmed.slice(0, 7),
    endsWithNewline: key !== trimmed,
    looksLikePlaceholder: looksWrong,
    note: "EasyPost test keys usually start with EZAK. Use Test mode key from the dashboard for local dev.",
  });
}
