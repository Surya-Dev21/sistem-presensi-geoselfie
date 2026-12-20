import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Head, router } from '@inertiajs/react';
import {
    FiAlertCircle,
    FiBarChart2,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiExternalLink,
    FiEye,
    FiFileText,
    FiImage,
    FiInbox,
    FiMapPin,
    FiPrinter,
    FiRefreshCw,
    FiSearch,
    FiX,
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
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';

/* -------------------------------------------------------------------------- */
/*  Konstanta                                                                 */
/* -------------------------------------------------------------------------- */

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

const STATUS_VALID = ['Hadir', 'Izin', 'Sakit', 'Alpa'];

const STATUS_BADGE = {
    Hadir: 'bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    Izin: 'bg-blue-50 dark:bg-blue-950 text-blue-700 dark:text-blue-300 border-blue-200 dark:border-blue-800',
    Sakit: 'bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    Alpa: 'bg-rose-50 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};

const KARTU_STATISTIK = [
    {
        key: 'total_hadir',
        status: 'Hadir',
        Icon: FiCheckCircle,
        warna: 'text-emerald-700 dark:text-emerald-400',
        bg: 'bg-emerald-50 dark:bg-emerald-950/50',
        ring: 'ring-emerald-500',
    },
    {
        key: 'total_izin',
        status: 'Izin',
        Icon: FiFileText,
        warna: 'text-blue-700 dark:text-blue-300',
        bg: 'bg-blue-50 dark:bg-blue-950/50',
        ring: 'ring-blue-500',
    },
    {
        key: 'total_sakit',
        status: 'Sakit',
        Icon: FiClock,
        warna: 'text-amber-700 dark:text-amber-400',
        bg: 'bg-amber-50 dark:bg-amber-950/50',
        ring: 'ring-amber-500',
    },
    {
        key: 'total_alpa',
        status: 'Alpa',
        Icon: FiXCircle,
        warna: 'text-rose-700 dark:text-rose-400',
        bg: 'bg-rose-50 dark:bg-rose-950/50',
        ring: 'ring-rose-500',
    },
];

/* -------------------------------------------------------------------------- */
/*  Helper                                                                    */
/* -------------------------------------------------------------------------- */

const parseTanggal = (nilai) => {
    if (!nilai) return null;
    const d = new Date(`${nilai}`.substring(0, 10) + 'T00:00:00');
    return Number.isNaN(d.getTime()) ? null : d;
};

const fmtHari = (nilai) => {
    const d = parseTanggal(nilai);
    return d ? d.toLocaleDateString('id-ID', { weekday: 'long' }) : '';
};

const fmtTglPendek = (nilai) => {
    const d = parseTanggal(nilai);
    if (!d) return nilai || '-';
    return d.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

const fmtTanggal = (nilai) => {
    const d = parseTanggal(nilai);
    if (!d) return nilai || '-';
    return d.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
    });
};

const fmtJam = (nilai) => (nilai ? `${String(nilai).substring(0, 5)} WIB` : null);

const fmtJarak = (nilai) =>
    nilai != null && nilai !== '' ? `${nilai} m` : '-';

const inisial = (nama = '') =>
    String(nama)
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((k) => k[0]?.toUpperCase())
        .join('') || '?';

const labelHalaman = (label) =>
    String(label)
        .replace('&laquo;', '«')
        .replace('&raquo;', '»')
        .replace('&amp;', '&');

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

const bersihkan = (params) =>
    Object.fromEntries(
        Object.entries(params).filter(([, v]) => v !== '' && v != null),
    );

/* -------------------------------------------------------------------------- */
/*  Komponen kecil                                                            */
/* -------------------------------------------------------------------------- */

function Avatar({ nama }) {
    return (
        <span
            aria-hidden="true"
            className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-200"
        >
            {inisial(nama)}
        </span>
    );
}

function StatusBadge({ status }) {
    return (
        <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${
                STATUS_BADGE[status] ?? STATUS_BADGE.Hadir
            }`}
        >
            <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
            {status}
        </span>
    );
}

function Jam({ nilai, warna }) {
    const teks = fmtJam(nilai);
    if (!teks) return <span className="text-slate-300 dark:text-slate-600">–</span>;
    return <span className={`font-mono text-xs font-semibold ${warna}`}>{teks}</span>;
}

function LokasiLink({ koordinat, label }) {
    if (!koordinat) {
        return (
            <span className="text-[11px] text-slate-300 dark:text-slate-600">
                {label}: –
            </span>
        );
    }
    return (
        <a
            href={`https://www.google.com/maps?q=${koordinat}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-blue-700 hover:underline dark:text-blue-400"
        >
            <FiMapPin className="h-3 w-3 shrink-0" aria-hidden="true" />
            {label}
        </a>
    );
}

