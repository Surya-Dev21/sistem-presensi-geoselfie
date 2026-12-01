# [PLANNING] Improvisasi UI/UX Dashboard & Portal Guru (Minimalis, Clean, dan Full shadcn/ui)

Panduan perencanaan dan implementasi ini disusun secara bertahap agar mudah dieksekusi oleh **Junior Programmer** atau **AI Model berbiaya rendah** pada proyek **SIPRES Guru (SMK Pembangunan Bandung Barat)**.

---

## 1. Ringkasan & Tujuan Tugas

Saat ini panel **Admin** sudah dimigrasikan ke standar **shadcn/ui** (`Sidebar`, `AlertDialog`, `Toaster` Sonner, `Card`, `Select`, `ScrollArea`), sedangkan **Role Guru / Pegawai** masih menggunakan layout manual lama, SweetAlert2 (`confirmAction`), banner `<FlashAlert />` lama, serta hero banner biru besar yang membuat tampilan terasa berat.

Tujuan tugas ini adalah merombak UI/UX **Dashboard Guru** dan seluruh halaman **Role Guru** agar:
1. **Minimalis, Clean, & User Friendly**:
   - Menghapus **Hero Banner biru besar** (`bg-gradient-to-r from-blue-900...`) di halaman Guru dan menggantinya dengan header sapaan/judul minimalis seperti di Dashboard Admin.
   - Menggunakan tata letak kartu netral yang lapang, ukuran teks jelas untuk Bapak/Ibu Guru, kontras nyaman (mendukung Light & Dark Mode), serta tombol aksi utama (*Presensi Masuk / Pulang*) yang mudah dijangkau.
2. **100% Migrasi ke Komponen `shadcn/ui`**:
   - **Sidebar** (`guru-layout.tsx`): wajib memakai `@/components/ui/sidebar` (`SidebarProvider`, `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarFooter`, `SidebarInset`, `SidebarTrigger`) sama seperti `admin-layout.tsx`.
   - **Alert & Notifikasi Toast**: wajib mengganti mekanisme alert lama di role guru menjadi sama seperti di role admin — menghapus banner `<FlashAlert />` di layout, memasang **`<Toaster position="top-right" richColors />`** (`@/components/ui/sonner`), serta menggunakan **`<Alert>`** (`@/components/ui/alert`) untuk alert inline di dalam form/halaman.
   - **Alert Dialog (Konfirmasi)**: wajib mengganti seluruh `confirmAction` (SweetAlert2) dengan **`ConfirmProvider` + `useConfirm()`** (`@/components/confirm-provider`, berbasis `@/components/ui/alert-dialog`), termasuk menambahkan konfirmasi saat guru klik **Keluar**.
   - **Komponen UI lainnya**: wajib memakai `Card`, `Button`, `Badge`, `Input`, `Label`, `Select`, `ScrollArea`, `Separator` dari `@/components/ui/*`.

---

## 2. Batasan Penting (Wajib Diperhatikan Sebelum Coding)

1. **Jangan Install Library Baru**:
   Seluruh komponen `shadcn/ui` di atas **sudah tersedia** di `resources/js/components/ui/`. Tidak perlu menjalankan `npm install` atau `npx shadcn add`.
2. **Jangan Ubah Backend & Route**:
   - Jangan mengubah `routes/web.php`, `app/Http/Controllers/AbsensiController.php`, `IzinController.php`, `ProfilController.php`, atau migrasi database.
   - Pertahankan seluruh nama props Inertia (`statusAbsen`, `jadwalHariIni`, `jamAcuanMasuk`, `notifikasiIzin`, `riwayat`, `statistik`, `filter`, `riwayatIzin`, `pegawai`, `absenHariIni`) agar semua unit test Pest tetap lolos.
3. **Cegah Alert / Toast Ganda (Penting!)**:
   - Di Role Admin sebelumnya sempat muncul **2 alert** karena `<FlashAlert />` dan `toastSuccess()` aktif bersamaan.
   - Di Role Guru, kita hapus `<FlashAlert />` dari `guru-layout.tsx` dan pasang `<Toaster position="top-right" richColors />` (persis seperti `admin-layout.tsx`).
   - Karena `AbsensiController::store` mengembalikan `redirect()->with('success', ...)` / `with('error', ...)`, buat listener `flash` di `guru-layout.tsx` agar **setiap `flash` dari backend otomatis tampil sebagai Sonner Toast**.
   - **Konsekuensi penting:** di `Pegawai/Izin.jsx` dan `Pegawai/Profil.jsx`, **hapus** panggilan manual `toastSuccess(...)` di dalam `onSuccess` untuk request yang sudah mengirim `flash.success` dari Laravel (`POST /izin`, `DELETE /izin/{id}`, `PUT /profil`), supaya toast tidak muncul 2 kali. Pertahankan `toastError` / `toastSuccess` hanya untuk validasi murni di sisi browser (seperti cek ukuran/format file sebelum upload atau *"Tidak ada perubahan untuk disimpan."*).
4. **Perhatikan Ekspor `card.tsx`**:
   `resources/js/components/ui/card.tsx` hanya mengekspor `Card`, `CardHeader`, `CardFooter`, `CardTitle`, `CardDescription`, `CardContent`. **Jangan mengimpor `CardAction`**.
5. **Perhatikan Nilai `<SelectItem>` pada `shadcn/ui`**:
   Pada `@/components/ui/select`, prop `value` pada `<SelectItem>` **tidak boleh string kosong `""`**. Pastikan nilai bulan (`"1"`–`"12"`) dan tahun (`"2025"`, `"2026"`, `"2027"`) berupa string non-kosong.

---

## 3. Peta Komponen yang Diganti

