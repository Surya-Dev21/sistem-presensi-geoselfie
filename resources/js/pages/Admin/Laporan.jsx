import React, { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    FiBarChart2,
    FiCheckCircle,
    FiClock,
    FiDownload,
    FiEye,
    FiFileText,
    FiFilter,
    FiImage,
    FiInbox,
    FiMapPin,
    FiRefreshCw,
    FiSearch,
    FiXCircle,
} from 'react-icons/fi';
import AdminLayout from '@/components/admin-layout';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

const NAMA_BULAN = [
    'Januari',
    'Februari',
    'Maret',
    'April',
    'Mei',
    'Juni',
    'Juli',
    'Agustus',
    'September',
    'Oktober',
    'November',
    'Desember',
];

const STATUS_BADGE = {
    Hadir: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    Izin: 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    Sakit: 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    Alpa: 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

const KARTU_STATISTIK = [
    {
        key: 'total_hadir',
        label: 'Hadir',
        Icon: FiCheckCircle,
        warna: 'text-emerald-700 dark:text-emerald-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/50',
    },
    {
        key: 'total_izin',
        label: 'Izin',
        Icon: FiFileText,
        warna: 'text-blue-700 dark:text-blue-300',
        bg: 'bg-blue-50 dark:bg-blue-950/50',
    },
    {
        key: 'total_sakit',
        label: 'Sakit',
        Icon: FiClock,
        warna: 'text-amber-700 dark:text-amber-400',
        bg: 'bg-amber-50 dark:bg-amber-950/50',
    },
    {
        key: 'total_alpa',
        label: 'Alpa',
        Icon: FiXCircle,
        warna: 'text-rose-700 dark:text-rose-400',
        bg: 'bg-rose-50 dark:bg-rose-950/50',
    },
];

const fmtJam = (nilai) =>
    nilai ? `${String(nilai).substring(0, 5)} WIB` : '-';

const fmtTanggal = (nilai) => {
    if (!nilai) return '-';
    const d = new Date(`${nilai}`.substring(0, 10) + 'T00:00:00');
    if (Number.isNaN(d.getTime())) return nilai;
    return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

const fmtJarak = (nilai) =>
    nilai != null && nilai !== '' ? `${nilai} m` : '-';

const labelHalaman = (label) =>
    String(label)
        .replace('&laquo;', '«')
        .replace('&raquo;', '»')
        .replace('&amp;', '&');

function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[10px] font-bold ${
                STATUS_BADGE[status] ?? STATUS_BADGE.Hadir
            }`}
        >
            {status}
        </span>
    );
}

function LokasiLink({ koordinat, label }) {
    if (!koordinat) {
        return (
            <span className="text-[10px] text-slate-400 dark:text-slate-500">
                -
            </span>
        );
    }
    return (
        <a
            href={`https://www.google.com/maps?q=${koordinat}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-blue-700 hover:underline dark:text-blue-400"
        >
            <FiMapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            {label}
        </a>
    );
}

