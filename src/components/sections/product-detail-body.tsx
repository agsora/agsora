"use client";

import Link from "@/i18n/link";
import {
  ArrowLeftRight, ArrowRight, Banknote, BookOpen, Brain, Briefcase, Building2, Calculator, CalendarClock, ChartColumn, Check,
  Clock, GitBranch, GraduationCap, HandCoins, KeyRound, MapPin, MessageCircle, MessagesSquare, Minus, Network, Package, Plane,
  Receipt, RefreshCw, ScanBarcode, ShieldCheck, TableProperties, Tag, Target, Timer, Truck, Users, Warehouse,
  type LucideIcon,
} from "lucide-react";
import { DarkHero } from "@/components/sections/dark-hero";
import { ContactCta } from "@/components/sections/contact-cta";
import { FaqList } from "@/components/sections/faq";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Section, SectionHeading } from "@/components/ui/section";
import { PRODUCT_APP_URL, PRODUCTS_LAUNCHED, TIERS, products, type Product, type Tier } from "@/config/products";
import type { Locale } from "@/i18n/routing";
import { useLocale } from "@/i18n/locale-context";
import { whatsappLink } from "@/lib/whatsapp";
import { cn } from "@/lib/utils";

export const PRODUCT_ICONS: Record<string, LucideIcon> = {
  users: Users, network: Network, "refresh-cw": RefreshCw, "messages-square": MessagesSquare, "map-pin": MapPin,
  "calendar-clock": CalendarClock, plane: Plane, timer: Timer, calculator: Calculator, receipt: Receipt,
  "shield-check": ShieldCheck, banknote: Banknote, "git-branch": GitBranch, briefcase: Briefcase, brain: Brain,
  target: Target, "graduation-cap": GraduationCap, "key-round": KeyRound, "scan-barcode": ScanBarcode, clock: Clock,
  tag: Tag, "hand-coins": HandCoins, package: Package, warehouse: Warehouse, truck: Truck,
  "arrow-left-right": ArrowLeftRight, "chart-column": ChartColumn, "book-open": BookOpen, "building-2": Building2,
  "table-properties": TableProperties,
};

const TIER_ORDER: Tier[] = ["silver", "gold", "platinum"];
const tierBadge: Record<Tier, string> = {
  silver: "bg-surface-2 text-ink-muted ring-line",
  gold: "bg-gold/15 text-[#8a6413] ring-gold/40 dark:text-gold",
  platinum: "bg-[#3a5fb4]/12 text-[#3a5fb4] ring-[#3a5fb4]/30 dark:text-[#9db4ec]",
};

const S: Record<Locale, Record<string, string>> = {
  id: {
    products: "Produk", available: "Tersedia untuk akses awal", building: "Sedang dibangun", demo: "Minta demo",
    early: "Daftar akses awal", start: "Coba gratis 14 hari", modules: "Modul", modulesTitle: "Semua yang dibutuhkan tim, dikelompokkan rapi",
    from: "mulai", classes: "Class langganan", classesTitle: "Fitur terbuka sesuai class",
    classesNote: "Harga tiap class diumumkan saat rilis. Batas cabang, pengguna, dan karyawan naik per class.",
    feature: "Fitur", why: "Kenapa {name}", whyTitle: "Dibuat untuk cara kerja usaha di Indonesia", faq: "Pertanyaan umum",
    other: "Produk lain", see: "Lihat {name}",
    msgDemo: "Halo AG·SORA, saya tertarik dengan {name} dan ingin minta demo.", msgEarly: "Halo AG·SORA, saya ingin akses awal {name}.",
  },
  en: {
    products: "Products", available: "Open for early access", building: "In development", demo: "Request a demo",
    early: "Join early access", start: "Start a 14-day free trial", modules: "Modules", modulesTitle: "Everything your team needs, neatly grouped",
    from: "from", classes: "Subscription classes", classesTitle: "Features unlock by class",
    classesNote: "Prices for each class are announced at launch. Branch, user, and employee limits rise with each class.",
    feature: "Feature", why: "Why {name}", whyTitle: "Built for how Indonesian businesses work", faq: "Common questions",
    other: "Other product", see: "See {name}",
    msgDemo: "Hi AG·SORA, I'm interested in {name} and would like a demo.", msgEarly: "Hi AG·SORA, I'd like early access to {name}.",
  },
  zh: {
    products: "产品", available: "抢先体验开放中", building: "开发中", demo: "预约演示",
    early: "登记抢先体验", start: "免费试用 14 天", modules: "模块", modulesTitle: "团队所需功能，分类清晰",
    from: "起", classes: "订阅等级", classesTitle: "功能按等级开放",
    classesNote: "各等级价格将在发布时公布。分店、用户与员工上限随等级提高。",
    feature: "功能", why: "为何选择 {name}", whyTitle: "为印尼企业的工作方式而打造", faq: "常见问题",
    other: "其他产品", see: "查看 {name}",
    msgDemo: "您好 AG·SORA，我对 {name} 感兴趣，想预约演示。", msgEarly: "您好 AG·SORA，我想抢先体验 {name}。",
  },
};
const fill = (s: string, name: string) => s.replace("{name}", name);