| Elemen Lama di Role Guru | Pengganti `shadcn/ui` (Samakan dengan Admin) | Lokasi File |
| :--- | :--- | :--- |
| `<aside>` manual + resize JS | `<SidebarProvider>`, `<Sidebar>`, `<SidebarTrigger>`, `<SidebarInset>` | `components/guru-layout.tsx` |
| `<FlashAlert />` banner lama | `<Toaster position="top-right" richColors />` (`@/components/ui/sonner`) | `components/guru-layout.tsx` |
| `confirmAction` (SweetAlert2) | `<ConfirmProvider>` + `useConfirm()` (`AlertDialog`) | `guru-layout.tsx`, `Izin.jsx`, `Profil.jsx` |
| `<div role="alert">` / kotak info GPS | `<Alert>`, `<AlertTitle>`, `<AlertDescription>` (`@/components/ui/alert`) | `Izin.jsx`, `Absensi.jsx` |
| Hero banner biru & div kartu manual | `<Card>`, `<CardHeader>`, `<CardTitle>`, `<CardDescription>`, `<CardContent>`, `<CardFooter>` | Semua `pages/Pegawai/*.jsx` |
| `<select>` HTML & `<button>` manual | `<Select>`, `<Button>`, `<Badge>`, `<Input>`, `<Label>`, `<ScrollArea>`, `<Separator>` | Semua `pages/Pegawai/*.jsx` |

---

## 4. Tahapan Langkah-Langkah Implementasi

---

### TAHAP 1: Migrasi Layout Guru ke shadcn/ui (`resources/js/components/guru-layout.tsx`)

Ubah total `resources/js/components/guru-layout.tsx` agar arsitekturnya konsisten dengan `resources/js/components/admin-layout.tsx`:
- Membungkus shell dengan `<ConfirmProvider>`.
- Menggunakan `SIDEBAR_THEME` biru brand SMK PBB yang sama persis dengan Admin, beserta `Sidebar`, `SidebarHeader`, `SidebarContent`, `SidebarFooter` (menampilkan NIP, Nama, Jabatan guru yang otomatis tersembunyi saat icon-collapse), `SidebarInset`, dan `SidebarTrigger`.
- Menghapus `<FlashAlert />`, memasang `<Toaster position="top-right" richColors />`, dan meneruskan `flash` (`success`, `error`, `status`, `info`) dari Inertia ke `toastSuccess` / `toastError` / `toastInfo`.
- Menambahkan dialog konfirmasi `useConfirm()` (`AlertDialog`) pada tombol **Keluar**.
- Memakai `<Badge>` untuk badge jumlah info notifikasi.

Ganti **seluruh isi** `resources/js/components/guru-layout.tsx` dengan kode berikut:

