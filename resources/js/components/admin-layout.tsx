import React, { useCallback, useEffect, useRef, useState } from "react";
import { Link, router, usePage } from "@inertiajs/react";
import type { IconType } from "react-icons";
import {
    FiArrowRight,
    FiBarChart2,
    FiBell,
    FiCalendar,
    FiCheckCircle,
    FiChevronDown,
    FiChevronRight,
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
    SidebarFooter,
    SidebarGroup,
    SidebarGroupContent,
    SidebarGroupLabel,
    SidebarHeader,
    SidebarInset,
    SidebarMenu,
    SidebarMenuBadge,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarProvider,
    SidebarRail,
    SidebarTrigger,
    useSidebar,
} from "@/components/ui/sidebar";

const SCHOOL_LOGO = "/images/smkpbb.png";
const SCHOOL_ABBR = "SIPRES";
const SCHOOL_FULL = "SMK Pembangunan Bandung Barat";

// Otomatis diteruskan ke desktop & mobile drawer lewat SidebarProvider (style).
const SIDEBAR_THEME = {
    "--sidebar": "oklch(0.379 0.146 265.522)",
    "--sidebar-foreground": "oklch(0.985 0 0)",
    "--sidebar-accent": "oklch(1 0 0 / 14%)",
    "--sidebar-accent-foreground": "oklch(0.985 0 0)",
    "--sidebar-border": "oklch(1 0 0 / 10%)",
    "--sidebar-ring": "oklch(0.723 0.219 149.579)",
} as React.CSSProperties;

const ICON_BTN =
    "flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition-all duration-150 hover:bg-slate-100 hover:text-slate-900 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white";

const PANEL =
    "absolute right-0 z-40 mt-2 origin-top-right overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xl shadow-slate-900/10 animate-in fade-in-0 zoom-in-95 slide-in-from-top-1 duration-150 motion-reduce:animate-none dark:border-slate-700/80 dark:bg-slate-900 dark:shadow-black/30";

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

type NavItem = {
    label: string;
    href: string;
    Icon: IconType;
    active: boolean;
    badge?: number;
};

type Panel = "notif" | "profile" | null;

function cx(...classes: (string | false | null | undefined)[]) {
    return classes.filter(Boolean).join(" ");
}

function getInitials(text: string): string {
    return (
        text
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((kata) => kata[0]?.toUpperCase())
            .join("") || "A"
    );
}

