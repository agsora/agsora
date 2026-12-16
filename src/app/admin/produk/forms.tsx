"use client";

import { useActionState } from "react";
import { announce, removeAnnouncement, savePlan, setMerchantActive, setSubscription } from "./actions";

type Action = (prev: string | null, f: FormData) => Promise<string | null>;

function useForm(action: Action) {
  return useActionState(action, null);
}

const Msg = ({ text }: { text: string | null }) =>
  text ? <p className="sn-muted" style={{ fontSize: "0.8125rem", gridColumn: "1 / -1" }}>{text}</p> : null;

export function SubscriptionForm({ merchantId, planId, plans }: { merchantId: number; planId: number | null; plans: { ID: number; PlanName: string }[] }) {
  const [msg, action, pending] = useForm(setSubscription);
  return (
    <form action={action} className="sn-form-grid">
      <input type="hidden" name="merchantId" value={merchantId} />
      <select name="planId" defaultValue={planId ?? undefined} className="sn-input" aria-label="Class">
        {plans.map((p) => <option key={p.ID} value={p.ID}>{p.PlanName}</option>)}
      </select>
      <input name="days" type="number" min={1} max={3660} defaultValue={30} className="sn-input" aria-label="Hari aktif mulai hari ini" />
      <button className="sn-btn sn-btn-primary" disabled={pending}>Simpan masa aktif</button>
      <Msg text={msg} />
    </form>
  );
}

export function ActiveForm({ merchantId, isActive }: { merchantId: number; isActive: boolean }) {
  const [msg, action, pending] = useForm(setMerchantActive);
  return (
    <form action={action} onSubmit={(e) => { if (isActive && !confirm("Bekukan merchant ini? Semua penggunanya langsung keluar.")) e.preventDefault(); }}>
      <input type="hidden" name="merchantId" value={merchantId} />
      <input type="hidden" name="isActive" value={String(!isActive)} />
      <button className="sn-btn" disabled={pending} style={isActive ? { color: "var(--sn-danger)" } : undefined}>
        {isActive ? "Bekukan merchant" : "Aktifkan lagi"}
      </button>
      <Msg text={msg} />
    </form>
  );
}

export function PlanForm({
  plan,
  features,
}: {
  plan: { ID: number; PlanName: string; Price: number; DurationDays: number; MaxUsers: number | null; MaxBranches: number | null; MaxEmployees: number | null; MaxWarehouses: number | null; Features: string[]; IsActive: boolean };
  features: Record<string, string>;
}) {
  const [msg, action, pending] = useForm(savePlan);
  const groups: [string, string][] = [["pos.", "POS"], ["hris.", "HRIS"], ["core.", "Lainnya"]];
  return (
    <form action={action} style={{ padding: "0 1.5rem 1.25rem" }}>
      <input type="hidden" name="id" value={plan.ID} />
      <div className="sn-form-grid">
        <label>Nama<input name="PlanName" defaultValue={plan.PlanName} required className="sn-input" /></label>
        <label>Harga (Rp, 0 = belum dijual)<input name="Price" inputMode="numeric" defaultValue={plan.Price} className="sn-input" /></label>
        <label>Durasi (hari)<input name="DurationDays" type="number" min={1} defaultValue={plan.DurationDays} className="sn-input" /></label>
        <label>Maks cabang<input name="MaxBranches" type="number" min={1} defaultValue={plan.MaxBranches ?? ""} placeholder="tanpa batas" className="sn-input" /></label>
        <label>Maks pengguna<input name="MaxUsers" type="number" min={1} defaultValue={plan.MaxUsers ?? ""} placeholder="tanpa batas" className="sn-input" /></label>
        <label>Maks karyawan<input name="MaxEmployees" type="number" min={1} defaultValue={plan.MaxEmployees ?? ""} placeholder="tanpa batas" className="sn-input" /></label>
        <label>Maks gudang<input name="MaxWarehouses" type="number" min={1} defaultValue={plan.MaxWarehouses ?? ""} placeholder="tanpa batas" className="sn-input" /></label>
      </div>
      {groups.map(([prefix, label]) => (
        <fieldset key={prefix} style={{ border: 0, padding: 0, margin: "1rem 0 0" }}>
          <legend style={{ fontWeight: 600, marginBottom: "0.4rem" }}>{label}</legend>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem 1rem" }}>
            {Object.entries(features).filter(([k]) => k.startsWith(prefix)).map(([k, name]) => (
              <label key={k} style={{ display: "flex", gap: "0.35rem", alignItems: "center", fontSize: "0.875rem" }}>
                <input type="checkbox" name="Features" value={k} defaultChecked={plan.Features.includes(k)} /> {name}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <div style={{ display: "flex", gap: "1rem", alignItems: "center", marginTop: "1rem" }}>
        <label style={{ display: "flex", gap: "0.35rem", alignItems: "center" }}>
          <input type="checkbox" name="IsActive" defaultChecked={plan.IsActive} /> Ditawarkan ke merchant
        </label>
        <button className="sn-btn sn-btn-primary" disabled={pending}>Simpan class</button>
      </div>
      <Msg text={msg} />
    </form>
  );
}

export function AnnouncementForm() {
  const [msg, action, pending] = useForm(announce);
  return (
    <form action={action} className="sn-form-grid" style={{ padding: "0 1.5rem 1.25rem" }} key={msg ?? ""}>
      <input name="title" required minLength={3} maxLength={200} className="sn-input" placeholder="Judul" />
      <textarea name="body" required minLength={3} maxLength={4000} className="sn-input" placeholder="Isi pengumuman" rows={3} style={{ gridColumn: "1 / -1" }} />
      <button className="sn-btn sn-btn-primary" disabled={pending}>Kirim ke semua merchant</button>
      <Msg text={msg} />
    </form>
  );
}

export function RemoveAnnouncement({ id }: { id: number }) {
  const [, action, pending] = useForm(removeAnnouncement);
  return (
    <form action={action}>
      <input type="hidden" name="id" value={id} />
      <button className="sn-btn sn-btn-sm" disabled={pending}>Hapus</button>
    </form>
  );
}
