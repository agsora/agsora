import Link from "next/link";
import { produk, produkConfigured, ProdukError, type ProdukMerchant, type ProdukPlan } from "@/lib/produk-api";
import { AdminShell, adminGate } from "../shell";
import { ActiveForm, AnnouncementForm, PlanForm, RemoveAnnouncement, SubscriptionForm } from "./forms";

const TABS = [
  ["ringkasan", "Ringkasan"],
  ["merchant", "Merchant"],
  ["kelas", "Class & Fitur"],
  ["tagihan", "Tagihan"],
  ["pengumuman", "Pengumuman"],
  ["log", "Log akses"],
] as const;
type Tab = (typeof TABS)[number][0];

const rupiah = (n: number) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);
const tanggal = (s: string | null) => (s ? new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeZone: "Asia/Jakarta" }).format(new Date(s)) : "-");
const STATE: Record<ProdukMerchant["state"], [string, string]> = {
  ACTIVE: ["Aktif", "var(--sn-success)"],
  GRACE: ["Tenggang", "var(--sn-warning)"],
  EXPIRED: ["Habis", "var(--sn-danger)"],
};
const SOURCE: Record<string, string> = { TRIAL: "Trial", PURCHASE: "Bayar online", MANUAL: "Diatur developer" };

export default async function ProdukPage({ searchParams }: { searchParams: Promise<{ tab?: string; id?: string; q?: string }> }) {
  const gate = await adminGate(["developer"]);
  if (gate) return gate;
  const params = await searchParams;
  const tab: Tab = TABS.some(([k]) => k === params.tab) ? (params.tab as Tab) : "ringkasan";

  let body: React.ReactNode;
  if (!produkConfigured()) {
    body = (
      <p className="sn-empty">
        Isi <code>PRODUK_API_URL</code> (mis. http://localhost:4000/api/v1) dan <code>PRODUK_DEVELOPER_KEY</code> (sama dengan
        DEVELOPER_API_KEY di api/.env produk) di environment dashboard.
      </p>
    );
  } else {
    try {
      body = await renderTab(tab, params);
    } catch (e) {
      if (!(e instanceof ProdukError)) throw e;
      body = <p className="sn-empty">{e.message}</p>;
    }
  }

  return (
    <AdminShell active="produk" title="Agsora HRIS + POS" subtitle="Produk yang dijual Agsora: merchant, class, dan tagihan. Hanya developer yang melihat menu ini.">
      <nav style={{ display: "flex", gap: "0.4rem", flexWrap: "wrap", marginBottom: "1.25rem" }}>
        {TABS.map(([key, label]) => (
          <Link key={key} href={`/admin/produk?tab=${key}`} className={`sn-btn sn-btn-sm ${tab === key ? "sn-btn-primary" : ""}`}>
            {label}
          </Link>
        ))}
      </nav>
      {body}
    </AdminShell>
  );
}

