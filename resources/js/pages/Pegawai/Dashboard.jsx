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