```tsx
import React, { useEffect, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
    FiBell,
    FiCalendar,
    FiCheckCircle,
    FiChevronDown,
    FiClock,
    FiFileText,
    FiHome,
    FiInfo,
    FiLogOut,
    FiSettings,
    FiUser,
    FiXCircle,
} from "react-icons/fi";
import { ConfirmProvider, useConfirm } from "@/components/confirm-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { Badge } from "@/components/ui/badge";
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarTrigger,
} from "@/components/ui/sidebar";
import { Toaster } from "@/components/ui/sonner";
import { toastError, toastInfo, toastSuccess } from "@/lib/swal";

const SCHOOL_LOGO = "/images/smkpbb.png";
const SCHOOL_ABBR = "SIPRES";
const SCHOOL_FULL = "SMK Pembangunan Bandung Barat";

// Palet biru brand sekolah (blue-900 / blue-800) seragam dengan panel Admin.
const SIDEBAR_THEME = {
    "--sidebar": "oklch(0.379 0.146 265.522)",
    "--sidebar-foreground": "oklch(0.985 0 0)",
    "--sidebar-accent": "oklch(1 0 0 / 15%)",
    "--sidebar-accent-foreground": "oklch(0.985 0 0)",
    "--sidebar-border": "oklch(1 0 0 / 12%)",
    "--sidebar-ring": "oklch(0.723 0.219 149.579)",
} as React.CSSProperties;

interface GuruLayoutProps {
    children: React.ReactNode;
    title?: string;
}

type JK = "L" | "P";

function sapaan(nama?: string, jk?: JK): string {
    if (!nama) return "Bapak/Ibu Guru";
    if (jk === "P") return `Ibu ${nama}`;
    if (jk === "L" && !/(?:ibu|bu |nia|leni|wati|fitri|tri)/i.test(nama)) {
        return `Bapak ${nama}`;
    }

    const isPerempuan =
        /(?:ibu|bu |nia|leni|wati|fitri|tri|siti|ayu|nur|dewi|rahma|putri|mega)/i.test(nama) ||
        /(?:a|i|ni|wi|tri|ty|tya|na|ma|lia|fia|zia|syah)$/i.test(nama.trim());
    return `${isPerempuan ? "Ibu" : "Bapak"} ${nama}`;
}

function initials(nama?: string): string {
    if (!nama) return "G";
    return nama
        .split(" ")
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase() ?? "")
        .join("");
}

export default function GuruLayout(props: GuruLayoutProps) {
    return (
        <ConfirmProvider>
            <GuruLayoutShell {...props} />
        </ConfirmProvider>
    );
}

function GuruLayoutShell({ children, title }: GuruLayoutProps) {
    const page = usePage();
    const { auth, statusAbsen, notifikasiIzin, flash } = page.props as {
        auth?: {
            user?: {
                nama?: string;
                name?: string;
                nip?: string;
                email?: string;
                jabatan?: string;
                jenis_kelamin?: JK;
                foto?: string | null;
            };
        };
        statusAbsen?: { sudah_masuk?: boolean; sudah_pulang?: boolean } | null;
        notifikasiIzin?: Array<{
            id: number;
            status: string;
            jenis: string;
            tgl_mulai: string | null;
            tgl_selesai: string | null;
            catatan: string | null;
            waktu: string | null;
        }>;
        flash?: {
            success?: string;
            error?: string;
            status?: string;
            info?: string;
        };
    };

    const confirm = useConfirm();
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [notifOpen, setNotifOpen] = useState(false);

    // Tampilkan flash message Laravel sebagai Sonner Toast (sama seperti Admin, bebas banner ganda)
    useEffect(() => {
        if (flash?.success) toastSuccess(flash.success);
        if (flash?.error) toastError(flash.error);
        if (flash?.status) toastInfo(flash.status);
        if (flash?.info) toastInfo(flash.info);
    }, [flash?.success, flash?.error, flash?.status, flash?.info]);

    const user = auth?.user ?? {
        nama: "Guru",
        nip: "-",
        jabatan: "Guru",
        jenis_kelamin: "L" as JK,
    };
    const nama = user.nama || user.name || "Guru";
    const sapa = sapaan(nama, user.jenis_kelamin);
    const jabatan = user.jabatan || "Guru Mapel";
    const inits = initials(nama);

    const path =
        typeof window !== "undefined"
            ? window.location.pathname
            : (page.url ?? "/dashboard");

    const navItems = [
        { label: "Dashboard", href: "/dashboard", Icon: FiHome, active: path === "/dashboard" },
        { label: "Presensi Harian", href: "/absensi", Icon: FiClock, active: path.startsWith("/absensi") },
        { label: "Riwayat Presensi", href: "/kalender", Icon: FiCalendar, active: path.startsWith("/kalender") },
        { label: "Pengajuan Izin", href: "/izin", Icon: FiFileText, active: path.startsWith("/izin") },
        { label: "Profil Saya", href: "/profil", Icon: FiUser, active: path.startsWith("/profil") },
    ];

    const notifikasiIzinItems = (notifikasiIzin ?? []).map((n) => ({
        id: `izin-${n.id}`,
        title: `Pengajuan ${n.jenis} ${n.status}`,
        desc: `${n.tgl_mulai ?? "-"} s/d ${n.tgl_selesai ?? "-"}${n.catatan ? " · " + n.catatan : ""}`,
        time: n.waktu ?? "Baru saja",
        type: n.status === "Disetujui" ? "success" : "danger",
        href: "/izin" as string | null,
    }));

    const notifications = [
        ...notifikasiIzinItems,
        {
            id: "absen",
            title: statusAbsen?.sudah_masuk
                ? statusAbsen?.sudah_pulang
                    ? "Presensi Lengkap"
                    : "Sudah Absen Masuk"
                : "Belum Melakukan Absen Masuk",
            desc: statusAbsen?.sudah_masuk
                ? statusAbsen?.sudah_pulang
                    ? "Kehadiran Anda hari ini telah tercatat lengkap."
                    : "Jangan lupa presensi pulang saat sesi selesai."
                : "Segera lakukan presensi geoselfie tepat waktu sesuai jadwal.",
            time: "Hari ini",
            type: statusAbsen?.sudah_masuk ? "success" : "info",
            href: "/absensi" as string | null,
        },
        {
            id: "pengingat",
            title: "Pengingat Jadwal",
            desc: "Pastikan perangkat mengaktifkan izin GPS akurat untuk validasi presensi.",
            time: "Sistem",
            type: "info",
            href: null as string | null,
        },
    ];

    const logout = async () => {
        setDropdownOpen(false);
        const ok = await confirm({
            title: "Keluar dari sistem?",
            text: "Anda akan keluar dari portal presensi guru.",
            confirmText: "Keluar",
            danger: true,
        });
        if (!ok) return;

        router.post("/logout");
    };

    return (
        <SidebarProvider style={SIDEBAR_THEME}>
            <Sidebar collapsible="icon" className="[&_[data-sidebar=sidebar]]:border-r-0">
                <SidebarHeader className="border-b border-sidebar-border">
                    <div className="flex items-center gap-2.5 px-1 py-1">
                        <Link
                            href="/dashboard"
                            className="flex min-w-0 flex-1 items-center gap-2.5"
                        >
                            <img
                                src={SCHOOL_LOGO}
                                alt={SCHOOL_FULL}
                                className="h-9 w-9 shrink-0 object-contain"
                            />
                            <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate text-sm font-black tracking-widest text-sidebar-foreground">
                                    {SCHOOL_ABBR}
                                </span>
                                <span className="truncate text-[9px] font-medium text-sidebar-foreground/70">
                                    {SCHOOL_FULL}
                                </span>
                            </div>
                        </Link>
                        <SidebarTrigger className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground md:hidden" />
                    </div>
                </SidebarHeader>

                <SidebarContent>
                    <SidebarGroup>
                        <SidebarGroupLabel className="text-sidebar-foreground/60">
                            Menu Utama
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu>
                                {navItems.map(({ label, href, Icon, active }) => (
                                    <SidebarMenuItem key={href}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={active}
                                            tooltip={label}
                                            className="h-10 text-xs font-bold text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[active=true]:bg-sidebar-accent data-[active=true]:text-sidebar-accent-foreground"
                                        >
                                            <Link href={href}>
                                                <Icon className="h-4 w-4" aria-hidden="true" />
                                                <span>{label}</span>
                                            </Link>
                                        </SidebarMenuButton>
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter className="border-t border-sidebar-border p-3 group-data-[collapsible=icon]:hidden">
                    <p className="font-mono text-[10px] text-sidebar-foreground/70">
                        NIP. {user.nip || "-"}
                    </p>
                    <p className="truncate text-xs font-bold text-sidebar-foreground">
                        {nama}
                    </p>
                    <p className="truncate text-[10px] font-medium text-sidebar-foreground/80">
                        {jabatan}
                    </p>
                </SidebarFooter>
            </Sidebar>

            <SidebarInset className="bg-slate-100 dark:bg-slate-950">
                <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900 sm:px-4">
                    <SidebarTrigger className="-ml-1" aria-label="Buka atau tutup sidebar" />

                    <h1 className="truncate text-xs font-black text-slate-800 dark:text-white sm:text-sm">
                        {title ?? "Portal Guru"}
                    </h1>

                    <div className="flex-1" />

                    <ThemeToggle className="flex h-8 w-8 items-center justify-center p-0" />

                    {/* Lonceng Notifikasi */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setNotifOpen((v) => !v);
                                setDropdownOpen(false);
                            }}
                            className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            aria-label="Notifikasi"
                            aria-expanded={notifOpen}
                        >
                            <FiBell className="h-5 w-5" />
                            {notifikasiIzin && notifikasiIzin.length > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                                    {notifikasiIzin.length > 9 ? "9+" : notifikasiIzin.length}
                                </span>
                            )}
                        </button>

                        {notifOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setNotifOpen(false)}
                                    aria-hidden="true"
                                />
                                <div className="absolute right-0 z-20 mt-2 w-72 rounded-2xl border border-slate-200 bg-white py-2 shadow-xl dark:border-slate-700 dark:bg-slate-800 sm:w-80">
                                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-1.5 dark:border-slate-700">
                                        <p className="text-xs font-bold text-slate-800 dark:text-white">
                                            Notifikasi
                                        </p>
                                        <div className="flex items-center gap-2">
                                            {notifikasiIzin && notifikasiIzin.length > 0 && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setNotifOpen(false);
                                                        router.post(
                                                            "/izin/notifikasi-dibaca",
                                                            {},
                                                            { preserveScroll: true }
                                                        );
                                                    }}
                                                    className="text-[10px] font-bold text-blue-700 hover:underline dark:text-blue-300"
                                                >
                                                    Tandai dibaca
                                                </button>
                                            )}
                                            <Badge
                                                variant="secondary"
                                                className="bg-blue-50 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
                                            >
                                                {notifications.length} Info
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-700">
                                        {notifications.map((n) => (
                                            <button
                                                key={n.id}
                                                type="button"
                                                onClick={() => {
                                                    if (!n.href) return;
                                                    setNotifOpen(false);
                                                    router.visit(n.href);
                                                }}
                                                className={`w-full p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50 ${
                                                    n.href ? "cursor-pointer" : "cursor-default"
                                                }`}
                                            >
                                                <div className="flex items-start gap-2">
                                                    {n.type === "success" ? (
                                                        <FiCheckCircle className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                                                    ) : n.type === "danger" ? (
                                                        <FiXCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                                                    ) : (
                                                        <FiInfo className="mt-0.5 h-4 w-4 shrink-0 text-blue-600" />
                                                    )}
                                                    <div className="min-w-0 flex-1">
                                                        <p className="text-xs font-bold leading-tight text-slate-800 dark:text-white">
                                                            {n.title}
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                                                            {n.desc}
                                                        </p>
                                                        <span className="mt-1 block text-[9px] text-slate-400">
                                                            {n.time}
                                                        </span>
                                                    </div>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Dropdown Profil Guru */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setDropdownOpen((v) => !v);
                                setNotifOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                            aria-expanded={dropdownOpen}
                        >
                            {user.foto ? (
                                <img
                                    src={user.foto}
                                    alt={sapa}
                                    className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-blue-100 dark:ring-blue-900"
                                />
                            ) : (
                                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-800 text-xs font-bold text-white ring-2 ring-blue-100 dark:ring-blue-900">
                                    {inits}
                                </span>
                            )}
                            <span className="hidden flex-col text-left leading-tight sm:flex">
                                <span className="max-w-[160px] truncate text-xs font-bold text-slate-800 dark:text-white">
                                    {sapa}
                                </span>
                                <span className="max-w-[160px] truncate text-[10px] text-slate-500">
                                    {jabatan}
                                </span>
                            </span>
                            <FiChevronDown
                                className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                                    dropdownOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {dropdownOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setDropdownOpen(false)}
                                    aria-hidden="true"
                                />
                                <div className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                                    <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-700">
                                        <p className="truncate text-xs font-bold text-slate-800 dark:text-white">
                                            {sapa}
                                        </p>
                                        <p className="truncate text-[10px] text-slate-500">
                                            {jabatan}
                                        </p>
                                        <p className="mt-0.5 truncate font-mono text-[10px] text-slate-400">
                                            NIP. {user.nip || "-"}
                                        </p>
                                    </div>
                                    <Link
                                        href="/profil"
                                        onClick={() => setDropdownOpen(false)}
                                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
                                    >
                                        <FiSettings className="h-3.5 w-3.5 text-slate-400" />
                                        Profil Saya
                                    </Link>
                                    <button
                                        type="button"
                                        onClick={logout}
                                        className="flex w-full items-center gap-2.5 px-3.5 py-2 text-xs font-semibold text-rose-600 transition-colors hover:bg-rose-50 dark:hover:bg-rose-950/40"
                                    >
                                        <FiLogOut className="h-3.5 w-3.5" />
                                        Keluar
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </header>

                <div className="mx-auto w-full max-w-7xl flex-1 space-y-4 p-4 sm:p-6">
                    {children}
                </div>
                <Toaster position="top-right" richColors />
            </SidebarInset>
        </SidebarProvider>
    );
}
```

