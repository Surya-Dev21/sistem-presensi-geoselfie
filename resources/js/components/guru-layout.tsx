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
