import React, { useMemo, useState } from "react";
import { Head, router } from "@inertiajs/react";
import { motion, useReducedMotion } from "framer-motion";
import GuruLayout from "@/components/guru-layout";
import { ListSkeleton, TableSkeleton } from "@/components/data-skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";
import {
    FiCalendar,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiFileText,
    FiRefreshCw,
    FiThermometer,
    FiXCircle,
} from "react-icons/fi";

const STATUS = {
    Hadir: {
        label: "Hadir",
        card: "border-emerald-200 dark:border-emerald-900",
        iconBg: "bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300",
        value: "text-emerald-700 dark:text-emerald-400",
        badge: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900",
        dot: "bg-emerald-500",
        bar: "border-l-emerald-500",
        segment: "bg-emerald-500",
    },
    Izin: {
        label: "Izin",
        card: "border-blue-200 dark:border-blue-900",
        iconBg: "bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300",
        value: "text-blue-700 dark:text-blue-300",
        badge: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950 dark:text-blue-300 dark:border-blue-900",
        dot: "bg-blue-500",
        bar: "border-l-blue-500",
        segment: "bg-blue-500",
    },
    Sakit: {
        label: "Sakit",
        card: "border-yellow-200 dark:border-yellow-900",
        iconBg: "bg-yellow-50 dark:bg-yellow-950/60 text-yellow-700 dark:text-yellow-300",
        value: "text-yellow-700 dark:text-yellow-300",
        badge: "bg-yellow-50 text-yellow-800 border-yellow-300 dark:bg-yellow-950/50 dark:text-yellow-300 dark:border-yellow-900",
        dot: "bg-yellow-400",
        bar: "border-l-yellow-400",
        segment: "bg-yellow-400",
    },
    Alpa: {
        label: "Alpa",
        card: "border-rose-200 dark:border-rose-900",
        iconBg: "bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300",
        value: "text-rose-700 dark:text-rose-400",
        badge: "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900",
        dot: "bg-rose-500",
        bar: "border-l-rose-500",
        segment: "bg-rose-500",
    },
};

// Status di luar daftar di atas (misal "Terlambat") tidak lagi ditampilkan
// sebagai "Hadir"; tampil netral dengan teks aslinya.
const NETRAL = {
    card: "border-slate-200 dark:border-slate-800",
    iconBg: "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
    value: "text-slate-700 dark:text-slate-300",
    badge: "bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700",
    dot: "bg-slate-400",
    bar: "border-l-slate-300",
    segment: "bg-slate-400",
};

const statusStyle = (status) =>
    STATUS[status] ?? { ...NETRAL, label: status || "Tidak diketahui" };

const FILTER_STATUS = ["Semua", "Hadir", "Izin", "Sakit", "Alpa"];

const fmtTanggal = (nilai) => {
    if (!nilai) return "-";
    const d = new Date(`${nilai}`.substring(0, 10) + "T00:00:00");
    if (Number.isNaN(d.getTime())) return nilai;
    return d.toLocaleDateString("id-ID", {
        weekday: "short",
        day: "numeric",
        month: "short",
        year: "numeric",
    });
};

// Tampilkan jam sebagai HH:mm (detik dibuang), contoh "07:15 WIB".
const fmtJam = (nilai) => {
    if (!nilai) return null;
    const [jam = "", menit = ""] = String(nilai).split(":");
    if (!jam || !menit) return String(nilai);
    return `${jam.padStart(2, "0")}:${menit.slice(0, 2).padStart(2, "0")} WIB`;
};

const kunciTanggal = (item) =>
    String(item.tgl_absen ?? item.tanggal ?? "").substring(0, 10);

const kunciHariIni = () => {
    const d = new Date();
    const dua = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${dua(d.getMonth() + 1)}-${dua(d.getDate())}`;
};

const BULAN = [
    "Januari",
    "Februari",
    "Maret",
    "April",
    "Mei",
    "Juni",
    "Juli",
    "Agustus",
    "September",
    "Oktober",
    "November",
    "Desember",
];

const TAHUN = ["2025", "2026", "2027", "2028", "2029", "2030"];

function StatusBadge({ status, withDot = true }) {
    const s = statusStyle(status);
    return (
        <Badge
            variant="outline"
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${s.badge}`}
        >
            {withDot && (
                <span
                    className={`h-1.5 w-1.5 rounded-full ${s.dot}`}
                    aria-hidden="true"
                />
            )}
            {s.label}
        </Badge>
    );
}

