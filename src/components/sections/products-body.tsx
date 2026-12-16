"use client";

import Link from "@/i18n/link";
import { ArrowRight, Check, Layers } from "lucide-react";
import { DarkHero } from "@/components/sections/dark-hero";
import { ContactCta } from "@/components/sections/contact-cta";
import { PRODUCT_ICONS, TierBadge } from "@/components/sections/product-detail-body";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { products, TIERS } from "@/config/products";
import type { Locale } from "@/i18n/routing";
import { useLocale } from "@/i18n/locale-context";
import { cn } from "@/lib/utils";

const S: Record<
  Locale,
  {
    eyebrow: string;
    title: string;
    description: string;
    available: string;
    building: string;
    more: string;
    modules: string;
    togetherEyebrow: string;
    togetherTitle: string;
    togetherBody: string;
    together: string[];
    classesTitle: string;
    classes: Record<string, string>;
  }
> = {
  id: {
    eyebrow: "Produk AG·SORA",
    title: "Software siap pakai untuk toko dan tim Anda",
    description:
      "Selain membangun sistem custom, kami menyiapkan dua produk berlangganan: HRIS Agsora untuk urusan karyawan dan POS Agsora untuk kasir dan stok. Pakai salah satu atau keduanya dalam satu akun.",
    available: "Akses awal dibuka",
    building: "Sedang dibangun",
    more: "Lihat detail",
    modules: "modul",
    togetherEyebrow: "Satu akun",
    togetherTitle: "HRIS dan POS berbagi fondasi yang sama",
    togetherBody: "Keduanya dibangun di atas akun, cabang, dan pengguna yang sama, jadi Anda tidak mengelola dua sistem terpisah.",
    together: [
      "Masuk dengan nama usaha + email, lalu password atau kode OTP email",
      "Cabang, pengguna, dan peran diatur sekali untuk kedua produk",
      "Paket bisa HRIS saja, POS saja, atau keduanya",
      "Masa coba 14 hari tanpa kartu kredit",
    ],
    classesTitle: "Tiga class, fitur terbuka bertahap",
    classes: {
      silver: "Kebutuhan dasar: data karyawan, absensi, cuti; kasir, produk, dan stok satu gudang.",
      gold: "Untuk usaha yang tumbuh: payroll, PPh 21, BPJS, approval; pembelian, transfer, opname, promo.",
      platinum: "Lengkap: rekrutmen, psikotes, KPI, training, API; akuntansi, aset, dan desain laporan.",
    },
  },
  en: {
    eyebrow: "AG·SORA Products",
    title: "Ready-to-use software for your store and your team",
    description:
      "Alongside custom builds, we're preparing two subscription products: HRIS Agsora for people operations and POS Agsora for checkout and stock. Use either one or both under one account.",
    available: "Early access open",
    building: "In development",
    more: "See details",
    modules: "modules",
    togetherEyebrow: "One account",
    togetherTitle: "HRIS and POS share one foundation",
    togetherBody: "Both are built on the same account, branches, and users, so you never run two separate systems.",
    together: [
      "Sign in with business name + email, then a password or an email code",
      "Branches, users, and roles set up once for both products",
      "Plans can be HRIS only, POS only, or both",
      "14-day trial, no credit card",
    ],
    classesTitle: "Three classes, features unlock step by step",
    classes: {
      silver: "The essentials: employee records, attendance, leave; checkout, products, and single-warehouse stock.",
      gold: "For growing businesses: payroll, PPh 21, BPJS, approvals; purchasing, transfers, stock counts, promotions.",
      platinum: "Everything: hiring, psychometric tests, KPIs, training, API; accounting, assets, and report design.",
    },
  },
  zh: {
    eyebrow: "AG·SORA 产品",
    title: "为门店与团队准备的开箱即用软件",
    description: "除定制开发外，我们正在准备两款订阅产品：负责人事的 HRIS Agsora 与负责收银和库存的 POS Agsora。可单独使用，也可在同一账号下同时使用。",
    available: "抢先体验开放中",
    building: "开发中",
    more: "查看详情",
    modules: "个模块",
    togetherEyebrow: "一个账号",
    togetherTitle: "HRIS 与 POS 共享同一基础",
    togetherBody: "两者基于同一账号、分店与用户，无需维护两套独立系统。",
    together: ["用商户名 + 邮箱登录，可选密码或邮件验证码", "分店、用户与角色一次设置，两款产品通用", "可选仅 HRIS、仅 POS 或两者兼用", "免费试用 14 天，无需信用卡"],
    classesTitle: "三个等级，功能逐级开放",
    classes: {
      silver: "基础：员工档案、考勤、请假；收银、商品与单仓库存。",
      gold: "成长型企业：薪资、PPh 21、BPJS、审批；采购、调拨、盘点、促销。",
      platinum: "全部功能：招聘、心理测评、KPI、培训、API；会计、资产与报表设计。",
    },
  },
};