function FotoThumb({ url, label, onClick, besar = false }) {
    const ukuran = besar ? 'h-12 w-12' : 'h-11 w-11';
    if (!url) {
        return (
            <span
                className={`${ukuran} flex items-center justify-center rounded-lg border border-dashed border-slate-200 text-slate-300 dark:border-slate-700 dark:text-slate-600`}
            >
                <FiImage className="h-4 w-4" aria-hidden="true" />
            </span>
        );
    }
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={`Lihat foto ${label}`}
            className={`${ukuran} group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-100 transition hover:border-blue-700 focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2 focus-visible:outline-none dark:border-slate-700 dark:bg-slate-800`}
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

function PanelFoto({ judul, url, waktu, lokasi, jarak, warna }) {
    return (
        <div className="space-y-2.5">
            <div className="flex items-center justify-between">
                <p className={`text-xs font-bold ${warna}`}>{judul}</p>
                {url && (
                    <a
                        href={url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-blue-700 hover:underline dark:text-slate-400 dark:hover:text-blue-300"
                    >
                        Ukuran penuh
                        <FiExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                )}
            </div>

            <div className="overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                {url ? (
                    <img
                        src={url}
                        alt={judul}
                        className="aspect-[4/5] w-full object-cover"
                        loading="lazy"
                    />
                ) : (
                    <div className="flex aspect-[4/5] flex-col items-center justify-center gap-1.5 text-slate-400">
                        <FiImage className="h-7 w-7" aria-hidden="true" />
                        <span className="text-[11px] font-medium">Tidak ada foto</span>
                    </div>
                )}
            </div>

            <dl className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-400">Waktu</dt>
                    <dd className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                        {fmtJam(waktu) ?? '-'}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-400">Jarak</dt>
                    <dd className="font-mono font-semibold text-slate-700 dark:text-slate-200">
                        {fmtJarak(jarak)}
                    </dd>
                </div>
                <div className="flex items-center justify-between gap-2">
                    <dt className="text-slate-400">GPS</dt>
                    <dd>
                        {lokasi ? (
                            <a
                                href={`https://www.google.com/maps?q=${lokasi}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center gap-1 font-semibold text-blue-700 hover:underline dark:text-blue-400"
                            >
                                <FiMapPin className="h-3 w-3" aria-hidden="true" />
                                Buka peta
                            </a>
                        ) : (
                            <span className="text-slate-400">Tidak tercatat</span>
                        )}
                    </dd>
                </div>
            </dl>
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Cetak laporan                                                             */
/* -------------------------------------------------------------------------- */

const LEBAR_KERTAS = { portrait: 794, landscape: 1123 }; // A4 @ 96dpi
const BATAS_PRATINJAU = 12;

/** Lembar laporan: dipakai untuk pratinjau (dipotong) dan untuk cetak (semua baris). */
function LembarLaporan({ rows, meta, foto, pratinjau = false }) {
    const tampil = pratinjau ? rows.slice(0, BATAS_PRATINJAU) : rows;
    const sisa = rows.length - tampil.length;
    const kolom = foto ? 9 : 7;
    const ringkas = STATUS_VALID.map((s) => ({
        s,
        n: rows.filter((r) => r.status === s).length,
    }));

    const th = 'border border-slate-400 px-1.5 py-1 text-left font-bold';
    const td = 'border border-slate-300 px-1.5 py-1 align-middle';

    return (
        <div
            className={`bg-white text-slate-900 ${pratinjau ? 'p-[45px]' : ''}`}
            style={{ fontSize: 11, lineHeight: 1.4 }}
        >
            <div className="border-b-2 border-slate-900 pb-2 text-center">
                <h1 className="text-[15px] font-bold tracking-wide uppercase">
                    Laporan Presensi Guru
                </h1>
                <p className="mt-0.5 text-[12px]">Periode {meta.periode}</p>
            </div>

            <dl className="my-3 grid grid-cols-2 gap-x-8 gap-y-0.5">
                {[
                    ['Periode', meta.periode],
                    ['Status', meta.status],
                    ['Pencarian', meta.cari || '-'],
                    ['Jumlah data', `${rows.length} baris`],
                ].map(([k, v]) => (
                    <div key={k} className="flex gap-2">
                        <dt className="w-24 shrink-0 text-slate-500">{k}</dt>
                        <dd className="font-semibold">: {v}</dd>
                    </div>
                ))}
            </dl>

            <p className="mb-3 text-slate-600">
                {ringkas.map((r, i) => (
                    <span key={r.s}>
                        {i > 0 && ' · '}
                        {r.s} <strong className="text-slate-900">{r.n}</strong>
                    </span>
                ))}
            </p>

            <table className="w-full border-collapse text-[10.5px]">
                <thead style={{ display: 'table-header-group' }}>
                    <tr className="bg-slate-100">
                        <th className={`${th} w-8`}>No</th>
                        <th className={th}>Tanggal</th>
                        <th className={th}>Guru</th>
                        <th className={th}>Masuk</th>
                        <th className={th}>Pulang</th>
                        <th className={th}>Status</th>
                        <th className={th}>Jarak masuk / pulang</th>
                        {foto && <th className={th}>Foto masuk</th>}
                        {foto && <th className={th}>Foto pulang</th>}
                    </tr>
                </thead>
                <tbody>
                    {tampil.map((r, i) => (
                        <tr key={r.id ?? i} style={{ breakInside: 'avoid' }}>
                            <td className={`${td} text-center`}>{i + 1}</td>
                            <td className={`${td} whitespace-nowrap`}>
                                {fmtTglPendek(r.tgl_absen)}
                                <span className="block text-slate-500">
                                    {fmtHari(r.tgl_absen)}
                                </span>
                            </td>
                            <td className={td}>
                                <span className="font-semibold">
                                    {r.pegawai?.nama_lengkap || r.nip}
                                </span>
                                <span className="block text-slate-500">
                                    NIP {r.nip}
                                </span>
                            </td>
                            <td className={`${td} whitespace-nowrap`}>
                                {fmtJam(r.jam_masuk) ?? '-'}
                            </td>
                            <td className={`${td} whitespace-nowrap`}>
                                {fmtJam(r.jam_keluar) ?? '-'}
                            </td>
                            <td className={`${td} font-semibold`}>{r.status}</td>
                            <td className={`${td} whitespace-nowrap`}>
                                {fmtJarak(r.jarak_in)} / {fmtJarak(r.jarak_out)}
                            </td>
                            {foto &&
                                [r.foto_in_url, r.foto_out_url].map((url, k) => (
                                    <td key={k} className={`${td} text-center`}>
                                        {url ? (
                                            <img
                                                src={url}
                                                alt={k === 0 ? 'Foto masuk' : 'Foto pulang'}
                                                style={{
                                                    width: 40,
                                                    height: 50,
                                                    objectFit: 'cover',
                                                    margin: '0 auto',
                                                }}
                                            />
                                        ) : (
                                            '-'
                                        )}
                                    </td>
                                ))}
                        </tr>
                    ))}
                    {sisa > 0 && (
                        <tr>
                            <td
                                colSpan={kolom}
                                className={`${td} py-2 text-center text-slate-500 italic`}
                            >
                                … dan {sisa} baris lainnya ikut tercetak
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>

            <p className="mt-4 text-right text-[10px] text-slate-500">
                Dicetak dari SIPRES pada {meta.dicetak}
            </p>
        </div>
    );
}

/** Menampilkan lembar dengan skala otomatis agar muat di lebar dialog. */
function PratinjauKertas({ lebar, children }) {
    const ref = useRef(null);
    const [skala, setSkala] = useState(1);

    useEffect(() => {
        const el = ref.current;
        if (!el) return undefined;
        const hitung = () =>
            setSkala(Math.min(1, Math.max(0.3, (el.clientWidth - 24) / lebar)));
        hitung();
        const ro = new ResizeObserver(hitung);
        ro.observe(el);
        return () => ro.disconnect();
    }, [lebar]);

    return (
        <div
            ref={ref}
            className="max-h-[58vh] overflow-auto rounded-xl bg-slate-200/70 p-3 dark:bg-slate-800"
        >
            <div
                className="mx-auto bg-white shadow-md"
                style={{ width: lebar, zoom: skala }}
            >
                {children}
            </div>
        </div>
    );
}

function DialogCetak({ cetak, opsi, setOpsi, onTutup, onUlang, onCetak, menyiapkan }) {
    const { status: st, rows, meta, pesan } = cetak;
    if (!meta) return null;

    const siap = st === 'siap' && rows.length > 0;
    const label =
        'mb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400';

    return (
        <Dialog open={cetak.buka} onOpenChange={(v) => !v && onTutup()}>
            <DialogContent className="max-h-[94vh] overflow-y-auto sm:max-w-5xl">
                <DialogHeader className="text-left">
                    <DialogTitle className="flex items-center gap-2">
                        <FiPrinter className="text-blue-800 dark:text-blue-400" aria-hidden="true" />
                        Cetak Laporan
                    </DialogTitle>
                    <DialogDescription>
                        Periksa pengaturan dan pratinjau, lalu cetak atau simpan sebagai PDF
                        lewat dialog cetak browser.
                    </DialogDescription>
                </DialogHeader>

                <div className="grid gap-4 md:grid-cols-[250px_minmax(0,1fr)]">
                    {/* PENGATURAN */}
                    <div className="space-y-4">
                        <fieldset>
                            <legend className={label}>Orientasi kertas</legend>
                            <div className="grid grid-cols-2 gap-2">
                                {[
                                    { k: 'portrait', nama: 'Potret' },
                                    { k: 'landscape', nama: 'Lanskap' },
                                ].map((o) => {
                                    const aktif = opsi.orientasi === o.k;
                                    return (
                                        <button
                                            key={o.k}
                                            type="button"
                                            aria-pressed={aktif}
                                            onClick={() => setOpsi((p) => ({ ...p, orientasi: o.k }))}
                                            className={`flex flex-col items-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                                                aktif
                                                    ? 'border-blue-800 bg-blue-50 text-blue-800 dark:border-blue-400 dark:bg-blue-950 dark:text-blue-200'
                                                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            <span
                                                aria-hidden="true"
                                                className={`rounded-sm border-2 border-current ${
                                                    o.k === 'portrait' ? 'h-6 w-4' : 'h-4 w-6'
                                                }`}
                                            />
                                            {o.nama}
                                        </button>
                                    );
                                })}
                            </div>
                        </fieldset>

                        <div>
                            <p className={label}>Isi cetakan</p>
                            <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 p-3 dark:border-slate-700">
                                <input
                                    type="checkbox"
                                    checked={opsi.foto}
                                    onChange={(e) =>
                                        setOpsi((p) => ({ ...p, foto: e.target.checked }))
                                    }
                                    className="mt-0.5 h-4 w-4 accent-blue-800"
                                />
                                <span>
                                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
                                        Sertakan foto
                                    </span>
                                    <span className="block text-[11px] text-slate-500 dark:text-slate-400">
                                        Foto masuk dan pulang ikut dicetak.
                                    </span>
                                </span>
                            </label>
                            {opsi.foto && rows.length > 200 && (
                                <p className="mt-2 flex items-start gap-1.5 rounded-lg bg-amber-50 p-2 text-[11px] text-amber-800 dark:bg-amber-950/40 dark:text-amber-200">
                                    <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                                    Ada {rows.length} baris. Mencetak dengan foto bisa lambat dan
                                    memakan banyak halaman.
                                </p>
                            )}
                        </div>

                        <div>
                            <p className={label}>Ringkasan filter</p>
                            <dl className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs dark:bg-slate-800/60">
                                {[
                                    ['Periode', meta.periode],
                                    ['Status', meta.status],
                                    ['Pencarian', meta.cari || '-'],
                                    [
                                        'Jumlah data',
                                        st === 'siap' ? `${rows.length} baris` : 'Memuat…',
                                    ],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex items-start justify-between gap-3">
                                        <dt className="text-slate-400">{k}</dt>
                                        <dd className="text-right font-semibold break-words text-slate-700 dark:text-slate-200">
                                            {v}
                                        </dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>

                    {/* PRATINJAU */}
                    <div className="min-w-0">
                        {st === 'loading' && (
                            <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                                <FiRefreshCw className="h-5 w-5 animate-spin" aria-hidden="true" />
                                <p className="text-xs font-medium">
                                    Memuat semua data sesuai filter…
                                </p>
                            </div>
                        )}

                        {st === 'gagal' && (
                            <div className="flex h-64 flex-col items-center justify-center gap-3 rounded-xl bg-rose-50 px-4 text-center dark:bg-rose-950/30">
                                <FiAlertCircle className="h-6 w-6 text-rose-500" aria-hidden="true" />
                                <p className="text-xs font-medium text-rose-700 dark:text-rose-300">
                                    {pesan || 'Data cetak gagal dimuat.'}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={onUlang}
                                    className="h-9 rounded-xl px-3.5 text-xs font-semibold"
                                >
                                    Coba lagi
                                </Button>
                            </div>
                        )}

                        {st === 'siap' && rows.length === 0 && (
                            <div className="flex h-64 flex-col items-center justify-center gap-2 rounded-xl bg-slate-50 text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
                                <FiInbox className="h-6 w-6" aria-hidden="true" />
                                <p className="text-xs font-medium">Tidak ada data untuk dicetak.</p>
                            </div>
                        )}

                        {siap && (
                            <>
                                <PratinjauKertas lebar={LEBAR_KERTAS[opsi.orientasi]}>
                                    <LembarLaporan
                                        rows={rows}
                                        meta={meta}
                                        foto={opsi.foto}
                                        pratinjau
                                    />
                                </PratinjauKertas>
                                {rows.length > BATAS_PRATINJAU && (
                                    <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
                                        Pratinjau menampilkan {BATAS_PRATINJAU} baris pertama.
                                        Seluruh {rows.length} baris akan ikut tercetak.
                                    </p>
                                )}
                            </>
                        )}
                    </div>
                </div>

                <DialogFooter className="gap-2 sm:gap-2">
                    <Button type="button" variant="outline" onClick={onTutup}>
                        Batal
                    </Button>
                    <Button
                        type="button"
                        onClick={onCetak}
                        disabled={!siap || menyiapkan}
                        className="bg-blue-800 text-white hover:bg-blue-900"
                    >
                        <FiPrinter className="mr-1.5 h-4 w-4" aria-hidden="true" />
                        {menyiapkan ? 'Menyiapkan…' : 'Cetak'}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}

/* -------------------------------------------------------------------------- */
/*  Halaman                                                                   */
/* -------------------------------------------------------------------------- */

export default function LaporanIndex({ laporan, statistik = {}, filter = {} }) {
    const bulanDefault = String(new Date().getMonth() + 1);
    const tahunDefault = String(new Date().getFullYear());

    const [bulan, setBulan] = useState(normalisasiBulan(filter.bulan, bulanDefault));
    const [tahun, setTahun] = useState(normalisasiTahun(filter.tahun, tahunDefault));
    const [cari, setCari] = useState(filter.cari || '');
    const [status, setStatus] = useState(
        STATUS_VALID.includes(filter.status) ? filter.status : '',
    );
    const [loading, setLoading] = useState(false);
    const [fotoRow, setFotoRow] = useState(null);

    const data = laporan?.data ?? [];
    const total = laporan?.total ?? data.length;
    const periodeLabel = `${NAMA_BULAN[Number(bulan) - 1] ?? bulan} ${tahun}`;

    const adaFilterAktif =
        cari.trim() !== '' ||
        status !== '' ||
        String(bulan) !== bulanDefault ||
        String(tahun) !== tahunDefault;

    const totalStatistik = KARTU_STATISTIK.reduce(
        (jumlah, k) => jumlah + (Number(statistik[k.key]) || 0),
        0,
    );

    const daftarTahun = useMemo(() => {
        const tahunIni = new Date().getFullYear();
        const tahunAktif = Number(normalisasiTahun(tahun, tahunDefault));
        return [...new Set([tahunIni - 1, tahunIni, tahunIni + 1, tahunAktif])]
            .filter((n) => Number.isFinite(n) && n >= 2000 && n <= 2100)
            .sort((a, b) => a - b)
            .map(String);
    }, [tahun, tahunDefault]);

    /* ------------------------------ Muat data ------------------------------ */

    const cariTerakhir = useRef(filter.cari || '');

    const muat = (override = {}) => {
        const params = bersihkan({
            bulan,
            tahun,
            cari: cari.trim(),
            status,
            ...override,
        });
        cariTerakhir.current = params.cari ?? '';

        router.get('/admin/laporan', params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setLoading(true),
            onFinish: () => setLoading(false),
        });
    };

    // Selalu pakai versi terbaru agar timer debounce tidak membaca state usang.
    const muatRef = useRef(muat);
    muatRef.current = muat;

    const pertamaRender = useRef(true);
    useEffect(() => {
        if (pertamaRender.current) {
            pertamaRender.current = false;
            return;
        }
        if (cari.trim() === cariTerakhir.current) return;

        const t = setTimeout(() => muatRef.current(), 450);
        return () => clearTimeout(t);
    }, [cari]);

    const gantiBulan = (val) => {
        setBulan(val);
        muat({ bulan: val });
    };

    const gantiTahun = (val) => {
        setTahun(val);
        muat({ tahun: val });
    };

    const pilihStatus = (s) => {
        const berikut = status === s ? '' : s;
        setStatus(berikut);
        muat({ status: berikut });
    };

    const hapusCari = () => {
        setCari('');
        muat({ cari: '' });
    };

    const submitCari = (e) => {
        e.preventDefault();
        muat();
    };

    const resetFilter = () => {
        setBulan(bulanDefault);
        setTahun(tahunDefault);
        setCari('');
        setStatus('');
        muat({ bulan: bulanDefault, tahun: tahunDefault, cari: '', status: '' });
    };

    const keHalaman = (url) => {
        try {
            const page = new URL(url, window.location.origin).searchParams.get('page');
            muat({ page });
        } catch {
            router.get(url, {}, { preserveState: true, preserveScroll: true });
        }
    };

    /* ------------------------------ Cetak laporan ------------------------------ */

    const [cetak, setCetak] = useState({
        buka: false,
        status: 'idle', // idle | loading | siap | gagal
        rows: [],
        pesan: '',
        query: '',
        meta: null,
    });
    const [opsiCetak, setOpsiCetak] = useState({ orientasi: 'landscape', foto: false });
    const [percobaanCetak, setPercobaanCetak] = useState(0);
    const [menyiapkanCetak, setMenyiapkanCetak] = useState(false);

    const bukaCetak = () => {
        const query = new URLSearchParams(
            bersihkan({ bulan, tahun, cari: cari.trim(), status }),
        ).toString();

        setCetak({
            buka: true,
            status: 'loading',
            rows: [],
            pesan: '',
            query,
            meta: {
                periode: periodeLabel,
                status: status || 'Semua status',
                cari: cari.trim(),
                dicetak: new Date().toLocaleString('id-ID', {
                    dateStyle: 'long',
                    timeStyle: 'short',
                }),
            },
        });
    };

    const tutupCetak = () => setCetak((p) => ({ ...p, buka: false, rows: [] }));

    const ulangCetak = () => {
        setCetak((p) => ({ ...p, status: 'loading', pesan: '' }));
        setPercobaanCetak((n) => n + 1);
    };

    // Ambil SEMUA data sesuai filter (bukan hanya halaman yang tampil).
    useEffect(() => {
        if (!cetak.buka) return undefined;

        const ctrl = new AbortController();
        fetch(`/admin/laporan/cetak?${cetak.query}`, {
            headers: {
                Accept: 'application/json',
                'X-Requested-With': 'XMLHttpRequest',
            },
            credentials: 'same-origin',
            signal: ctrl.signal,
        })
            .then((res) => {
                if (!res.ok) throw new Error(`Data cetak gagal dimuat (kode ${res.status}).`);
                return res.json();
            })
            .then((json) => {
                const rows = Array.isArray(json) ? json : (json?.data ?? []);
                setCetak((p) => ({ ...p, status: 'siap', rows }));
            })
            .catch((err) => {
                if (err?.name === 'AbortError') return;
                setCetak((p) => ({
                    ...p,
                    status: 'gagal',
                    pesan: err?.message || 'Data cetak gagal dimuat.',
                }));
            });

        return () => ctrl.abort();
    }, [cetak.buka, cetak.query, percobaanCetak]);

    const cetakSekarang = async () => {
        const root = document.getElementById('cetak-root');
        if (!root) return;

        // Tunggu foto selesai dimuat agar tidak tercetak kosong.
        setMenyiapkanCetak(true);
        const belumSelesai = Array.from(root.querySelectorAll('img')).filter(
            (img) => !img.complete,
        );
        if (belumSelesai.length > 0) {
            await Promise.race([
                Promise.all(
                    belumSelesai.map(
                        (img) =>
                            new Promise((resolve) => {
                                if (img.complete) return resolve();
                                img.addEventListener('load', resolve, { once: true });
                                img.addEventListener('error', resolve, { once: true });
                                return undefined;
                            }),
                    ),
                ),
                new Promise((resolve) => setTimeout(resolve, 20000)),
            ]);
        }
        setMenyiapkanCetak(false);

        // Judul dokumen menjadi nama file default saat "Simpan sebagai PDF".
        const judulAsal = document.title;
        document.title = `Laporan Presensi Guru - ${cetak.meta?.periode ?? ''}`;
        window.print();
        document.title = judulAsal;
    };

    /* -------------------------------- Render -------------------------------- */

    return (
        <AdminLayout title="Laporan Absensi Guru">
            <Head title="Laporan Presensi - SIPRES Admin" />

            <div className="space-y-4">
                {/* HEADER */}
                <div>
                    <h2 className="flex items-center gap-2 text-lg font-black text-slate-800 dark:text-white">
                        <FiBarChart2 className="text-blue-800 dark:text-blue-400" aria-hidden="true" />
                        Laporan Presensi Guru
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                        Pantau kehadiran, waktu masuk &amp; pulang, titik GPS, dan bukti swafoto guru.
                    </p>
                </div>

                {/* STATISTIK (klik untuk menyaring status) */}
                <section
                    aria-label="Ringkasan statistik presensi"
                    className="grid grid-cols-2 gap-3 lg:grid-cols-4"
                >
                    {KARTU_STATISTIK.map(({ key, status: s, Icon, warna, bg, ring }) => {
                        const nilai = Number(statistik[key]) || 0;
                        const persen = totalStatistik > 0 ? Math.round((nilai / totalStatistik) * 100) : 0;
                        const aktif = status === s;

                        return (
                            <button
                                key={key}
                                type="button"
                                onClick={() => pilihStatus(s)}
                                aria-pressed={aktif}
                                title={aktif ? `Tampilkan semua status` : `Tampilkan hanya ${s}`}
                                className={`flex items-center gap-3 rounded-2xl border bg-white p-3.5 text-left shadow-xs transition hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 dark:bg-slate-900 ${
                                    aktif
                                        ? `border-transparent ring-2 ${ring}`
                                        : 'border-slate-200 dark:border-slate-800'
                                }`}
                            >
                                <span
                                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-lg ${bg} ${warna}`}
                                >
                                    <Icon aria-hidden="true" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                        {s}
                                    </span>
                                    <span className="flex items-baseline gap-1.5">
                                        <span className={`text-xl font-black leading-tight ${warna}`}>{nilai}</span>
                                        <span className="text-[11px] font-medium text-slate-400">{persen}%</span>
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </section>

                {/* FILTER */}
                <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                    <form
                        onSubmit={submitCari}
                        role="search"
                        className="grid grid-cols-2 gap-2 sm:grid-cols-12"
                    >
                        <div className="relative col-span-2 sm:col-span-6">
                            <FiSearch
                                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                type="text"
                                inputMode="search"
                                value={cari}
                                onChange={(e) => setCari(e.target.value)}
                                placeholder="Cari nama guru atau NIP..."
                                aria-label="Cari nama guru atau NIP"
                                className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-9 text-xs font-medium text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-700 focus:bg-white dark:border-slate-800 dark:bg-slate-800 dark:text-white"
                            />
                            {cari && (
                                <button
                                    type="button"
                                    onClick={hapusCari}
                                    aria-label="Hapus pencarian"
                                    className="absolute top-1/2 right-2 inline-flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700"
                                >
                                    <FiX className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        <div className="sm:col-span-3">
                            <Select value={String(bulan)} onValueChange={gantiBulan}>
                                <SelectTrigger className="h-10 w-full rounded-xl" aria-label="Pilih bulan">
                                    <SelectValue placeholder="Pilih Bulan" />
                                </SelectTrigger>
                                <SelectContent>
                                    {NAMA_BULAN.map((b, i) => (
                                        <SelectItem key={b} value={String(i + 1)}>
                                            {b}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>

                        <div className="sm:col-span-2">
                            <Select value={String(tahun)} onValueChange={gantiTahun}>
                                <SelectTrigger className="h-10 w-full rounded-xl" aria-label="Pilih tahun">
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

                        <div className="col-span-2 sm:col-span-1">
                            <button
                                type="button"
                                onClick={resetFilter}
                                disabled={!adaFilterAktif || loading}
                                aria-label="Reset filter"
                                title="Reset filter"
                                className="inline-flex h-10 w-full items-center justify-center rounded-xl border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                            >
                                <FiRefreshCw
                                    className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`}
                                    aria-hidden="true"
                                />
                            </button>
                        </div>
                    </form>

                    {(status || cari.trim()) && (
                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-medium text-slate-400">Filter aktif:</span>
                            {status && (
                                <button
                                    type="button"
                                    onClick={() => pilihStatus(status)}
                                    className="inline-flex items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-800 transition hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                                >
                                    Status: {status}
                                    <FiX className="h-3 w-3" aria-label="Hapus filter status" />
                                </button>
                            )}
                            {cari.trim() && (
                                <button
                                    type="button"
                                    onClick={hapusCari}
                                    className="inline-flex max-w-[220px] items-center gap-1 rounded-full bg-blue-50 px-2.5 py-1 text-[11px] font-semibold text-blue-800 transition hover:bg-blue-100 dark:bg-blue-950 dark:text-blue-300"
                                >
                                    <span className="truncate">Cari: {cari.trim()}</span>
                                    <FiX className="h-3 w-3 shrink-0" aria-label="Hapus pencarian" />
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* DATA */}
                <div
                    aria-busy={loading}
                    className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                    {/* Bar atas: ringkasan + ekspor */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-3.5 py-3 dark:border-slate-800">
                        <p className="text-xs font-semibold text-slate-600 dark:text-slate-300">
                            {total} data
                            <span className="font-normal text-slate-400"> · {periodeLabel}</span>
                        </p>
                        <Button
                            type="button"
                            onClick={bukaCetak}
                            disabled={data.length === 0 || loading}
                            title="Buka pratinjau cetak sesuai filter aktif"
                            className="h-9 rounded-xl bg-blue-800 px-3.5 text-xs font-semibold text-white hover:bg-blue-900"
                        >
                            <FiPrinter className="mr-1.5 h-3.5 w-3.5" aria-hidden="true" />
                            Cetak Laporan
                        </Button>
                    </div>

                    <div className={`transition-opacity ${loading ? 'pointer-events-none opacity-50' : ''}`}>
                        {data.length === 0 ? (
                            <div className="space-y-3 px-4 py-14 text-center">
                                <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800">
                                    <FiInbox className="h-6 w-6 text-slate-400" aria-hidden="true" />
                                </span>
                                <div>
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                                        Tidak ada catatan presensi
                                    </p>
                                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                                        {adaFilterAktif
                                            ? 'Tidak ada data yang cocok dengan filter ini.'
                                            : `Belum ada presensi pada ${periodeLabel}.`}
                                    </p>
                                </div>
                                {adaFilterAktif && (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={resetFilter}
                                        className="h-9 rounded-xl px-3.5 text-xs font-semibold"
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
                                            Daftar presensi guru periode {periodeLabel}
                                        </caption>
                                        <thead>
                                            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                                                <th scope="col" className="px-4 py-3">Tanggal</th>
                                                <th scope="col" className="px-4 py-3">Guru</th>
                                                <th scope="col" className="px-4 py-3">Jam Masuk</th>
                                                <th scope="col" className="px-4 py-3">Jam Pulang</th>
                                                <th scope="col" className="px-4 py-3">Status</th>
                                                <th scope="col" className="px-4 py-3">Bukti Foto</th>
                                                <th scope="col" className="px-4 py-3">Lokasi GPS</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                            {data.map((row) => {
                                                const nama = row.pegawai?.nama_lengkap || row.nip;
                                                return (
                                                    <tr
                                                        key={row.id}
                                                        className="align-middle transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                                    >
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                                {fmtTglPendek(row.tgl_absen)}
                                                            </p>
                                                            <p className="text-[11px] text-slate-400">
                                                                {fmtHari(row.tgl_absen)}
                                                            </p>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-3">
                                                                <Avatar nama={nama} />
                                                                <div className="min-w-0">
                                                                    <p className="text-[13px] font-bold text-slate-800 dark:text-white">
                                                                        {nama}
                                                                    </p>
                                                                    <p className="font-mono text-[11px] text-slate-400">
                                                                        NIP {row.nip}
                                                                    </p>
                                                                    {row.pegawai?.jabatan && (
                                                                        <p className="text-[11px] text-slate-400">
                                                                            {row.pegawai.jabatan}
                                                                        </p>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <Jam
                                                                nilai={row.jam_masuk}
                                                                warna="text-emerald-600 dark:text-emerald-400"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3 whitespace-nowrap">
                                                            <Jam
                                                                nilai={row.jam_keluar}
                                                                warna="text-blue-600 dark:text-blue-400"
                                                            />
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <StatusBadge status={row.status} />
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex items-center gap-2">
                                                                {[
                                                                    { label: 'masuk', url: row.foto_in_url },
                                                                    { label: 'pulang', url: row.foto_out_url },
                                                                ].map((f) => (
                                                                    <div key={f.label} className="text-center">
                                                                        <FotoThumb
                                                                            url={f.url}
                                                                            label={f.label}
                                                                            onClick={() => setFotoRow(row)}
                                                                        />
                                                                        <p className="mt-0.5 text-[10px] font-semibold uppercase text-slate-400">
                                                                            {f.label === 'masuk' ? 'Masuk' : 'Pulang'}
                                                                        </p>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex flex-col gap-1">
                                                                <LokasiLink koordinat={row.location_in} label="GPS Masuk" />
                                                                <LokasiLink koordinat={row.location_out} label="GPS Pulang" />
                                                                <span className="text-[11px] text-slate-400">
                                                                    Jarak {fmtJarak(row.jarak_in)} / {fmtJarak(row.jarak_out)}
                                                                </span>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </ScrollArea>

                                {/* MOBILE: kartu */}
                                <div className="divide-y divide-slate-100 md:hidden dark:divide-slate-800">
                                    {data.map((row) => {
                                        const nama = row.pegawai?.nama_lengkap || row.nip;
                                        return (
                                            <div key={row.id} className="space-y-3 p-3.5">
                                                <div className="flex items-start gap-3">
                                                    <Avatar nama={nama} />
                                                    <div className="min-w-0 flex-1">
                                                        <p className="truncate text-[13px] font-bold text-slate-800 dark:text-white">
                                                            {nama}
                                                        </p>
                                                        <p className="font-mono text-[11px] text-slate-400">NIP {row.nip}</p>
                                                    </div>
                                                    <StatusBadge status={row.status} />
                                                </div>

                                                <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
                                                    {fmtTanggal(row.tgl_absen)}
                                                </p>

                                                <div className="grid grid-cols-2 gap-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                                                    <div>
                                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                            Masuk
                                                        </p>
                                                        <Jam nilai={row.jam_masuk} warna="text-emerald-600 dark:text-emerald-400" />
                                                    </div>
                                                    <div>
                                                        <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                                                            Pulang
                                                        </p>
                                                        <Jam nilai={row.jam_keluar} warna="text-blue-600 dark:text-blue-400" />
                                                    </div>
                                                </div>

                                                <div className="flex items-center justify-between gap-2">
                                                    <div className="flex items-center gap-2">
                                                        <FotoThumb
                                                            besar
                                                            url={row.foto_in_url}
                                                            label="masuk"
                                                            onClick={() => setFotoRow(row)}
                                                        />
                                                        <FotoThumb
                                                            besar
                                                            url={row.foto_out_url}
                                                            label="pulang"
                                                            onClick={() => setFotoRow(row)}
                                                        />
                                                    </div>
                                                    <div className="flex flex-col items-end gap-1">
                                                        <LokasiLink koordinat={row.location_in} label="GPS Masuk" />
                                                        <LokasiLink koordinat={row.location_out} label="GPS Pulang" />
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>

                    {/* PAGINASI */}
                    {laporan?.links && laporan.links.length > 3 && (
                        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 px-3.5 py-3 dark:border-slate-800">
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                                Menampilkan {laporan.from ?? 0}–{laporan.to ?? 0} dari {total} data
                            </span>
                            <nav className="flex items-center gap-1" aria-label="Paginasi">
                                {laporan.links.map((link, idx) => {
                                    const label = labelHalaman(link.label);
                                    const isPrev = label.includes('«');
                                    const isNext = label.includes('»');
                                    const isi = isPrev ? (
                                        <FiChevronLeft className="h-4 w-4" aria-label="Sebelumnya" />
                                    ) : isNext ? (
                                        <FiChevronRight className="h-4 w-4" aria-label="Berikutnya" />
                                    ) : (
                                        label
                                    );

                                    return (
                                        <button
                                            key={idx}
                                            type="button"
                                            disabled={!link.url || loading}
                                            aria-current={link.active ? 'page' : undefined}
                                            onClick={() => link.url && keHalaman(link.url)}
                                            className={`flex h-9 min-w-9 items-center justify-center rounded-lg px-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                                                link.active
                                                    ? 'bg-blue-800 text-white'
                                                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                                            }`}
                                        >
                                            {isi}
                                        </button>
                                    );
                                })}
                            </nav>
                        </div>
                    )}
                </div>
            </div>

            {/* DIALOG BUKTI FOTO (masuk & pulang berdampingan) */}
            <Dialog open={Boolean(fotoRow)} onOpenChange={(open) => !open && setFotoRow(null)}>
                <DialogContent className="max-h-[92vh] overflow-y-auto rounded-2xl sm:max-w-3xl dark:bg-slate-900">
                    {fotoRow && (
                        <>
                            <DialogHeader className="text-left">
                                <DialogTitle className="flex items-center gap-2 text-sm font-bold text-slate-800 dark:text-white">
                                    <FiImage className="text-blue-700 dark:text-blue-400" aria-hidden="true" />
                                    Bukti Presensi
                                </DialogTitle>
                                <DialogDescription className="text-xs text-slate-500 dark:text-slate-400">
                                    {fotoRow.pegawai?.nama_lengkap || fotoRow.nip} · {fmtTanggal(fotoRow.tgl_absen)}
                                </DialogDescription>
                            </DialogHeader>

                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                <PanelFoto
                                    judul="Foto Masuk"
                                    url={fotoRow.foto_in_url}
                                    waktu={fotoRow.jam_masuk}
                                    lokasi={fotoRow.location_in}
                                    jarak={fotoRow.jarak_in}
                                    warna="text-emerald-700 dark:text-emerald-400"
                                />
                                <PanelFoto
                                    judul="Foto Pulang"
                                    url={fotoRow.foto_out_url}
                                    waktu={fotoRow.jam_keluar}
                                    lokasi={fotoRow.location_out}
                                    jarak={fotoRow.jarak_out}
                                    warna="text-blue-700 dark:text-blue-400"
                                />
                            </div>
                        </>
                    )}
                </DialogContent>
            </Dialog>

            {/* DIALOG PENGATURAN & PRATINJAU CETAK */}
            <DialogCetak
                cetak={cetak}
                opsi={opsiCetak}
                setOpsi={setOpsiCetak}
                onTutup={tutupCetak}
                onUlang={ulangCetak}
                onCetak={cetakSekarang}
                menyiapkan={menyiapkanCetak}
            />

            {/* AREA CETAK: hanya tampil saat window.print(), semua baris */}
            {cetak.buka &&
                cetak.status === 'siap' &&
                cetak.rows.length > 0 &&
                typeof document !== 'undefined' &&
                createPortal(
                    <div id="cetak-root">
                        <style>{`
                            @page { size: A4 ${opsiCetak.orientasi}; margin: 12mm; }
                            #cetak-root { display: none; }
                            @media print {
                                html body, html body[data-scroll-locked] {
                                    height: auto !important;
                                    overflow: visible !important;
                                    position: static !important;
                                    margin: 0 !important;
                                    padding: 0 !important;
                                    background: #fff !important;
                                }
                                body > *:not(#cetak-root) { display: none !important; }
                                #cetak-root {
                                    display: block !important;
                                    -webkit-print-color-adjust: exact;
                                    print-color-adjust: exact;
                                }
                                #cetak-root thead { display: table-header-group; }
                                #cetak-root tr { break-inside: avoid; page-break-inside: avoid; }
                            }
                        `}</style>
                        <LembarLaporan
                            rows={cetak.rows}
                            meta={cetak.meta}
                            foto={opsiCetak.foto}
                        />
                    </div>,
                    document.body,
                )}
        </AdminLayout>
    );
}