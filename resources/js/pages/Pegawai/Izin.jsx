import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { motion, useReducedMotion } from 'framer-motion';
import {
    FiAlertTriangle,
    FiCalendar,
    FiCheckCircle,
    FiClock,
    FiEye,
    FiFileText,
    FiInbox,
    FiLoader,
    FiPaperclip,
    FiSend,
    FiThermometer,
    FiUploadCloud,
    FiX,
    FiXCircle,
} from 'react-icons/fi';
import GuruLayout from '@/components/guru-layout';
import { ListSkeleton } from '@/components/data-skeleton';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { useConfirm } from '@/components/confirm-provider';
import { toastError, toastSuccess } from '@/lib/swal';

const STATUS = {
    Menunggu:
        'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    Disetujui:
        'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900',
    Ditolak:
        'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900',
};

const STATUS_ICON = {
    Menunggu: FiClock,
    Disetujui: FiCheckCircle,
    Ditolak: FiXCircle,
};

// Aksen visual per status (garis kiri kartu riwayat + titik filter)
const STATUS_META = {
    Menunggu: {
        bar: 'border-l-slate-300 dark:border-l-slate-600',
        dot: 'bg-slate-400',
        iconBg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
    },
    Disetujui: {
        bar: 'border-l-emerald-500',
        dot: 'bg-emerald-500',
        iconBg: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300',
    },
    Ditolak: {
        bar: 'border-l-rose-500',
        dot: 'bg-rose-500',
        iconBg: 'bg-rose-50 text-rose-700 dark:bg-rose-950 dark:text-rose-300',
    },
};

const FILTER_STATUS = ['Semua', 'Menunggu', 'Disetujui', 'Ditolak'];

