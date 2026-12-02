import Link from "next/link";
import { instagramConfigured, instagramReport } from "@/lib/instagram";
import { AdminShell, adminGate } from "../shell";

export const maxDuration = 60;

const int = (n: number | null) => (n === null ? "–" : Math.round(n).toLocaleString("id-ID"));
const date = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? "–" : d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric", timeZone: "Asia/Jakarta" });
};

export default async function InstagramPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const gate = await adminGate();
  if (gate) return gate;

  // Meta limits one insights request to 30 days.
  const days = (await searchParams).days === "7" ? 7 : 28;

  const toolbar = (
    <nav className="sn-card-header" style={{ padding: "0 0 1rem", justifyContent: "flex-start", gap: "0.25rem" }}>
      {[7, 28].map((p) => (
        <Link key={p} href={`/admin/instagram?days=${p}`} className={`sn-pill ${days === p ? "active" : ""}`}>
          {p} hari
        </Link>
      ))}
    </nav>
  );

  const result = instagramConfigured() ? await instagramReport(days) : null;

  if (!result || "error" in result) {
    return (
      <AdminShell active="instagram" title="Insight Instagram" subtitle="Meta Graph API">
        {toolbar}
        <section className="sn-card">
          <div className="sn-empty" style={{ textAlign: "left", maxWidth: "40rem", margin: "0 auto" }}>
            {!result ? (
              <p>
                <strong>Hubungkan Instagram.</strong> Isi <code>META_IG_TOKEN</code> (atau <code>META_ADS_TOKEN</code>) di environment server dengan token
                yang punya izin <code>instagram_basic</code>, <code>instagram_manage_insights</code>, <code>pages_show_list</code> dan{" "}
                <code>pages_read_engagement</code>, lalu restart aplikasi.
              </p>
            ) : (
              <p>
                <strong>Data Instagram belum bisa dimuat.</strong> {result.error}
              </p>
            )}
          </div>
        </section>
      </AdminShell>
    );
  }

  const r = result.report;
  const reachSum = r.reachByDay.reduce((m, d) => m + d.value, 0);
  const maxReach = Math.max(1, ...r.reachByDay.map((d) => d.value));
  const cards = [
    { label: "Pengikut", value: int(r.followers) },
    { label: `Akun berinteraksi (${days} hari)`, value: int(r.totals.engaged) },
    { label: `Total interaksi (${days} hari)`, value: int(r.totals.interactions) },
    { label: "Jumlah konten", value: int(r.mediaCount) },
  ];

  return (
    <AdminShell active="instagram" title="Insight Instagram" subtitle={`@${r.username}${r.name ? ` · ${r.name}` : ""} · diperbarui tiap 15 menit`}>
      {toolbar}

      <section className="sn-stats">
        {cards.map(({ label, value }) => (
          <div key={label} className="sn-card sn-stat">
            <div className="sn-stat-label">{label}</div>
            <div className="sn-stat-value">{value}</div>
          </div>
        ))}
      </section>

      {r.warnings.length ? (
        <section className="sn-card" style={{ marginBottom: "1.5rem" }}>
          <div className="sn-empty" style={{ textAlign: "left", color: "var(--sn-warning)" }}>
            {r.warnings.map((w) => (
              <p key={w}>{w}</p>
            ))}
          </div>
        </section>
      ) : null}

      {r.reachByDay.length ? (
        <section className="sn-card" style={{ marginBottom: "1.5rem" }}>
          <div className="sn-card-header">
            <h3 className="sn-card-title">Jangkauan harian</h3>
            <span className="sn-muted">Jumlah dari angka harian: {int(reachSum)}</span>
          </div>
          <div className="sn-columns" role="img" aria-label="Jangkauan per hari">
            {r.reachByDay.map((d) => (
              <div key={d.day} className="sn-col" title={`${d.day}: ${int(d.value)}`}>
                <div className="sn-col-bar" style={{ height: `${(d.value / maxReach) * 100}%` }} />
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="sn-card">
        <div className="sn-card-header">
          <h3 className="sn-card-title">Konten terbaru</h3>
        </div>
        {r.posts.length ? (
          <div className="sn-table-wrap">
            <table className="sn-table">
              <thead>
                <tr>
                  <th>Konten</th>
                  <th>Tanggal</th>
                  <th>Jangkauan</th>
                  <th>Suka</th>
                  <th>Komentar</th>
                  <th>Disimpan</th>
                  <th>Dibagikan</th>
                </tr>
              </thead>
              <tbody>
                {r.posts.map((p) => (
                  <tr key={p.id}>
                    <td style={{ minWidth: "16rem" }}>
                      <strong>{p.kind}</strong>{" "}
                      {p.permalink ? (
                        <a href={p.permalink} target="_blank" rel="noopener noreferrer">
                          buka
                        </a>
                      ) : null}
                      <div className="sn-muted">{p.caption || "Tanpa caption"}</div>
                    </td>
                    <td>{date(p.timestamp)}</td>
                    <td>{int(p.reach)}</td>
                    <td>{int(p.likes)}</td>
                    <td>{int(p.comments)}</td>
                    <td>{int(p.saved)}</td>
                    <td>{int(p.shares)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="sn-empty">Belum ada konten yang bisa ditampilkan.</p>
        )}
      </section>
    </AdminShell>
  );
}