function useDismiss<T extends HTMLElement>(open: boolean, onClose: () => void) {
    const ref = useRef<T>(null);

    useEffect(() => {
        if (!open) return;

        const onPointer = (e: MouseEvent | TouchEvent) => {
            if (ref.current && !ref.current.contains(e.target as Node)) onClose();
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };

        document.addEventListener("mousedown", onPointer);
        document.addEventListener("touchstart", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("mousedown", onPointer);
            document.removeEventListener("touchstart", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open, onClose]);

    return ref;
}

function useScrolled(threshold = 4) {
    const [scrolled, setScrolled] = useState(false);

    useEffect(() => {
        const onScroll = () => setScrolled(window.scrollY > threshold);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, [threshold]);

    return scrolled;
}

export default function AdminLayout(props: AdminLayoutProps) {
    return (
        <ConfirmProvider>
            <SidebarProvider style={SIDEBAR_THEME}>
                <AdminLayoutShell {...props} />
            </SidebarProvider>
        </ConfirmProvider>
    );
}

function AdminLayoutShell({ children, title }: AdminLayoutProps) {
    const page = usePage();
    const { isMobile, setOpenMobile } = useSidebar();
    const confirm = useConfirm();

    const { auth, notifikasiAdmin, jumlahIzinPending } = page.props as {
        auth?: { user?: { nama?: string; name?: string; email?: string } };
        notifikasiAdmin?: NotifikasiAdmin[];
        jumlahIzinPending?: number;
    };

    const nama = auth?.user?.nama || auth?.user?.name || auth?.user?.email || "Admin";
    const email = auth?.user?.email || "Admin Sekolah";
    const inisial = getInitials(nama);
    const path = page.url ?? "/admin/dashboard";
    const pathname = path.split("?")[0];
    const notifCount = jumlahIzinPending ?? 0;
    const daftarNotif = notifikasiAdmin ?? [];

    const navItems: NavItem[] = [
        { label: "Dashboard", href: "/admin/dashboard", Icon: FiGrid, active: pathname.startsWith("/admin/dashboard") },
        { label: "Data Guru", href: "/admin/pegawai", Icon: FiUsers, active: pathname.startsWith("/admin/pegawai") },
        {
            label: "Validasi Izin",
            href: "/admin/izin",
            Icon: FiFileText,
            active: pathname.startsWith("/admin/izin"),
            badge: notifCount,
        },
        { label: "Laporan Absen", href: "/admin/laporan", Icon: FiBarChart2, active: pathname.startsWith("/admin/laporan") },
        { label: "Jadwal Pelajaran", href: "/admin/jadwal", Icon: FiCalendar, active: pathname.startsWith("/admin/jadwal") },
    ];

    const profilActive = pathname.startsWith("/admin/profil");
    const pageTitle =
        title ?? navItems.find((item) => item.active)?.label ?? (profilActive ? "Profil Admin" : "Panel Admin");

    const closeMobileIfNeeded = () => {
        if (isMobile) setOpenMobile(false);
    };

    const logout = async () => {
        closeMobileIfNeeded();
        const ok = await confirm({
            title: "Keluar dari sistem?",
            text: "Anda akan keluar dari panel admin SIPRES.",
            confirmText: "Keluar",
            danger: true,
        });
        if (ok) router.post("/logout");
    };

    return (
        <>
            <Sidebar collapsible="icon" className="[&_[data-sidebar=sidebar]]:border-r-0">
                <SidebarHeader className="border-b border-sidebar-border p-3">
                    <div className="flex w-full items-center gap-3 group-data-[collapsible=icon]:justify-center">
                        <Link
                            href="/admin/dashboard"
                            onClick={closeMobileIfNeeded}
                            aria-label={`${SCHOOL_ABBR} - Beranda`}
                            className="flex min-w-0 flex-1 items-center gap-3 rounded-xl outline-none transition-opacity hover:opacity-90 focus-visible:ring-2 focus-visible:ring-sidebar-ring group-data-[collapsible=icon]:flex-none"
                        >
                            <img
                                src={SCHOOL_LOGO}
                                alt={SCHOOL_FULL}
                                className="h-9 w-9 shrink-0 object-contain"
                            />
                            <div className="grid min-w-0 flex-1 leading-tight group-data-[collapsible=icon]:hidden">
                                <span className="truncate text-sm font-bold tracking-[0.18em] text-sidebar-foreground">
                                    {SCHOOL_ABBR}
                                </span>
                                <span className="truncate text-[11px] text-sidebar-foreground/65">{SCHOOL_FULL}</span>
                            </div>
                        </Link>

                        <SidebarTrigger
                            aria-label="Tutup menu navigasi"
                            className="text-sidebar-foreground/80 hover:bg-white/10 hover:text-white md:hidden"
                        />
                    </div>
                </SidebarHeader>

                <SidebarContent className="px-2 py-3">
                    <SidebarGroup className="p-0">
                        <SidebarGroupLabel className="mb-1 px-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-sidebar-foreground/45">
                            Administrasi
                        </SidebarGroupLabel>
                        <SidebarGroupContent>
                            <SidebarMenu className="gap-1">
                                {navItems.map(({ label, href, Icon, active, badge }) => (
                                    <SidebarMenuItem key={href}>
                                        <SidebarMenuButton
                                            asChild
                                            isActive={active}
                                            tooltip={badge && badge > 0 ? `${label} (${badge} menunggu)` : label}
                                            className={cx(
                                                "text-sidebar-foreground/75",
                                                active && "bg-white/15 text-white shadow-sm shadow-black/10"
                                            )}
                                        >
                                            <Link href={href} onClick={closeMobileIfNeeded} aria-current={active ? "page" : undefined}>
                                                <Icon aria-hidden="true" className={active ? "text-white" : "text-sidebar-foreground/75"} />
                                                <span>{label}</span>
                                            </Link>
                                        </SidebarMenuButton>

                                        {active && (
                                            <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute -left-2 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-emerald-400 group-data-[collapsible=icon]:-left-[11px]"
                                            />
                                        )}

                                        {typeof badge === "number" && badge > 0 && (
                                            <>
                                                <SidebarMenuBadge className="bg-rose-500 text-white shadow-sm">
                                                    {badge > 99 ? "99+" : badge}
                                                </SidebarMenuBadge>
                                                <span
                                                    aria-hidden="true"
                                                    className="pointer-events-none absolute right-0.5 top-0.5 hidden h-2 w-2 rounded-full bg-rose-500 ring-2 ring-[var(--sidebar)] group-data-[collapsible=icon]:block"
                                                />
                                            </>
                                        )}
                                    </SidebarMenuItem>
                                ))}
                            </SidebarMenu>
                        </SidebarGroupContent>
                    </SidebarGroup>
                </SidebarContent>

                <SidebarFooter className="border-t border-sidebar-border p-2">
                    <SidebarMenu className="gap-1">
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={profilActive}
                                tooltip="Profil Admin"
                                className={cx(
                                    "h-11 px-2 text-sidebar-foreground/85",
                                    profilActive && "bg-white/15 text-white"
                                )}
                            >
                                <Link href="/admin/profil" onClick={closeMobileIfNeeded}>
                                    <div
                                        aria-hidden="true"
                                        className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-white/15 text-[11px] font-semibold text-white ring-1 ring-white/15"
                                    >
                                        {inisial}
                                    </div>
                                    <span className="grid min-w-0 flex-1 text-left leading-tight">
                                        <span className="truncate text-xs font-semibold">{nama}</span>
                                        <span className="truncate text-[10px] text-sidebar-foreground/60">Profil Admin</span>
                                    </span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>

                        <SidebarMenuItem>
                            <SidebarMenuButton
                                type="button"
                                onClick={logout}
                                tooltip="Keluar"
                                size="sm"
                                className="h-9 px-3 text-xs font-medium text-rose-200/90 hover:bg-rose-500/20 hover:text-white"
                            >
                                <FiLogOut aria-hidden="true" />
                                <span>Keluar</span>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarFooter>

                <SidebarRail />
            </Sidebar>

            <SidebarInset className="min-h-svh bg-slate-50/80 dark:bg-slate-950">
                <AdminHeader
                    pageTitle={pageTitle}
                    notifCount={notifCount}
                    daftarNotif={daftarNotif}
                    nama={nama}
                    email={email}
                    inisial={inisial}
                    isDashboard={pathname === "/admin/dashboard"}
                    onLogout={logout}
                />

                <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-6 lg:px-8 lg:py-8">
                    <div
                        key={pathname}
                        className="animate-in fade-in-0 slide-in-from-bottom-1 space-y-4 duration-200 motion-reduce:animate-none"
                    >
                        {children}
                    </div>
                </div>

                <Toaster position="top-right" richColors closeButton />
            </SidebarInset>
        </>
    );
}

type AdminHeaderProps = {
    pageTitle: string;
    notifCount: number;
    daftarNotif: NotifikasiAdmin[];
    nama: string;
    email: string;
    inisial: string;
    isDashboard: boolean;
    onLogout: () => void;
};

function AdminHeader({
    pageTitle,
    notifCount,
    daftarNotif,
    nama,
    email,
    inisial,
    isDashboard,
    onLogout,
}: AdminHeaderProps) {
    const scrolled = useScrolled();

    const [panel, setPanel] = useState<Panel>(null);
    const toggle = (name: Exclude<Panel, null>) => setPanel((p) => (p === name ? null : name));
    const closePanel = useCallback(() => setPanel(null), []);

    const { url } = usePage();
    useEffect(() => {
        setPanel(null);
    }, [url]);

    return (
        <header
            className={cx(
                "sticky top-0 z-30 border-b bg-white/80 backdrop-blur-xl transition-all duration-200 dark:bg-slate-900/80",
                scrolled
                    ? "border-slate-200/90 shadow-sm shadow-slate-900/5 dark:border-slate-800"
                    : "border-slate-200/60 dark:border-slate-800/60"
            )}
        >
            <div className="flex h-16 items-center gap-2 px-3 sm:gap-3 sm:px-6">
                <SidebarTrigger className="-ml-1 text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800" />

                <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
                    {isDashboard ? (
                        <span className="hidden text-slate-400 sm:inline dark:text-slate-500">Panel Admin</span>
                    ) : (
                        <Link
                            href="/admin/dashboard"
                            className="hidden text-slate-400 transition-colors hover:text-slate-700 sm:inline dark:text-slate-500 dark:hover:text-slate-200"
                        >
                            Panel Admin
                        </Link>
                    )}
                    <FiChevronRight
                        aria-hidden="true"
                        className="hidden h-3.5 w-3.5 shrink-0 text-slate-300 sm:inline dark:text-slate-600"
                    />
                    <h1 className="truncate font-semibold tracking-tight text-slate-900 dark:text-white">{pageTitle}</h1>
                </nav>

                <div className="flex-1" />

                <div className="flex items-center gap-1">
                    <ThemeToggle className={cx(ICON_BTN, "p-0")} />

                    <NotifikasiDropdown
                        open={panel === "notif"}
                        onToggle={() => toggle("notif")}
                        onClose={closePanel}
                        count={notifCount}
                        items={daftarNotif}
                    />
                </div>

                <div aria-hidden="true" className="mx-1 hidden h-6 w-px bg-slate-200/80 sm:block dark:bg-slate-800" />

                <ProfileDropdown
                    open={panel === "profile"}
                    onToggle={() => toggle("profile")}
                    onClose={closePanel}
                    nama={nama}
                    email={email}
                    inisial={inisial}
                    onLogout={onLogout}
                />
            </div>
        </header>
    );
}

function NotifikasiDropdown({
    open,
    onToggle,
    onClose,
    count,
    items,
}: {
    open: boolean;
    onToggle: () => void;
    onClose: () => void;
    count: number;
    items: NotifikasiAdmin[];
}) {
    const ref = useDismiss<HTMLDivElement>(open, onClose);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={onToggle}
                aria-label={
                    count > 0 ? `Notifikasi, ${count} izin menunggu validasi` : "Notifikasi, tidak ada izin menunggu"
                }
                aria-expanded={open}
                aria-haspopup="true"
                className={cx(
                    ICON_BTN,
                    "relative",
                    open &&
                        "bg-blue-50 text-blue-700 hover:bg-blue-50 hover:text-blue-700 dark:bg-blue-500/15 dark:text-blue-300 dark:hover:bg-blue-500/15"
                )}
            >
                <FiBell className="h-[18px] w-[18px]" aria-hidden="true" />
                {count > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex min-w-[18px] items-center justify-center">
                        <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-rose-400 opacity-55 motion-reduce:animate-none" />
                        <span className="relative inline-flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold leading-none tabular-nums text-white ring-2 ring-white dark:ring-slate-900">
                            {count > 9 ? "9+" : count}
                        </span>
                    </span>
                )}
            </button>

            {open && (
                <div className={cx(PANEL, "w-[min(22rem,calc(100vw-1.5rem))]")}>
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
                        <p className="text-sm font-semibold text-slate-900 dark:text-white">Notifikasi</p>
                        <span
                            className={cx(
                                "rounded-full px-2 py-0.5 text-[11px] font-medium tabular-nums",
                                count > 0
                                    ? "bg-rose-50 text-rose-700 dark:bg-rose-500/15 dark:text-rose-300"
                                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                            )}
                        >
                            {count > 0 ? `${count} menunggu` : "Semua selesai"}
                        </span>
                    </div>

                    <ul className="max-h-80 divide-y divide-slate-100 overflow-y-auto overscroll-contain dark:divide-slate-800">
                        {items.length === 0 ? (
                            <li className="flex flex-col items-center px-4 py-10 text-center">
                                <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400">
                                    <FiCheckCircle className="h-5 w-5" aria-hidden="true" />
                                </div>
                                <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
                                    Tidak ada antrean izin
                                </p>
                                <p className="mt-1 text-xs text-slate-400">Semua pengajuan izin sudah ditinjau.</p>
                            </li>
                        ) : (
                            items.map((n) => (
                                <li key={n.id}>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            onClose();
                                            router.visit("/admin/izin");
                                        }}
                                        className="group flex w-full items-start gap-3 px-4 py-3 text-left transition-colors hover:bg-slate-50 focus-visible:bg-slate-50 focus-visible:outline-none dark:hover:bg-slate-800/60 dark:focus-visible:bg-slate-800/60"
                                    >
                                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-xs font-semibold text-blue-700 ring-1 ring-inset ring-blue-100/80 dark:bg-blue-500/10 dark:text-blue-300 dark:ring-blue-500/20">
                                            {getInitials(n.nama)}
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                                                {n.nama}
                                            </p>
                                            <p className="mt-0.5 truncate text-xs text-slate-500 dark:text-slate-400">
                                                {n.jenis} · {n.tgl_mulai ?? "-"} – {n.tgl_selesai ?? "-"}
                                            </p>
                                            <p className="mt-1 text-[11px] text-slate-400">{n.waktu}</p>
                                        </div>
                                        <FiChevronRight
                                            aria-hidden="true"
                                            className="mt-2.5 h-4 w-4 shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500 dark:text-slate-600"
                                        />
                                    </button>
                                </li>
                            ))
                        )}
                    </ul>

                    <div className="flex items-center justify-between border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 dark:border-slate-800 dark:bg-slate-900">
                        <Link
                            href="/admin/izin"
                            onClick={onClose}
                            className="group inline-flex items-center gap-1.5 text-xs font-semibold text-blue-700 transition-colors hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
                        >
                            Buka Validasi Izin
                            <FiArrowRight
                                aria-hidden="true"
                                className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                            />
                        </Link>
                        {items.length > 0 && (
                            <span className="text-[11px] tabular-nums text-slate-400">{items.length} terbaru</span>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}

function ProfileDropdown({
    open,
    onToggle,
    onClose,
    nama,
    email,
    inisial,
    onLogout,
}: {
    open: boolean;
    onToggle: () => void;
    onClose: () => void;
    nama: string;
    email: string;
    inisial: string;
    onLogout: () => void;
}) {
    const ref = useDismiss<HTMLDivElement>(open, onClose);

    return (
        <div ref={ref} className="relative">
            <button
                type="button"
                onClick={onToggle}
                aria-label="Menu akun admin"
                aria-expanded={open}
                aria-haspopup="true"
                className={cx(
                    "flex items-center gap-2 rounded-xl py-1 pl-1 pr-1.5 transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50 md:pr-2",
                    open ? "bg-slate-100 dark:bg-slate-800" : "hover:bg-slate-100 dark:hover:bg-slate-800"
                )}
            >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-blue-800 text-xs font-semibold text-white shadow-sm shadow-blue-700/30">
                    {inisial}
                </span>
                <span className="hidden min-w-0 flex-col text-left leading-tight md:flex">
                    <span className="max-w-[140px] truncate text-xs font-semibold text-slate-900 dark:text-white">
                        {nama}
                    </span>
                    <span className="text-[10px] text-slate-500 dark:text-slate-400">Administrator</span>
                </span>
                <FiChevronDown
                    aria-hidden="true"
                    className={cx(
                        "h-3.5 w-3.5 shrink-0 text-slate-400 transition-transform duration-200",
                        open && "rotate-180"
                    )}
                />
            </button>

            {open && (
                <div className={cx(PANEL, "w-64 p-1.5")}>
                    <div className="flex items-center gap-3 rounded-xl bg-slate-50/90 px-3 py-3 dark:bg-slate-800/50">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-blue-800 text-sm font-semibold text-white shadow-sm shadow-blue-700/20">
                            {inisial}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{nama}</p>
                            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{email}</p>
                        </div>
                    </div>

                    <div className="mt-1.5 space-y-0.5">
                        <Link
                            href="/admin/profil"
                            onClick={onClose}
                            className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-100 focus-visible:bg-slate-100 focus-visible:outline-none dark:text-slate-200 dark:hover:bg-slate-800 dark:focus-visible:bg-slate-800"
                        >
                            <FiSettings className="h-4 w-4 text-slate-400" aria-hidden="true" />
                            Profil Admin
                        </Link>

                        <div className="mx-2 my-1 h-px bg-slate-100 dark:bg-slate-800" />

                        <button
                            type="button"
                            onClick={() => {
                                onClose();
                                onLogout();
                            }}
                            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium text-rose-600 transition-colors hover:bg-rose-50 focus-visible:bg-rose-50 focus-visible:outline-none dark:text-rose-400 dark:hover:bg-rose-500/10 dark:focus-visible:bg-rose-500/10"
                        >
                            <FiLogOut className="h-4 w-4" aria-hidden="true" />
                            Keluar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}