import React, { useMemo, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import {
    FiAlertCircle,
    FiArrowRight,
    FiBarChart2,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiFileText,
    FiInbox,
    FiLoader,
    FiUsers,
} from 'react-icons/fi';
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from 'recharts';
import AdminLayout from '@/components/admin-layout';
import { ChartSkeleton } from '@/components/data-skeleton';
import {
    ChartContainer,
    ChartTooltip,
    ChartTooltipContent,
} from '@/components/ui/chart';

/* -------------------------------------------------------------------------- */
/*  Konfigurasi                                                               */
/* -------------------------------------------------------------------------- */

const chartConfig = {
    hadir: { label: 'Hadir', color: '#10b981' },
    izin: { label: 'Izin', color: '#3b82f6' },
    sakit: { label: 'Sakit', color: '#f43f5e' },
    alpa: { label: 'Alpa', color: '#f59e0b' },
};

const SERIES = [
    { key: 'hadir', label: 'Hadir' },
    { key: 'izin', label: 'Izin' },
    { key: 'sakit', label: 'Sakit' },
    { key: 'alpa', label: 'Alpa' },
];

const STATUS_STYLE = {
    Hadir: {
        badge: 'bg-emerald-50 text-emerald-700 ring-emerald-600/15 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-400/20',
        dot: 'bg-emerald-500',
    },
    Izin: {
        badge: 'bg-blue-50 text-blue-700 ring-blue-600/15 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-400/20',
        dot: 'bg-blue-500',
    },
    Sakit: {
        badge: 'bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-400/20',
        dot: 'bg-rose-500',
    },
    Alpa: {
        badge: 'bg-slate-100 text-slate-600 ring-slate-500/15 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-400/20',
        dot: 'bg-slate-400',
    },
};

const TONE = {
    blue: 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300',
    emerald:
        'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300',
    sky: 'bg-sky-50 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300',
    rose: 'bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300',
};

const OPSI_PERIODE = [
    { value: 'mingguan', label: 'Mingguan' },
    { value: 'bulanan', label: 'Bulanan' },
    { value: 'tahunan', label: 'Tahunan' },
];

const JUDUL_CHART = {
    mingguan: 'Presensi 7 Hari Terakhir',
    bulanan: 'Presensi Bulan Ini',
    tahunan: 'Presensi Tahun Ini',
};

const FOCUS_RING =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950';

const CARD =
    'bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800';

/* -------------------------------------------------------------------------- */
/*  Helper                                                                    */
/* -------------------------------------------------------------------------- */

function sapaan() {
    const jam =
        Number(
            new Intl.DateTimeFormat('en-GB', {
                hour: '2-digit',
                hour12: false,
                timeZone: 'Asia/Jakarta',
            }).format(new Date()),
        ) % 24;
    if (jam < 11) return 'Selamat pagi';
    if (jam < 15) return 'Selamat siang';
    if (jam < 18) return 'Selamat sore';
    return 'Selamat malam';
}

function inisial(nama = '') {
    return (
        nama
            .split(' ')
            .filter(Boolean)
            .slice(0, 2)
            .map((kata) => kata[0])
            .join('')
            .toUpperCase() || '?'
    );
}

/* -------------------------------------------------------------------------- */
/*  Komponen kecil                                                            */
/* -------------------------------------------------------------------------- */

function StatCard({
    label,
    value,
    hint,
    icon: Icon,
    tone,
    href,
    highlight,
    children,
}) {
    const kelas = `group relative block ${CARD} p-3.5 transition-all duration-200 sm:p-4 ${
        href
            ? `motion-safe:hover:-translate-y-1 hover:border-blue-400 hover:shadow-xl hover:shadow-blue-500/5 dark:hover:border-blue-600 dark:hover:shadow-blue-500/10 ${FOCUS_RING}`
            : 'hover:shadow-sm'
    } ${highlight ? 'ring-1 ring-rose-300/80 bg-rose-50/20 dark:bg-rose-950/10 dark:ring-rose-500/40' : ''}`;

    const isi = (
        <div className="flex items-start gap-3.5">
            <span
                className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl shadow-sm sm:h-11 sm:w-11 sm:rounded-2xl ${TONE[tone]} transition-transform duration-200 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100`}
            >
                <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
                <p className="text-[11px] font-bold tracking-wider text-slate-400 uppercase dark:text-slate-400">
                    {label}
                </p>
                <p className="mt-1 text-xl font-black tracking-tight text-slate-900 tabular-nums sm:text-2xl dark:text-white">
                    {value}
                </p>
                {hint && (
                    <p className="mt-1 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                        {hint}
                    </p>
                )}
                {children}
            </div>
            {href && (
                <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400 transition-all group-hover:bg-blue-600 group-hover:text-white dark:bg-slate-800 dark:text-slate-400">
                    <FiArrowRight
                        className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                    />
                </div>
            )}
        </div>
    );

    return href ? (
        <Link href={href} className={kelas}>
            {isi}
        </Link>
    ) : (
        <div className={kelas}>{isi}</div>
    );
}

function LegendToggle({ warna, label, total, aktif, onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-pressed={aktif}
            title={aktif ? `Sembunyikan ${label}` : `Tampilkan ${label}`}
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold transition ${FOCUS_RING} ${
                aktif
                    ? 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                    : 'border-dashed border-slate-300 bg-transparent text-slate-400 line-through dark:border-slate-700 dark:text-slate-500'
            }`}
        >
            <span
                className="h-2 w-2 rounded-full"
                style={{ background: aktif ? warna : '#94a3b8' }}
            />
            {label}
            <span className="font-bold text-slate-900 tabular-nums dark:text-white">
                {total}
            </span>
        </button>
    );
}