function FotoThumb({ url, label, onClick }) {
    if (!url) {
        return (
            <span className="flex h-11 w-11 items-center justify-center rounded-lg border border-dashed border-slate-200 text-slate-300 dark:border-slate-700 dark:text-slate-600">
                <FiImage className="h-4 w-4" aria-hidden="true" />
            </span>
        );
    }
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Lihat foto ${label}`}
            className="group relative h-11 w-11 overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition hover:border-blue-700 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-800"
        >
            <img
                src={url}
                alt={`Foto ${label}`}
                loading="lazy"
                className="h-full w-full object-cover transition duration-200 group-hover:scale-110"
            />
            <span className="absolute inset-0 hidden items-center justify-center bg-slate-900/50 text-white group-hover:flex">
                <FiEye className="h-4 w-4" aria-hidden="true" />
            </span>
        </button>
    );
}

const normalisasiTahun = (nilai, fallback) => {
    const cocok = String(nilai ?? '').match(/\d{4}/);
    if (!cocok) return fallback;
    const n = Number(cocok[0]);
    return n >= 2000 && n <= 2100 ? String(n) : fallback;
};

const normalisasiBulan = (nilai, fallback) => {
    const n = Number.parseInt(String(nilai ?? ''), 10);
    return n >= 1 && n <= 12 ? String(n) : fallback;
};

export default function LaporanIndex({ laporan, statistik = {}, filter = {} }) {
    const bulanDefault = String(new Date().getMonth() + 1);
    const tahunDefault = String(new Date().getFullYear());

    const [bulan, setBulan] = useState(normalisasiBulan(filter.bulan, bulanDefault));
    const [tahun, setTahun] = useState(normalisasiTahun(filter.tahun, tahunDefault));
    const [cari, setCari] = useState(filter.cari || '');
    const [loading, setLoading] = useState(false);
    const [fotoModal, setFotoModal] = useState(null); // { row, tipe }

    const data = laporan?.data ?? [];
    const total = laporan?.total ?? data.length;
    const periodeLabel = `${NAMA_BULAN[Number(bulan) - 1] ?? bulan} ${tahun}`;

    const adaFilterAktif =
        cari.trim() !== '' ||
        String(bulan) !== bulanDefault ||
        String(tahun) !== tahunDefault;

    const daftarTahun = useMemo(() => {
        const tahunIni = new Date().getFullYear();
        const tahunAktif = Number(normalisasiTahun(tahun, tahunDefault));
        return [...new Set([tahunIni - 1, tahunIni, tahunIni + 1, tahunAktif])]
            .filter((n) => Number.isFinite(n) && n >= 2000 && n <= 2100)
            .sort((a, b) => a - b)
            .map(String);
    }, [tahun, tahunDefault]);

    const terapkanFilter = (e) => {
        e?.preventDefault();
        router.get(
            '/admin/laporan',
            { bulan, tahun, cari },
            {
                preserveState: true,
                replace: true,
                onStart: () => setLoading(true),
                onFinish: () => setLoading(false),
            },
        );
    };

    const resetFilter = () => {
        setBulan(bulanDefault);
        setTahun(tahunDefault);
        setCari('');
        router.get(
            '/admin/laporan',
            {},
            { preserveState: true, replace: true },
        );
    };

    const cetakLaporan = (format) => {
        const params = new URLSearchParams({ bulan, tahun, cari, format });
        window.open(`/admin/laporan/export?${params.toString()}`, '_blank');
    };

    const bukaFoto = (row, tipe) => {
        const url = tipe === 'masuk' ? row.foto_in_url : row.foto_out_url;
        if (!url) return;
        setFotoModal({ row, tipe });
    };

    const fotoAktif = useMemo(() => {
        if (!fotoModal) return null;
        const { row, tipe } = fotoModal;
        const masuk = tipe === 'masuk';
        return {
            url: masuk ? row.foto_in_url : row.foto_out_url,
            tipe,
            judul: masuk ? 'Foto Masuk' : 'Foto Pulang',
            waktu: masuk ? row.jam_masuk : row.jam_keluar,
            lokasi: masuk ? row.location_in : row.location_out,
            jarak: masuk ? row.jarak_in : row.jarak_out,
            adaMasuk: Boolean(row.foto_in_url),
            adaPulang: Boolean(row.foto_out_url),
        };
    }, [fotoModal]);

    return (
        <AdminLayout title="Laporan Absensi Guru">
            <Head title="Laporan Presensi - SIPRES Admin" />

            <div className="space-y-4">
                {/* HEADER */}
                <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="flex items-center gap-2 text-lg font-black text-slate-800 dark:text-white">
                            <FiBarChart2
                                className="text-blue-800 dark:text-blue-400"
                                aria-hidden="true"
                            />
                            Rekapitulasi Laporan Presensi Guru
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                            Pantau riwayat kehadiran, waktu masuk &amp; pulang,
                            titik GPS, serta bukti swafoto guru.
                        </p>
                    </div>
                    <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-[11px] font-bold text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                        <FiFileText
                            className="h-3.5 w-3.5 text-blue-700 dark:text-blue-400"
                            aria-hidden="true"
                        />
                        {total} data · {periodeLabel}
                    </span>
                </div>

                {/* RINGKASAN STATISTIK */}
                <section
                    aria-label="Ringkasan statistik presensi"
                    className="grid grid-cols-2 gap-3 sm:grid-cols-4"
                >
                    {KARTU_STATISTIK.map(({ key, label, Icon, warna, bg }) => (
                        <div
                            key={key}
                            className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs transition-all hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                        >
                            <div
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${bg} ${warna}`}
                            >
                                <Icon aria-hidden="true" />
                            </div>
                            <div className="min-w-0">
                                <p className="text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                                    {label}
                                </p>
                                <p
                                    className={`mt-0.5 text-lg leading-tight font-black ${warna}`}
                                >
                                    {statistik[key] || 0}
                                </p>
                            </div>
                        </div>
                    ))}
                </section>

                {/* FILTER & EKSPOR */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Unduh laporan sesuai filter &amp; pencarian
                                aktif.
                            </p>
                            {adaFilterAktif && (
                                <span className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-300">
                                    <FiFilter
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                    />
                                    Filter aktif
                                </span>
                            )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                type="button"
                                variant="outline"
                                className="h-9 rounded-xl border-emerald-300 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-800 dark:text-emerald-300 dark:hover:bg-emerald-950"
                                onClick={() => cetakLaporan('excel')}
                            >
                                <FiDownload
                                    className="mr-1.5 h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                Cetak Excel (.xlsx)
                            </Button>
                            <Button
                                type="button"
                                variant="outline"
                                className="h-9 rounded-xl border-rose-300 text-rose-700 hover:bg-rose-50 dark:border-rose-800 dark:text-rose-300 dark:hover:bg-rose-950"
                                onClick={() => cetakLaporan('pdf')}
                            >
                                <FiDownload
                                    className="mr-1.5 h-3.5 w-3.5"
                                    aria-hidden="true"
                                />
                                Cetak PDF
                            </Button>
                        </div>
                    </div>

                    <form
                        onSubmit={terapkanFilter}
                        className="grid grid-cols-1 gap-2 text-xs sm:grid-cols-12"
                    >
                        <div className="relative sm:col-span-4">
                            <FiSearch
                                className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                type="search"
                                value={cari}
                                onChange={(e) => setCari(e.target.value)}
                                placeholder="Cari nama guru atau NIP..."
                                aria-label="Cari nama guru atau NIP"
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-3 pl-9 font-semibold text-slate-800 transition outline-none focus:border-blue-700 dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                            />
                        </div>

                        <div className="sm:col-span-3">
                            <Select
                                value={String(bulan)}
                                onValueChange={(val) => setBulan(val)}
                            >
                                <SelectTrigger
                                    className="h-10 w-full rounded-xl"
                                    aria-label="Pilih bulan"
                                >
                                    <SelectValue placeholder="Pilih Bulan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {NAMA_BULAN.map((b, i) => (
                                        <SelectItem
                                            key={b}
                                            value={String(i + 1)}
                                        >
                                            {b}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="sm:col-span-2">
                            <Select
                                value={String(tahun)}
                                onValueChange={(val) => setTahun(val)}
                            >
                                <SelectTrigger
                                    className="h-10 w-full rounded-xl"
                                    aria-label="Pilih tahun"
                                >
                                    <SelectValue placeholder="Pilih Tahun" />
                                </SelectTrigger>
                                <SelectContent>
                                    {daftarTahun.map((t) => (
                                        <SelectItem key={t} value={String(t)}>
                                            {t}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="flex gap-2 sm:col-span-3">
                            <button
                                type="submit"
                                disabled={loading}
                                className="h-10 flex-1 rounded-xl bg-blue-800 px-3 font-bold text-white transition hover:bg-blue-900 disabled:opacity-60"
                            >
                                {loading ? 'Memuat...' : 'Terapkan'}
                            </button>
                            <button
                                type="button"
                                onClick={resetFilter}
                                disabled={!adaFilterAktif || loading}
                                aria-label="Reset filter"
                                title="Reset filter"
                                className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                <FiRefreshCw
                                    className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </form>
                </div>

                {/* DATA */}
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    {data.length === 0 ? (
                        <div className="space-y-2 py-14 text-center">
                            <FiInbox
                                className="mx-auto h-8 w-8 text-slate-300 dark:text-slate-600"
                                aria-hidden="true"
                            />
                            <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                                Tidak ada catatan presensi pada periode yang
                                dipilih.
                            </p>
                            {adaFilterAktif && (
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={resetFilter}
                                    className="mt-2 h-8 rounded-xl px-3 text-[11px] font-bold"
                                >
                                    Reset filter
                                </Button>
                            )}
                        </div>
                    ) : (
                        <>
                            {/* DESKTOP: tabel */}
                            <ScrollArea className="hidden w-full md:block">
                                <table className="w-full min-w-[900px] border-collapse text-left">
                                    <caption className="sr-only">
                                        Daftar presensi guru periode{' '}
                                        {periodeLabel}
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-bold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Tanggal
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Guru
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Jam Masuk
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Jam Pulang
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Status
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Bukti Foto
                                            </th>
                                            <th
                                                scope="col"
                                                className="px-4 py-3"
                                            >
                                                Lokasi GPS
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {data.map((row) => (
                                            <tr
                                                key={row.id}
                                                className="align-top transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-4 py-3 text-[11px] font-semibold whitespace-nowrap text-slate-700 dark:text-slate-300">
                                                    {fmtTanggal(row.tgl_absen)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <p className="text-xs font-bold text-slate-800 dark:text-white">
                                                        {row.pegawai
                                                            ?.nama_lengkap ||
                                                            row.nip}
                                                    </p>
                                                    <p className="font-mono text-[10px] font-normal text-slate-400">
                                                        NIP {row.nip}
                                                    </p>
                                                    {row.pegawai?.jabatan && (
                                                        <p className="text-[10px] text-slate-400">
                                                            {
                                                                row.pegawai
                                                                    .jabatan
                                                            }
                                                        </p>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-semibold whitespace-nowrap text-emerald-600 dark:text-emerald-400">
                                                    {fmtJam(row.jam_masuk)}
                                                </td>
                                                <td className="px-4 py-3 font-mono text-xs font-semibold whitespace-nowrap text-blue-600 dark:text-blue-400">
                                                    {fmtJam(row.jam_keluar)}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <StatusBadge
                                                        status={row.status}
                                                    />
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex items-center gap-2">
                                                        <div className="text-center">
                                                            <FotoThumb
                                                                url={
                                                                    row.foto_in_url
                                                                }
                                                                label="masuk"
                                                                onClick={() =>
                                                                    bukaFoto(
                                                                        row,
                                                                        'masuk',
                                                                    )
                                                                }
                                                            />
                                                            <p className="mt-0.5 text-[9px] font-bold text-slate-400 uppercase">
                                                                Masuk
                                                            </p>
                                                        </div>
                                                        <div className="text-center">
                                                            <FotoThumb
                                                                url={
                                                                    row.foto_out_url
                                                                }
                                                                label="pulang"
                                                                onClick={() =>
                                                                    bukaFoto(
                                                                        row,
                                                                        'pulang',
                                                                    )
                                                                }
                                                            />
                                                            <p className="mt-0.5 text-[9px] font-bold text-slate-400 uppercase">
                                                                Pulang
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-col gap-0.5">
                                                        <LokasiLink
                                                            koordinat={
                                                                row.location_in
                                                            }
                                                            label="GPS Masuk"
                                                        />
                                                        <LokasiLink
                                                            koordinat={
                                                                row.location_out
                                                            }
                                                            label="GPS Pulang"
                                                        />
                                                        <span className="text-[9px] text-slate-400">
                                                            {fmtJarak(
                                                                row.jarak_in,
                                                            )}{' '}
                                                            /{' '}
                                                            {fmtJarak(
                                                                row.jarak_out,
                                                            )}
                                                        </span>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </ScrollArea>

                            {/* MOBILE: kartu */}
                            <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
                                {data.map((row) => (
                                    <div
                                        key={row.id}
                                        className="space-y-2.5 p-3.5"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="truncate text-xs font-bold text-slate-800 dark:text-white">
                                                    {row.pegawai
                                                        ?.nama_lengkap ||
                                                        row.nip}
                                                </p>
                                                <p className="font-mono text-[10px] text-slate-400">
                                                    NIP {row.nip}
                                                </p>
                                            </div>
                                            <StatusBadge status={row.status} />
                                        </div>

                                        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                                            {fmtTanggal(row.tgl_absen)}
                                        </p>

                                        <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800/50">
                                            <div>
                                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                    Masuk
                                                </p>
                                                <p className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                                                    {fmtJam(row.jam_masuk)}
                                                </p>
                                            </div>
                                            <div>
                                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                                    Pulang
                                                </p>
                                                <p className="font-mono font-bold text-blue-600 dark:text-blue-400">
                                                    {fmtJam(row.jam_keluar)}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-2">
                                            <div className="flex items-center gap-2">
                                                <FotoThumb
                                                    url={row.foto_in_url}
                                                    label="masuk"
                                                    onClick={() =>
                                                        bukaFoto(row, 'masuk')
                                                    }
                                                />
                                                <FotoThumb
                                                    url={row.foto_out_url}
                                                    label="pulang"
                                                    onClick={() =>
                                                        bukaFoto(row, 'pulang')
                                                    }
                                                />
                                            </div>
                                            <div className="flex flex-col items-end gap-0.5">
                                                <LokasiLink
                                                    koordinat={row.location_in}
                                                    label="GPS Masuk"
                                                />
                                                <LokasiLink
                                                    koordinat={row.location_out}
                                                    label="GPS Pulang"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                    {/* Pagination */}
                    {laporan?.links && laporan.links.length > 3 && (
                        <div className="flex items-center justify-between gap-2 border-t border-slate-100 p-3 text-xs dark:border-slate-800">
                            <span className="text-slate-400">
                                Total {total} data
                            </span>
                            <div className="flex flex-wrap gap-1">
                                {laporan.links.map((link, idx) => (
                                    <button
                                        key={idx}
                                        type="button"
                                        disabled={!link.url}
                                        onClick={() =>
                                            link.url &&
                                            router.get(
                                                link.url,
                                                {},
                                                {
                                                    preserveState: true,
                                                    preserveScroll: true,
                                                },
                                            )
                                        }
                                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                            link.active
                                                ? 'bg-blue-800 text-white'
                                                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                        } disabled:opacity-40`}
                                    >
                                        {labelHalaman(link.label)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL BUKTI FOTO */}
            <Dialog
                open={Boolean(fotoModal)}
                onOpenChange={(open) => !open && setFotoModal(null)}
            >
                <DialogContent className="max-w-lg rounded-2xl p-0 dark:bg-slate-900">
                    <DialogHeader className="border-b border-slate-100 p-4 dark:border-slate-800">
                        <DialogTitle className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                            <FiImage
                                className="text-blue-700 dark:text-blue-400"
                                aria-hidden="true"
                            />
                            {fotoAktif?.judul ?? 'Bukti Foto'}
                        </DialogTitle>
                        <DialogDescription className="text-[11px] text-slate-500 dark:text-slate-400">
                            {fotoModal?.row?.pegawai?.nama_lengkap ||
                                fotoModal?.row?.nip}{' '}
                            · {fmtTanggal(fotoModal?.row?.tgl_absen)}
                        </DialogDescription>
                    </DialogHeader>

                    <div className="space-y-3 p-4">
                        <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                            {fotoAktif?.url ? (
                                <img
                                    src={fotoAktif.url}
                                    alt={`Bukti foto ${fotoAktif.judul} ${fotoModal?.row?.pegawai?.nama_lengkap ?? ''}`}
                                    className="max-h-[55vh] w-full object-contain"
                                />
                            ) : (
                                <div className="flex h-40 items-center justify-center text-slate-400">
                                    <FiImage
                                        className="h-8 w-8"
                                        aria-hidden="true"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-[11px]">
                            <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                    Waktu
                                </p>
                                <p className="font-mono font-bold text-slate-700 dark:text-slate-200">
                                    {fmtJam(fotoAktif?.waktu)}
                                </p>
                            </div>
                            <div className="rounded-xl bg-slate-50 p-2.5 dark:bg-slate-800/60">
                                <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                    Jarak dari sekolah
                                </p>
                                <p className="font-mono font-bold text-slate-700 dark:text-slate-200">
                                    {fmtJarak(fotoAktif?.jarak)}
                                </p>
                            </div>
                        </div>

                        <div className="rounded-xl bg-slate-50 p-2.5 text-[11px] dark:bg-slate-800/60">
                            <p className="text-[9px] font-bold tracking-wider text-slate-400 uppercase">
                                Koordinat GPS
                            </p>
                            {fotoAktif?.lokasi ? (
                                <a
                                    href={`https://www.google.com/maps?q=${fotoAktif.lokasi}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="mt-0.5 inline-flex items-center gap-1 font-mono font-bold text-blue-700 hover:underline dark:text-blue-400"
                                >
                                    <FiMapPin
                                        className="h-3 w-3"
                                        aria-hidden="true"
                                    />
                                    {fotoAktif.lokasi}
                                </a>
                            ) : (
                                <p className="text-slate-400">Tidak tercatat</p>
                            )}
                        </div>

                        {(fotoAktif?.adaMasuk || fotoAktif?.adaPulang) && (
                            <div className="flex gap-2">
                                <button
                                    type="button"
                                    disabled={!fotoAktif?.adaMasuk}
                                    onClick={() =>
                                        setFotoModal((prev) => ({
                                            ...prev,
                                            tipe: 'masuk',
                                        }))
                                    }
                                    className={`h-8 flex-1 rounded-lg text-[11px] font-bold transition ${
                                        fotoAktif?.tipe === 'masuk'
                                            ? 'bg-blue-800 text-white'
                                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    Foto Masuk
                                </button>
                                <button
                                    type="button"
                                    disabled={!fotoAktif?.adaPulang}
                                    onClick={() =>
                                        setFotoModal((prev) => ({
                                            ...prev,
                                            tipe: 'pulang',
                                        }))
                                    }
                                    className={`h-8 flex-1 rounded-lg text-[11px] font-bold transition ${
                                        fotoAktif?.tipe === 'pulang'
                                            ? 'bg-blue-800 text-white'
                                            : 'border border-slate-200 text-slate-600 hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                    }`}
                                >
                                    Foto Pulang
                                </button>
                            </div>
                        )}
                    </div>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