---

### TAHAP 2: Redesain Dashboard Guru Minimalis (`resources/js/pages/Pegawai/Dashboard.jsx`)

Perubahan desain agar minimalis, clean, dan ramah pengguna:
1. **Hapus Hero Banner biru besar** dan kartu jam biru tua pekat.
2. Ganti bagian atas dengan **Header Sapaan Bersih** (tanggal hari ini + *"Selamat Datang, {sapaan}!"* + subteks singkat), disertai tombol CTA langsung (`Presensi Masuk` / `Presensi Pulang`) di kanan header bila presensi hari ini belum selesai.
3. Buat **3 Kartu Ringkasan Minimalis** menggunakan `<Card>` shadcn/ui (`Waktu Sekarang (WIB)`, `Acuan Jam Masuk`, dan `Status Presensi Hari Ini` + `<Badge>` status + tombol CTA `<Button asChild>`).
4. Perbarui bagian **Jadwal Mengajar Hari Ini** menggunakan `<Card>`, `<Badge>` kelas, dan `<ScrollArea>` agar rapi walau jadwal hari itu padat.
5. Perbarui **Akses Cepat** (4 menu utama) menggunakan `<Card>` dengan ruang baca yang nyaman.

Ganti **seluruh isi** `resources/js/pages/Pegawai/Dashboard.jsx` dengan kode berikut:

