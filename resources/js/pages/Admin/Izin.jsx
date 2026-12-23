import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import {
    FiAlertCircle,
    FiCalendar,
    FiCheck,
    FiCheckCircle,
    FiChevronLeft,
    FiChevronRight,
    FiClock,
    FiExternalLink,
    FiEye,
    FiFileText,
    FiInbox,
    FiLoader,
    FiPaperclip,
    FiRefreshCw,
    FiSearch,
    FiX,
    FiXCircle,
} from 'react-icons/fi';
import AdminLayout from '@/components/admin-layout';
import { ListSkeleton, TableSkeleton } from '@/components/data-skeleton';
import { toastSuccess } from '@/lib/swal';
import { useConfirm } from '@/components/confirm-provider';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetFooter,
    SheetHeader,
    SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';

/* -------------------------------------------------------------------------- */
/*  Konstanta                                                                 */
/* -------------------------------------------------------------------------- */

const BASE_URL = '/admin/izin';

const FOCUS_RING =
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-blue-400 dark:focus-visible:ring-offset-slate-950';

const CARD =
    'rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900';

const STATUS_META = {
    Menunggu: {
        Icon: FiClock,
        cls: 'bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700',
    },
    Disetujui: {
        Icon: FiCheckCircle,
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950 dark:text-emerald-300 dark:border-emerald-900',
    },
    Ditolak: {
        Icon: FiXCircle,
        cls: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900',
    },
};

const TABS = [
    { key: 'pending', label: 'Menunggu' },
    { key: 'approved', label: 'Disetujui' },
    { key: 'rejected', label: 'Ditolak' },
    { key: 'all', label: 'Semua' },
];

const JENIS_OPTIONS = [
    { value: 'all', label: 'Semua jenis' },
    { value: 'izin', label: 'Izin' },
    { value: 'sakit', label: 'Sakit' },
];

const ALASAN_CEPAT = [
    'Bukti tidak jelas',
    'Bukti belum dilampirkan',
    'Tanggal bentrok dengan jadwal mengajar',
    'Pengajuan tidak sesuai ketentuan',
];

const MS_HARI = 86400000;

/* -------------------------------------------------------------------------- */
/*  Helper                                                                    */
/* -------------------------------------------------------------------------- */

const parseTanggal = (nilai) => {
    if (!nilai) return null;
    const d = new Date(`${nilai}`.substring(0, 10) + 'T00:00:00');
    return Number.isNaN(d.getTime()) ? null : d;
};

const fmtTanggal = (nilai) => {
    const d = parseTanggal(nilai);
    if (!d) return nilai || '-';
    return d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
};

const fmtPeriode = (mulai, selesai) => {
    const a = fmtTanggal(mulai);
    const b = fmtTanggal(selesai);
    return a === b ? a : `${a} – ${b}`;
};

const hitungDurasi = (mulai, selesai) => {
    const a = parseTanggal(mulai);
    const b = parseTanggal(selesai);
    if (!a || !b) return null;
    const n = Math.round((b - a) / MS_HARI) + 1;
    return n > 0 ? n : null;
};

const selisihDariHariIni = (nilai) => {
    const d = parseTanggal(nilai);
    if (!d) return null;
    const hariIni = new Date();
    hariIni.setHours(0, 0, 0, 0);
    return Math.round((d - hariIni) / MS_HARI);
};

/** Penanda pengajuan mendesak (hanya untuk yang masih menunggu). */
const hitungUrgensi = (item) => {
    if (item.status_approval !== 'pending') return null;

    const dariMulai = selisihDariHariIni(item.tgl_mulai);
    const dariSelesai = selisihDariHariIni(item.tgl_selesai);
    if (dariMulai === null) return null;

    if (dariSelesai !== null && dariSelesai < 0) return { label: 'Periode terlewat', tone: 'rose' };
    if (dariMulai < 0) return { label: 'Sedang berjalan', tone: 'rose' };
    if (dariMulai === 0) return { label: 'Mulai hari ini', tone: 'rose' };
    if (dariMulai <= 2) return { label: `Mulai ${dariMulai} hari lagi`, tone: 'amber' };
    return null;
};

const inisial = (nama = '') =>
    nama
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((k) => k[0]?.toUpperCase())
        .join('') || '?';

const adalahGambar = (url) => /\.(png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(url ?? '');

const labelHalaman = (label) => label.replace('&laquo;', '«').replace('&raquo;', '»');

/* -------------------------------------------------------------------------- */
/*  Komponen kecil                                                            */
/* -------------------------------------------------------------------------- */

function Avatar({ nama, besar = false }) {
    return (
        <span
            aria-hidden="true"
            className={`inline-flex shrink-0 items-center justify-center rounded-full bg-blue-50 font-bold text-blue-800 ring-1 ring-blue-100 dark:bg-blue-950 dark:text-blue-200 dark:ring-blue-900 ${
                besar ? 'h-11 w-11 text-sm' : 'h-9 w-9 text-xs'
            }`}
        >
            {inisial(nama)}
        </span>
    );
}

function StatusBadge({ status }) {
    const meta = STATUS_META[status] ?? STATUS_META.Menunggu;
    const { Icon } = meta;
    return (
        <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${meta.cls}`}
        >
            <Icon className="h-3 w-3" aria-hidden="true" />
            {status}
        </span>
    );
}

function JenisBadge({ jenis }) {
    const j = `${jenis ?? ''}`.toLowerCase();
    const cls = j.includes('sakit')
        ? 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900'
        : j.includes('izin')
          ? 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950 dark:text-sky-300 dark:border-sky-900'
          : 'bg-slate-50 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700';
    return (
        <span
            className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${cls}`}
        >
            {jenis}
        </span>
    );
}

function UrgensiBadge({ item }) {
    const u = hitungUrgensi(item);
    if (!u) return null;
    const cls =
        u.tone === 'rose'
            ? 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950 dark:text-rose-300 dark:border-rose-900'
            : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950 dark:text-amber-300 dark:border-amber-900';
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}
        >
            <FiAlertCircle className="h-3 w-3" aria-hidden="true" />
            {u.label}
        </span>
    );
}

