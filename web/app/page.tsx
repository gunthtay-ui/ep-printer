"use client";

import { useState } from "react";

type RateRow = {
  id: string;
  carrier: string;
  service: string;
  rate: string;
  currency: string | null;
  retail_rate: string | null;
  delivery_days: number | null;
  delivery_date: string | null;
};

type RatesResponse = {
  shipmentId: string;
  rates: RateRow[];
  messages: unknown[];
};

const emptyAddr = {
  name: "",
  company: "",
  street1: "",
  street2: "",
  city: "",
  state: "",
  zip: "",
  phone: "",
};

export default function Home() {
  const [from, setFrom] = useState(emptyAddr);
  const [to, setTo] = useState({ ...emptyAddr });
  const [parcel, setParcel] = useState({
    length: "10",
    width: "8",
    height: "4",
    weightOz: "16",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<RatesResponse | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch("/api/rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          from,
          to,
          parcel: {
            length: Number(parcel.length),
            width: Number(parcel.width),
            height: Number(parcel.height),
            weightOz: Number(parcel.weightOz),
          },
        }),
      });
      const data = (await res.json()) as { error?: string; details?: unknown } & Partial<RatesResponse>;
      if (!res.ok) {
        setError(data.error ?? "Request failed.");
        return;
      }
      setResult(data as RatesResponse);
    } catch {
      setError("Network error — is the dev server running?");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <header className="mb-8">
        <h1 className="text-2xl font-semibold tracking-tight text-slate-900">EP Printer</h1>
        <p className="mt-1 text-sm text-slate-600">
          Domestic rate shop (EasyPost test mode). Units: inches and ounces (16 oz = 1 lb).
        </p>
      </header>

      <form onSubmit={onSubmit} className="space-y-8">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-slate-500">Ship from</h2>
          <AddressFields values={from} onChange={setFrom} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-slate-500">Ship to</h2>
          <AddressFields values={to} onChange={setTo} />
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="mb-4 text-sm font-medium uppercase tracking-wide text-slate-500">Package</h2>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Field
              label="Length (in)"
              value={parcel.length}
              onChange={(v) => setParcel((p) => ({ ...p, length: v }))}
            />
            <Field
              label="Width (in)"
              value={parcel.width}
              onChange={(v) => setParcel((p) => ({ ...p, width: v }))}
            />
            <Field
              label="Height (in)"
              value={parcel.height}
              onChange={(v) => setParcel((p) => ({ ...p, height: v }))}
            />
            <Field
              label="Weight (oz)"
              value={parcel.weightOz}
              onChange={(v) => setParcel((p) => ({ ...p, weightOz: v }))}
            />
          </div>
        </section>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-lg bg-slate-900 px-4 py-3 text-sm font-medium text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {loading ? "Getting rates…" : "Get rates"}
        </button>
      </form>

      {error && (
        <div className="mt-8 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {error}
        </div>
      )}

      {result && (
        <div className="mt-8 space-y-4">
          <div className="text-sm text-slate-600">
            <span className="font-medium text-slate-800">Shipment ID:</span> {result.shipmentId}
          </div>
          {result.messages?.length > 0 && (
            <pre className="overflow-x-auto rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
              {JSON.stringify(result.messages, null, 2)}
            </pre>
          )}
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                  <th className="px-3 py-2 font-medium">Carrier</th>
                  <th className="px-3 py-2 font-medium">Service</th>
                  <th className="px-3 py-2 font-medium">Rate</th>
                  <th className="px-3 py-2 font-medium">Retail</th>
                  <th className="px-3 py-2 font-medium">Est. days</th>
                </tr>
              </thead>
              <tbody>
                {result.rates.map((r) => (
                  <tr key={r.id} className="border-b border-slate-100 last:border-0">
                    <td className="px-3 py-2">{r.carrier}</td>
                    <td className="px-3 py-2">{r.service}</td>
                    <td className="px-3 py-2">
                      {r.currency ?? "USD"} {r.rate}
                    </td>
                    <td className="px-3 py-2">{r.retail_rate ?? "—"}</td>
                    <td className="px-3 py-2">{r.delivery_days ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {result.rates.length === 0 && (
              <p className="p-4 text-sm text-slate-600">
                No rates returned. In the EasyPost dashboard, confirm carrier accounts are connected and
                addresses are valid US domestic.
              </p>
            )}
          </div>
        </div>
      )}
    </main>
  );
}

function AddressFields({
  values,
  onChange,
}: {
  values: typeof emptyAddr;
  onChange: (v: typeof emptyAddr) => void;
}) {
  const set = (key: keyof typeof emptyAddr, val: string) =>
    onChange({ ...values, [key]: val });
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <Field label="Name" value={values.name} onChange={(v) => set("name", v)} />
      <Field label="Company" value={values.company} onChange={(v) => set("company", v)} />
      <Field label="Street 1" value={values.street1} onChange={(v) => set("street1", v)} className="sm:col-span-2" />
      <Field label="Street 2" value={values.street2} onChange={(v) => set("street2", v)} className="sm:col-span-2" />
      <Field label="City" value={values.city} onChange={(v) => set("city", v)} />
      <Field label="State" value={values.state} onChange={(v) => set("state", v)} />
      <Field label="ZIP" value={values.zip} onChange={(v) => set("zip", v)} />
      <Field label="Phone" value={values.phone} onChange={(v) => set("phone", v)} />
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
  className = "",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block text-xs font-medium text-slate-500">{label}</span>
      <input
        className="w-full rounded-md border border-slate-200 px-3 py-2 text-slate-900 shadow-inner outline-none focus:border-slate-400"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete="off"
      />
    </label>
  );
}