const fmtTanggal = (nilai) => {
    if (!nilai) return '-';
    const d = new Date(`${nilai}`.substring(0, 10) + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return nilai;
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

const hitungDurasi = (mulai, selesai) => {
    if (!mulai || !selesai) return 0;
    const a = new Date(`${mulai}T00:00:00`);
    const b = new Date(`${selesai}T00:00:00`);
    if (Number.isNaN(a.getTime()) || Number.isNaN(b.getTime())) return 0;
    return Math.max(1, Math.round((b - a) / 86400000) + 1);
};

const MAX_FILE = 2048; // KB
const ALLOWED_EXT = ['jpg', 'jpeg', 'png', 'pdf'];

const fmtUkuran = (bytes) => {
    if (bytes == null) return '';
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

export default function Izin({ riwayatIzin = [] }) {
    const { notifikasiIzin = [] } = usePage().props;
    const confirm = useConfirm();
    const shouldReduceMotion = useReducedMotion();
    const [namaFile, setNamaFile] = useState('');
    const [previewUrl, setPreviewUrl] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [statusFilter, setStatusFilter] = useState('Semua');
    const [memuat, setMemuat] = useState(false);
    const errorRef = useRef(null);
    const previewRef = useRef(null);

    const { data, setData, post, processing, errors, reset } = useForm({
        jenis_izin: 'Izin',
        tgl_mulai: '',
        tgl_selesai: '',
        alasan: '',
        dokumen: null,
    });

    const minDate = useMemo(() => {
        const now = new Date();
        return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
            now.getDate(),
        ).padStart(2, '0')}`;
    }, []);

    const durasi = hitungDurasi(data.tgl_mulai, data.tgl_selesai);
    const adaError = Object.keys(errors).length > 0;

    const statistik = useMemo(
        () => ({
            Menunggu: riwayatIzin.filter((i) => i.status === 'Menunggu').length,
            Disetujui: riwayatIzin.filter((i) => i.status === 'Disetujui').length,
            Ditolak: riwayatIzin.filter((i) => i.status === 'Ditolak').length,
        }),
        [riwayatIzin],
    );
    const jumlahMenunggu = statistik.Menunggu;
    const riwayatTampil =
        statusFilter === 'Semua'
            ? riwayatIzin
            : riwayatIzin.filter((i) => i.status === statusFilter);

    // Animasi halus, dinonaktifkan bila pengguna meminta reduced motion
    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: { staggerChildren: shouldReduceMotion ? 0 : 0.06 },
        },
    };
    const itemVariants = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 10 },
        show: {
            opacity: 1,
            y: 0,
            transition: { duration: shouldReduceMotion ? 0.15 : 0.3 },
        },
    };

    // Bersihkan object URL preview saat komponen dilepas
    useEffect(
        () => () => {
            if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        },
        [],
    );

    // Fokuskan ringkasan error saat validasi server gagal
    useEffect(() => {
        if (adaError) errorRef.current?.focus();
    }, [adaError]);

    // Toast sekali per keputusan (dedupe pakai sessionStorage)
    useEffect(() => {
        notifikasiIzin.forEach((n) => {
            const key = `izin-notif-${n.id}`;
            if (sessionStorage.getItem(key)) return;
            sessionStorage.setItem(key, '1');

            if (n.status === 'Disetujui') {
                toastSuccess(`Pengajuan ${n.jenis} disetujui`);
            } else {
                toastError(`Pengajuan ${n.jenis} ditolak${n.catatan ? ': ' + n.catatan : ''}`);
            }
        });
    }, [notifikasiIzin]);

    const pasangPreview = (url) => {
        if (previewRef.current) URL.revokeObjectURL(previewRef.current);
        previewRef.current = url;
        setPreviewUrl(url);
    };

    const prosesFile = (file) => {
        const ext = file.name.split('.').pop()?.toLowerCase();
        if (!ALLOWED_EXT.includes(ext)) {
            toastError('Format file harus JPG, PNG, atau PDF.');
            return false;
        }

        if (file.size > MAX_FILE * 1024) {
            toastError('Ukuran file maksimal 2 MB.');
            return false;
        }

        setNamaFile(`${file.name} (${fmtUkuran(file.size)})`);
        setData('dokumen', file);
        pasangPreview(file.type.startsWith('image/') ? URL.createObjectURL(file) : null);
        return true;
    };

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (!prosesFile(file)) e.target.value = '';
    };

    const handleDrop = (e) => {
        e.preventDefault();
        setIsDragging(false);
        const file = e.dataTransfer.files?.[0];
        if (file) prosesFile(file);
    };

    const hapusFile = () => {
        setNamaFile('');
        setData('dokumen', null);
        pasangPreview(null);
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        const ok = await confirm({
            title: 'Kirim pengajuan?',
            text: `Pengajuan ${data.jenis_izin} akan dikirim ke admin untuk divalidasi.`,
            confirmText: 'Kirim sekarang',
        });
        if (!ok) return;

        post('/izin', {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                setNamaFile('');
                pasangPreview(null);
            },
        });
    };

    const handleBatal = async (item) => {
        const ok = await confirm({
            title: 'Batalkan pengajuan?',
            text: 'Pengajuan yang dibatalkan tidak dapat dikembalikan.',
            confirmText: 'Ya, batalkan',
            danger: true,
        });
        if (!ok) return;

        router.delete(`/izin/${item.id}`, {
            preserveScroll: true,
            onStart: () => setMemuat(true),
            onFinish: () => setMemuat(false),
        });
    };

    const inputClass =
        'w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-sm font-medium py-2.5 px-3 text-slate-900 dark:text-slate-100 transition focus:border-blue-800 dark:focus:border-blue-400 focus:ring-2 focus:ring-blue-200 dark:focus:ring-blue-900 outline-none';
    const labelClass =
        'block text-[11px] font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider mb-1.5';

    return (
        <GuruLayout title="Pengajuan Izin">
            <Head title="Pengajuan Izin - Portal SIPRES Guru" />

            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="mx-auto max-w-6xl space-y-4 pb-6"
            >
                {/* HERO HEADER */}
                <motion.header
                    variants={itemVariants}
                    className="flex flex-col gap-4 rounded-2xl bg-gradient-to-r from-blue-950 via-blue-800 to-indigo-900 px-5 py-5 text-white shadow-sm sm:flex-row sm:items-center sm:justify-between"
                >
                    <div>
                        <h1 className="text-xl font-black tracking-tight sm:text-2xl">
                            Pengajuan Izin &amp; Sakit
                        </h1>
                        <p className="mt-1 text-xs text-blue-100 sm:text-sm">
                            Kirim permohonan izin/sakit beserta bukti, lalu pantau keputusan admin di sini.
                        </p>
                    </div>
                    <div className="w-full rounded-xl bg-white/10 p-3.5 backdrop-blur-sm sm:w-56">
                        <div className="flex items-center justify-between gap-2">
                            <p className="text-[11px] font-bold uppercase tracking-wider text-blue-100">
                                Menunggu validasi
                            </p>
                            <FiClock className="h-4 w-4 text-blue-100" aria-hidden="true" />
                        </div>
                        <p className="mt-1 text-2xl font-black tabular-nums" aria-live="polite">
                            {jumlahMenunggu}
                            <span className="ml-1 text-xs font-medium text-blue-100">pengajuan</span>
                        </p>
                        <p className="mt-0.5 text-[11px] text-blue-100">
                            {riwayatIzin.length} total pengajuan terakhir
                        </p>
                    </div>
                </motion.header>

                {/* RINGKASAN STATUS */}
                <section
                    aria-label="Ringkasan status pengajuan"
                    className="grid grid-cols-3 gap-2 sm:gap-3"
                >
                    {['Menunggu', 'Disetujui', 'Ditolak'].map((status) => {
                        const Icon = STATUS_ICON[status];
                        const meta = STATUS_META[status];
                        return (
                            <motion.div
                                key={status}
                                variants={itemVariants}
                                className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white p-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:gap-3.5 sm:p-4"
                            >
                                <div
                                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11 ${meta.iconBg}`}
                                >
                                    <Icon aria-hidden="true" className="h-4 w-4 sm:h-5 sm:w-5" />
                                </div>
                                <div className="min-w-0">
                                    <p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 sm:text-[11px]">
                                        {status}
                                    </p>
                                    <p className="mt-0.5 text-lg font-black tabular-nums text-slate-800 dark:text-slate-100 sm:text-xl">
                                        {statistik[status]}
                                    </p>
                                </div>
                            </motion.div>
                        );
                    })}
                </section>

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
                    {/* ================= FORM ================= */}
                    <motion.div variants={itemVariants} className="lg:col-span-7">
                        <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
                            <CardHeader className="p-4 pb-2">
                                <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                    <FiFileText className="text-blue-700 dark:text-blue-300" aria-hidden="true" />
                                    Formulir Permohonan
                                </CardTitle>
                                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                    Lengkapi data di bawah ini. Kolom bertanda{' '}
                                    <span className="font-bold text-rose-500" aria-hidden="true">*</span> wajib diisi.
                                </p>
                            </CardHeader>

                            <CardContent className="p-4 pt-2">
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

                                <form onSubmit={handleSubmit} className="space-y-3.5">
                                    {/* Jenis */}
                                    <div>
                                        <span className={labelClass}>
                                            Jenis Permohonan <span className="text-rose-500" aria-hidden="true">*</span>
                                        </span>
                                        <div className="grid grid-cols-2 gap-2" role="radiogroup" aria-label="Jenis permohonan">
                                            {[
                                                { value: 'Izin', Icon: FiFileText, desc: 'Keperluan pribadi' },
                                                { value: 'Sakit', Icon: FiThermometer, desc: 'Dengan bukti medis' },
                                            ].map(({ value, Icon, desc }) => {
                                                const aktif = data.jenis_izin === value;
                                                return (
                                                    <label
                                                        key={value}
                                                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border p-3 transition focus-within:ring-2 focus-within:ring-blue-300 dark:focus-within:ring-blue-800 ${
                                                            aktif
                                                                ? 'border-blue-800 bg-blue-50 dark:bg-blue-950/40 dark:border-blue-700'
                                                                : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                                                        }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="jenis_izin"
                                                            value={value}
                                                            checked={aktif}
                                                            onChange={() => setData('jenis_izin', value)}
                                                            className="sr-only"
                                                        />
                                                        <span
                                                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                                                aktif
                                                                    ? 'bg-blue-800 text-white dark:bg-blue-700'
                                                                    : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                                                            }`}
                                                        >
                                                            <Icon className="h-4 w-4" aria-hidden="true" />
                                                        </span>
                                                        <span className="min-w-0">
                                                            <span className="block text-sm font-bold text-slate-800 dark:text-slate-100">
                                                                {value}
                                                            </span>
                                                            <span className="block truncate text-[10px] font-medium text-slate-500 dark:text-slate-400">
                                                                {desc}
                                                            </span>
                                                        </span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                        {errors.jenis_izin && (
                                            <p id="err-jenis_izin" className="text-xs text-rose-500 mt-1">
                                                {errors.jenis_izin}
                                            </p>
                                        )}
                                    </div>

                                    {/* Tanggal */}
                                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                        <div>
                                            <Label htmlFor="tgl_mulai" className={labelClass}>
                                                Tanggal Mulai <span className="text-rose-500" aria-hidden="true">*</span>
                                            </Label>
                                            <Input
                                                id="tgl_mulai"
                                                type="date"
                                                value={data.tgl_mulai}
                                                min={minDate}
                                                onChange={(e) => setData('tgl_mulai', e.target.value)}
                                                required
                                                aria-invalid={!!errors.tgl_mulai}
                                                aria-describedby={errors.tgl_mulai ? 'err-tgl_mulai' : undefined}
                                                className={inputClass}
                                            />
                                            {errors.tgl_mulai && (
                                                <p id="err-tgl_mulai" className="text-xs text-rose-500 mt-1">
                                                    {errors.tgl_mulai}
                                                </p>
                                            )}
                                        </div>
                                        <div>
                                            <Label htmlFor="tgl_selesai" className={labelClass}>
                                                Tanggal Selesai <span className="text-rose-500" aria-hidden="true">*</span>
                                            </Label>
                                            <Input
                                                id="tgl_selesai"
                                                type="date"
                                                value={data.tgl_selesai}
                                                min={data.tgl_mulai || minDate}
                                                onChange={(e) => setData('tgl_selesai', e.target.value)}
                                                required
                                                aria-invalid={!!errors.tgl_selesai}
                                                aria-describedby={errors.tgl_selesai ? 'err-tgl_selesai' : undefined}
                                                className={inputClass}
                                            />
                                            {errors.tgl_selesai && (
                                                <p id="err-tgl_selesai" className="text-xs text-rose-500 mt-1">
                                                    {errors.tgl_selesai}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    {durasi > 0 && (
                                        <div
                                            className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-[11px] font-semibold text-blue-800 dark:bg-blue-950/40 dark:text-blue-300"
                                            aria-live="polite"
                                        >
                                            <FiCalendar className="h-3.5 w-3.5" aria-hidden="true" />
                                            Durasi pengajuan:
                                            <span className="font-black">{durasi} hari</span>
                                        </div>
                                    )}

                                    {/* Alasan */}
                                    <div>
                                        <label htmlFor="alasan" className={labelClass}>
                                            Keterangan / Alasan <span className="text-rose-500" aria-hidden="true">*</span>
                                        </label>
                                        <textarea
                                            id="alasan"
                                            rows="3"
                                            maxLength={500}
                                            value={data.alasan}
                                            onChange={(e) => setData('alasan', e.target.value)}
                                            placeholder="Jelaskan alasan izin Anda secara singkat dan jelas..."
                                            required
                                            aria-invalid={!!errors.alasan}
                                            aria-describedby={errors.alasan ? 'err-alasan' : undefined}
                                            className={inputClass}
                                        />
                                        <div className="flex justify-between mt-1">
                                            {errors.alasan ? (
                                                <p id="err-alasan" className="text-xs text-rose-500">
                                                    {errors.alasan}
                                                </p>
                                            ) : (
                                                <span />
                                            )}
                                            <span
                                                className={`text-[10px] tabular-nums ${
                                                    data.alasan.length >= 480
                                                        ? 'font-bold text-rose-500'
                                                        : 'text-slate-400 dark:text-slate-500'
                                                }`}
                                            >
                                                {data.alasan.length}/500
                                            </span>
                                        </div>
                                    </div>

                                    {/* Bukti */}
                                    <div>
                                        <span className={labelClass}>Bukti Dokumen (Opsional)</span>
                                        {namaFile ? (
                                            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
                                                {previewUrl ? (
                                                    <img
                                                        src={previewUrl}
                                                        alt="Pratinjau bukti yang diunggah"
                                                        className="max-h-52 w-full bg-slate-100 object-contain dark:bg-slate-800"
                                                    />
                                                ) : (
                                                    <div className="flex items-center justify-center bg-slate-50 py-6 dark:bg-slate-800/50">
                                                        <FiFileText className="h-8 w-8 text-slate-400" aria-hidden="true" />
                                                    </div>
                                                )}
                                                <div className="flex items-center justify-between gap-2 bg-slate-50 p-3 dark:bg-slate-800/50">
                                                    <span className="flex min-w-0 items-center gap-2 text-[11px] font-semibold text-slate-700 dark:text-slate-200">
                                                        <FiPaperclip className="h-4 w-4 shrink-0 text-blue-700 dark:text-blue-300" aria-hidden="true" />
                                                        <span className="shrink-0 rounded-full bg-slate-200 px-1.5 text-[9px] font-bold uppercase text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                                                            {data.dokumen?.name?.split('.').pop() ?? 'FILE'}
                                                        </span>
                                                        <span className="truncate">{namaFile}</span>
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={hapusFile}
                                                        className="shrink-0 rounded-lg p-1.5 text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                                                        aria-label="Hapus file bukti"
                                                    >
                                                        <FiX className="h-4 w-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        ) : (
                                            <label
                                                onDragOver={(e) => {
                                                    e.preventDefault();
                                                    setIsDragging(true);
                                                }}
                                                onDragLeave={(e) => {
                                                    if (!e.currentTarget.contains(e.relatedTarget)) {
                                                        setIsDragging(false);
                                                    }
                                                }}
                                                onDrop={handleDrop}
                                                className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center transition focus-within:ring-2 focus-within:ring-blue-300 dark:focus-within:ring-blue-800 ${
                                                    isDragging
                                                        ? 'border-blue-700 bg-blue-50 dark:border-blue-500 dark:bg-blue-950/40'
                                                        : 'border-slate-300 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'
                                                }`}
                                            >
                                                <FiUploadCloud
                                                    className={`mb-1.5 text-2xl ${
                                                        isDragging
                                                            ? 'text-blue-700 dark:text-blue-300'
                                                            : 'text-slate-400'
                                                    }`}
                                                    aria-hidden="true"
                                                />
                                                <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                                    {isDragging
                                                        ? 'Lepaskan file di sini'
                                                        : 'Tarik & lepas file, atau klik untuk memilih'}
                                                </span>
                                                <span className="mt-0.5 text-[10px] text-slate-400 dark:text-slate-500">
                                                    JPG, PNG, atau PDF · maksimal 2 MB
                                                </span>
                                                <input
                                                    type="file"
                                                    accept="image/jpeg,image/png,application/pdf"
                                                    onChange={handleFileChange}
                                                    className="sr-only"
                                                />
                                            </label>
                                        )}
                                        {errors.dokumen && (
                                            <p id="err-dokumen" className="text-xs text-rose-500 mt-1">
                                                {errors.dokumen}
                                            </p>
                                        )}
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        aria-busy={processing}
                                        className="w-full h-11 bg-blue-800 hover:bg-blue-900 text-white font-bold rounded-xl text-sm shadow-xs transition flex justify-center items-center gap-2 disabled:opacity-60"
                                    >
                                        {processing ? (
                                            <FiLoader className="h-4 w-4 animate-spin" aria-hidden="true" />
                                        ) : (
                                            <FiSend className="h-4 w-4" aria-hidden="true" />
                                        )}
                                        <span>{processing ? 'Mengirim...' : 'Kirim Permohonan'}</span>
                                    </Button>
                                </form>
                            </CardContent>
                        </Card>
                    </motion.div>

                    {/* ================= RIWAYAT ================= */}
                    <motion.div variants={itemVariants} className="lg:col-span-5">
                        <Card className="rounded-2xl border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
                            <CardHeader className="space-y-2.5 p-4 pb-2">
                                <div className="flex items-center justify-between gap-2">
                                    <CardTitle className="text-sm font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                                        <FiClock className="text-blue-700 dark:text-blue-300" aria-hidden="true" />
                                        Riwayat Pengajuan
                                    </CardTitle>
                                    <span className="text-[10px] font-semibold text-slate-400 dark:text-slate-500">
                                        {riwayatIzin.length} terakhir
                                    </span>
                                </div>

                                {riwayatIzin.length > 0 && (
                                    <div
                                        role="group"
                                        aria-label="Filter status pengajuan"
                                        className="flex flex-wrap gap-1.5"
                                    >
                                        {FILTER_STATUS.map((nama) => {
                                            const jumlah =
                                                nama === 'Semua'
                                                    ? riwayatIzin.length
                                                    : statistik[nama] ?? 0;
                                            const aktif = statusFilter === nama;

                                            return (
                                                <button
                                                    key={nama}
                                                    type="button"
                                                    aria-pressed={aktif}
                                                    onClick={() => setStatusFilter(nama)}
                                                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 ${
                                                        aktif
                                                            ? 'border-blue-800 bg-blue-800 text-white'
                                                            : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
                                                    }`}
                                                >
                                                    {nama !== 'Semua' && (
                                                        <span
                                                            aria-hidden="true"
                                                            className={`h-1.5 w-1.5 rounded-full ${STATUS_META[nama].dot}`}
                                                        />
                                                    )}
                                                    {nama}
                                                    <span
                                                        className={`tabular-nums ${
                                                            aktif ? 'text-blue-100' : 'text-slate-400'
                                                        }`}
                                                    >
                                                        {jumlah}
                                                    </span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </CardHeader>

                            <CardContent className="p-4 pt-2 flex-1" aria-busy={memuat}>
                                {memuat ? (
                                    <ListSkeleton items={3} />
                                ) : riwayatIzin.length === 0 ? (
                                    <div className="h-full flex flex-col items-center justify-center py-12 text-center space-y-2">
                                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                            <FiInbox className="h-5 w-5" aria-hidden="true" />
                                        </div>
                                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                            Belum ada pengajuan.
                                        </p>
                                        <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                            Ajukan izin atau sakit lewat formulir.
                                        </p>
                                    </div>
                                ) : riwayatTampil.length === 0 ? (
                                    <div className="flex h-full flex-col items-center justify-center py-12 text-center">
                                        <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
                                            <FiInbox className="h-5 w-5" aria-hidden="true" />
                                        </div>
                                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                                            Tidak ada pengajuan berstatus {statusFilter}.
                                        </p>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            onClick={() => setStatusFilter('Semua')}
                                            className="mt-3 h-8 rounded-xl px-3 text-[11px] font-bold"
                                        >
                                            Tampilkan semua
                                        </Button>
                                    </div>
                                ) : (
                                    <ScrollArea className="max-h-[540px] pr-2">
                                        <div className="space-y-2.5">
                                            {riwayatTampil.map((item) => {
                                                const Icon = STATUS_ICON[item.status] ?? FiClock;
                                                const meta = STATUS_META[item.status] ?? STATUS_META.Menunggu;
                                                const durasiItem = hitungDurasi(item.tgl_mulai, item.tgl_selesai);

                                                return (
                                                    <div
                                                        key={item.id}
                                                        className={`space-y-2 rounded-xl border border-l-4 border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/40 ${meta.bar}`}
                                                    >
                                                        <div className="flex items-center justify-between gap-2">
                                                            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                                                                <FiFileText className="h-3.5 w-3.5 text-blue-700 dark:text-blue-300" aria-hidden="true" />
                                                                {item.jenis_izin}
                                                            </span>
                                                            <span
                                                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                                                                    STATUS[item.status] ?? STATUS.Menunggu
                                                                }`}
                                                            >
                                                                <Icon className="h-3 w-3" aria-hidden="true" />
                                                                {item.status}
                                                            </span>
                                                        </div>

                                                        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                                                            <FiCalendar className="h-3 w-3 text-slate-400" aria-hidden="true" />
                                                            {fmtTanggal(item.tgl_mulai)} &ndash; {fmtTanggal(item.tgl_selesai)}
                                                            {durasiItem > 0 && (
                                                                <span className="text-slate-400">({durasiItem} hari)</span>
                                                            )}
                                                        </p>

                                                        <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2">
                                                            {item.alasan}
                                                        </p>

                                                        {item.catatan_admin && (
                                                            <Alert variant="destructive" className="rounded-xl py-2.5">
                                                                <AlertTitle className="text-[9px] font-bold uppercase tracking-wider">
                                                                    Catatan admin
                                                                </AlertTitle>
                                                                <AlertDescription className="text-[11px]">
                                                                    {item.catatan_admin}
                                                                </AlertDescription>
                                                            </Alert>
                                                        )}

                                                        <div className="flex items-center justify-between gap-2 pt-0.5">
                                                            <span className="text-[10px] text-slate-400 dark:text-slate-500">
                                                                {item.diajukan ? `Diajukan ${item.diajukan}` : ''}
                                                            </span>

                                                            <div className="flex items-center gap-1.5">
                                                                {item.bukti_url && (
                                                                    <a
                                                                        href={item.bukti_url}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="inline-flex items-center gap-1 rounded-lg border border-blue-200 bg-white px-2 py-1 text-[10px] font-bold text-blue-700 transition hover:bg-blue-50 dark:border-blue-900 dark:bg-slate-900 dark:text-blue-300 dark:hover:bg-blue-950/40"
                                                                    >
                                                                        <FiEye className="h-3 w-3" aria-hidden="true" />
                                                                        Lihat bukti
                                                                    </a>
                                                                )}
                                                                {item.status === 'Menunggu' && (
                                                                    <Button
                                                                        type="button"
                                                                        variant="outline"
                                                                        size="sm"
                                                                        onClick={() => handleBatal(item)}
                                                                        className="inline-flex items-center gap-1 border-rose-200 text-[10px] font-bold text-rose-600 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                                                                    >
                                                                        <FiXCircle className="h-3 w-3" aria-hidden="true" />
                                                                        Batalkan
                                                                    </Button>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </ScrollArea>
                                )}
                            </CardContent>
                        </Card>
                    </motion.div>
                </div>
            </motion.div>
        </GuruLayout>
    );
}