function Checkbox({ checked, onChange, label, disabled = false }) {
    return (
        <label
            className={`inline-flex items-center justify-center p-3 -m-3 ${
                disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer'
            }`}
        >
            <input
                type="checkbox"
                checked={checked}
                onChange={onChange}
                disabled={disabled}
                aria-label={label}
                className="peer sr-only"
            />
            <span
                aria-hidden="true"
                className="flex h-5 w-5 items-center justify-center rounded-md border-2 border-slate-300 bg-white transition peer-checked:border-blue-700 peer-checked:bg-blue-700 peer-focus-visible:ring-2 peer-focus-visible:ring-blue-500 peer-focus-visible:ring-offset-2 dark:border-slate-600 dark:bg-slate-900 dark:peer-checked:border-blue-500 dark:peer-checked:bg-blue-600 dark:peer-focus-visible:ring-offset-slate-900"
            >
                <FiCheck
                    className="h-3 w-3 text-white opacity-0 transition peer-checked:opacity-100"
                    aria-hidden="true"
                />
            </span>
        </label>
    );
}

function AksiCepat({ onSetujui, onTolak, disabled = false, memproses = false, besar = false }) {
    const ukuran = besar ? 'h-10 flex-1 text-xs' : 'h-9 text-[11px]';
    return (
        <>
            <button
                type="button"
                onClick={onTolak}
                disabled={disabled}
                className={`${ukuran} ${FOCUS_RING} inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 px-3 font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50`}
            >
                <FiX className="h-3.5 w-3.5" aria-hidden="true" />
                Tolak
            </button>
            <button
                type="button"
                onClick={onSetujui}
                disabled={disabled}
                className={`${ukuran} ${FOCUS_RING} inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60`}
            >
                {memproses ? (
                    <FiLoader className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                ) : (
                    <FiCheck className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                Setujui
            </button>
        </>
    );
}

function InfoItem({ label, children }) {
    return (
        <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">{label}</p>
            <div className="mt-0.5 text-[13px] font-semibold text-slate-800 dark:text-slate-100">
                {children}
            </div>
        </div>
    );
}

function EmptyState({ adaFilter, onReset }) {
    return (
        <div className="space-y-3 px-4 py-14 text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800">
                <FiInbox className="h-6 w-6 text-slate-400" aria-hidden="true" />
            </span>
            <div>
                <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                    {adaFilter ? 'Tidak ada hasil yang cocok' : 'Belum ada pengajuan'}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {adaFilter
                        ? 'Coba ubah kata kunci atau jenis pengajuan.'
                        : 'Pengajuan pada status ini akan muncul di sini.'}
                </p>
            </div>
            {adaFilter && (
                <button
                    type="button"
                    onClick={onReset}
                    className={`inline-flex h-9 items-center rounded-xl border border-slate-200 px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                >
                    Reset filter
                </button>
            )}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Halaman                                                                   */
/* -------------------------------------------------------------------------- */

export default function IzinAdmin({ daftarIzin, filter = {}, statistik = {} }) {
    const confirm = useConfirm();

    const statusAktif = filter?.status ?? 'pending';
    const jenisAktif = filter?.jenis ?? 'all';
    const data = daftarIzin?.data ?? [];

    const [cari, setCari] = useState(filter?.cari ?? '');
    const [terpilih, setTerpilih] = useState([]);
    const [prosesId, setProsesId] = useState(null);
    const [prosesMassal, setProsesMassal] = useState(null); // 'approved' | 'rejected' | null
    const [itemDetail, setItemDetail] = useState(null);
    const [dialogTolak, setDialogTolak] = useState(null); // { items, massal }
    const [alasanTolak, setAlasanTolak] = useState('');
    const [errorAlasan, setErrorAlasan] = useState('');
    const [prosesTolak, setProsesTolak] = useState(false);
    const [memuat, setMemuat] = useState(false);

    const opsiMemuat = {
        preserveState: true,
        preserveScroll: true,
        onStart: () => setMemuat(true),
        onFinish: () => setMemuat(false),
    };

    /* ---------------------------- Turunan data ---------------------------- */

    const hitung = {
        pending: statistik?.pending ?? 0,
        approved: statistik?.approved ?? 0,
        rejected: statistik?.rejected ?? 0,
    };
    hitung.all = hitung.pending + hitung.approved + hitung.rejected;

    const pendingTampil = useMemo(
        () => data.filter((i) => i.status_approval === 'pending'),
        [data]
    );
    const semuaTerpilih =
        pendingTampil.length > 0 && pendingTampil.every((i) => terpilih.includes(i.id));
    const jumlahMendesak = useMemo(() => data.filter((i) => hitungUrgensi(i)).length, [data]);
    const adaFilterAktif = Boolean(cari) || jenisAktif !== 'all';

    /* ------------------------------ Efek samping ------------------------------ */

    // Bersihkan pilihan yang sudah tidak ada di halaman/filter saat ini.
    useEffect(() => {
        const idPending = data.filter((i) => i.status_approval === 'pending').map((i) => i.id);
        setTerpilih((prev) => prev.filter((id) => idPending.includes(id)));
    }, [daftarIzin]);

    // Nilai terbaru untuk navigasi & pengecekan debounce (hindari closure basi).
    const stateRef = useRef({});
    stateRef.current = { status: statusAktif, cari, jenis: jenisAktif };
    const filterRef = useRef(filter);
    filterRef.current = filter;

    const terapkanFilter = (next = {}) => {
        const nilai = { ...stateRef.current, ...next };
        const params = { status: nilai.status };
        if (nilai.cari) params.cari = nilai.cari;
        if (nilai.jenis && nilai.jenis !== 'all') params.jenis = nilai.jenis;
        router.get(BASE_URL, params, opsiMemuat);
    };

    // Pencarian otomatis (debounce) saat mengetik.
    const pertamaRender = useRef(true);
    useEffect(() => {
        if (pertamaRender.current) {
            pertamaRender.current = false;
            return;
        }
        if (cari === (filterRef.current?.cari ?? '')) return;

        const t = setTimeout(() => {
            if (cari === (filterRef.current?.cari ?? '')) return;
            terapkanFilter();
        }, 450);
        return () => clearTimeout(t);
    }, [cari]);

    /* -------------------------------- Aksi -------------------------------- */

    const gantiStatus = (status) => {
        if (status === statusAktif) return;
        setTerpilih([]);
        terapkanFilter({ status });
    };

    const gantiJenis = (jenis) => {
        if (jenis === jenisAktif) return;
        setTerpilih([]);
        terapkanFilter({ jenis });
    };

    const submitCari = (e) => {
        e.preventDefault();
        terapkanFilter();
    };

    const resetCari = () => {
        setCari('');
        terapkanFilter({ cari: '' });
    };

    const resetSemuaFilter = () => {
        setCari('');
        terapkanFilter({ cari: '', jenis: 'all' });
    };

    const togglePilih = (id) =>
        setTerpilih((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

    const togglePilihSemua = () =>
        setTerpilih(semuaTerpilih ? [] : pendingTampil.map((i) => i.id));

    // Satu permintaan keputusan; resolve true saat server menerima perubahan.
    const kirimKeputusan = (item, status, catatan) =>
        new Promise((resolve) => {
            let berhasil = false;
            router.patch(
                `${BASE_URL}/${item.id}`,
                { status_approval: status, ...(catatan ? { catatan_admin: catatan } : {}) },
                {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => {
                        berhasil = true;
                    },
                    onFinish: () => resolve(berhasil),
                }
            );
        });

    // Berurutan: Inertia membatalkan kunjungan sebelumnya jika dijalankan bersamaan.
    const prosesBatch = async (items, status, catatan) => {
        setProsesMassal(status);
        let berhasil = 0;

        for (const item of items) {
            if (await kirimKeputusan(item, status, catatan)) berhasil += 1;
        }

        setProsesMassal(null);
        setTerpilih([]);
        if (berhasil > 0) {
            const aksi = status === 'approved' ? 'disetujui' : 'ditolak';
            toastSuccess(
                berhasil === items.length
                    ? `${berhasil} pengajuan ${aksi}`
                    : `${berhasil} dari ${items.length} pengajuan berhasil ${aksi}`
            );
        }
    };

    const setujui = async (item) => {
        const ok = await confirm({
            title: 'Setujui pengajuan?',
            text: `${item.nama} · ${item.jenis} · ${fmtPeriode(item.tgl_mulai, item.tgl_selesai)}`,
            confirmText: 'Setujui',
        });
        if (!ok) return;

        setItemDetail(null);
        router.patch(
            `${BASE_URL}/${item.id}`,
            { status_approval: 'approved' },
            {
                preserveScroll: true,
                onStart: () => setProsesId(item.id),
                onFinish: () => setProsesId(null),
                onSuccess: () => toastSuccess('Pengajuan disetujui'),
            }
        );
    };

    const setujuiTerpilih = async () => {
        const items = data.filter(
            (i) => terpilih.includes(i.id) && i.status_approval === 'pending'
        );
        if (items.length === 0) return;

        const ok = await confirm({
            title: `Setujui ${items.length} pengajuan?`,
            text: 'Semua pengajuan yang dipilih akan disetujui sekaligus.',
            confirmText: 'Setujui semua',
        });
        if (!ok) return;

        await prosesBatch(items, 'approved');
    };

    const bukaDialogTolak = (item) => {
        setDialogTolak({ items: [item], massal: false });
        setAlasanTolak('');
        setErrorAlasan('');
    };

    const bukaDialogTolakMassal = () => {
        const items = data.filter(
            (i) => terpilih.includes(i.id) && i.status_approval === 'pending'
        );
        if (items.length === 0) return;

        setDialogTolak({ items, massal: true });
        setAlasanTolak('');
        setErrorAlasan('');
    };

    const tambahAlasanCepat = (alasan) => {
        setErrorAlasan('');
        setAlasanTolak((prev) => {
            const dasar = prev.trim();
            if (!dasar) return alasan;
            return `${dasar.replace(/[.;,]$/, '')}. ${alasan}`;
        });
    };

    const submitTolak = async (e) => {
        e?.preventDefault();
        if (!dialogTolak) return;

        const trim = alasanTolak.trim();
        if (trim.length < 5) {
            setErrorAlasan('Alasan minimal 5 karakter.');
            return;
        }

        if (dialogTolak.massal) {
            const items = dialogTolak.items;
            setDialogTolak(null);
            await prosesBatch(items, 'rejected', trim);
            return;
        }

        setProsesTolak(true);
        const berhasil = await kirimKeputusan(dialogTolak.items[0], 'rejected', trim);
        setProsesTolak(false);
        if (berhasil) {
            toastSuccess('Pengajuan ditolak');
            setDialogTolak(null);
        }
    };

    const setujuiDariDetail = (item) => {
        setItemDetail(null);
        setujui(item);
    };

    const tolakDariDetail = (item) => {
        setItemDetail(null);
        bukaDialogTolak(item);
    };

    const sibuk = (id) => Boolean(prosesMassal) || prosesId === id;

    /* -------------------------------- Render -------------------------------- */

    return (
        <AdminLayout title="Validasi Pengajuan Izin">
            <Head title="Validasi Izin - SIPRES Guru Admin" />

            <div className="space-y-4 pb-4">
                {/* HEADER */}
                <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                        <p className="text-[11px] font-semibold tracking-wider text-blue-700 uppercase dark:text-blue-400">
                            Manajemen Izin
                        </p>
                        <h2 className="text-xl font-black text-slate-800 dark:text-white">
                            Validasi Pengajuan Izin
                        </h2>
                        <p className="mt-1 max-w-2xl text-sm text-slate-500 dark:text-slate-400">
                            Tinjau pengajuan izin dan sakit guru, lalu setujui atau tolak dengan
                            alasan yang jelas.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() =>
                            router.reload({
                                preserveScroll: true,
                                onStart: () => setMemuat(true),
                                onFinish: () => setMemuat(false),
                            })
                        }
                        disabled={memuat}
                        className={`inline-flex h-10 shrink-0 items-center gap-2 self-start rounded-xl border border-slate-200 bg-white px-3.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 sm:self-auto dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                    >
                        <FiRefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        Perbarui
                    </button>
                </header>

                {/* PERINGATAN MENDESAK */}
                {jumlahMendesak > 0 && (
                    <div
                        role="status"
                        className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-100"
                    >
                        <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-200">
                            <FiAlertCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                        <p className="text-xs leading-relaxed sm:text-[13px]">
                            <span className="font-bold">{jumlahMendesak} pengajuan</span> di halaman
                            ini mendesak — tanggalnya sudah dekat, sedang berjalan, atau terlewat.
                        </p>
                    </div>
                )}

                {/* TOOLBAR: tab status + pencarian + filter jenis */}
                <section className={`${CARD} p-3 shadow-xs sm:p-4`}>
                    <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                        <nav
                            aria-label="Filter status pengajuan"
                            className="-mx-1 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 lg:mx-0 dark:bg-slate-800/70"
                        >
                            {TABS.map((t) => {
                                const aktif = statusAktif === t.key;
                                return (
                                    <button
                                        key={t.key}
                                        type="button"
                                        onClick={() => gantiStatus(t.key)}
                                        aria-current={aktif ? 'page' : undefined}
                                        className={`inline-flex h-9 shrink-0 items-center gap-2 rounded-lg px-3.5 text-xs font-semibold transition ${FOCUS_RING} ${
                                            aktif
                                                ? 'bg-white text-blue-800 shadow-sm dark:bg-slate-700 dark:text-white'
                                                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
                                        }`}
                                    >
                                        {t.label}
                                        <span
                                            className={`rounded-full px-1.5 py-px text-[10px] font-bold ${
                                                aktif
                                                    ? 'bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200'
                                                    : 'bg-slate-200/80 text-slate-600 dark:bg-slate-700 dark:text-slate-300'
                                            }`}
                                        >
                                            {hitung[t.key]}
                                        </span>
                                    </button>
                                );
                            })}
                        </nav>

                        <div className="flex flex-col gap-2 sm:flex-row lg:items-center">
                            <form
                                onSubmit={submitCari}
                                role="search"
                                className="relative flex-1 sm:w-64 sm:flex-none"
                            >
                                <FiSearch
                                    className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
                                    aria-hidden="true"
                                />
                                <input
                                    type="text"
                                    inputMode="search"
                                    value={cari}
                                    onChange={(e) => setCari(e.target.value)}
                                    placeholder="Cari nama guru..."
                                    aria-label="Cari nama guru"
                                    className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 pr-9 pl-9 text-sm font-medium text-slate-800 transition outline-none placeholder:text-slate-400 focus:border-blue-600 focus:bg-white focus:ring-2 focus:ring-blue-600/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400"
                                />
                                {cari && (
                                    <button
                                        type="button"
                                        onClick={resetCari}
                                        aria-label="Hapus pencarian"
                                        className={`absolute top-1/2 right-1.5 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200 ${FOCUS_RING}`}
                                    >
                                        <FiX className="h-3.5 w-3.5" aria-hidden="true" />
                                    </button>
                                )}
                            </form>

                            <Select value={jenisAktif} onValueChange={gantiJenis}>
                                <SelectTrigger
                                    aria-label="Filter jenis pengajuan"
                                    className={`h-10 rounded-xl border-slate-200 bg-slate-50 text-sm font-semibold text-slate-700 sm:w-40 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 ${FOCUS_RING}`}
                                >
                                    <SelectValue placeholder="Semua jenis" />
                                </SelectTrigger>
                                <SelectContent>
                                    {JENIS_OPTIONS.map((o) => (
                                        <SelectItem key={o.value} value={o.value}>
                                            {o.label}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                </section>

                {/* DAFTAR */}
                <section
                    className={`${CARD} overflow-hidden`}
                    aria-label="Daftar pengajuan izin"
                    aria-busy={memuat}
                >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-6 dark:border-slate-800">
                        <h3 className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            Daftar pengajuan
                        </h3>
                        {pendingTampil.length > 0 && (
                            <p className="text-[11px] font-medium text-slate-400 dark:text-slate-500">
                                {pendingTampil.length} menunggu di halaman ini
                            </p>
                        )}
                    </div>

                    {memuat ? (
                        <>
                            <div className="hidden md:block">
                                <TableSkeleton rows={5} cols={6} />
                            </div>
                            <div className="md:hidden">
                                <ListSkeleton items={3} />
                            </div>
                        </>
                    ) : data.length === 0 ? (
                        <EmptyState adaFilter={adaFilterAktif} onReset={resetSemuaFilter} />
                    ) : (
                        <>
                            {/* DESKTOP */}
                            <ScrollArea className="hidden w-full md:block">
                                <table className="w-full min-w-[780px] border-collapse text-left">
                                    <caption className="sr-only">
                                        Daftar pengajuan izin dan sakit guru
                                    </caption>
                                    <thead>
                                        <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-400">
                                            <th scope="col" className="w-10 py-3 pr-0 pl-4">
                                                {pendingTampil.length > 0 && (
                                                    <Checkbox
                                                        checked={semuaTerpilih}
                                                        onChange={togglePilihSemua}
                                                        disabled={Boolean(prosesMassal)}
                                                        label="Pilih semua pengajuan yang menunggu"
                                                    />
                                                )}
                                            </th>
                                            <th scope="col" className="px-4 py-3">
                                                Guru
                                            </th>
                                            <th scope="col" className="px-4 py-3">
                                                Jenis
                                            </th>
                                            <th scope="col" className="px-4 py-3">
                                                Periode
                                            </th>
                                            <th scope="col" className="px-4 py-3">
                                                Status
                                            </th>
                                            <th scope="col" className="px-4 py-3 text-right">
                                                Aksi
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {data.map((item) => {
                                            const pending = item.status_approval === 'pending';
                                            const dipilih = terpilih.includes(item.id);
                                            const durasi = hitungDurasi(
                                                item.tgl_mulai,
                                                item.tgl_selesai
                                            );

                                            return (
                                                <tr
                                                    key={item.id}
                                                    className={`align-top transition ${
                                                        dipilih
                                                            ? 'bg-blue-50/60 dark:bg-blue-950/30'
                                                            : 'hover:bg-slate-50/80 dark:hover:bg-slate-800/40'
                                                    }`}
                                                >
                                                    <td className="w-10 py-4 pr-0 pl-4">
                                                        {pending && (
                                                            <Checkbox
                                                                checked={dipilih}
                                                                onChange={() => togglePilih(item.id)}
                                                                disabled={Boolean(prosesMassal)}
                                                                label={`Pilih pengajuan ${item.nama}`}
                                                            />
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <button
                                                            type="button"
                                                            onClick={() => setItemDetail(item)}
                                                            className={`group flex items-start gap-3 rounded-lg text-left ${FOCUS_RING}`}
                                                        >
                                                            <Avatar nama={item.nama} />
                                                            <span className="min-w-0">
                                                                <span className="block text-[13px] font-bold text-slate-800 group-hover:text-blue-800 dark:text-slate-100 dark:group-hover:text-blue-300">
                                                                    {item.nama}
                                                                </span>
                                                                <span className="block text-[11px] text-slate-400">
                                                                    {item.jabatan ?? item.nip}
                                                                </span>
                                                                <span className="mt-1 line-clamp-1 block max-w-[240px] text-xs text-slate-500 dark:text-slate-400">
                                                                    {item.keterangan}
                                                                </span>
                                                                <span
                                                                    className={`mt-1 inline-flex items-center gap-1 text-[11px] font-medium ${
                                                                        item.bukti_url
                                                                            ? 'text-blue-700 dark:text-blue-300'
                                                                            : 'text-slate-400'
                                                                    }`}
                                                                >
                                                                    <FiPaperclip
                                                                        className="h-3 w-3"
                                                                        aria-hidden="true"
                                                                    />
                                                                    {item.bukti_url
                                                                        ? 'Ada bukti'
                                                                        : 'Tanpa bukti'}
                                                                </span>
                                                            </span>
                                                        </button>
                                                    </td>
                                                    <td className="px-4 py-4">
                                                        <JenisBadge jenis={item.jenis} />
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                            {fmtPeriode(
                                                                item.tgl_mulai,
                                                                item.tgl_selesai
                                                            )}
                                                        </p>
                                                        <p className="mt-0.5 text-[11px] text-slate-400">
                                                            {durasi ? `${durasi} hari` : ''}
                                                            {durasi && item.diajukan ? ' · ' : ''}
                                                            {item.diajukan
                                                                ? `diajukan ${item.diajukan}`
                                                                : ''}
                                                        </p>
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex flex-col items-start gap-1.5">
                                                            <StatusBadge status={item.status} />
                                                            <UrgensiBadge item={item} />
                                                        </div>
                                                        {item.catatan_admin && (
                                                            <p className="mt-1.5 line-clamp-2 max-w-[180px] text-[11px] text-rose-600 dark:text-rose-300">
                                                                {item.catatan_admin}
                                                            </p>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3.5">
                                                        <div className="flex items-center justify-end gap-1.5">
                                                            <button
                                                                type="button"
                                                                onClick={() => setItemDetail(item)}
                                                                aria-label={`Lihat detail pengajuan ${item.nama}`}
                                                                title="Lihat detail"
                                                                className={`inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 ${FOCUS_RING}`}
                                                            >
                                                                <FiEye
                                                                    className="h-4 w-4"
                                                                    aria-hidden="true"
                                                                />
                                                            </button>
                                                            {pending && (
                                                                <AksiCepat
                                                                    disabled={sibuk(item.id)}
                                                                    memproses={prosesId === item.id}
                                                                    onSetujui={() => setujui(item)}
                                                                    onTolak={() =>
                                                                        bukaDialogTolak(item)
                                                                    }
                                                                />
                                                            )}
                                                        </div>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </ScrollArea>

                            {/* MOBILE */}
                            <div className="md:hidden">
                                {pendingTampil.length > 0 && (
                                    <div className="flex items-center gap-2.5 border-b border-slate-100 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                                        <Checkbox
                                            checked={semuaTerpilih}
                                            onChange={togglePilihSemua}
                                            disabled={Boolean(prosesMassal)}
                                            label="Pilih semua pengajuan yang menunggu"
                                        />
                                        <button
                                            type="button"
                                            onClick={togglePilihSemua}
                                            disabled={Boolean(prosesMassal)}
                                            className={`inline-flex min-h-10 flex-1 items-center text-left disabled:opacity-50 ${FOCUS_RING}`}
                                        >
                                            Pilih semua yang menunggu ({pendingTampil.length})
                                        </button>
                                    </div>
                                )}

                                <div className="divide-y divide-slate-100 dark:divide-slate-800">
                                    {data.map((item) => {
                                        const pending = item.status_approval === 'pending';
                                        const dipilih = terpilih.includes(item.id);
                                        const durasi = hitungDurasi(
                                            item.tgl_mulai,
                                            item.tgl_selesai
                                        );

                                        return (
                                            <article
                                                key={item.id}
                                                className={`space-y-3 p-4 transition ${
                                                    dipilih
                                                        ? 'bg-blue-50/60 dark:bg-blue-950/30'
                                                        : ''
                                                }`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    {pending && (
                                                        <div className="pt-1">
                                                            <Checkbox
                                                                checked={dipilih}
                                                                onChange={() =>
                                                                    togglePilih(item.id)
                                                                }
                                                                disabled={Boolean(prosesMassal)}
                                                                label={`Pilih pengajuan ${item.nama}`}
                                                            />
                                                        </div>
                                                    )}
                                                    <button
                                                        type="button"
                                                        onClick={() => setItemDetail(item)}
                                                        className={`flex min-w-0 flex-1 items-start gap-3 rounded-xl text-left ${FOCUS_RING}`}
                                                    >
                                                        <Avatar nama={item.nama} />
                                                        <span className="min-w-0 flex-1">
                                                            <span className="block truncate text-sm font-bold text-slate-800 dark:text-slate-100">
                                                                {item.nama}
                                                            </span>
                                                            <span className="block truncate text-[11px] text-slate-400">
                                                                {item.jabatan ?? item.nip}
                                                            </span>
                                                            {item.diajukan && (
                                                                <span className="mt-0.5 block text-[11px] text-slate-400">
                                                                    Diajukan {item.diajukan}
                                                                </span>
                                                            )}
                                                        </span>
                                                    </button>
                                                    <StatusBadge status={item.status} />
                                                </div>

                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <JenisBadge jenis={item.jenis} />
                                                    <UrgensiBadge item={item} />
                                                </div>

                                                <div className="grid grid-cols-2 gap-3 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                            Periode
                                                        </p>
                                                        <p className="mt-0.5 flex items-center gap-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                            <FiCalendar
                                                                className="h-3 w-3 shrink-0 text-slate-400"
                                                                aria-hidden="true"
                                                            />
                                                            <span className="truncate">
                                                                {fmtPeriode(
                                                                    item.tgl_mulai,
                                                                    item.tgl_selesai
                                                                )}
                                                            </span>
                                                        </p>
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p className="text-[10px] font-semibold tracking-wider text-slate-400 uppercase">
                                                            Durasi
                                                        </p>
                                                        <p className="mt-0.5 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                            {durasi ? `${durasi} hari` : '-'}
                                                        </p>
                                                    </div>
                                                </div>

                                                {item.keterangan && (
                                                    <p className="line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                                                        {item.keterangan}
                                                    </p>
                                                )}

                                                {item.catatan_admin && (
                                                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-2.5 dark:border-rose-900 dark:bg-rose-950/40">
                                                        <p className="text-[10px] font-bold tracking-wider text-rose-600 uppercase dark:text-rose-300">
                                                            Catatan admin
                                                        </p>
                                                        <p className="mt-0.5 text-xs text-rose-700 dark:text-rose-200">
                                                            {item.catatan_admin}
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-400">
                                                        <FiPaperclip
                                                            className="h-3 w-3"
                                                            aria-hidden="true"
                                                        />
                                                        {item.bukti_url
                                                            ? 'Ada bukti'
                                                            : 'Tanpa bukti'}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => setItemDetail(item)}
                                                        className={`inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                                                    >
                                                        <FiEye
                                                            className="h-3.5 w-3.5"
                                                            aria-hidden="true"
                                                        />
                                                        Lihat detail
                                                    </button>
                                                </div>

                                                {pending && (
                                                    <div className="flex items-center gap-2">
                                                        <AksiCepat
                                                            besar
                                                            disabled={sibuk(item.id)}
                                                            memproses={prosesId === item.id}
                                                            onSetujui={() => setujui(item)}
                                                            onTolak={() => bukaDialogTolak(item)}
                                                        />
                                                    </div>
                                                )}
                                            </article>
                                        );
                                    })}
                                </div>
                            </div>
                        </>
                    )}
                </section>

                {/* BAR AKSI MASSAL */}
                {terpilih.length > 0 && (
                    <div className="sticky bottom-3 z-20 flex flex-col gap-2 rounded-2xl border border-slate-200 bg-white/95 p-3 shadow-lg backdrop-blur sm:flex-row sm:items-center sm:justify-between dark:border-slate-700 dark:bg-slate-900/95">
                        <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                            <span className="font-black text-blue-800 dark:text-blue-300">
                                {terpilih.length}
                            </span>{' '}
                            pengajuan dipilih
                        </p>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setTerpilih([])}
                                disabled={Boolean(prosesMassal)}
                                className={`h-9 rounded-xl px-3 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 disabled:opacity-50 dark:text-slate-300 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={bukaDialogTolakMassal}
                                disabled={Boolean(prosesMassal)}
                                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border border-rose-200 px-3.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50 ${FOCUS_RING}`}
                            >
                                {prosesMassal === 'rejected' ? (
                                    <FiLoader
                                        className="h-3.5 w-3.5 animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <FiX className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                Tolak
                            </button>
                            <button
                                type="button"
                                onClick={setujuiTerpilih}
                                disabled={Boolean(prosesMassal)}
                                className={`inline-flex h-9 items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60 ${FOCUS_RING}`}
                            >
                                {prosesMassal === 'approved' ? (
                                    <FiLoader
                                        className="h-3.5 w-3.5 animate-spin"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <FiCheck className="h-3.5 w-3.5" aria-hidden="true" />
                                )}
                                Setujui
                            </button>
                        </div>
                    </div>
                )}

                {/* PAGINASI */}
                {daftarIzin?.links && daftarIzin.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                            Menampilkan {daftarIzin.from ?? 0}–{daftarIzin.to ?? 0} dari{' '}
                            {daftarIzin.total ?? 0} pengajuan
                        </p>
                        <nav className="flex items-center gap-1" aria-label="Paginasi">
                            {daftarIzin.links.map((link, i) => {
                                const label = labelHalaman(link.label);
                                const isPrev = label.includes('«');
                                const isNext = label.includes('»');
                                const isi = isPrev ? (
                                    <FiChevronLeft
                                        className="h-4 w-4"
                                        aria-label="Sebelumnya"
                                    />
                                ) : isNext ? (
                                    <FiChevronRight
                                        className="h-4 w-4"
                                        aria-label="Berikutnya"
                                    />
                                ) : (
                                    label
                                );

                                if (!link.url) {
                                    return (
                                        <span
                                            key={i}
                                            aria-disabled="true"
                                            className="flex h-9 min-w-9 items-center justify-center rounded-xl px-2 text-xs font-semibold text-slate-300 dark:text-slate-600"
                                        >
                                            {isi}
                                        </span>
                                    );
                                }

                                return (
                                    <Link
                                        key={i}
                                        href={link.url}
                                        preserveScroll
                                        onStart={() => setMemuat(true)}
                                        onFinish={() => setMemuat(false)}
                                        aria-current={link.active ? 'page' : undefined}
                                        className={`flex h-9 min-w-9 items-center justify-center rounded-xl border px-2 text-xs font-semibold transition ${FOCUS_RING} ${
                                            memuat ? 'pointer-events-none opacity-50' : ''
                                        } ${
                                            link.active
                                                ? 'border-blue-800 bg-blue-800 text-white'
                                                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800'
                                        }`}
                                    >
                                        {isi}
                                    </Link>
                                );
                            })}
                        </nav>
                    </div>
                )}
            </div>

            {/* PANEL DETAIL PENGAJUAN */}
            <Sheet open={Boolean(itemDetail)} onOpenChange={(v) => !v && setItemDetail(null)}>
                <SheetContent
                    side="right"
                    className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-lg"
                >
                    {itemDetail && (
                        <>
                            <SheetHeader className="space-y-3 border-b border-slate-100 px-5 py-4 pr-14 text-left dark:border-slate-800">
                                <div className="flex items-start gap-3">
                                    <Avatar nama={itemDetail.nama} besar />
                                    <div className="min-w-0">
                                        <SheetTitle className="truncate text-base">
                                            {itemDetail.nama}
                                        </SheetTitle>
                                        <SheetDescription className="truncate">
                                            {itemDetail.jabatan ?? itemDetail.nip ?? 'Guru'}
                                        </SheetDescription>
                                    </div>
                                </div>
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <StatusBadge status={itemDetail.status} />
                                    <JenisBadge jenis={itemDetail.jenis} />
                                    <UrgensiBadge item={itemDetail} />
                                </div>
                            </SheetHeader>

                            <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                                <div className="grid grid-cols-2 gap-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
                                    <InfoItem label="Periode">
                                        {fmtPeriode(itemDetail.tgl_mulai, itemDetail.tgl_selesai)}
                                    </InfoItem>
                                    <InfoItem label="Durasi">
                                        {hitungDurasi(
                                            itemDetail.tgl_mulai,
                                            itemDetail.tgl_selesai
                                        )
                                            ? `${hitungDurasi(
                                                  itemDetail.tgl_mulai,
                                                  itemDetail.tgl_selesai
                                              )} hari`
                                            : '-'}
                                    </InfoItem>
                                    <InfoItem label="Diajukan">
                                        {itemDetail.diajukan ?? '-'}
                                    </InfoItem>
                                    <InfoItem label="NIP">{itemDetail.nip ?? '-'}</InfoItem>
                                </div>

                                <div>
                                    <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                        Keterangan
                                    </p>
                                    <p className="rounded-xl bg-slate-50 p-3 text-[13px] leading-relaxed whitespace-pre-line text-slate-700 dark:bg-slate-800/60 dark:text-slate-200">
                                        {itemDetail.keterangan || 'Tidak ada keterangan.'}
                                    </p>
                                </div>

                                <div>
                                    <p className="mb-1.5 text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                                        Bukti
                                    </p>
                                    {itemDetail.bukti_url ? (
                                        adalahGambar(itemDetail.bukti_url) ? (
                                            <a
                                                href={itemDetail.bukti_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`block overflow-hidden rounded-xl border border-slate-200 bg-slate-50 transition hover:border-blue-300 dark:border-slate-800 dark:bg-slate-800/60 dark:hover:border-blue-700 ${FOCUS_RING}`}
                                            >
                                                <img
                                                    src={itemDetail.bukti_url}
                                                    alt={`Bukti pengajuan ${itemDetail.nama}`}
                                                    loading="lazy"
                                                    className="max-h-64 w-full object-contain"
                                                />
                                                <span className="flex items-center justify-center gap-1.5 border-t border-slate-200 bg-white/80 px-3 py-2 text-[11px] font-semibold text-slate-600 dark:border-slate-800 dark:bg-slate-900/80 dark:text-slate-300">
                                                    <FiExternalLink
                                                        className="h-3 w-3"
                                                        aria-hidden="true"
                                                    />
                                                    Buka gambar ukuran penuh
                                                </span>
                                            </a>
                                        ) : (
                                            <a
                                                href={itemDetail.bukti_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`flex items-center gap-3 rounded-xl border border-slate-200 p-3 transition hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/60 ${FOCUS_RING}`}
                                            >
                                                <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-blue-50 text-blue-800 dark:bg-blue-950 dark:text-blue-200">
                                                    <FiFileText
                                                        className="h-4 w-4"
                                                        aria-hidden="true"
                                                    />
                                                </span>
                                                <span className="flex-1 text-xs font-semibold text-slate-700 dark:text-slate-200">
                                                    Buka dokumen bukti
                                                </span>
                                                <FiExternalLink
                                                    className="h-4 w-4 text-slate-400"
                                                    aria-hidden="true"
                                                />
                                            </a>
                                        )
                                    ) : (
                                        <p className="rounded-xl border border-dashed border-slate-200 p-3 text-xs text-slate-400 dark:border-slate-700">
                                            Guru tidak melampirkan bukti.
                                        </p>
                                    )}
                                </div>

                                {itemDetail.catatan_admin && (
                                    <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-950/40">
                                        <p className="text-[11px] font-bold tracking-wider text-rose-600 uppercase dark:text-rose-300">
                                            Catatan admin
                                        </p>
                                        <p className="mt-1 text-[13px] text-rose-700 dark:text-rose-200">
                                            {itemDetail.catatan_admin}
                                        </p>
                                    </div>
                                )}
                            </div>

                            <SheetFooter className="flex-row gap-2 border-t border-slate-100 px-5 py-3 sm:space-x-0 dark:border-slate-800">
                                {itemDetail.status_approval === 'pending' ? (
                                    <>
                                        <Button
                                            type="button"
                                            variant="outline"
                                            className="h-10 flex-1 border-rose-200 text-rose-600 hover:bg-rose-50 hover:text-rose-700 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950/50"
                                            onClick={() => tolakDariDetail(itemDetail)}
                                            disabled={sibuk(itemDetail.id)}
                                        >
                                            <FiX className="h-4 w-4" aria-hidden="true" />
                                            Tolak
                                        </Button>
                                        <Button
                                            type="button"
                                            className="h-10 flex-1 bg-emerald-600 text-white hover:bg-emerald-700"
                                            onClick={() => setujuiDariDetail(itemDetail)}
                                            disabled={sibuk(itemDetail.id)}
                                        >
                                            <FiCheck className="h-4 w-4" aria-hidden="true" />
                                            Setujui
                                        </Button>
                                    </>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        className="h-10 w-full"
                                        onClick={() => setItemDetail(null)}
                                    >
                                        Tutup
                                    </Button>
                                )}
                            </SheetFooter>
                        </>
                    )}
                </SheetContent>
            </Sheet>

            {/* DIALOG TOLAK (satuan & massal) */}
            <Dialog
                open={Boolean(dialogTolak)}
                onOpenChange={(v) =>
                    !v && !prosesTolak && !prosesMassal && setDialogTolak(null)
                }
            >
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>
                            {dialogTolak?.massal
                                ? `Tolak ${dialogTolak.items.length} pengajuan?`
                                : 'Tolak pengajuan izin?'}
                        </DialogTitle>
                        <DialogDescription>
                            {dialogTolak?.massal
                                ? `Alasan yang sama akan dikirim ke ${dialogTolak.items.length} pengajuan terpilih.`
                                : `${dialogTolak?.items[0]?.nama ?? ''} · ${
                                      dialogTolak?.items[0]?.jenis ?? ''
                                  } · ${
                                      dialogTolak
                                          ? fmtPeriode(
                                                dialogTolak.items[0].tgl_mulai,
                                                dialogTolak.items[0].tgl_selesai
                                            )
                                          : ''
                                  }`}
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={submitTolak} className="space-y-3">
                        <div>
                            <label
                                htmlFor="alasan-tolak"
                                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                            >
                                Alasan penolakan{' '}
                                <span className="font-normal text-slate-400">
                                    (wajib, min. 5 karakter)
                                </span>
                            </label>

                            <div className="mb-2 flex flex-wrap gap-1.5">
                                {ALASAN_CEPAT.map((a) => (
                                    <button
                                        key={a}
                                        type="button"
                                        onClick={() => tambahAlasanCepat(a)}
                                        className={`rounded-full border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:text-slate-300 dark:hover:border-rose-900 dark:hover:bg-rose-950/40 dark:hover:text-rose-300 ${FOCUS_RING}`}
                                    >
                                        {a}
                                    </button>
                                ))}
                            </div>

                            <textarea
                                id="alasan-tolak"
                                value={alasanTolak}
                                maxLength={500}
                                onChange={(e) => {
                                    setAlasanTolak(e.target.value);
                                    if (errorAlasan) setErrorAlasan('');
                                }}
                                rows={3}
                                placeholder="Tulis alasan agar guru memahami keputusan ini..."
                                aria-invalid={Boolean(errorAlasan)}
                                aria-describedby={`alasan-tolak-hint${
                                    errorAlasan ? ' alasan-tolak-error' : ''
                                }`}
                                className="w-full resize-none rounded-xl border border-slate-200 bg-white p-2.5 text-xs text-slate-800 focus:border-rose-400 focus:ring-2 focus:ring-rose-500/20 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-white"
                            />
                            <div className="mt-1 flex items-center justify-between gap-2">
                                <p
                                    id="alasan-tolak-hint"
                                    className="text-[11px] text-slate-400"
                                >
                                    Alasan akan terlihat oleh guru.
                                </p>
                                <p className="text-[11px] text-slate-400 tabular-nums">
                                    {alasanTolak.length}/500
                                </p>
                            </div>
                            {errorAlasan && (
                                <p
                                    id="alasan-tolak-error"
                                    role="alert"
                                    className="mt-1 text-[11px] font-medium text-rose-600 dark:text-rose-400"
                                >
                                    {errorAlasan}
                                </p>
                            )}
                        </div>

                        <DialogFooter className="gap-2 sm:space-x-0">
                            <Button
                                type="button"
                                variant="outline"
                                onClick={() => setDialogTolak(null)}
                                disabled={prosesTolak || Boolean(prosesMassal)}
                            >
                                Batal
                            </Button>
                            <Button
                                type="submit"
                                className="bg-rose-600 text-white hover:bg-rose-700"
                                disabled={prosesTolak || Boolean(prosesMassal)}
                            >
                                {prosesTolak || prosesMassal === 'rejected' ? (
                                    <>
                                        <FiLoader
                                            className="h-4 w-4 animate-spin"
                                            aria-hidden="true"
                                        />
                                        Memproses...
                                    </>
                                ) : (
                                    <>
                                        <FiX className="h-4 w-4" aria-hidden="true" />
                                        {dialogTolak?.massal ? 'Tolak semua' : 'Tolak pengajuan'}
                                    </>
                                )}
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </AdminLayout>
    );
}