export function ProductsBody() {
  const { locale, t } = useLocale();
  const s = S[locale];

  return (
    <>
      <DarkHero trail={[{ name: t.nav.products, href: "/products" }]} eyebrow={s.eyebrow} title={s.title} description={s.description} />

      <Section>
        <Container className="max-w-6xl">
          <div className="grid gap-6 lg:grid-cols-2">
            {products.map((p) => {
              const ready = p.status === "available";
              const features = p.groups.flatMap((g) => g.features);
              return (
                <Link
                  key={p.id}
                  href={`/products/${p.id}`}
                  className="group relative flex flex-col overflow-hidden rounded-[2rem] border border-line bg-surface-0 p-8 shadow-card transition hover:-translate-y-1 hover:border-line-strong md:p-10"
                >
                  <div aria-hidden="true" className={cn("pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full blur-[90px]", ready ? "bg-gold/20" : "bg-[#3a5fb4]/20")} />
                  <div className="relative flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface-1 px-3 py-1 text-[12px] font-medium text-ink-muted">
                      <span className={cn("h-1.5 w-1.5 rounded-full", ready ? "bg-emerald-500" : "bg-gold")} />
                      {ready ? s.available : s.building}
                    </span>
                    <span className="text-[13px] tabular-nums text-ink-subtle">
                      {features.length} {s.modules}
                    </span>
                  </div>
                  <h2 className="headline relative mt-8 text-[34px] font-extrabold text-ink md:text-[40px]">{p.name}</h2>
                  <p className="relative mt-3 max-w-md text-[16px] leading-relaxed text-ink-muted">{p.tagline[locale]}</p>
                  <div className="relative mt-8 flex flex-wrap gap-2">
                    {features.slice(0, 8).map((ft) => {
                      const Icon = PRODUCT_ICONS[ft.icon] ?? Layers;
                      return (
                        <span key={ft.title.id} className="inline-flex items-center gap-1.5 rounded-full bg-surface-1 px-3 py-1.5 text-[13px] text-ink">
                          <Icon className="h-3.5 w-3.5 text-gold" />
                          {ft.title[locale]}
                        </span>
                      );
                    })}
                  </div>
                  <span className="relative mt-auto inline-flex items-center gap-2 pt-10 text-[15px] font-semibold text-ink">
                    {s.more}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
                  </span>
                </Link>
              );
            })}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-line bg-surface-1">
        <Container className="max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <SectionHeading eyebrow={s.togetherEyebrow} title={s.togetherTitle} description={s.togetherBody} />
              <ul className="mt-8 space-y-3">
                {s.together.map((x) => (
                  <li key={x} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
                    <Check className="mt-0.5 h-5 w-5 shrink-0 text-positive" />
                    {x}
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3 className="headline text-[24px] font-bold text-ink">{s.classesTitle}</h3>
              <div className="mt-6 space-y-3">
                {TIERS.map((tier) => (
                  <div key={tier.id} className="rounded-2xl border border-line bg-surface-0 p-5 shadow-card">
                    <TierBadge tier={tier.id} />
                    <p className="mt-3 text-[15px] leading-relaxed text-ink-muted">{s.classes[tier.id]}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Container>
      </Section>

      <Section>
        <ContactCta />
      </Section>
    </>
  );
}
