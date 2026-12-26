// Produk siap pakai AG·SORA (SaaS): HRIS Agsora.
// Isi fitur & class mengikuti katalog fitur di API produk (agsora produk/api/src/features/catalog.ts).
// Tanpa angka pelanggan, testimoni, atau harga: harga tiap class diumumkan saat rilis.
import type { Locale } from "@/i18n/routing";

type L<T = string> = Record<Locale, T>;

/** Selama false: halaman produk tidak diindeks mesin pencari dan tidak ada di sitemap; CTA ke WhatsApp, bukan ke aplikasi. */
export const PRODUCTS_LAUNCHED = false;
export const PRODUCT_APP_URL = "https://hris.agsora.tech";

export type Tier = "silver" | "gold" | "platinum";
export const TIERS: { id: Tier; name: string }[] = [
  { id: "silver", name: "Silver" },
  { id: "gold", name: "Gold" },
  { id: "platinum", name: "Platinum" },
];

export type ProductId = "hris";

export interface ProductFeature {
  /** Nama ikon lucide (dipetakan di komponen) */
  icon: string;
  title: L;
  body: L;
  /** Class termurah yang memuat fitur ini */
  tier: Tier;
}

export interface Product {
  id: ProductId;
  name: string;
  status: "available" | "building";
  tagline: L;
  h1: L;
  intro: L;
  metaTitle: L;
  metaDescription: L;
  groups: { title: L; features: ProductFeature[] }[];
  /** Hal yang membuat produk ini berbeda; hanya yang sudah benar-benar ada (atau ditandai rencana di status). */
  highlights: { title: L; body: L }[];
  faqs: { question: L; answer: L }[];
}

const f = (icon: string, tier: Tier, title: L, body: L): ProductFeature => ({ icon, tier, title, body });

