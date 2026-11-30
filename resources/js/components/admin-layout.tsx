import React from "react";
import { Link, router, usePage } from "@inertiajs/react";
import {
    FiBarChart2,
    FiBell,
    FiCalendar,
    FiChevronDown,
    FiFileText,
    FiGrid,
    FiLogOut,
    FiSettings,
    FiUsers,
} from "react-icons/fi";
import { ThemeToggle } from "@/components/theme-toggle";
import { ConfirmProvider, useConfirm } from "@/components/confirm-provider";
import { Toaster } from "@/components/ui/sonner";
import {
    Sidebar,
    SidebarContent,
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

const SCHOOL_LOGO = "/images/smkpbb.png";
const SCHOOL_ABBR = "SIPRES";
const SCHOOL_FULL = "SMK Pembangunan Bandung Barat";

// Palet biru brand sekolah (blue-900 / blue-800) dipetakan ke token sidebar shadcn.
const SIDEBAR_THEME = {
    "--sidebar": "oklch(0.379 0.146 265.522)",
    "--sidebar-foreground": "oklch(0.985 0 0)",
    "--sidebar-accent": "oklch(1 0 0 / 15%)",
    "--sidebar-accent-foreground": "oklch(0.985 0 0)",
    "--sidebar-border": "oklch(1 0 0 / 12%)",
    "--sidebar-ring": "oklch(0.723 0.219 149.579)",
} as React.CSSProperties;

interface AdminLayoutProps {
    children: React.ReactNode;
    title?: string;
}

type NotifikasiAdmin = {
    id: number;
    nama: string;
    jenis: string;
    tgl_mulai: string | null;
    tgl_selesai: string | null;
    waktu: string;
};

export default function AdminLayout(props: AdminLayoutProps) {
    return (
        <ConfirmProvider>
            <AdminLayoutShell {...props} />
        </ConfirmProvider>
    );
}

function AdminLayoutShell({ children, title }: AdminLayoutProps) {
    const page = usePage();
    const { auth, notifikasiAdmin, jumlahIzinPending } = page.props as {
        auth?: { user?: { nama?: string; name?: string; email?: string } };
        notifikasiAdmin?: NotifikasiAdmin[];
        jumlahIzinPending?: number;
    };

    const confirm = useConfirm();
    const [notifOpen, setNotifOpen] = React.useState(false);
    const [menuOpen, setMenuOpen] = React.useState(false);

    const nama = auth?.user?.nama || auth?.user?.name || auth?.user?.email || "Admin";
    const inisial =
        nama
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((kata) => kata[0]?.toUpperCase())
            .join("") || "A";
    const path = page.url ?? "/admin/dashboard";
    const notifCount = jumlahIzinPending ?? 0;
    const daftarNotif = notifikasiAdmin ?? [];

    const navItems = [
        { label: "Dashboard", href: "/admin/dashboard", Icon: FiGrid, active: path.startsWith("/admin/dashboard") },
        { label: "Data Guru", href: "/admin/pegawai", Icon: FiUsers, active: path.startsWith("/admin/pegawai") },
        { label: "Validasi Izin", href: "/admin/izin", Icon: FiFileText, active: path.startsWith("/admin/izin") },
        { label: "Laporan Absen", href: "/admin/laporan", Icon: FiBarChart2, active: path.startsWith("/admin/laporan") },
        { label: "Jadwal Pelajaran", href: "/admin/jadwal", Icon: FiCalendar, active: path.startsWith("/admin/jadwal") },
    ];

    const logout = async () => {
        const ok = await confirm({
            title: "Keluar dari sistem?",
            text: "Anda akan keluar dari panel admin.",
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
                            href="/admin/dashboard"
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
                            Administrasi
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
            </Sidebar>

            <SidebarInset className="bg-slate-100 dark:bg-slate-950">
                <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-900 sm:px-4">
                    <SidebarTrigger className="-ml-1" aria-label="Buka atau tutup sidebar" />

                    <h1 className="truncate text-xs font-black text-slate-800 dark:text-white sm:text-sm">
                        {title ?? "Panel Admin"}
                    </h1>

                    <div className="flex-1" />

                    {/* Tema terang/gelap */}
                    <ThemeToggle className="h-8 w-8 p-0 flex items-center justify-center" />

                    {/* Lonceng notifikasi */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setNotifOpen((v) => !v);
                                setMenuOpen(false);
                            }}
                            className="relative rounded-lg p-2 text-slate-500 transition-colors hover:bg-blue-50 hover:text-blue-800 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                            aria-label="Notifikasi izin menunggu validasi"
                            aria-expanded={notifOpen}
                        >
                            <FiBell className="h-5 w-5" />
                            {notifCount > 0 && (
                                <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-rose-600 px-1 text-[9px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                                    {notifCount > 9 ? "9+" : notifCount}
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
                                        <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                                            {notifCount} izin menunggu
                                        </span>
                                    </div>

                                    <div className="max-h-72 divide-y divide-slate-100 overflow-y-auto dark:divide-slate-700">
                                        {daftarNotif.length === 0 ? (
                                            <p className="px-3.5 py-6 text-center text-[11px] text-slate-400">
                                                Tidak ada izin yang menunggu validasi.
                                            </p>
                                        ) : (
                                            daftarNotif.map((n) => (
                                                <button
                                                    key={n.id}
                                                    type="button"
                                                    onClick={() => {
                                                        setNotifOpen(false);
                                                        router.visit("/admin/izin");
                                                    }}
                                                    className="w-full p-3 text-left transition-colors hover:bg-slate-50 dark:hover:bg-slate-700/50"
                                                >
                                                    <p className="text-xs font-bold leading-tight text-slate-800 dark:text-white">
                                                        {n.nama}
                                                    </p>
                                                    <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                                                        {n.jenis} · {n.tgl_mulai ?? "-"} s/d {n.tgl_selesai ?? "-"}
                                                    </p>
                                                    <span className="mt-1 block text-[9px] text-slate-400">
                                                        {n.waktu}
                                                    </span>
                                                </button>
                                            ))
                                        )}
                                    </div>

                                    <div className="border-t border-slate-100 px-3.5 pb-1 pt-2 dark:border-slate-700">
                                        <Link
                                            href="/admin/izin"
                                            onClick={() => setNotifOpen(false)}
                                            className="text-[11px] font-bold text-blue-800 hover:underline dark:text-blue-300"
                                        >
                                            Buka Validasi Izin
                                        </Link>
                                    </div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Dropdown profil admin */}
                    <div className="relative">
                        <button
                            type="button"
                            onClick={() => {
                                setMenuOpen((v) => !v);
                                setNotifOpen(false);
                            }}
                            className="flex items-center gap-2 rounded-xl py-1 pl-1 pr-1.5 transition-colors hover:bg-slate-100 dark:hover:bg-slate-800"
                            aria-expanded={menuOpen}
                        >
                            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-800 text-xs font-bold text-white ring-2 ring-blue-100 dark:ring-blue-900">
                                {inisial}
                            </span>
                            <span className="hidden flex-col text-left leading-tight sm:flex">
                                <span className="max-w-[160px] truncate text-xs font-bold text-slate-800 dark:text-white">
                                    {nama}
                                </span>
                                <span className="max-w-[160px] truncate text-[10px] text-slate-500">
                                    Admin
                                </span>
                            </span>
                            <FiChevronDown
                                className={`h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform ${
                                    menuOpen ? "rotate-180" : ""
                                }`}
                            />
                        </button>

                        {menuOpen && (
                            <>
                                <div
                                    className="fixed inset-0 z-10"
                                    onClick={() => setMenuOpen(false)}
                                    aria-hidden="true"
                                />
                                <div className="absolute right-0 z-20 mt-2 w-52 rounded-2xl border border-slate-200 bg-white py-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-800">
                                    <div className="border-b border-slate-100 px-3.5 py-2 dark:border-slate-700">
                                        <p className="truncate text-xs font-bold text-slate-800 dark:text-white">
                                            {nama}
                                        </p>
                                        <p className="truncate text-[10px] text-slate-500">
                                            {auth?.user?.email || "Admin Sekolah"}
                                        </p>
                                    </div>
                                    <Link
                                        href="/admin/profil"
                                        onClick={() => setMenuOpen(false)}
                                        className="flex items-center gap-2.5 px-3.5 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-blue-50 hover:text-blue-800 dark:text-slate-200 dark:hover:bg-slate-700 dark:hover:text-white"
                                    >
                                        <FiSettings className="h-3.5 w-3.5 text-slate-400" />
                                        Profil Admin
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