async function renderTab(tab: Tab, params: { id?: string; q?: string }): Promise<React.ReactNode> {
  switch (tab) {
    case "ringkasan": {
      const [s, merchants] = await Promise.all([
        produk<Record<string, number>>("/summary"),
        produk<ProdukMerchant[]>("/merchants"),
      ]);
      const soon = merchants.filter((m) => m.state !== "EXPIRED" && m.endsAt && Date.parse(m.endsAt) - Date.now() < 7 * 86_400_000);
      const stats: [string, string | number][] = [
        ["Merchant", s.merchants],
        ["Trial berjalan", s.trial],
        ["Berbayar aktif", s.paying],
        ["Habis", s.expired],
        ["Dibekukan", s.suspended],
        ["Pengguna aktif", s.users],
        ["Pendapatan online", rupiah(s.revenue)],
      ];
      return (
        <>
          <div className="sn-grid-2" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(10rem, 1fr))", marginBottom: "1.5rem" }}>
            {stats.map(([label, value]) => (
              <div key={label} className="sn-card sn-stat2">
                <span className="sn-muted">{label}</span>
                <h4 className="sn-stat2-value">{value}</h4>
              </div>
            ))}
          </div>
          <section className="sn-card">
            <div className="sn-card-header"><h3 className="sn-card-title">Berakhir dalam 7 hari</h3></div>
            {soon.length ? <MerchantTable rows={soon} /> : <p className="sn-empty">Tidak ada.</p>}
          </section>
        </>
      );
    }
    case "merchant": {
      if (params.id) return merchantDetail(Number(params.id));
      const q = (params.q ?? "").toLowerCase();
      const rows = (await produk<ProdukMerchant[]>("/merchants")).filter(
        (m) => !q || [m.name, m.code, m.email ?? ""].some((v) => v.toLowerCase().includes(q)),
      );
      return (
        <section className="sn-card">
          <div className="sn-card-header" style={{ display: "flex", justifyContent: "space-between", gap: "1rem" }}>
            <h3 className="sn-card-title">Semua merchant ({rows.length})</h3>
            <form>
              <input type="hidden" name="tab" value="merchant" />
              <input name="q" defaultValue={params.q} placeholder="Cari nama, kode, email" className="sn-input" />
            </form>
          </div>
          {rows.length ? <MerchantTable rows={rows} /> : <p className="sn-empty">Belum ada merchant.</p>}
        </section>
      );
    }
    case "kelas": {
      const [plans, features] = await Promise.all([produk<ProdukPlan[]>("/plans"), produk<Record<string, string>>("/features")]);
      return plans.map((p) => (
        <section key={p.ID} className="sn-card" style={{ marginBottom: "1.5rem" }}>
          <div className="sn-card-header">
            <h3 className="sn-card-title">
              {p.PlanName} <span className="sn-muted">· {p.PlanCode} · {p.Features.length} fitur</span>
            </h3>
          </div>
          <PlanForm plan={p} features={features} />
        </section>
      ));
    }
    case "tagihan": {
      const rows = await produk<{ id: number; orderId: string; merchant: string; plan: string; amount: number; status: string; createdAt: string; paidAt: string | null }[]>("/payments");
      return (
        <section className="sn-card">
          <div className="sn-card-header"><h3 className="sn-card-title">Pembayaran Midtrans</h3></div>
          {rows.length ? (
            <div className="sn-table-wrap">
              <table className="sn-table">
                <thead><tr><th>Dibuat</th><th>Merchant</th><th>Class</th><th>Nominal</th><th>Status</th><th>Lunas</th><th>Order ID</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id}>
                      <td>{tanggal(r.createdAt)}</td><td>{r.merchant}</td><td>{r.plan}</td><td>{rupiah(r.amount)}</td>
                      <td>{r.status}</td><td>{tanggal(r.paidAt)}</td><td><code>{r.orderId}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="sn-empty">Belum ada tagihan.</p>}
        </section>
      );
    }
    case "pengumuman": {
      const rows = await produk<{ ID: number; Title: string; Body: string; CreatedAt: string }[]>("/announcements");
      return (
        <>
          <section className="sn-card" style={{ marginBottom: "1.5rem" }}>
            <div className="sn-card-header"><h3 className="sn-card-title">Pengumuman baru</h3></div>
            <AnnouncementForm />
          </section>
          <section className="sn-card">
            <div className="sn-card-header"><h3 className="sn-card-title">Terkirim</h3></div>
            {rows.length ? (
              <div className="sn-table-wrap">
                <table className="sn-table">
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.ID}>
                        <td style={{ whiteSpace: "nowrap" }}>{tanggal(r.CreatedAt)}</td>
                        <td><strong>{r.Title}</strong><div className="sn-muted" style={{ whiteSpace: "pre-line" }}>{r.Body}</div></td>
                        <td><RemoveAnnouncement id={r.ID} /></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : <p className="sn-empty">Belum ada pengumuman.</p>}
          </section>
        </>
      );
    }
    case "log": {
      const rows = await produk<{ ID: number; Actor: string; Action: string; CompanyID: number | null; Detail: unknown; CreatedAt: string }[]>("/logs");
      return (
        <section className="sn-card">
          <div className="sn-card-header"><h3 className="sn-card-title">Tindakan developer & sistem</h3></div>
          {rows.length ? (
            <div className="sn-table-wrap">
              <table className="sn-table">
                <thead><tr><th>Waktu</th><th>Oleh</th><th>Tindakan</th><th>Merchant</th><th>Detail</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.ID}>
                      <td>{new Date(r.CreatedAt).toLocaleString("id-ID", { timeZone: "Asia/Jakarta" })}</td>
                      <td>{r.Actor}</td><td>{r.Action}</td>
                      <td>{r.CompanyID ? <Link href={`/admin/produk?tab=merchant&id=${r.CompanyID}`}>#{r.CompanyID}</Link> : "-"}</td>
                      <td><code style={{ fontSize: "0.75rem" }}>{r.Detail ? JSON.stringify(r.Detail).slice(0, 160) : ""}</code></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : <p className="sn-empty">Belum ada catatan.</p>}
        </section>
      );
    }
  }
}

