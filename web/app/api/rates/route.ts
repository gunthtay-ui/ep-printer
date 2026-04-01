import EasyPostClient from "@easypost/api";
import { NextResponse } from "next/server";
import { parseRatesBody } from "@/lib/validation";

function pruneAddress(addr: Record<string, string | undefined>) {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(addr)) {
    if (v !== undefined && v !== "") out[k] = v;
  }
  return out;
}

export async function POST(request: Request) {
  const key = process.env.EASYPOST_API_KEY;
  if (!key) {
    return NextResponse.json(
      { error: "Missing EASYPOST_API_KEY. Add it to .env.local (see .env.example)." },
      { status: 500 },
    );
  }

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const parsed = parseRatesBody(json);
  if (!parsed.ok) {
    return NextResponse.json({ error: parsed.error }, { status: 400 });
  }

  const { from, to, parcel } = parsed;

  const client = new EasyPostClient(key);

  try {
    const shipment = await client.Shipment.create({
      from_address: pruneAddress({
        ...from,
        country: "US",
      }),
      to_address: pruneAddress({
        ...to,
        country: "US",
      }),
      parcel: {
        length: parcel.length,
        width: parcel.width,
        height: parcel.height,
        weight: parcel.weightOz,
      },
    });

    const rates = (shipment.rates ?? []).map((r) => ({
      id: r.id,
      carrier: r.carrier,
      service: r.service,
      rate: r.rate,
      currency: r.currency,
      retail_rate: r.retail_rate,
      delivery_days: r.delivery_days,
      delivery_date: r.delivery_date,
    }));

    rates.sort((a, b) => Number(a.rate) - Number(b.rate));

    return NextResponse.json({
      shipmentId: shipment.id,
      rates,
      messages: shipment.messages ?? [],
    });
  } catch (e: unknown) {
    const err = e as { message?: string; errors?: unknown };
    const message =
      typeof err?.message === "string"
        ? err.message
        : "EasyPost request failed. Check addresses and carrier accounts in the EasyPost dashboard.";
    return NextResponse.json(
      { error: message, details: err?.errors ?? undefined },
      { status: 502 },
    );
  }
}