```jsx
import React, { useEffect, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import {
    FiAlertCircle,
    FiArrowRight,
    FiBookOpen,
    FiCalendar,
    FiCamera,
    FiCheckCircle,
    FiClock,
    FiFileText,
    FiUser,
} from "react-icons/fi";
import GuruLayout from "@/components/guru-layout";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";

function sapaanGuru(nama, jk) {
    if (!nama) return "Bapak/Ibu Guru";
    if (jk === "P") return `Ibu ${nama}`;
    if (jk === "L" && !/(?:ibu|bu |nia|leni|wati|fitri|tri)/i.test(nama)) {
        return `Bapak ${nama}`;
    }
    const isPerempuan =
        /(?:ibu|bu |nia|leni|wati|fitri|tri|siti|ayu|nur|dewi|rahma|putri|mega)/i.test(nama) ||
        /(?:a|i|ni|wi|tri|ty|tya|na|ma|lia|fia|zia|syah)$/i.test(nama.trim());
    return `${isPerempuan ? "Ibu" : "Bapak"} ${nama}`;
}

export default function Dashboard({
    statusAbsen = { masuk: null, pulang: null },
    jadwalHariIni = [],
    jamAcuanMasuk = null,
}) {
    const { auth } = usePage().props;

    const user = auth?.user || {
        nama: "Guru / Pegawai",
        nip: "-",
        jabatan: "Guru",
        jenis_kelamin: "L",
    };
    const namaGuru = user.nama || user.name || "Guru";
    const sapaan = sapaanGuru(namaGuru, user.jenis_kelamin);

    const [waktu, setWaktu] = useState(null);
    useEffect(() => {
        const updateWaktu = () => setWaktu(new Date());
        updateWaktu();
        const timer = setInterval(updateWaktu, 1000);
        return () => clearInterval(timer);
    }, []);

    const formatJam = waktu
        ? waktu.toLocaleTimeString("id-ID", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              timeZone: "Asia/Jakarta",
          })
        : "--:--:--";

    const formatTanggal = waktu
        ? waktu.toLocaleDateString("id-ID", {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
              timeZone: "Asia/Jakarta",
          })
        : "Memuat tanggal...";

    const waktuMasuk = statusAbsen?.masuk ?? null;
    const waktuPulang = statusAbsen?.pulang ?? null;
    const adaMasuk = waktuMasuk !== null && waktuMasuk !== "" && waktuMasuk !== "-- : --";
    const adaPulang = waktuPulang !== null && waktuPulang !== "" && waktuPulang !== "-- : --";
    const belumMasuk = !adaMasuk;
    const sudahMasuk = adaMasuk && !adaPulang;
    const sudahSelesai = adaMasuk && adaPulang;

    const statusTeks = belumMasuk
        ? "Belum Masuk"
        : sudahMasuk
        ? "Sudah Masuk"
        : "Presensi Selesai";

    const statusBadgeClass = belumMasuk
        ? "border-slate-200 bg-slate-100 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
        : sudahMasuk
        ? "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-300"
        : "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300";

    const quickActions = [
        {
            href: "/absensi",
            icon: FiCamera,
            label: "Presensi Harian",
            desc: "Geoselfie masuk & pulang.",
        },
        {
            href: "/kalender",
            icon: FiCalendar,
            label: "Riwayat Presensi",
            desc: "Rekap kehadiran bulanan.",
        },
        {
            href: "/izin",
            icon: FiFileText,
            label: "Pengajuan Izin",
            desc: "Kirim permohonan izin/sakit.",
        },
        {
            href: "/profil",
            icon: FiUser,
            label: "Profil Saya",
            desc: "Kelola akun & kata sandi.",
        },
    ];

    return (
        <GuruLayout title="Dashboard Guru">
            <Head title="Dashboard Guru - Portal SIPRES Guru" />

            <div className="space-y-5">
                {/* Sapaan Minimalis (tanpa hero banner biru) */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="space-y-1">
                        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400">
                            {formatTanggal}
                        </p>
                        <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                            Selamat Datang, {sapaan}!
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Pastikan presensi geoselfie dilakukan tepat waktu sesuai jadwal mengajar hari ini.
                        </p>
                    </div>

                    {!sudahSelesai && (
                        <Button
                            asChild
                            className="h-10 rounded-xl bg-blue-800 px-4 text-xs font-bold text-white shadow-xs hover:bg-blue-900"
                        >
                            <Link href={`/absensi?tipe=${belumMasuk ? "masuk" : "pulang"}`}>
                                <FiCamera className="h-4 w-4" aria-hidden="true" />
                                <span>{belumMasuk ? "Presensi Masuk" : "Presensi Pulang"}</span>
                            </Link>
                        </Button>
                    )}
                </div>

                {/* 3 Kartu Ringkasan Utama */}
                <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
                    {/* Waktu Sekarang */}
                    <Card className="rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                        <CardContent className="flex items-center gap-3.5 p-4">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                <FiClock className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Waktu Sekarang (WIB)
                                </p>
                                <p className="mt-0.5 text-xl font-black tabular-nums text-slate-900 dark:text-white">
                                    {formatJam}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Acuan Jam Masuk */}
                    <Card className="rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                        <CardContent className="flex items-center gap-3.5 p-4">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                                <FiCalendar className="h-5 w-5" aria-hidden="true" />
                            </span>
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                    Acuan Masuk Hari Ini
                                </p>
                                <p className="mt-0.5 text-xl font-black tabular-nums text-slate-900 dark:text-white">
                                    {jamAcuanMasuk ? `${jamAcuanMasuk} WIB` : "--:--"}
                                </p>
                                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                    {jamAcuanMasuk
                                        ? "Sesi pertama jadwal hari ini"
                                        : "Tidak ada jadwal hari ini"}
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Status Presensi */}
                    <Card className="rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                        <CardContent className="flex items-center justify-between gap-3 p-4">
                            <div className="flex min-w-0 items-center gap-3.5">
                                <span
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${
                                        belumMasuk
                                            ? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                            : sudahMasuk
                                            ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                            : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                                    }`}
                                >
                                    {belumMasuk ? (
                                        <FiAlertCircle className="h-5 w-5" aria-hidden="true" />
                                    ) : (
                                        <FiCheckCircle className="h-5 w-5" aria-hidden="true" />
                                    )}
                                </span>
                                <div className="min-w-0 space-y-1">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Status Hari Ini
                                    </p>
                                    <Badge variant="outline" className={`font-bold ${statusBadgeClass}`}>
                                        {statusTeks}
                                    </Badge>
                                </div>
                            </div>

                            {adaMasuk && (
                                <div className="shrink-0 text-right font-mono text-[11px] text-slate-600 dark:text-slate-300">
                                    <p>Masuk: <strong className="text-slate-900 dark:text-white">{waktuMasuk}</strong></p>
                                    {adaPulang && (
                                        <p>Pulang: <strong className="text-slate-900 dark:text-white">{waktuPulang}</strong></p>
                                    )}
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </div>

                {/* Jadwal Mengajar Hari Ini */}
                <Card className="rounded-2xl border-slate-200 bg-white shadow-none dark:border-slate-800 dark:bg-slate-900">
                    <CardHeader className="flex flex-row items-center justify-between gap-2 p-4 pb-3">
                        <div className="flex items-center gap-2.5">
                            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                <FiBookOpen className="h-4 w-4" aria-hidden="true" />
                            </span>
                            <div>
                                <CardTitle className="text-sm font-bold text-slate-800 dark:text-white">
                                    Jadwal Mengajar Hari Ini
                                </CardTitle>
                                <CardDescription className="text-[11px]">
                                    Daftar sesi mengajar Anda pada hari ini.
                                </CardDescription>
                            </div>
                        </div>
                        <Badge variant="secondary" className="text-[11px] font-bold">
                            {jadwalHariIni.length} Sesi
                        </Badge>
                    </CardHeader>

                    <Separator />

                    <CardContent className="p-4">
                        {jadwalHariIni.length > 0 ? (
                            <ScrollArea className={jadwalHariIni.length > 5 ? "h-72 pr-3" : ""}>
                                <div className="space-y-2">
                                    {jadwalHariIni.map((jadwal, i) => (
                                        <div
                                            key={i}
                                            className="flex items-center justify-between gap-3 rounded-xl border border-slate-100 bg-slate-50/70 p-3 transition-colors hover:border-blue-200 hover:bg-blue-50/40 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:bg-slate-800"
                                        >
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div className="h-9 w-1 shrink-0 rounded-full bg-blue-800 dark:bg-blue-500" />
                                                <div className="min-w-0">
                                                    <p className="truncate text-xs font-bold text-slate-800 dark:text-white sm:text-sm">
                                                        {jadwal.mata_pelajaran}
                                                    </p>
                                                    <Badge
                                                        variant="secondary"
                                                        className="mt-1 px-2 py-0 text-[10px] font-semibold"
                                                    >
                                                        Kelas {jadwal.kelas}
                                                    </Badge>
                                                </div>
                                            </div>
                                            <div className="shrink-0 text-right font-mono">
                                                <p className="text-xs font-bold tabular-nums text-blue-900 dark:text-blue-300">
                                                    {jadwal.jam_mulai} WIB
                                                </p>
                                                <p className="text-[10px] tabular-nums text-slate-400">
                                                    s.d. {jadwal.jam_selesai}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </ScrollArea>
                        ) : (
                            <div className="flex flex-col items-center justify-center py-8 text-center">
                                <span className="mb-2 flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                    <FiCalendar className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                    Tidak ada jadwal mengajar hari ini
                                </p>
                                <p className="mt-0.5 text-[11px] text-slate-400">
                                    Selamat beristirahat atau persiapkan materi pembelajaran berikutnya.
                                </p>
                            </div>
                        )}
                    </CardContent>
                </Card>

                {/* Akses Cepat */}
                <div>
                    <h3 className="mb-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                        Akses Cepat
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {quickActions.map((item) => (
                            <Link key={item.href} href={item.href} className="group block">
                                <Card className="h-full rounded-2xl border-slate-200 bg-white shadow-none transition hover:border-blue-400 hover:shadow-sm dark:border-slate-800 dark:bg-slate-900">
                                    <CardContent className="flex items-center justify-between gap-3 p-4">
                                        <div className="flex min-w-0 items-center gap-3">
                                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600 transition group-hover:bg-blue-800 group-hover:text-white dark:bg-slate-800 dark:text-slate-300">
                                                <item.icon className="h-4 w-4" aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-slate-800 dark:text-white">
                                                    {item.label}
                                                </p>
                                                <p className="truncate text-[11px] text-slate-400">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                        <FiArrowRight className="h-4 w-4 shrink-0 text-slate-300 transition group-hover:text-blue-600" />
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </div>
            </div>
        </GuruLayout>
    );
}
```

---

### TAHAP 3: Migrasi Alert, AlertDialog & Komponen Lain di `resources/js/pages/Pegawai/Izin.jsx`

Lakukan perubahan berikut di `resources/js/pages/Pegawai/Izin.jsx`:

1. **Ganti Import**:
   - Tambahkan:
     - `import { useConfirm } from '@/components/confirm-provider';`
     - `import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';`
     - `import { Badge } from '@/components/ui/badge';`
     - `import { Input } from '@/components/ui/input';`
     - `import { Label } from '@/components/ui/label';`
     - `import { ScrollArea } from '@/components/ui/scroll-area';`
   - Pada `@/lib/swal`, **hapus `confirmAction` dan `toastSuccess`**, sisakan hanya `import { toastError } from '@/lib/swal';` (karena `toastSuccess` akan otomatis ditangani oleh `flash.success` di `GuruLayout`).
2. **Ganti `confirmAction` dengan `useConfirm()` (`AlertDialog` shadcn/ui)**:
   - Di awal komponen `Izin`: `const confirm = useConfirm();`
   - Ubah `await confirmAction({...})` di `handleSubmit` dan `handleBatal` menjadi `await confirm({...})`.
   - Hapus `toastSuccess('Pengajuan berhasil dikirim')` dan `toastSuccess('Pengajuan dibatalkan')` dari `onSuccess` karena backend sudah mengirim `flash.success`.
3. **Ganti Hero Banner Biru Besar**:
   - Ubah blok `<div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-blue-900...">` menjadi header minimalis bersih:
     ```jsx
     <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
         <div>
             <h2 className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                 Pengajuan Izin &amp; Sakit
             </h2>
             <p className="text-xs text-slate-500 dark:text-slate-400">
                 Kirim permohonan izin/sakit beserta bukti, lalu pantau keputusan admin di sini.
             </p>
         </div>
         <Badge variant="secondary" className="w-fit gap-1.5 px-3 py-1 text-xs font-semibold">
             <FiClock className="h-3.5 w-3.5" aria-hidden="true" />
             {jumlahMenunggu} menunggu validasi
         </Badge>
     </div>
     ```
4. **Ganti Alert Lama dengan `<Alert>` shadcn/ui**:
   - Pada ringkasan error validasi (`{adaError && ...}`), ganti `<div role="alert" ...>` menjadi:
     ```jsx
     {adaError && (
         <Alert
             ref={errorRef}
             tabIndex={-1}
             variant="destructive"
             className="mb-4 rounded-xl bg-rose-50/80 dark:bg-rose-950/40"
         >
             <FiAlertTriangle className="h-4 w-4" />
             <AlertTitle className="text-xs font-bold">Periksa kembali isian Anda</AlertTitle>
             <AlertDescription>
                 <ul className="mt-1 list-disc list-inside space-y-0.5 text-xs">
                     {Object.values(errors).map((msg, i) => (
                         <li key={i}>{msg}</li>
                     ))}
                 </ul>
             </AlertDescription>
         </Alert>
     )}
     ```
   - Pada catatan penolakan admin (`item.catatan_admin`), ganti kotak `div` lama dengan `<Alert variant="destructive" className="rounded-xl py-2.5">` + `<AlertTitle>` + `<AlertDescription>`.
5. **Gunakan `<Label>`, `<Input>`, `<Badge>`, `<Button>`, `<ScrollArea>`**:
   - Ganti `<label>` & `<input type="date">` tanggal mulai/selesai dengan `<Label>` dan `<Input>`.
   - Bungkus daftar riwayat dengan `<ScrollArea className="max-h-[540px] pr-2">` agar daftar pengajuan yang panjang tetap rapi.
   - Ganti tombol *"Batalkan"* dengan `<Button type="button" variant="outline" size="sm" ...>`.

---

### TAHAP 4: Migrasi Komponen & AlertDialog di `resources/js/pages/Pegawai/Profil.jsx`

Lakukan perubahan berikut di `resources/js/pages/Pegawai/Profil.jsx`:

1. **Ganti Import**:
   - Tambahkan:
     - `import { useConfirm } from '@/components/confirm-provider';`
     - `import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';`
     - `import { Button } from '@/components/ui/button';`
     - `import { Input } from '@/components/ui/input';`
     - `import { Label } from '@/components/ui/label';`
     - `import { Badge } from '@/components/ui/badge';`
     - `import { Separator } from '@/components/ui/separator';`
   - Pada `@/lib/swal`, ganti menjadi `import { toastError, toastSuccess } from '@/lib/swal';` (hapus `confirmAction`).
2. **Ganti `confirmAction` dengan `useConfirm()`**:
   - Di awal `Profil`: `const confirm = useConfirm();`
   - Pada `simpanInfo` saat cek perubahan NIP: ganti `await confirmAction(...)` menjadi `await confirm(...)`.
   - Hapus `toastSuccess('Data pribadi berhasil diperbarui')`, `toastSuccess('Kata sandi berhasil diperbarui')`, dan `toastSuccess('Foto profil berhasil diperbarui')` dari `onSuccess` karena backend `ProfilController::update` sudah mengirimkan `->with('success', 'Profil berhasil diperbarui.')` yang akan muncul via `Toaster` di `GuruLayout`. Pertahankan `toastSuccess('Tidak ada perubahan untuk disimpan.')` dan `toastError(...)` untuk validasi client-side.
3. **Ganti Hero Banner Biru & Helper `<Kartu>` ke `<Card>` shadcn/ui**:
   - Ubah header biru atas menjadi header netral minimalis (atau `<Card>` ringkas berisi avatar, nama, jabatan, dan `<Badge variant="secondary">NIP ...</Badge>`).
   - Ubah komponen internal `Kartu` agar memakai `<Card>`, `<CardHeader>`, `<CardTitle>`, `<CardDescription>`, `<CardContent>`, `<Separator>` dari shadcn/ui.
   - Ubah seluruh `<input>` (NIP, Nama, No. HP, Email, Password) menjadi `<Input>` dan `<label>` menjadi `<Label>`, serta tombol simpan/batal menjadi `<Button>`.

---

### TAHAP 5: Migrasi `resources/js/pages/Pegawai/Absensi.jsx` & `resources/js/pages/Pegawai/Kalender.jsx`

#### 5.1. `resources/js/pages/Pegawai/Absensi.jsx`
1. **Import shadcn/ui**:
   `Alert, AlertDescription, AlertTitle` (`@/components/ui/alert`), `Badge` (`@/components/ui/badge`), `Button` (`@/components/ui/button`), `Card, CardContent, CardHeader, CardTitle` (`@/components/ui/card`).
2. **Hapus Hero Banner Biru Besar**: ganti dengan header judul bersih (`Presensi Harian Geoselfie` + deskripsi singkat).
3. **Ganti Status Lengkap, Kamera, Peta, dan Form Kirim**:
   - Bungkus masing-masing panel dengan `<Card>`, `<CardHeader>`, `<CardTitle>`, `<CardContent>`.
   - Ganti badge tipe presensi (`Presensi masuk/pulang`) dengan `<Badge>`.
   - Ganti kotak info status GPS (`bg-blue-50 ...`) dengan `<Alert>` dari `@/components/ui/alert`:
     ```jsx
     <Alert className="mt-2.5 rounded-xl border-blue-200 bg-blue-50/80 text-blue-900 dark:border-blue-900 dark:bg-blue-950/40 dark:text-blue-200">
         <FiInfo className="h-4 w-4 text-blue-700 dark:text-blue-300" />
         <AlertTitle className="text-[11px] font-bold uppercase tracking-wider">
             Status GPS
         </AlertTitle>
         <AlertDescription className="text-xs">
             {pesanLokasi}
             {jarak !== null && ` (Jarak ke sekolah ± ${jarak} m)`}
         </AlertDescription>
     </Alert>
     ```
   - Jika terdapat `(errors.foto || errors.latitude || errors.longitude)`, tampilkan memakai `<Alert variant="destructive">`.
   - Ganti tombol *Ambil Swafoto*, *Ambil Ulang*, pilih *Masuk/Pulang*, dan *Kirim Presensi* memakai `<Button>`.

#### 5.2. `resources/js/pages/Pegawai/Kalender.jsx`
1. **Import shadcn/ui**:
   `Button` (`@/components/ui/button`), `Badge` (`@/components/ui/badge`), `ScrollArea` (`@/components/ui/scroll-area`), `Select, SelectContent, SelectItem, SelectTrigger, SelectValue` (`@/components/ui/select`).
2. **Ganti Kartu Statistik** menjadi `<Card>` + `<CardContent>` minimalis.
3. **Ganti Filter Bulan & Tahun**:
   - Ubah `<select id="filter-bulan">` dan `<select id="filter-tahun">` menjadi `<Select>` shadcn:
     ```jsx
     <Select
         value={String(filter?.bulan ?? new Date().getMonth() + 1)}
         onValueChange={(val) =>
             router.get('/kalender', { ...filter, bulan: val }, {
                 preserveState: true,
                 preserveScroll: true,
                 replace: true,
             })
         }
     >
         <SelectTrigger id="filter-bulan" aria-label="Filter bulan" className="h-9 rounded-xl">
             <SelectValue placeholder="Pilih bulan" />
         </SelectTrigger>
         <SelectContent>
             {BULAN.map((nama, i) => (
                 <SelectItem key={nama} value={String(i + 1)}>
                     {nama}
                 </SelectItem>
             ))}
         </SelectContent>
     </Select>
     ```
   - Lakukan hal sama untuk `filter-tahun` (`TAHUN`), dan ubah tombol **Reset** menjadi `<Button type="button" variant="outline" size="sm" onClick={resetFilter}>`.
4. **Tabel Riwayat**:
   - Bungkus tabel desktop dengan `<ScrollArea className="w-full">` dan ganti `StatusBadge` agar memakai `<Badge variant="outline">`.

---

### TAHAP 6: Verifikasi Pembersihan & Pengujian Menyeluruh

1. **Pastikan Tidak Ada `confirmAction` (SweetAlert2) & `<FlashAlert />` Tersisa di Role Guru**:
   ```bash
   git grep "confirmAction" resources/
   git grep "FlashAlert" resources/
   ```
   Target: tidak ada file di `resources/js/components/guru-layout.tsx` atau `resources/js/pages/Pegawai/*` yang masih memanggil `confirmAction` atau `<FlashAlert />`.
2. **Kompilasi Aset Frontend**:
   ```bash
   cmd.exe /c "npm run build"
   ```
   Pastikan build Vite selesai dengan `built in ...` tanpa ada error import, syntax error JSX/TSX, atau komponen shadcn yang hilang.
3. **Jalankan Unit Test Laravel (Pest)**:
   ```bash
   php artisan test
   ```
   Pastikan seluruh test (termasuk `AbsensiTest`, `IzinApprovalTest`, `KalenderIzinTest`, `ProfilTest`) berstatus **passed**.
4. **Checklist Uji Manual di Browser (Login sebagai Guru)**:
   - [ ] **Sidebar Guru**: bisa di-collapse/expand di desktop, terbuka sebagai drawer di mobile, dan menampilkan info NIP/Nama/Jabatan di footer sidebar.
   - [ ] **Dashboard Guru**: tampil bersih tanpa hero banner biru besar, waktu real-time berjalan, status & acuan jam masuk terbaca jelas, jadwal mengajar rapi, tombol CTA presensi mudah diklik.
   - [ ] **Toast Notification (tidak dobel!)**:
     - Submit presensi di `/absensi` -> redirect ke `/dashboard` menampilkan **1 toast Sonner** di pojok kanan atas.
     - Kirim atau batalkan izin di `/izin` -> menampilkan **1 toast Sonner** (bukan banner + toast sekaligus).
     - Simpan profil/password/foto di `/profil` -> menampilkan **1 toast Sonner**.
   - [ ] **AlertDialog Konfirmasi**:
     - Klik *Keluar* di dropdown pojok kanan atas -> muncul modal `AlertDialog` shadcn (bukan popup SweetAlert).
     - Klik *Kirim Permohonan* / *Batalkan* di `/izin` -> muncul modal `AlertDialog` shadcn.
     - Ubah NIP di `/profil` -> muncul modal `AlertDialog` shadcn.
   - [ ] **Alert Inline (`<Alert>`)**: error validasi di `/izin` dan status GPS di `/absensi` tampil menggunakan komponen `Alert` shadcn dengan kontras baik di Light Mode & Dark Mode.
   - [ ] **Select Filter (`/kalender`)**: filter Bulan & Tahun memakai dropdown shadcn `Select` dan me-refresh data dengan benar.

---

## 5. Daftar File yang Terlibat

1. `resources/js/components/guru-layout.tsx` *(Migrasi penuh ke `Sidebar`, `ConfirmProvider`, `Toaster`, hapus `FlashAlert`)*
2. `resources/js/pages/Pegawai/Dashboard.jsx` *(Redesain minimalis dengan `Card`, `Badge`, `Button`, `ScrollArea`, `Separator`)*
3. `resources/js/pages/Pegawai/Izin.jsx` *(Ganti `confirmAction` -> `useConfirm`, error/catatan -> `Alert`, `Input`, `Label`, `Badge`, `ScrollArea`)*
4. `resources/js/pages/Pegawai/Profil.jsx` *(Ganti `confirmAction` -> `useConfirm`, kartu manual -> `Card`, `Input`, `Label`, `Button`, `Badge`, `Separator`)*
5. `resources/js/pages/Pegawai/Absensi.jsx` *(Ganti hero banner & info GPS/error -> header bersih, `Card`, `Alert`, `Button`, `Badge`)*
6. `resources/js/pages/Pegawai/Kalender.jsx` *(Ganti `<select>` & statistik -> `Select`, `Card`, `Button`, `Badge`, `ScrollArea`)*