/** Jendela aplikasi bergaya (tanpa angka karangan): menunjukkan susunan menu modul, bukan data. */
function ProductWindow({ product, locale }: { product: Product; locale: Locale }) {
  return (
    <div aria-hidden="true" className="relative mt-12 hidden overflow-hidden rounded-2xl border border-white/10 bg-white/[0.04] shadow-2xl backdrop-blur md:block lg:mt-0">
      <div className="flex items-center gap-1.5 border-b border-white/10 px-4 py-3">
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-white/20" />
        <span className="h-2.5 w-2.5 rounded-full bg-gold/70" />
        <span className="ml-3 text-[11px] tracking-wide text-white/40">app.agsora.tech/{product.id}</span>
      </div>
      <div className="grid grid-cols-[150px_1fr]">
        <div className="space-y-4 border-r border-white/10 p-4">
          {product.groups.map((g) => (
            <div key={g.title.id}>
              <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-white/35">{g.title[locale]}</p>
              <ul className="mt-2 space-y-1.5">
                {g.features.slice(0, 3).map((ft) => {
                  const Icon = PRODUCT_ICONS[ft.icon] ?? Package;
                  return (
                    <li key={ft.title.id} className="flex items-center gap-2 text-[11px] text-white/65">
                      <Icon className="h-3.5 w-3.5 text-gold/80" />
                      <span className="truncate">{ft.title[locale]}</span>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
        <div className="space-y-3 p-5">
          <div className="h-3 w-40 rounded-full bg-white/15" />
          <div className="grid grid-cols-3 gap-3">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-xl border border-white/10 bg-white/[0.04] p-3">
                <div className="h-2 w-12 rounded-full bg-white/15" />
                <div className="mt-3 h-4 w-16 rounded-md bg-white/25" />
              </div>
            ))}
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-3">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="flex items-center gap-3 border-b border-white/5 py-2 last:border-0">
                <span className="h-6 w-6 rounded-full bg-white/10" />
                <span className="h-2 flex-1 rounded-full bg-white/10" />
                <span className={cn("h-4 w-12 rounded-full", i % 2 ? "bg-gold/30" : "bg-[#3a5fb4]/40")} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export function TierBadge({ tier }: { tier: Tier }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1", tierBadge[tier])}>
      {TIERS.find((t) => t.id === tier)!.name}
    </span>
  );
}

export function ProductDetailBody({ product }: { product: Product }) {
  const { locale } = useLocale();
  const s = S[locale];
  const other = products.find((p) => p.id !== product.id);
  const ready = product.status === "available";
  const allFeatures = product.groups.flatMap((g) => g.features);

  return (
    <>
      <DarkHero
        trail={[
          { name: s.products, href: "/products" },
          { name: product.name, href: `/products/${product.id}` },
        ]}
        eyebrow={product.name}
        title={product.h1[locale]}
        description={product.intro[locale]}
      >
        <div className="lg:grid lg:grid-cols-[1fr_1.05fr] lg:items-center lg:gap-12">
          <div>
            <p className="mt-8 inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-[13px] text-white/80">
              <span className="relative flex h-2 w-2" aria-hidden="true">
                <span className={cn("absolute inline-flex h-full w-full animate-ping rounded-full opacity-75", ready ? "bg-emerald-400" : "bg-gold")} />
                <span className={cn("relative inline-flex h-2 w-2 rounded-full", ready ? "bg-emerald-400" : "bg-gold")} />
              </span>
              {ready ? s.available : s.building}
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              {PRODUCTS_LAUNCHED && ready ? (
                <Button href={`${PRODUCT_APP_URL}/daftar`} external size="lg" className="bg-gold text-navy hover:bg-gold/90" icon={<ArrowRight className="h-4 w-4" />}>
                  {s.start}
                </Button>
              ) : null}
              <Button
                href={whatsappLink(fill(ready ? s.msgDemo : s.msgEarly, product.name))}
                external
                size="lg"
                className="bg-gold text-navy hover:bg-gold/90"
                icon={<MessageCircle className="h-4 w-4" />}
              >
                {ready ? s.demo : s.early}
              </Button>
            </div>
          </div>
          <ProductWindow product={product} locale={locale} />
        </div>
      </DarkHero>

      <Section>
        <Container className="max-w-6xl">
          <SectionHeading eyebrow={s.modules} title={s.modulesTitle} description={product.tagline[locale]} />
          <div className="mt-14 space-y-14">
            {product.groups.map((g, gi) => (
              <div key={g.title.id} className="grid gap-6 lg:grid-cols-[220px_1fr] lg:gap-12">
                <div className="lg:sticky lg:top-28 lg:self-start">
                  <p className="text-[13px] font-semibold tabular-nums text-gold">{String(gi + 1).padStart(2, "0")}</p>
                  <h3 className="headline mt-2 text-[22px] font-bold text-ink">{g.title[locale]}</h3>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  {g.features.map((ft) => {
                    const Icon = PRODUCT_ICONS[ft.icon] ?? Package;
                    return (
                      <div key={ft.title.id} className="group rounded-2xl border border-line bg-surface-0 p-5 shadow-card transition hover:-translate-y-0.5 hover:border-line-strong">
                        <div className="flex items-start justify-between gap-3">
                          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-navy text-gold">
                            <Icon className="h-5 w-5" />
                          </span>
                          <TierBadge tier={ft.tier} />
                        </div>
                        <h4 className="mt-4 text-[16px] font-semibold text-ink">{ft.title[locale]}</h4>
                        <p className="mt-1.5 text-[14px] leading-relaxed text-ink-muted">{ft.body[locale]}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-y border-line bg-surface-1">
        <Container className="max-w-6xl">
          <SectionHeading eyebrow={s.classes} title={s.classesTitle} description={s.classesNote} />
          <div className="mt-12 overflow-x-auto rounded-2xl border border-line bg-surface-0 shadow-card">
            <table className="w-full min-w-[560px] text-left text-[14px]">
              <thead>
                <tr className="border-b border-line">
                  <th className="px-5 py-4 font-semibold text-ink-muted">{s.feature}</th>
                  {TIERS.map((t) => (
                    <th key={t.id} className="px-5 py-4 text-center">
                      <TierBadge tier={t.id} />
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {allFeatures.map((ft) => (
                  <tr key={ft.title.id} className="border-b border-line last:border-0">
                    <td className="px-5 py-3 font-medium text-ink">{ft.title[locale]}</td>
                    {TIER_ORDER.map((t) => (
                      <td key={t} className="px-5 py-3 text-center">
                        {TIER_ORDER.indexOf(t) >= TIER_ORDER.indexOf(ft.tier) ? (
                          <Check className="mx-auto h-4 w-4 text-positive" aria-label="✓" />
                        ) : (
                          <Minus className="mx-auto h-4 w-4 text-ink-subtle" aria-label="—" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-6xl">
          <SectionHeading eyebrow={fill(s.why, product.name)} title={s.whyTitle} />
          <div className="mt-12 grid gap-4 md:grid-cols-2">
            {product.highlights.map((h, i) => (
              <div key={h.title.id} className="relative overflow-hidden rounded-2xl border border-line bg-surface-0 p-6 shadow-card">
                <span aria-hidden="true" className="absolute right-5 top-4 text-[44px] font-extrabold leading-none text-ink/[0.05]">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3 className="text-[17px] font-semibold text-ink">{h.title[locale]}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-ink-muted">{h.body[locale]}</p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      <Section className="border-t border-line">
        <Container className="max-w-6xl">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1fr] lg:gap-16">
            <div>
              <SectionHeading eyebrow={s.faq} title={product.name} />
              {other && (
              <Link
                href={`/products/${other.id}`}
                className="mt-10 flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface-1 p-5 transition hover:border-line-strong"
              >
                <span>
                  <span className="block text-[12px] font-semibold uppercase tracking-[0.14em] text-ink-subtle">{s.other}</span>
                  <span className="mt-1 block text-[17px] font-semibold text-ink">{other.name}</span>
                  <span className="mt-1 block text-[14px] text-ink-muted">{other.tagline[locale]}</span>
                </span>
                <ArrowRight className="h-5 w-5 shrink-0 text-ink-muted" />
              </Link>
              )}
            </div>
            <FaqList
              openFirst
              items={product.faqs.map((q) => ({ key: q.question.id, question: q.question[locale], answer: q.answer[locale] }))}
            />
          </div>
        </Container>
      </Section>

      <Section className="pt-0">
        <ContactCta />
      </Section>
    </>
  );
}
