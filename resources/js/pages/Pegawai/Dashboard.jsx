import React, { useEffect, useState } from "react";
import { Head, Link, usePage } from "@inertiajs/react";
import { motion, useReducedMotion } from "framer-motion";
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
    FiShield,
    FiAward,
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

const EASE_OUT = [0.16, 1, 0.3, 1];

function sapaanGuru(nama) {
    return nama || "Guru";
}

// Helper untuk mengecek status sesi jadwal berdasarkan waktu sekarang
function getSesiStatus(jamMulai, jamSelesai, waktuSekarang) {
    if (!waktuSekarang || !jamMulai || !jamSelesai) return "upcoming";
    
    const [hMulai, mMulai] = jamMulai.split(":").map(Number);
    const [hSelesai, mSelesai] = jamSelesai.split(":").map(Number);

    const nowMinutes = waktuSekarang.getHours() * 60 + waktuSekarang.getMinutes();
    const mulaiMinutes = hMulai * 60 + mMulai;
    const selesaiMinutes = hSelesai * 60 + mSelesai;

    if (nowMinutes < mulaiMinutes) return "upcoming";
    if (nowMinutes >= mulaiMinutes && nowMinutes <= selesaiMinutes) return "ongoing";
    return "completed";
}

export default function Dashboard({
    statusAbsen = { masuk: null, pulang: null },
    jadwalHariIni = [],
    jamAcuanMasuk = null,
}) {
    const { auth } = usePage().props;
    const shouldReduceMotion = useReducedMotion();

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
            color: "text-blue-600 bg-blue-50 dark:bg-blue-950/60 dark:text-blue-400",
        },
        {
            href: "/kalender",
            icon: FiCalendar,
            label: "Riwayat Presensi",
            desc: "Rekap kehadiran bulanan.",
            color: "text-indigo-600 bg-indigo-50 dark:bg-indigo-950/60 dark:text-indigo-400",
        },
        {
            href: "/izin",
            icon: FiFileText,
            label: "Pengajuan Izin",
            desc: "Kirim permohonan izin/sakit.",
            color: "text-amber-600 bg-amber-50 dark:bg-amber-950/60 dark:text-amber-400",
        },
        {
            href: "/profil",
            icon: FiUser,
            label: "Profil Saya",
            desc: "Kelola akun & kata sandi.",
            color: "text-emerald-600 bg-emerald-50 dark:bg-emerald-950/60 dark:text-emerald-400",
        },
    ];

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.08,
                delayChildren: shouldReduceMotion ? 0 : 0.05,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 16 },
        show: {
            opacity: 1,
            y: 0,
            transition: {
                duration: shouldReduceMotion ? 0 : 0.4,
                ease: EASE_OUT,
            },
        },
    };

    return (
        <GuruLayout title="Dashboard Guru">
            <Head title="Dashboard Guru - Portal SIPRES Guru" />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="space-y-6"
            >
                {/* Hero Banner Elegan */}
                <motion.div
                    variants={itemVariants}
                    className="relative overflow-hidden rounded-3xl bg-linear-to-r from-blue-950 via-blue-900 to-indigo-900 p-6 text-white shadow-xl xl:p-8"
                >
                    {/* Dekorasi Cahaya */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-indigo-500/20 blur-3xl"
                    />

                    <div className="relative z-10 flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                        <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <Badge className="border-blue-400/30 bg-blue-500/20 px-3 py-1 text-xs font-semibold text-blue-200 backdrop-blur-md">
                                    <FiAward className="mr-1.5 h-3.5 w-3.5 text-blue-300" />
                                    {user.jabatan || "Guru Pengajar"}
                                </Badge>
                                {user.nip && user.nip !== "-" && (
                                    <Badge className="border-white/10 bg-white/10 px-3 py-1 text-xs font-mono text-white/90 backdrop-blur-md">
                                        NIP. {user.nip}
                                    </Badge>
                                )}
                            </div>
                            <h1 className="text-2xl font-black tracking-tight text-white sm:text-3xl xl:text-4xl">
                                Selamat Datang, {sapaan}! 
                            </h1>
                            <p className="max-w-xl text-xs font-medium text-blue-100/95 sm:text-sm leading-relaxed">
                                Portal Manajemen Kehadiran Terpadu (SIPRES) siap mendukung produktivitas dan kedisiplinan mengajar Anda hari ini.
                            </p>
                            
                        </div>

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                            <div className="rounded-2xl border border-white/15 bg-white/10 p-3.5 backdrop-blur-md text-center sm:text-left">
                                <p className="text-[10px] font-bold uppercase tracking-wider text-blue-200">
                                    Tanggal Hari Ini
                                </p>
                                <p className="mt-0.5 text-xs font-bold text-white sm:text-sm">
                                    {formatTanggal}
                                </p>
                            </div>

                            {!sudahSelesai && (
                                <Button
                                    asChild
                                    className="h-12 rounded-2xl bg-white px-6 text-sm font-bold text-blue-950 shadow-lg transition-all hover:bg-blue-50 hover:scale-[1.02]"
                                >
                                    <Link href={`/absensi?tipe=${belumMasuk ? "masuk" : "pulang"}`}>
                                        <FiCamera className="mr-2 h-4 w-4 text-blue-800" />
                                        <span>{belumMasuk ? "Presensi Masuk" : "Presensi Pulang"}</span>
                                    </Link>
                                </Button>
                            )}
                        </div>
                    </div>
                </motion.div>

                {/* 3 Kartu Ringkasan Utama */}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    {/* Waktu Sekarang */}
                    <motion.div variants={itemVariants}>
                        <Card className="h-full rounded-2xl border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                            <CardContent className="flex items-center gap-4 p-5">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                    <FiClock className="h-6 w-6" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Waktu Sekarang (WIB)
                                    </p>
                                    <p className="mt-0.5 text-2xl font-black tabular-nums tracking-tight text-slate-900 dark:text-white">
                                        {formatJam}
                                    </p>
                                </div>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* Acuan Jam Masuk */}
                    <motion.div variants={itemVariants}>
                        <Card className="h-full rounded-2xl border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                            <CardContent className="flex items-center gap-4 p-5">
                                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                                    <FiCalendar className="h-6 w-6" aria-hidden="true" />
                                </span>
                                <div className="min-w-0">
                                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                        Acuan Masuk Hari Ini
                                    </p>
                                    <p className="mt-0.5 text-2xl font-black tabular-nums tracking-tight text-slate-900 dark:text-white">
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
                    </motion.div>

                    {/* Status Presensi */}
                    <motion.div variants={itemVariants}>
                        <Card className="h-full rounded-2xl border-slate-200/80 bg-white shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                            <CardContent className="flex items-center justify-between gap-3 p-5">
                                <div className="flex min-w-0 items-center gap-4">
                                    <span
                                        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${
                                            belumMasuk
                                                ? "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                                                : sudahMasuk
                                                ? "bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
                                                : "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400"
                                        }`}
                                    >
                                        {belumMasuk ? (
                                            <FiAlertCircle className="h-6 w-6" aria-hidden="true" />
                                        ) : (
                                            <FiCheckCircle className="h-6 w-6" aria-hidden="true" />
                                        )}
                                    </span>
                                    <div className="min-w-0 space-y-1">
                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                            Status Kehadiran
                                        </p>
                                        <Badge variant="outline" className={`font-bold px-2.5 py-0.5 ${statusBadgeClass}`}>
                                            {statusTeks}
                                        </Badge>
                                    </div>
                                </div>

                                {adaMasuk && (
                                    <div className="shrink-0 text-right font-mono text-[11px] text-slate-600 dark:text-slate-300 space-y-0.5">
                                        <p>Masuk: <strong className="text-slate-900 dark:text-white">{waktuMasuk}</strong></p>
                                        {adaPulang && (
                                            <p>Pulang: <strong className="text-slate-900 dark:text-white">{waktuPulang}</strong></p>
                                        )}
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>

                {/* Jadwal Mengajar Hari Ini */}
                <motion.div variants={itemVariants}>
                    <Card className="rounded-2xl border-slate-200/80 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                        <CardHeader className="flex flex-row items-center justify-between gap-2 p-5 pb-4">
                            <div className="flex items-center gap-3">
                                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-800 dark:bg-blue-950/60 dark:text-blue-300">
                                    <FiBookOpen className="h-5 w-5" aria-hidden="true" />
                                </span>
                                <div>
                                    <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                                        Jadwal Mengajar Hari Ini
                                    </CardTitle>
                                    <CardDescription className="text-xs">
                                        Daftar sesi KBM dan status real-time kehadiran kelas Anda.
                                    </CardDescription>
                                </div>
                            </div>
                            <Badge variant="secondary" className="px-3 py-1 text-xs font-bold">
                                {jadwalHariIni.length} Sesi
                            </Badge>
                        </CardHeader>

                        <Separator />

                        <CardContent className="p-5">
                            {jadwalHariIni.length > 0 ? (
                                <ScrollArea className={jadwalHariIni.length > 5 ? "h-80 pr-3" : ""}>
                                    <div className="space-y-3">
                                        {jadwalHariIni.map((jadwal, i) => {
                                            const statusSesi = waktu ? getSesiStatus(jadwal.jam_mulai, jadwal.jam_selesai, waktu) : "upcoming";
                                            
                                            return (
                                                <div
                                                    key={i}
                                                    className={`flex items-center justify-between gap-4 rounded-2xl border p-4 transition-all duration-200 ${
                                                        statusSesi === "ongoing"
                                                            ? "border-blue-300 bg-blue-50/60 shadow-xs dark:border-blue-800 dark:bg-blue-950/40"
                                                            : statusSesi === "completed"
                                                            ? "border-slate-200 bg-slate-50/50 opacity-80 dark:border-slate-800 dark:bg-slate-800/20"
                                                            : "border-slate-200/80 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-800/40"
                                                    }`}
                                                >
                                                    <div className="flex min-w-0 items-center gap-4">
                                                        <div className={`h-10 w-1.5 shrink-0 rounded-full ${
                                                            statusSesi === "ongoing"
                                                                ? "bg-blue-600 animate-pulse"
                                                                : statusSesi === "completed"
                                                                ? "bg-emerald-500"
                                                                : "bg-slate-300 dark:bg-slate-700"
                                                        }`} />
                                                        <div className="min-w-0 space-y-1">
                                                            <div className="flex items-center gap-2">
                                                                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                                    {jadwal.mata_pelajaran}
                                                                </p>
                                                                {statusSesi === "ongoing" && (
                                                                    <Badge className="bg-blue-600 text-white text-[10px] font-semibold animate-pulse px-2 py-0">
                                                                        Sedang Berlangsung
                                                                    </Badge>
                                                                )}
                                                                {statusSesi === "completed" && (
                                                                    <Badge variant="outline" className="text-emerald-700 border-emerald-300 bg-emerald-50 text-[10px] font-semibold px-2 py-0 dark:bg-emerald-950/60 dark:text-emerald-300">
                                                                        Selesai
                                                                    </Badge>
                                                                )}
                                                                {statusSesi === "upcoming" && (
                                                                    <Badge variant="outline" className="text-slate-600 border-slate-200 bg-slate-100 text-[10px] font-semibold px-2 py-0 dark:bg-slate-800 dark:text-slate-400">
                                                                        Akan Datang
                                                                    </Badge>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center gap-2">
                                                                <Badge
                                                                    variant="secondary"
                                                                    className="px-2 py-0 text-[11px] font-semibold"
                                                                >
                                                                    Kelas {jadwal.kelas}
                                                                </Badge>
                                                                {jadwal.ruangan && (
                                                                    <span className="text-[11px] text-slate-500">
                                                                        • Ruang {jadwal.ruangan}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="shrink-0 text-right font-mono">
                                                        <p className="text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                                                            {jadwal.jam_mulai} WIB
                                                        </p>
                                                        <p className="text-xs tabular-nums text-slate-400">
                                                            s.d. {jadwal.jam_selesai}
                                                        </p>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </ScrollArea>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-10 text-center">
                                    <span className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                        <FiCalendar className="h-6 w-6" aria-hidden="true" />
                                    </span>
                                    <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                                        Tidak ada jadwal mengajar hari ini
                                    </p>
                                    <p className="mt-1 text-xs text-slate-400 max-w-sm">
                                        Selamat beristirahat atau persiapkan materi pembelajaran berikutnya dengan baik.
                                    </p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </motion.div>

                {/* Akses Cepat */}
                <motion.div variants={itemVariants}>
                    <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-400">
                        Akses Cepat Layanan
                    </h3>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                        {quickActions.map((item) => (
                            <Link key={item.href} href={item.href} className="group block">
                                <Card className="h-full rounded-2xl border-slate-200/80 bg-white shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-blue-400 hover:shadow-md dark:border-slate-800 dark:bg-slate-900">
                                    <CardContent className="flex items-center justify-between gap-4 p-5">
                                        <div className="flex min-w-0 items-center gap-4">
                                            <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl transition-transform duration-300 group-hover:scale-110 ${item.color}`}>
                                                <item.icon className="h-5 w-5" aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                                                    {item.label}
                                                </p>
                                                <p className="truncate text-xs text-slate-400">
                                                    {item.desc}
                                                </p>
                                            </div>
                                        </div>
                                        <FiArrowRight className="h-5 w-5 shrink-0 text-slate-300 transition-transform duration-300 group-hover:translate-x-1 group-hover:text-blue-600" />
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                </motion.div>
            </motion.div>
        </GuruLayout>
    );
}