function StatusBadge({ status }) {
    const gaya = STATUS_STYLE[status] ?? STATUS_STYLE.Alpa;
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${gaya.badge}`}
        >
            <span className={`h-1.5 w-1.5 rounded-full ${gaya.dot}`} />
            {status}
        </span>
    );
}

function Avatar({ nama }) {
    return (
        <span
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-blue-700 to-blue-900 text-[11px] font-bold text-white shadow-sm shadow-blue-900/20 ring-2 ring-white dark:ring-slate-900"
            aria-hidden="true"
        >
            {inisial(nama)}
        </span>
    );
}

function EmptyState({ icon: Icon, children }) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 px-4 py-12 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                <Icon className="h-6 w-6" aria-hidden="true" />
            </span>
            <p className="max-w-xs text-sm text-slate-500 dark:text-slate-400">
                {children}
            </p>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Halaman                                                                   */
/* -------------------------------------------------------------------------- */

export default function Dashboard({
    totalPegawai = 0,
    hadirHariIni = 0,
    izinHariIni = 0,
    pendingIzin = 0,
    persentaseHadir = 0,
    presensiHariIni = [],
    trenPresensi = [],
    periode = 'mingguan',
}) {
    const [memuat, setMemuat] = useState(false);
    const [tampil, setTampil] = useState({
        hadir: true,
        izin: true,
        sakit: true,
        alpa: true,
    });
    const kurangiGerak = useReducedMotion();

    const fade = (delay = 0) =>
        kurangiGerak
            ? { initial: false, animate: { opacity: 1, y: 0 } }
            : {
                  initial: { opacity: 0, y: 10 },
                  animate: { opacity: 1, y: 0 },
                  transition: { delay, duration: 0.3 },
              };

    const tanggalHariIni = new Date().toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        timeZone: 'Asia/Jakarta',
    });

    const totalPerSeri = useMemo(
        () =>
            trenPresensi.reduce(
                (acc, d) => ({
                    hadir: acc.hadir + (d.hadir || 0),
                    izin: acc.izin + (d.izin || 0),
                    sakit: acc.sakit + (d.sakit || 0),
                    alpa: acc.alpa + (d.alpa || 0),
                }),
                { hadir: 0, izin: 0, sakit: 0, alpa: 0 },
            ),
        [trenPresensi],
    );

    const adaDataChart = trenPresensi.some(
        (d) =>
            (d.hadir || 0) + (d.izin || 0) + (d.sakit || 0) + (d.alpa || 0) > 0,
    );

    const persen = Math.min(100, Math.max(0, Number(persentaseHadir) || 0));
    const judulChart = JUDUL_CHART[periode] ?? JUDUL_CHART.mingguan;
    const subjudulChart =
        periode === 'tahunan'
            ? 'Jumlah catatan presensi guru per bulan.'
            : 'Jumlah catatan presensi guru per hari.';
    const ukuranBar = periode === 'bulanan' ? 12 : 20;

    const quickActions = [
        {
            href: '/admin/pegawai',
            icon: FiUsers,
            label: 'Kelola Data Guru',
            desc: 'Tambah dan ubah data guru',
            tone: 'bg-blue-50 text-blue-700 dark:bg-blue-950/50 dark:text-blue-300',
        },
        {
            href: '/admin/izin',
            icon: FiFileText,
            label: 'Validasi Izin',
            desc: 'Tinjau pengajuan izin',
            badge: pendingIzin,
            tone: 'bg-sky-50 text-sky-700 dark:bg-sky-950/50 dark:text-sky-300',
        },
        {
            href: '/admin/laporan',
            icon: FiBarChart2,
            label: 'Laporan Absensi',
            desc: 'Rekap kehadiran guru',
            tone: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300',
        },
        {
            href: '/admin/jadwal',
            icon: FiCalendar,
            label: 'Jadwal Pelajaran',
            desc: 'Atur jadwal mengajar',
            tone: 'bg-amber-50 text-amber-700 dark:bg-amber-950/50 dark:text-amber-300',
        },
    ];

    const gantiPeriode = (nilai) => {
        if (nilai === periode || memuat) return;
        router.get(
            '/admin/dashboard',
            { periode: nilai },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['trenPresensi', 'periode'],
                onStart: () => setMemuat(true),
                onFinish: () => setMemuat(false),
            },
        );
    };

    const toggleSeri = (key) => {
        setTampil((prev) => {
            const next = { ...prev, [key]: !prev[key] };
            return Object.values(next).some(Boolean) ? next : prev;
        });
    };

    const totalCatatan =
        totalPerSeri.hadir +
        totalPerSeri.izin +
        totalPerSeri.sakit +
        totalPerSeri.alpa;

    return (
        <AdminLayout title="Dashboard Admin">
            <Head title="Dashboard Admin - SIPRES Guru" />

            <motion.div
                {...fade(0)}
                className="mx-auto max-w-7xl space-y-6"
            >
                {/* HEADER */}
                <motion.header
                    {...fade(0.05)}
                    className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-blue-800 via-blue-800 to-blue-950 p-4 text-white shadow-lg shadow-blue-900/20 sm:p-6"
                >
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -top-24 -right-16 h-64 w-64 rounded-full bg-white/10 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-emerald-400/20 blur-3xl"
                    />

                    <div className="relative flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                        <div className="space-y-1.5">
                            <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-[11px] font-semibold tracking-wider text-blue-100 uppercase ring-1 ring-white/15 ring-inset">
                                <FiCalendar
                                    className="h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                {tanggalHariIni}
                            </p>
                            <h2 className="text-xl font-black tracking-tight sm:text-2xl">
                                {sapaan()}, Admin Sekolah!
                            </h2>
                            <p className="max-w-xl text-sm text-blue-100/90">
                                Ringkasan kehadiran guru dan aktivitas sekolah
                                hari ini.
                            </p>
                        </div>

                        {pendingIzin > 0 && (
                            <div className="flex flex-wrap items-center gap-2">
                                <Link
                                    href="/admin/izin"
                                    className={`inline-flex items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-blue-800 shadow-sm transition hover:bg-blue-50 ${FOCUS_RING}`}
                                >
                                    <FiAlertCircle
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                    <span>
                                        {pendingIzin} izin menunggu validasi
                                    </span>
                                    <FiArrowRight
                                        className="h-4 w-4"
                                        aria-hidden="true"
                                    />
                                </Link>
                            </div>
                        )}
                    </div>
                </motion.header>

                {/* STATISTIK */}
                <motion.section
                    {...fade(0.15)}
                    aria-label="Ringkasan statistik"
                    className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 lg:grid-cols-4"
                >
                    <StatCard
                        label="Total Guru"
                        value={totalPegawai}
                        hint="Lihat data guru"
                        icon={FiUsers}
                        tone="blue"
                        href="/admin/pegawai"
                    />
                    <StatCard
                        label="Hadir Hari Ini"
                        value={hadirHariIni}
                        hint={`${persen}% dari ${totalPegawai} guru`}
                        icon={FiCheckCircle}
                        tone="emerald"
                    >
                        <div
                            className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
                            role="progressbar"
                            aria-valuenow={persen}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            aria-label="Persentase kehadiran guru hari ini"
                        >
                            <div
                                className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                                style={{ width: `${persen}%` }}
                            />
                        </div>
                    </StatCard>
                    <StatCard
                        label="Izin / Sakit"
                        value={izinHariIni}
                        hint="Tercatat hari ini"
                        icon={FiClock}
                        tone="sky"
                    />
                    <StatCard
                        label="Menunggu Validasi"
                        value={pendingIzin}
                        hint={
                            pendingIzin > 0
                                ? 'Perlu ditinjau sekarang'
                                : 'Semua sudah divalidasi'
                        }
                        icon={FiAlertCircle}
                        tone="rose"
                        href="/admin/izin"
                        highlight={pendingIzin > 0}
                    />
                </motion.section>

                {/* CHART PRESENSI */}
                <motion.section
                    {...fade(0.25)}
                    className={`${CARD} p-4 sm:p-6`}
                    aria-labelledby="judul-chart"
                >
                    <p className="sr-only" id="ringkasan-chart">
                        Total catatan presensi pada periode ini {totalCatatan}
                        baris: Hadir {totalPerSeri.hadir}, Izin{' '}
                        {totalPerSeri.izin}, Sakit {totalPerSeri.sakit}, Alpa{' '}
                        {totalPerSeri.alpa}.
                    </p>
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                        <div>
                            <h3
                                id="judul-chart"
                                className="text-base font-bold text-slate-900 dark:text-white"
                            >
                                {judulChart}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                {subjudulChart}
                            </p>
                        </div>

                        <div
                            className="inline-flex self-start rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
                            role="group"
                            aria-label="Pilih periode statistik"
                        >
                            {OPSI_PERIODE.map((o) => {
                                const aktif = periode === o.value;
                                return (
                                    <button
                                        key={o.value}
                                        type="button"
                                        onClick={() => gantiPeriode(o.value)}
                                        aria-pressed={aktif}
                                        disabled={memuat}
                                        className={`h-8 rounded-lg px-3.5 text-xs font-semibold transition disabled:cursor-wait ${FOCUS_RING} ${
                                            aktif
                                                ? 'bg-white text-blue-700 shadow-sm dark:bg-slate-700 dark:text-white'
                                                : 'text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
                                        }`}
                                    >
                                        {o.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                        {SERIES.map((s) => (
                            <LegendToggle
                                key={s.key}
                                warna={chartConfig[s.key].color}
                                label={s.label}
                                total={totalPerSeri[s.key]}
                                aktif={tampil[s.key]}
                                onClick={() => toggleSeri(s.key)}
                            />
                        ))}
                        {memuat && (
                            <span
                                className="ml-auto inline-flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400"
                                role="status"
                            >
                                <FiLoader
                                    className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                                Memuat data…
                            </span>
                        )}
                    </div>

                    <div className="relative mt-3" aria-busy={memuat}>
                        {memuat ? (
                            <ChartSkeleton />
                        ) : (
                        <>
                        <ChartContainer
                            config={chartConfig}
                            className="h-64 w-full sm:h-72"
                            aria-describedby="ringkasan-chart"
                        >
                            <BarChart
                                data={trenPresensi}
                                margin={{
                                    top: 8,
                                    right: 4,
                                    left: 0,
                                    bottom: 0,
                                }}
                                barGap={2}
                            >
                                <defs>
                                    {SERIES.map((s) => (
                                        <linearGradient
                                            key={s.key}
                                            id={`isi-${s.key}`}
                                            x1="0"
                                            y1="0"
                                            x2="0"
                                            y2="1"
                                        >
                                            <stop
                                                offset="0%"
                                                stopColor={chartConfig[s.key].color}
                                                stopOpacity={1}
                                            />
                                            <stop
                                                offset="100%"
                                                stopColor={chartConfig[s.key].color}
                                                stopOpacity={0.6}
                                            />
                                        </linearGradient>
                                    ))}
                                </defs>
                                <CartesianGrid
                                    strokeDasharray="3 3"
                                    vertical={false}
                                />
                                <XAxis
                                    dataKey="label"
                                    tickLine={false}
                                    axisLine={false}
                                    interval={
                                        periode === 'bulanan'
                                            ? 4
                                            : periode === 'tahunan'
                                              ? 'preserveStartEnd'
                                              : 0
                                    }
                                    tickMargin={8}
                                    tick={{ fontSize: 11 }}
                                />
                                <YAxis
                                    allowDecimals={false}
                                    tickLine={false}
                                    axisLine={false}
                                    width={30}
                                    tick={{ fontSize: 11 }}
                                />
                                <ChartTooltip
                                    cursor={{ fill: 'rgba(148,163,184,0.12)' }}
                                    content={
                                        <ChartTooltipContent indicator="dot" />
                                    }
                                />
                                {SERIES.map(
                                    (s) =>
                                        tampil[s.key] && (
                                            <Bar
                                                key={s.key}
                                                dataKey={s.key}
                                                fill={`url(#isi-${s.key})`}
                                                radius={[4, 4, 0, 0]}
                                                maxBarSize={ukuranBar}
                                            />
                                        ),
                                )}
                            </BarChart>
                        </ChartContainer>

                        {!adaDataChart && (
                            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                                <div className="rounded-xl bg-white/90 px-4 py-2 text-xs text-slate-500 shadow-sm backdrop-blur dark:bg-slate-900/90 dark:text-slate-400">
                                    Belum ada data presensi pada periode ini.
                                </div>
                            </div>
                        )}
                        </>
                        )}
                    </div>
                </motion.section>

                {/* MENU PENGELOLAN */}
                <motion.section {...fade(0.35)} aria-labelledby="judul-menu">
                    <h3
                        id="judul-menu"
                        className="mb-3 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400"
                    >
                        Menu Pengelolaan
                    </h3>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
                        {quickActions.map(
                            ({ href, icon: Icon, label, desc, badge, tone }) => (
                                <Link
                                    key={href}
                                    href={href}
                                    className={`group flex items-center justify-between gap-3 ${CARD} p-4 transition-all duration-200 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-900/5 motion-safe:hover:-translate-y-1 dark:hover:border-blue-700 dark:hover:shadow-black/20 ${FOCUS_RING}`}
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <span
                                            className={`relative flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl transition-colors ${tone}`}
                                        >
                                            <Icon
                                                className="h-5 w-5"
                                                aria-hidden="true"
                                            />
                                            {badge > 0 && (
                                                <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-rose-500 px-1 text-[10px] font-bold text-white ring-2 ring-white dark:ring-slate-900">
                                                    {badge > 99 ? '99+' : badge}
                                                </span>
                                            )}
                                        </span>
                                        <div className="min-w-0">
                                            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                {label}
                                            </p>
                                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                {desc}
                                            </p>
                                        </div>
                                    </div>
                                    <FiArrowRight
                                        className="h-4 w-4 flex-shrink-0 text-slate-300 transition group-hover:translate-x-0.5 group-hover:text-blue-600 dark:text-slate-600"
                                        aria-hidden="true"
                                    />
                                </Link>
                            ),
                        )}
                    </div>
                </motion.section>

                {/* PRESENSI TERKINI HARI INI */}
                <motion.section
                    {...fade(0.45)}
                    className={`${CARD} overflow-hidden`}
                    aria-labelledby="judul-presensi"
                >
                    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:px-6 dark:border-slate-800">
                        <div>
                            <h3
                                id="judul-presensi"
                                className="flex items-center gap-2 text-base font-bold text-slate-900 dark:text-white"
                            >
                                Presensi Terkini Hari Ini
                                {presensiHariIni.length > 0 && (
                                    <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-600 tabular-nums dark:bg-slate-800 dark:text-slate-300">
                                        {presensiHariIni.length}
                                    </span>
                                )}
                            </h3>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                5 presensi guru terakhir yang masuk.
                            </p>
                        </div>
                        <Link
                            href="/admin/laporan"
                            className={`inline-flex flex-shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-blue-700 transition hover:border-blue-300 hover:bg-blue-50 dark:border-slate-700 dark:text-blue-300 dark:hover:border-blue-700 dark:hover:bg-blue-950/50 ${FOCUS_RING}`}
                        >
                            Lihat Laporan
                            <FiArrowRight
                                className="h-3.5 w-3.5"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>

                    {presensiHariIni.length === 0 ? (
                        <EmptyState icon={FiInbox}>
                            Belum ada presensi yang tercatat untuk hari ini.
                            Presensi guru akan muncul di sini setelah mereka
                            melakukan absensi.
                        </EmptyState>
                    ) : (
                        <>
                            {/* Tampilan kartu untuk layar kecil */}
                            <ul className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
                                {presensiHariIni.map((row) => (
                                    <li
                                        key={row.id}
                                        className="flex items-start gap-3 p-4 transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                    >
                                        <Avatar nama={row.nama} />
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
                                                        {row.nama}
                                                    </p>
                                                    <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                        {row.jabatan ??
                                                            'Guru'}
                                                    </p>
                                                </div>
                                                <StatusBadge
                                                    status={row.status}
                                                />
                                            </div>
                                            <p className="mt-0.5 font-mono text-[11px] text-slate-400 dark:text-slate-500">
                                                {row.nip}
                                            </p>
                                            <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                                                <span className="inline-flex items-center gap-1">
                                                    <FiClock
                                                        className="h-3 w-3 text-emerald-600 dark:text-emerald-400"
                                                        aria-hidden="true"
                                                    />
                                                    Masuk{' '}
                                                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                                                        {row.jam_masuk
                                                            ? `${row.jam_masuk} WIB`
                                                            : '-'}
                                                    </span>
                                                </span>
                                                <span className="inline-flex items-center gap-1">
                                                    Pulang{' '}
                                                    <span className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                                                        {row.jam_keluar
                                                            ? `${row.jam_keluar} WIB`
                                                            : '-'}
                                                    </span>
                                                </span>
                                            </div>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {/* Tabel untuk layar medium ke atas */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                                            <th
                                                scope="col"
                                                className="px-6 py-3"
                                            >
                                                Nama Guru
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                NIP
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Masuk
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Pulang
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-6 py-3"
                                            >
                                                Status
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {presensiHariIni.map((row) => (
                                            <tr
                                                key={row.id}
                                                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-6 py-3">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar
                                                            nama={row.nama}
                                                        />
                                                        <div className="min-w-0">
                                                            <p className="truncate font-semibold text-slate-900 dark:text-white">
                                                                {row.nama}
                                                            </p>
                                                            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                                                                {row.jabatan ??
                                                                    'Guru'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs text-slate-500 dark:text-slate-400">
                                                    {row.nip}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                    {row.jam_masuk
                                                        ? `${row.jam_masuk} WIB`
                                                        : '-'}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                    {row.jam_keluar
                                                        ? `${row.jam_keluar} WIB`
                                                        : '-'}
                                                </td>
                                                <td className="px-6 py-3">
                                                    <StatusBadge
                                                        status={row.status}
                                                    />
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </motion.section>
            </motion.div>
        </AdminLayout>
    );
}
