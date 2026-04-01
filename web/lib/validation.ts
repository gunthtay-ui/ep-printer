export type AddressInput = {
  name?: string;
  company?: string;
  street1: string;
  street2?: string;
  city: string;
  state: string;
  zip: string;
  phone?: string;
};

export type ParcelInput = {
  length: number;
  width: number;
  height: number;
  weightOz: number;
};

function trim(s: unknown): string {
  return typeof s === "string" ? s.trim() : "";
}

function num(v: unknown): number | null {
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim() !== "") {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  }
  return null;
}

export function parseRatesBody(body: unknown): {
  ok: true;
  from: AddressInput;
  to: AddressInput;
  parcel: ParcelInput;
} | { ok: false; error: string } {
  if (!body || typeof body !== "object") {
    return { ok: false, error: "Request body must be a JSON object." };
  }
  const o = body as Record<string, unknown>;

  const from = o.from as Record<string, unknown> | undefined;
  const to = o.to as Record<string, unknown> | undefined;
  const parcel = o.parcel as Record<string, unknown> | undefined;

  if (!from || !to || !parcel) {
    return { ok: false, error: "Missing from, to, or parcel." };
  }

  const req = (addr: Record<string, unknown>, label: string) => {
    const street1 = trim(addr.street1);
    const city = trim(addr.city);
    const state = trim(addr.state);
    const zip = trim(addr.zip);
    if (!street1 || !city || !state || !zip) {
      return { ok: false as const, error: `${label}: street, city, state, and ZIP are required.` };
    }
    return {
      ok: true as const,
      value: {
        name: trim(addr.name) || undefined,
        company: trim(addr.company) || undefined,
        street1,
        street2: trim(addr.street2) || undefined,
        city,
        state,
        zip,
        phone: trim(addr.phone) || undefined,
      },
    };
  };

  const fromParsed = req(from, "Ship from");
  if (!fromParsed.ok) return fromParsed;
  const toParsed = req(to, "Ship to");
  if (!toParsed.ok) return toParsed;

  const L = num(parcel.length);
  const W = num(parcel.width);
  const H = num(parcel.height);
  const weightOz = num(parcel.weightOz);

  if (L === null || L <= 0) return { ok: false, error: "Parcel length must be a positive number (inches)." };
  if (W === null || W <= 0) return { ok: false, error: "Parcel width must be a positive number (inches)." };
  if (H === null || H <= 0) return { ok: false, error: "Parcel height must be a positive number (inches)." };
  if (weightOz === null || weightOz <= 0) {
    return { ok: false, error: "Parcel weight must be a positive number (ounces)." };
  }

  return {
    ok: true,
    from: fromParsed.value,
    to: toParsed.value,
    parcel: { length: L, width: W, height: H, weightOz },
  };
}