export const products: Product[] = [
  {
    id: "hris",
    name: "HRIS Agsora",
    status: "available",
    tagline: {
      id: "Karyawan, absensi, gaji, pajak, sampai rekrutmen dalam satu aplikasi.",
      en: "People, attendance, payroll, tax, and hiring in one app.",
      zh: "员工、考勤、薪资、个税到招聘，一个应用全搞定。",
    },
    h1: {
      id: "HR yang rapi dari hari pertama karyawan melamar sampai slip gaji terakhir",
      en: "Tidy HR from the day someone applies to their last payslip",
      zh: "从应聘第一天到最后一张工资单，人事井井有条",
    },
    intro: {
      id: "HRIS Agsora menyatukan data karyawan, absensi GPS, cuti, lembur, payroll dengan PPh 21 TER dan BPJS, approval bertingkat, rekrutmen dengan psikotes online, KPI, dan training. Fitur terbuka sesuai class langganan.",
      en: "HRIS Agsora brings together employee records, GPS attendance, leave, overtime, payroll with Indonesian PPh 21 (TER) and BPJS, multi-level approvals, hiring with online psychometric tests, KPIs, and training. Features unlock by subscription class.",
      zh: "HRIS Agsora 将员工档案、GPS 考勤、请假、加班、含印尼 PPh 21（TER）与 BPJS 的薪资、多级审批、含在线心理测评的招聘、KPI 与培训整合在一起。功能按订阅等级开放。",
    },
    metaTitle: {
      id: "HRIS Agsora — Aplikasi HR, Absensi & Payroll PPh 21 | AG·SORA",
      en: "HRIS Agsora — HR, Attendance & Payroll Software for Indonesia | AG·SORA",
      zh: "HRIS Agsora — 印尼人事、考勤与薪资系统 | AG·SORA",
    },
    metaDescription: {
      id: "Kelola karyawan, absensi GPS, cuti, payroll dengan PPh 21 TER & BPJS, rekrutmen, psikotes, KPI, dan training dalam satu aplikasi HRIS buatan AG·SORA.",
      en: "Manage employees, GPS attendance, leave, payroll with PPh 21 TER & BPJS, hiring, psychometric tests, KPIs, and training in one HRIS by AG·SORA.",
      zh: "在 AG·SORA 打造的一个 HRIS 中管理员工、GPS 考勤、请假、含 PPh 21 TER 与 BPJS 的薪资、招聘、心理测评、KPI 与培训。",
    },
    groups: [
      {
        title: { id: "Karyawan & organisasi", en: "People & organisation", zh: "员工与组织" },
        features: [
          f("users", "silver", { id: "Data karyawan lengkap", en: "Complete employee records", zh: "完整员工档案" }, { id: "Profil, dokumen, keluarga, rekening, jabatan, dan riwayat kerja; impor massal dari Excel.", en: "Profile, documents, family, bank accounts, position, and work history; bulk import from Excel.", zh: "个人资料、文件、家属、银行账户、职位与工作经历；支持 Excel 批量导入。" }),
          f("network", "silver", { id: "Struktur organisasi", en: "Org chart", zh: "组织架构" }, { id: "Departemen, jabatan, atasan langsung, dan banyak cabang dalam satu akun.", en: "Departments, positions, direct managers, and multiple branches in one account.", zh: "部门、职位、直属上级，一个账号管理多个分店。" }),
          f("refresh-cw", "gold", { id: "Onboarding, mutasi & resign", en: "Onboarding, transfers & exits", zh: "入职、调动与离职" }, { id: "Checklist karyawan baru, mutasi dan promosi tercatat, proses resign sampai serah terima.", en: "New-hire checklists, recorded transfers and promotions, and exits through to handover.", zh: "新员工清单、调动与晋升记录、离职到交接全流程。" }),
          f("messages-square", "gold", { id: "Chat, meeting & SOP", en: "Chat, meetings & SOPs", zh: "聊天、会议与 SOP" }, { id: "Chat internal, jadwal meeting dengan notulen, pengumuman, dan SOP yang bisa dicari.", en: "Internal chat, meetings with minutes, announcements, and searchable SOPs.", zh: "内部聊天、带纪要的会议、公告与可搜索的 SOP。" }),
        ],
      },
      {
        title: { id: "Kehadiran", en: "Time & attendance", zh: "考勤" },
        features: [
          f("map-pin", "silver", { id: "Absen GPS, foto & QR", en: "GPS, selfie & QR check-in", zh: "GPS、自拍与二维码打卡" }, { id: "Radius lokasi kerja, foto, QR kiosk yang berganti otomatis, atau mesin absen.", en: "Work-location radius, selfie, rotating kiosk QR, or attendance devices.", zh: "工作地点范围、自拍、自动刷新的二维码或考勤机。" }),
          f("calendar-clock", "silver", { id: "Shift & jadwal", en: "Shifts & rosters", zh: "排班" }, { id: "Pola shift bergilir, jadwal per karyawan, revisi absen dengan persetujuan.", en: "Rotating shift patterns, per-employee schedules, approved attendance corrections.", zh: "轮班模式、个人排班、经审批的考勤更正。" }),
          f("plane", "silver", { id: "Cuti & izin", en: "Leave & permits", zh: "请假与外出" }, { id: "Saldo cuti otomatis, cuti bersama dan libur nasional, izin sakit dengan lampiran.", en: "Automatic leave balances, national holidays, sick leave with attachments.", zh: "自动计算假期余额、国定假日、可附证明的病假。" }),
          f("timer", "gold", { id: "Lembur", en: "Overtime", zh: "加班" }, { id: "Pengajuan lembur dan perhitungan upah lembur sesuai aturan perusahaan.", en: "Overtime requests and pay calculated from company rules.", zh: "加班申请，按公司规则计算加班费。" }),
        ],
      },
      {
        title: { id: "Gaji, pajak & biaya", en: "Payroll, tax & expenses", zh: "薪资、个税与费用" },
        features: [
          f("calculator", "gold", { id: "Payroll & slip gaji", en: "Payroll & payslips", zh: "薪资与工资单" }, { id: "Komponen tetap dan tidak tetap, potongan pinjaman, slip gaji ke email, dan file transfer bank.", en: "Fixed and variable components, loan deductions, emailed payslips, and bank transfer files.", zh: "固定与浮动项目、借款扣款、邮件发送工资单与银行转账文件。" }),
          f("receipt", "gold", { id: "PPh 21 metode TER", en: "PPh 21 (TER method)", zh: "PPh 21（TER 方法）" }, { id: "Tarif efektif bulanan, PTKP, dan rekap tahunan untuk pelaporan.", en: "Monthly effective rates, PTKP, and the annual recap for filing.", zh: "月度有效税率、PTKP 及年度汇总。" }),
          f("shield-check", "gold", { id: "BPJS", en: "BPJS", zh: "BPJS 社保" }, { id: "Iuran BPJS Kesehatan dan Ketenagakerjaan per karyawan dan perusahaan.", en: "BPJS Health and Employment contributions for employee and employer.", zh: "员工与公司的 BPJS 健康及就业保险缴费。" }),
          f("banknote", "gold", { id: "Reimburse & perjalanan dinas", en: "Expenses & business travel", zh: "报销与差旅" }, { id: "Klaim biaya dengan bukti, uang muka perjalanan, dan persetujuan sebelum dibayar.", en: "Expense claims with receipts, travel advances, and approval before payment.", zh: "附凭证的费用报销、差旅预支，付款前需审批。" }),
          f("git-branch", "gold", { id: "Approval bertingkat", en: "Multi-level approvals", zh: "多级审批" }, { id: "Atur alur persetujuan per jenis pengajuan; atasan menyetujui dari satu kotak masuk.", en: "Set approval flows per request type; managers approve from one inbox.", zh: "按申请类型设置审批流程，主管在一个收件箱处理。" }),
        ],
      },
      {
        title: { id: "Talenta", en: "Talent", zh: "人才" },
        features: [
          f("briefcase", "platinum", { id: "Rekrutmen & interview", en: "Hiring & interviews", zh: "招聘与面试" }, { id: "Lowongan di halaman karier perusahaan, tahapan pelamar, jadwal dan penilaian interview.", en: "Jobs on your own careers page, applicant stages, interview schedules and scorecards.", zh: "公司招聘页发布职位、应聘阶段、面试排期与评分。" }),
          f("brain", "platinum", { id: "Psikotes online", en: "Online psychometric tests", zh: "在线心理测评" }, { id: "Susun bank soal, kirim kode tes ke kandidat, dan lihat hasilnya langsung.", en: "Build question banks, send test codes to candidates, and see results right away.", zh: "建立题库，向候选人发送测试码，结果即时可见。" }),
          f("target", "platinum", { id: "KPI & penilaian kinerja", en: "KPIs & performance reviews", zh: "KPI 与绩效考核" }, { id: "Target per jabatan, skala nilai, penilaian berkala, dan feedback 360.", en: "Targets per position, grading scales, periodic reviews, and 360 feedback.", zh: "按职位设定目标、评分标准、定期考核与 360 度反馈。" }),
          f("graduation-cap", "platinum", { id: "Training", en: "Training", zh: "培训" }, { id: "Jadwal pelatihan, peserta, kehadiran, dan riwayat per karyawan.", en: "Training schedules, participants, attendance, and per-employee history.", zh: "培训排期、学员、出勤与个人培训记录。" }),
          f("key-round", "platinum", { id: "Open API & laporan kustom", en: "Open API & custom reports", zh: "开放 API 与自定义报表" }, { id: "Hubungkan sistem lain dengan kunci API, dan susun laporan HR sendiri.", en: "Connect other systems with API keys and build your own HR reports.", zh: "用 API 密钥连接其他系统，自建人事报表。" }),
        ],
      },
    ],
    highlights: [
      {
        title: { id: "Masuk tanpa repot password", en: "Sign in without password hassle", zh: "免密码烦恼登录" },
        body: { id: "Karyawan masuk dengan nama usaha, email, lalu pilih password atau kode OTP yang dikirim ke email. Undangan akun tidak memuat password sementara.", en: "Employees sign in with the business name and email, then choose a password or a one-time code sent by email. Invitations never contain a temporary password.", zh: "员工用商户名与邮箱登录，可选密码或邮件一次性验证码。邀请邮件不含临时密码。" },
      },
      {
        title: { id: "Data tiap usaha terpisah", en: "Each business's data kept apart", zh: "各商户数据彼此隔离" },
        body: { id: "Pemisahan data antar merchant dijaga di aplikasi dan di database sekaligus, termasuk antar cabang dalam satu usaha.", en: "Data separation between merchants is enforced in the application and in the database itself, including between branches of one business.", zh: "商户之间的数据隔离同时在应用层与数据库层强制执行，同一商户的分店之间亦然。" },
      },
      {
        title: { id: "Aturan Indonesia sudah terpasang", en: "Indonesian rules built in", zh: "内置印尼法规" },
        body: { id: "Tarif PPh 21 TER, PTKP, program BPJS, libur nasional, dan data wilayah serta bank sudah tersedia sejak hari pertama.", en: "PPh 21 TER rates, PTKP, BPJS programmes, national holidays, and region and bank data are ready on day one.", zh: "PPh 21 TER 税率、PTKP、BPJS 项目、国定假日以及地区与银行数据开箱即用。" },
      },
    ],
    faqs: [
      {
        question: { id: "Apa beda class Silver, Gold, dan Platinum?", en: "How do Silver, Gold, and Platinum differ?", zh: "Silver、Gold 与 Platinum 有何区别？" },
        answer: { id: "Silver untuk data karyawan, absensi, dan cuti. Gold menambah payroll, PPh 21, BPJS, lembur, approval, reimburse, dan perjalanan dinas. Platinum membuka rekrutmen, psikotes, KPI, training, dan Open API. Batas cabang, pengguna, dan karyawan juga naik per class.", en: "Silver covers employee records, attendance, and leave. Gold adds payroll, PPh 21, BPJS, overtime, approvals, expenses, and travel. Platinum unlocks hiring, psychometric tests, KPIs, training, and the Open API. Branch, user, and employee limits also rise with each class.", zh: "Silver 包含员工档案、考勤与请假。Gold 增加薪资、PPh 21、BPJS、加班、审批、报销与差旅。Platinum 开放招聘、心理测评、KPI、培训与开放 API。分店、用户与员工上限也随等级提高。" },
      },
      {
        question: { id: "Berapa harganya?", en: "How much does it cost?", zh: "价格是多少？" },
        answer: { id: "Harga tiap class diumumkan saat rilis. Hubungi kami untuk akses awal dan penawaran.", en: "Prices for each class will be announced at launch. Contact us for early access and an offer.", zh: "各等级价格将在发布时公布。欢迎联系我们获取抢先体验与报价。" },
      },
      {
        question: { id: "Bisakah dicoba dulu?", en: "Can I try it first?", zh: "可以先试用吗？" },
        answer: { id: "Ya. Setiap usaha baru bisa mencoba semua fitur selama 14 hari tanpa kartu kredit, apa pun class yang dipilih nanti. Setelah itu fitur mengikuti class Anda, dan data tetap tersimpan.", en: "Yes. Every new business can try every feature for 14 days, no credit card needed, whichever class you choose later. After that, features follow your class and your data stays.", zh: "可以。每个新商户可免费试用全部功能 14 天，无需信用卡，之后选择任何等级均可。试用结束后，功能按所选等级开放，数据会保留。" },
      },
      {
        question: { id: "Apa yang terjadi jika langganan berakhir?", en: "What happens when the subscription ends?", zh: "订阅到期后会怎样？" },
        answer: { id: "Setelah masa tenggang singkat, data tetap aman dan bisa dibaca serta diekspor, tetapi tidak bisa diubah sampai langganan diperpanjang. Data tidak dihapus.", en: "After a short grace period your data stays safe and can be read and exported, but not changed until you renew. Nothing is deleted.", zh: "短暂宽限期后，数据仍安全可读、可导出，但续费前无法修改。数据不会被删除。" },
      },
      {
        question: { id: "Apakah ada aplikasi mobile?", en: "Is there a mobile app?", zh: "有手机应用吗？" },
        answer: { id: "Aplikasi Android dan iOS untuk absen, cuti, dan slip gaji sedang dibangun. Sementara itu semua fitur bisa dipakai lewat browser di ponsel.", en: "Android and iOS apps for attendance, leave, and payslips are being built. Meanwhile everything works in a phone browser.", zh: "用于打卡、请假与工资单的 Android 与 iOS 应用正在开发中。目前可通过手机浏览器使用全部功能。" },
      },
    ],
  },
];

export const getProduct = (id: string) => products.find((p) => p.id === id);