async function merchantDetail(id: number) {
  const [m, plans] = await Promise.all([
    produk<ProdukMerchant & { payments: { OrderID: string; Amount: number; Status: string; CreatedAt: string }[] }>(`/merchants/${id}`),
    produk<ProdukPlan[]>("/plans"),
  ]);
  return (
    <div className="sn-grid-2">
      <section className="sn-card">
        <div className="sn-card-header"><h3 className="sn-card-title">{m.name}</h3></div>
        <div style={{ padding: "0 1.5rem 1.25rem", lineHeight: 1.8 }}>
          <div>Kode: <strong>{m.code}</strong></div>
          <div>Email: {m.email ?? "-"}</div>
          <div>Daftar: {tanggal(m.createdAt)}</div>
          <div>Pengguna aktif: {m.users}</div>
          <div>Class: <strong>{m.plan ?? "-"}</strong> ({SOURCE[m.source ?? ""] ?? "-"})</div>
          <div>Berlaku sampai: {tanggal(m.endsAt)} · <span style={{ color: STATE[m.state][1] }}>{STATE[m.state][0]}</span></div>
          <div style={{ marginTop: "0.75rem" }}><ActiveForm merchantId={m.id} isActive={m.isActive} /></div>
          <p style={{ marginTop: "0.75rem" }}><Link href="/admin/produk?tab=merchant">← Semua merchant</Link></p>
        </div>
      </section>
      <section className="sn-card">
        <div className="sn-card-header"><h3 className="sn-card-title">Ubah class & masa aktif</h3></div>
        <div style={{ padding: "0 1.5rem 1.25rem" }}>
          <p className="sn-muted">Masa aktif dihitung ulang mulai hari ini. Dicatat di log akses.</p>
          <SubscriptionForm key={`${m.planId}-${m.endsAt}`} merchantId={m.id} planId={m.planId} plans={plans} />
        </div>
        <div className="sn-card-header"><h3 className="sn-card-title">Riwayat bayar</h3></div>
        {m.payments.length ? (
          <div className="sn-table-wrap">
            <table className="sn-table">
              <tbody>
                {m.payments.map((p) => (
                  <tr key={p.OrderID}><td>{tanggal(p.CreatedAt)}</td><td>{rupiah(p.Amount)}</td><td>{p.Status}</td></tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : <p className="sn-empty">Belum pernah membayar.</p>}
      </section>
    </div>
  );
}

function MerchantTable({ rows }: { rows: ProdukMerchant[] }) {
  return (
    <div className="sn-table-wrap">
      <table className="sn-table">
        <thead><tr><th>Merchant</th><th>Class</th><th>Asal</th><th>Berlaku sampai</th><th>Status</th><th>Pengguna</th></tr></thead>
        <tbody>
          {rows.map((m) => (
            <tr key={m.id} style={m.isActive ? undefined : { opacity: 0.55 }}>
              <td>
                <Link href={`/admin/produk?tab=merchant&id=${m.id}`}><strong>{m.name}</strong></Link>
                <div className="sn-muted">{m.code}{m.isActive ? "" : " · dibekukan"}</div>
              </td>
              <td>{m.plan ?? "-"}</td>
              <td>{SOURCE[m.source ?? ""] ?? "-"}</td>
              <td>{tanggal(m.endsAt)}</td>
              <td><span style={{ color: STATE[m.state][1], fontWeight: 600 }}>{STATE[m.state][0]}</span></td>
              <td>{m.users}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