function HariIniTag() {
    return (
        <span className="ml-2 rounded bg-blue-700 px-1.5 py-0.5 align-middle text-[9px] font-bold uppercase tracking-wide text-white">
            Hari ini
        </span>
    );
}

export default function RiwayatPresensi({
    riwayat = [],
    statistik = { hadir: 0, izin: 0, sakit: 0, alpa: 0 },
    filter = {},
}) {
    const shouldReduceMotion = useReducedMotion();
    const [statusFilter, setStatusFilter] = useState("Semua");
    const [loading, setLoading] = useState(false);

    const containerVariants = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 12 },
        show: {
            opacity: 1,
            y: 0,
            transition: {
                type: shouldReduceMotion ? "tween" : "spring",
                stiffness: 140,
                damping: 22,
                duration: shouldReduceMotion ? 0.15 : undefined,
                staggerChildren: shouldReduceMotion ? 0 : 0.06,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 8 },
        show: {
            opacity: 1,
            y: 0,
            transition: {
                type: shouldReduceMotion ? "tween" : "spring",
                stiffness: 160,
                damping: 24,
                duration: shouldReduceMotion ? 0.15 : undefined,
            },
        },
    };

    // ---- Periode aktif ----
    const sekarang = new Date();
    const bulanIni = sekarang.getMonth() + 1;
    const tahunIni = sekarang.getFullYear();
    const bulanAktif = Number(filter?.bulan ?? bulanIni);
    const tahunAktif = Number(filter?.tahun ?? tahunIni);
    const periodeLabel = `${BULAN[bulanAktif - 1] ?? "-"} ${tahunAktif}`;
    const periodeSekarang = bulanAktif === bulanIni && tahunAktif === tahunIni;
    const bisaMundur = tahunAktif > Number(TAHUN[0]) || bulanAktif > 1;
    const bisaMaju = tahunAktif * 12 + bulanAktif < tahunIni * 12 + bulanIni;

    // ---- Navigasi (logika request sama seperti sebelumnya) ----
    const kirimFilter = (data) => {
        setStatusFilter("Semua");
        router.get("/kalender", data, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    const updateFilter = (patch) => kirimFilter({ ...filter, ...patch });
    const resetFilter = () => kirimFilter({});

    const geserBulan = (arah) => {
        let bulan = bulanAktif + arah;
        let tahun = tahunAktif;
        if (bulan < 1) {
            bulan = 12;
            tahun -= 1;
        } else if (bulan > 12) {
            bulan = 1;
            tahun += 1;
        }
        updateFilter({ bulan: String(bulan), tahun: String(tahun) });
    };

    // ---- Statistik turunan ----
    const total =
        (statistik?.hadir ?? 0) +
        (statistik?.izin ?? 0) +
        (statistik?.sakit ?? 0) +
        (statistik?.alpa ?? 0);
    const persen = (n) => (total > 0 ? Math.round((n / total) * 100) : 0);
    const persenHadir = persen(statistik?.hadir ?? 0);

    const kartu = [
        { key: "hadir", status: "Hadir", Icon: FiCheckCircle },
        { key: "izin", status: "Izin", Icon: FiFileText },
        { key: "sakit", status: "Sakit", Icon: FiThermometer },
        { key: "alpa", status: "Alpa", Icon: FiXCircle },
    ];

    // ---- Daftar yang ditampilkan ----
    const hitungStatus = useMemo(
        () =>
            riwayat.reduce((acc, item) => {
                acc[item.status] = (acc[item.status] ?? 0) + 1;
                return acc;
            }, {}),
        [riwayat]
    );

    const tampil = useMemo(
        () =>
            statusFilter === "Semua"
                ? riwayat
                : riwayat.filter((item) => item.status === statusFilter),
        [riwayat, statusFilter]
    );

    const hariIni = kunciHariIni();

    return (
        <GuruLayout title="Riwayat Presensi">
            <Head title="Riwayat Presensi - Portal SIPRES Guru" />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="mx-auto max-w-6xl space-y-4 pb-6"
            >
                {/* HEADER + TINGKAT KEHADIRAN */}
                <motion.header
                    variants={itemVariants}
                    className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-800 to-indigo-900 px-5 py-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                    <div>
                        <h1 className="text-xl font-black tracking-tight sm:text-2xl">
                            Riwayat Presensi
                        </h1>
                        <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                            Rekap kehadiran, izin, sakit, dan alpa Anda pada{" "}
                            <span className="font-semibold text-white">
                                {periodeLabel}
                            </span>
                            .
                        </p>
                    </div>

                    <div className="w-full rounded-xl bg-white/10 p-3.5 backdrop-blur-sm sm:w-60">
                        <div className="flex items-baseline justify-between">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
                                Tingkat Kehadiran
                            </p>
                            <p className="text-2xl font-black tabular-nums">
                                {persenHadir}%
                            </p>
                        </div>
                        <div
                            role="progressbar"
                            aria-label="Tingkat kehadiran"
                            aria-valuenow={persenHadir}
                            aria-valuemin={0}
                            aria-valuemax={100}
                            className="mt-2 h-2 overflow-hidden rounded-full bg-white/20"
                        >
                            <div
                                className="h-full rounded-full bg-emerald-400 transition-all duration-500"
                                style={{ width: `${persenHadir}%` }}
                            />
                        </div>
                        <p className="mt-1.5 text-[11px] text-blue-100">
                            {statistik?.hadir ?? 0} hadir dari {total} hari tercatat
                        </p>
                    </div>
                </motion.header>

                {/* STATISTIK 4 KARTU */}
                <section
                    aria-label="Ringkasan statistik presensi"
                    className="grid grid-cols-2 gap-3 lg:grid-cols-4"
                >
                    {kartu.map(({ key, status, Icon }) => {
                        const s = STATUS[status];
                        const jumlah = statistik?.[key] ?? 0;

                        return (
                            <motion.div
                                key={key}
                                variants={itemVariants}
                                className={`flex items-center gap-3.5 rounded-2xl border bg-white p-4 shadow-sm dark:bg-slate-900 ${s.card}`}
                            >
                                <div
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${s.iconBg}`}
                                >
                                    <Icon aria-hidden="true" className="h-5 w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        {s.label}
                                    </p>
                                    <p
                                        className={`mt-0.5 text-xl font-black tabular-nums ${s.value}`}
                                    >
                                        {jumlah}{" "}
                                        <span className="text-xs font-medium text-slate-400 dark:text-slate-500">
                                            Hari
                                        </span>
                                    </p>
                                    <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                        {persen(jumlah)}% dari total
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </section>

                {/* FILTER PERIODE */}
                <motion.div variants={itemVariants}>
                    <Card className="rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <CardContent className="p-4 sm:p-5">
                            <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => geserBulan(-1)}
                                    disabled={!bisaMundur || loading}
                                    aria-label="Bulan sebelumnya"
                                    className="hidden h-10 w-10 shrink-0 rounded-xl sm:inline-flex"
                                >
                                    <FiChevronLeft className="h-4 w-4" aria-hidden="true" />
                                </Button>

                                <div className="flex-1">
                                    <label
                                        htmlFor="filter-bulan"
                                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                                    >
                                        Bulan
                                    </label>
                                    <Select
                                        value={String(bulanAktif)}
                                        onValueChange={(val) =>
                                            updateFilter({ bulan: val })
                                        }
                                        disabled={loading}
                                    >
                                        <SelectTrigger
                                            id="filter-bulan"
                                            aria-label="Filter bulan"
                                            className="h-10 w-full rounded-xl"
                                        >
                                            <SelectValue placeholder="Pilih bulan" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {BULAN.map((nama, i) => (
                                                <SelectItem
                                                    key={nama}
                                                    value={String(i + 1)}
                                                >
                                                    {nama}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <div className="flex-1">
                                    <label
                                        htmlFor="filter-tahun"
                                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-400"
                                    >
                                        Tahun
                                    </label>
                                    <Select
                                        value={String(tahunAktif)}
                                        onValueChange={(val) =>
                                            updateFilter({ tahun: val })
                                        }
                                        disabled={loading}
                                    >
                                        <SelectTrigger
                                            id="filter-tahun"
                                            aria-label="Filter tahun"
                                            className="h-10 w-full rounded-xl"
                                        >
                                            <SelectValue placeholder="Pilih tahun" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {TAHUN.map((t) => (
                                                <SelectItem key={t} value={t}>
                                                    {t}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    size="icon"
                                    onClick={() => geserBulan(1)}
                                    disabled={!bisaMaju || loading}
                                    aria-label="Bulan berikutnya"
                                    className="hidden h-10 w-10 shrink-0 rounded-xl sm:inline-flex"
                                >
                                    <FiChevronRight className="h-4 w-4" aria-hidden="true" />
                                </Button>

                                {/* Tombol geser bulan versi mobile */}
                                <div className="flex gap-2 sm:hidden">
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => geserBulan(-1)}
                                        disabled={!bisaMundur || loading}
                                        className="h-10 flex-1 rounded-xl text-sm font-semibold"
                                    >
                                        <FiChevronLeft className="mr-1 h-4 w-4" aria-hidden="true" />
                                        Sebelumnya
                                    </Button>
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => geserBulan(1)}
                                        disabled={!bisaMaju || loading}
                                        className="h-10 flex-1 rounded-xl text-sm font-semibold"
                                    >
                                        Berikutnya
                                        <FiChevronRight className="ml-1 h-4 w-4" aria-hidden="true" />
                                    </Button>
                                </div>

                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilter}
                                    disabled={periodeSekarang || loading}
                                    className="h-10 rounded-xl px-4 text-sm font-bold"
                                >
                                    <FiRefreshCw
                                        className={`mr-1.5 h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                                        aria-hidden="true"
                                    />
                                    Bulan Ini
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </motion.div>

                {/* DAFTAR RIWAYAT */}
                <motion.div variants={itemVariants}>
                    <Card className="overflow-hidden rounded-2xl border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
                        <CardHeader className="space-y-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-white sm:text-sm">
                                    Daftar Presensi Harian
                                </h2>
                                <p
                                    className="text-xs text-slate-500 dark:text-slate-400"
                                    aria-live="polite"
                                >
                                    Menampilkan {tampil.length} dari {riwayat.length} catatan
                                    {" · "}
                                    {periodeLabel}
                                </p>
                            </div>

                            {/* Filter status (di sisi klien, tanpa request baru) */}
                            <div
                                role="group"
                                aria-label="Filter berdasarkan status"
                                className="flex flex-wrap gap-2"
                            >
                                {FILTER_STATUS.map((nama) => {
                                    const jumlah =
                                        nama === "Semua"
                                            ? riwayat.length
                                            : hitungStatus[nama] ?? 0;
                                    const aktif = statusFilter === nama;

                                    return (
                                        <button
                                            key={nama}
                                            type="button"
                                            aria-pressed={aktif}
                                            onClick={() => setStatusFilter(nama)}
                                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 ${
                                                aktif
                                                    ? "border-blue-800 bg-blue-800 text-white"
                                                    : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                                            }`}
                                        >
                                            {nama !== "Semua" && (
                                                <span
                                                    aria-hidden="true"
                                                    className={`h-1.5 w-1.5 rounded-full ${STATUS[nama].dot}`}
                                                />
                                            )}
                                            {nama}
                                            <span
                                                className={`tabular-nums ${aktif ? "text-blue-100" : "text-slate-400"}`}
                                            >
                                                {jumlah}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>
                        </CardHeader>

                        <CardContent aria-busy={loading} className="p-0">
                            {loading ? (
                                <>
                                    <div className="hidden md:block">
                                        <TableSkeleton rows={5} cols={5} />
                                    </div>
                                    <div className="md:hidden">
                                        <ListSkeleton items={3} />
                                    </div>
                                </>
                            ) : tampil.length === 0 ? (
                                <div className="px-6 py-10 text-center">
                                    <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                        <FiCalendar className="h-5 w-5" aria-hidden="true" />
                                    </div>
                                    {riwayat.length === 0 ? (
                                        <>
                                            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                Belum ada data presensi pada {periodeLabel}.
                                            </p>
                                            <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                                                Coba ganti bulan atau tahun untuk menampilkan data.
                                            </p>
                                            {!periodeSekarang && (
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    onClick={resetFilter}
                                                    className="mt-4 h-9 rounded-xl px-4 text-xs font-bold"
                                                >
                                                    Kembali ke bulan ini
                                                </Button>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            <p className="text-sm font-semibold text-slate-600 dark:text-slate-300">
                                                Tidak ada catatan berstatus {statusFilter} pada{" "}
                                                {periodeLabel}.
                                            </p>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                onClick={() => setStatusFilter("Semua")}
                                                className="mt-4 h-9 rounded-xl px-4 text-xs font-bold"
                                            >
                                                Tampilkan semua status
                                            </Button>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <>
                                    {/* DESKTOP: tabel dengan header menempel */}
                                    <div className="hidden max-h-[60vh] w-full overflow-auto md:block">
                                        <table className="w-full border-collapse text-left">
                                            <caption className="sr-only">
                                                Daftar presensi harian {periodeLabel}
                                            </caption>
                                            <thead>
                                                <tr className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                                    <th scope="col" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800">
                                                        Tanggal
                                                    </th>
                                                    <th scope="col" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800">
                                                        Jam Masuk
                                                    </th>
                                                    <th scope="col" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800">
                                                        Jam Pulang
                                                    </th>
                                                    <th scope="col" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800">
                                                        Status
                                                    </th>
                                                    <th scope="col" className="sticky top-0 z-10 border-b border-slate-200 bg-slate-50 px-4 py-3 dark:border-slate-800 dark:bg-slate-800">
                                                        Keterangan
                                                    </th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                                {tampil.map((item) => {
                                                    const s = statusStyle(item.status);
                                                    const jamMasuk = fmtJam(item.jam_masuk);
                                                    const jamKeluar = fmtJam(
                                                        item.jam_keluar ?? item.jam_pulang
                                                    );
                                                    const adalahHariIni =
                                                        kunciTanggal(item) === hariIni;

                                                    return (
                                                        <tr
                                                            key={item.id}
                                                            className={`transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40 ${
                                                                adalahHariIni
                                                                    ? "bg-blue-50/50 dark:bg-blue-950/20"
                                                                    : ""
                                                            }`}
                                                        >
                                                            <td
                                                                className={`border-l-4 px-4 py-3 text-xs font-semibold text-slate-800 dark:text-slate-200 ${s.bar}`}
                                                            >
                                                                {fmtTanggal(item.tgl_absen ?? item.tanggal)}
                                                                {adalahHariIni && <HariIniTag />}
                                                            </td>
                                                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                                                                {jamMasuk ?? (
                                                                    <span className="text-slate-400">—</span>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3 font-mono text-xs tabular-nums text-slate-600 dark:text-slate-400">
                                                                {jamKeluar ?? (
                                                                    <span className="text-slate-400">—</span>
                                                                )}
                                                            </td>
                                                            <td className="px-4 py-3">
                                                                <StatusBadge status={item.status} />
                                                            </td>
                                                            <td
                                                                className="max-w-[220px] truncate px-4 py-3 text-xs text-slate-500 dark:text-slate-400"
                                                                title={item.keterangan || undefined}
                                                            >
                                                                {item.keterangan || (
                                                                    <span className="text-slate-400">—</span>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    );
                                                })}
                                            </tbody>
                                        </table>
                                    </div>

                                    {/* MOBILE: kartu */}
                                    <ul className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                                        {tampil.map((item) => {
                                            const s = statusStyle(item.status);
                                            const adalahHariIni = kunciTanggal(item) === hariIni;

                                            return (
                                                <li
                                                    key={item.id}
                                                    className={`space-y-2.5 border-l-4 p-4 ${s.bar} ${
                                                        adalahHariIni
                                                            ? "bg-blue-50/50 dark:bg-blue-950/20"
                                                            : ""
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2">
                                                        <p className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                                            {fmtTanggal(item.tgl_absen ?? item.tanggal)}
                                                            {adalahHariIni && <HariIniTag />}
                                                        </p>
                                                        <StatusBadge status={item.status} />
                                                    </div>

                                                    <div className="grid grid-cols-2 gap-2">
                                                        <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                                                Masuk
                                                            </p>
                                                            <p className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                                                                {fmtJam(item.jam_masuk) ?? "—"}
                                                            </p>
                                                        </div>
                                                        <div className="rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                                                            <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                                                                Pulang
                                                            </p>
                                                            <p className="font-mono text-xs font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                                                                {fmtJam(item.jam_keluar ?? item.jam_pulang) ?? "—"}
                                                            </p>
                                                        </div>
                                                    </div>

                                                    {item.keterangan && (
                                                        <p className="line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                                                            {item.keterangan}
                                                        </p>
                                                    )}
                                                </li>
                                            );
                                        })}
                                    </ul>
                                </>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>
            </motion.div>
        </GuruLayout>
    );
}