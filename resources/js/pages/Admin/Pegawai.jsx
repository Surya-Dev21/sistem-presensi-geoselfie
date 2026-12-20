import React, { useEffect, useRef, useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    FiAlertCircle,
    FiCheck,
    FiChevronLeft,
    FiChevronRight,
    FiCopy,
    FiEdit2,
    FiEye,
    FiEyeOff,
    FiGrid,
    FiList,
    FiLoader,
    FiMail,
    FiMessageCircle,
    FiPhone,
    FiPlus,
    FiRotateCcw,
    FiSearch,
    FiTrash2,
    FiUserCheck,
    FiUsers,
    FiX,
} from "react-icons/fi";
import AdminLayout from "@/components/admin-layout";
import { toastSuccess } from "@/lib/swal";
import { useConfirm } from "@/components/confirm-provider";
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select";

/* -------------------------------------------------------------------------- */
/*  Konfigurasi & style                                                       */
/* -------------------------------------------------------------------------- */

const BASE_URL = "/admin/pegawai";
const KUNCI_TAMPILAN = "sipres:pegawai:tampilan";

const FOCUS_RING =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950";

const CARD =
    "rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:bg-slate-900";

const LABEL_CLASS =
    "mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300";

const inputClass = (error) =>
    `h-10 w-full rounded-xl border bg-white px-3 text-sm text-slate-900 transition placeholder:text-slate-400 focus:outline-none focus:ring-2 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500 dark:bg-slate-800 dark:text-white dark:disabled:bg-slate-800/50 ${
        error
            ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-500/60"
            : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/20 dark:border-slate-700"
    }`;

const JENIS_KELAMIN = [
    { value: "L", label: "Laki-laki" },
    { value: "P", label: "Perempuan" },
];

const DATA_AWAL = {
    nip: "",
    nama_lengkap: "",
    jabatan: "",
    jenis_kelamin: "L",
    no_hp: "",
    email: "",
    password: "",
};

// Urutan field di formulir (dipakai untuk memfokuskan error pertama).
const URUTAN_FIELD = ["nip", "nama_lengkap", "jabatan", "email", "no_hp", "password"];

const ELEMEN_FOKUS =
    'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

/* -------------------------------------------------------------------------- */
/*  Helper                                                                    */
/* -------------------------------------------------------------------------- */

function inisial(nama = "") {
    return (
        nama
            .replace(/^(drs?|dra|prof|ir|h|hj)\.?\s+/i, "")
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map((kata) => kata[0])
            .join("")
            .toUpperCase() || "?"
    );
}

// Nomor HP Indonesia -> tautan WhatsApp (08xx -> 628xx).
function linkWhatsApp(nomor = "") {
    const digit = String(nomor).replace(/\D/g, "");
    if (!digit) return null;
    const internasional = digit.startsWith("0")
        ? `62${digit.slice(1)}`
        : digit;
    return `https://wa.me/${internasional}`;
}

// Hanya kirim parameter yang terisi supaya URL tetap bersih.
// `sort` selalu dikirim agar perilaku backend sama seperti sebelumnya.
function bersihkanParams({ cari, jk, sort, page }) {
    const params = {};
    if (cari) params.cari = cari;
    if (jk) params.jk = jk;
    params.sort = sort || "asc";
    if (page > 1) params.page = page;
    return params;
}

/* -------------------------------------------------------------------------- */
/*  Komponen kecil                                                            */
/* -------------------------------------------------------------------------- */

function Avatar({ nama }) {
    return (
        <span
            className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-blue-50 text-xs font-bold text-blue-700 dark:bg-blue-950/60 dark:text-blue-300"
            aria-hidden="true"
        >
            {inisial(nama)}
        </span>
    );
}

function JenisKelaminBadge({ nilai }) {
    const perempuan = nilai === "P";
    return (
        <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs font-medium text-slate-600 dark:text-slate-300">
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    perempuan ? "bg-rose-400" : "bg-blue-500"
                }`}
                aria-hidden="true"
            />
            {perempuan ? "Perempuan" : "Laki-laki"}
        </span>
    );
}

function IconButton({ label, tone, onClick, children }) {
    const warna =
        tone === "danger"
            ? "text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/60"
            : "text-blue-700 hover:bg-blue-50 dark:text-blue-300 dark:hover:bg-blue-950/60";
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label={label}
            title={label}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl transition ${warna} ${FOCUS_RING}`}
        >
            {children}
        </button>
    );
}

function Field({ id, label, error, hint, children }) {
    return (
        <div>
            <label htmlFor={id} className={LABEL_CLASS}>
                {label}
            </label>
            {children}
            {error ? (
                <p
                    id={`${id}-error`}
                    role="alert"
                    className="mt-1 text-xs text-rose-600 dark:text-rose-400"
                >
                    {error}
                </p>
            ) : hint ? (
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
            ) : null}
        </div>
    );
}

function SalinNip({ nip, nama }) {
    const [tersalin, setTersalin] = useState(false);
    const timer = useRef(null);

    useEffect(() => () => clearTimeout(timer.current), []);

    const salin = async () => {
        try {
            await navigator.clipboard.writeText(String(nip));
            setTersalin(true);
            clearTimeout(timer.current);
            timer.current = setTimeout(() => setTersalin(false), 1500);
        } catch {
            // Clipboard API tidak tersedia (mis. koneksi non-HTTPS): abaikan.
        }
    };

    return (
        <>
            <button
                type="button"
                onClick={salin}
                aria-label={`Salin NIP ${nama}`}
                title={tersalin ? "Tersalin" : "Salin NIP"}
                className={`inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${FOCUS_RING}`}
            >
                {tersalin ? (
                    <FiCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                ) : (
                    <FiCopy className="h-3.5 w-3.5" aria-hidden="true" />
                )}
            </button>
            <span className="sr-only" role="status" aria-live="polite">
                {tersalin ? "NIP tersalin" : ""}
            </span>
        </>
    );
}

const TAUTAN_KONTAK = `rounded transition hover:text-blue-700 hover:underline dark:hover:text-blue-300 ${FOCUS_RING}`;

function KontakEmail({ email }) {
    return (
        <p className="flex items-center gap-2 break-all">
            <FiMail className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
            {email ? (
                <a href={`mailto:${email}`} className={TAUTAN_KONTAK}>
                    {email}
                </a>
            ) : (
                "-"
            )}
        </p>
    );
}

function KontakTelepon({ nomor, nama }) {
    const wa = linkWhatsApp(nomor);
    return (
        <p className="flex items-center gap-2 whitespace-nowrap">
            <FiPhone className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
            {nomor ? (
                <>
                    <a href={`tel:${nomor}`} className={`font-mono ${TAUTAN_KONTAK}`}>
                        {nomor}
                    </a>
                    {wa && (
                        <a
                            href={wa}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`Chat WhatsApp ${nama}`}
                            title="Chat WhatsApp"
                            className={`inline-flex h-6 w-6 items-center justify-center rounded-md text-emerald-600 transition hover:bg-emerald-50 dark:text-emerald-400 dark:hover:bg-emerald-950/50 ${FOCUS_RING}`}
                        >
                            <FiMessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                        </a>
                    )}
                </>
            ) : (
                "-"
            )}
        </p>
    );
}

function GuruCard({ p, onEdit, onHapus }) {
    return (
        <article className={`${CARD} flex h-full flex-col p-4 transition-all duration-200 hover:border-blue-300 hover:shadow-md hover:shadow-slate-900/5 dark:hover:border-blue-700 dark:hover:shadow-black/20`}>
            <div className="flex items-start gap-3">
                <Avatar nama={p.nama_lengkap} />
                <div className="min-w-0 flex-1">
                    <h3 className="text-sm leading-snug font-semibold text-slate-900 dark:text-white">
                        {p.nama_lengkap}
                    </h3>
                    <p className="mt-0.5 flex items-center gap-1 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                        {p.nip}
                        <SalinNip nip={p.nip} nama={p.nama_lengkap} />
                    </p>
                </div>
            </div>

            <div className="mt-3 flex-1 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-600 dark:border-slate-800 dark:text-slate-300">
                <p className="font-semibold text-slate-800 dark:text-slate-100">
                    {p.jabatan || "-"}
                </p>
                <KontakEmail email={p.email} />
                <KontakTelepon nomor={p.no_hp} nama={p.nama_lengkap} />
            </div>

            <div className="mt-3 flex items-center justify-between gap-2">
                <JenisKelaminBadge nilai={p.jenis_kelamin} />
                <div className="flex gap-1.5">
                    <button
                        type="button"
                        onClick={() => onEdit(p)}
                        aria-label={`Edit data ${p.nama_lengkap}`}
                        className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700 dark:border-slate-700 dark:text-slate-200 dark:hover:border-blue-700 dark:hover:bg-blue-950/50 dark:hover:text-blue-300 ${FOCUS_RING}`}
                    >
                        <FiEdit2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Edit
                    </button>
                    <button
                        type="button"
                        onClick={() => onHapus(p)}
                        aria-label={`Hapus data ${p.nama_lengkap}`}
                        className={`inline-flex min-h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3 text-xs font-semibold text-slate-500 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600 dark:border-slate-700 dark:text-slate-400 dark:hover:border-rose-900 dark:hover:bg-rose-950/50 dark:hover:text-rose-400 ${FOCUS_RING}`}
                    >
                        <FiTrash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        Hapus
                    </button>
                </div>
            </div>
        </article>
    );
}

function DaftarSkeleton({ tampilan = "tabel" }) {
    const bar = "animate-pulse rounded bg-slate-200 dark:bg-slate-800";
    if (tampilan === "grid") {
        return (
            <div
                aria-hidden="true"
                className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3"
            >
                {[0, 1, 2, 3, 4, 5].map((i) => (
                    <div key={i} className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 flex-shrink-0 rounded-full ${bar}`} />
                            <div className="flex-1 space-y-2">
                                <div className={`h-3.5 w-2/3 ${bar}`} />
                                <div className={`h-3 w-1/3 ${bar}`} />
                            </div>
                        </div>
                        <div className={`h-3 w-1/2 ${bar}`} />
                        <div className={`h-3 w-3/4 ${bar}`} />
                        <div className={`h-10 rounded-xl ${bar}`} />
                    </div>
                ))}
            </div>
        );
    }
    return (
        <div aria-hidden="true">
            <div className="space-y-3 p-3 md:hidden">
                {[0, 1, 2].map((i) => (
                    <div key={i} className="space-y-3 rounded-2xl border border-slate-200/80 p-4 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                            <div className={`h-9 w-9 flex-shrink-0 rounded-full ${bar}`} />
                            <div className="flex-1 space-y-2">
                                <div className={`h-3.5 w-2/3 ${bar}`} />
                                <div className={`h-3 w-1/3 ${bar}`} />
                            </div>
                        </div>
                        <div className={`h-10 rounded-xl ${bar}`} />
                    </div>
                ))}
            </div>
            <div className="hidden divide-y divide-slate-100 md:block dark:divide-slate-800">
                {[0, 1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex items-center gap-6 px-6 py-4">
                        <div className="flex flex-1 items-center gap-3">
                            <div className={`h-9 w-9 flex-shrink-0 rounded-full ${bar}`} />
                            <div className="flex-1 space-y-2">
                                <div className={`h-3.5 w-1/2 ${bar}`} />
                                <div className={`h-3 w-1/4 ${bar}`} />
                            </div>
                        </div>
                        <div className={`h-3.5 w-28 ${bar}`} />
                        <div className={`h-3.5 w-40 ${bar}`} />
                        <div className={`h-3.5 w-20 ${bar}`} />
                        <div className={`h-8 w-20 rounded-xl ${bar}`} />
                    </div>
                ))}
            </div>
        </div>
    );
}

function EmptyState({ adaFilter, onReset, onTambah }) {
    return (
        <div className="flex flex-col items-center justify-center gap-3 px-4 py-14 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-500">
                {adaFilter ? (
                    <FiSearch className="h-5 w-5" aria-hidden="true" />
                ) : (
                    <FiUsers className="h-5 w-5" aria-hidden="true" />
                )}
            </span>
            <div>
                <p className="text-sm font-semibold text-slate-800 dark:text-white">
                    {adaFilter ? "Tidak ada guru yang cocok" : "Belum ada data guru"}
                </p>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {adaFilter
                        ? "Coba ubah kata kunci atau reset filter."
                        : "Tambahkan guru pertama untuk mulai mengelola data."}
                </p>
            </div>
            {adaFilter ? (
                <button
                    type="button"
                    onClick={onReset}
                    className={`inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                >
                    <FiRotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    Reset filter
                </button>
            ) : (
                <button
                    type="button"
                    onClick={onTambah}
                    className={`inline-flex items-center gap-1.5 rounded-xl bg-blue-700 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-blue-800 ${FOCUS_RING}`}
                >
                    <FiPlus className="h-3.5 w-3.5" aria-hidden="true" />
                    Tambah Guru
                </button>
            )}
        </div>
    );
}

/* -------------------------------------------------------------------------- */
/*  Halaman                                                                   */
/* -------------------------------------------------------------------------- */

export default function PegawaiIndex({ daftarPegawai, filter = {} }) {
    const confirm = useConfirm();
    const kurangiGerak = useReducedMotion();

    const [cari, setCari] = useState(filter.cari || "");
    const [jk, setJk] = useState(filter.jk || "");
    const [sort, setSort] = useState(filter.sort || "asc");
    const [memuat, setMemuat] = useState(false);
    const [tampilSkeleton, setTampilSkeleton] = useState(false);
    const [modalBuka, setModalBuka] = useState(false);
    const [editData, setEditData] = useState(null);
    const [lihatPassword, setLihatPassword] = useState(false);
    const [konfirmasiBuang, setKonfirmasiBuang] = useState(false);
    const [tampilan, setTampilan] = useState(() => {
        if (typeof window === "undefined") return "tabel";
        try {
            return window.localStorage.getItem(KUNCI_TAMPILAN) === "grid"
                ? "grid"
                : "tabel";
        } catch {
            return "tabel";
        }
    });

    const ubahTampilan = (mode) => {
        setTampilan(mode);
        try {
            window.localStorage.setItem(KUNCI_TAMPILAN, mode);
        } catch {
            // localStorage tidak tersedia (mode privat): cukup simpan di state.
        }
    };

    // Menyimpan kata kunci terakhir yang sudah dikirim ke server,
    // supaya pencarian otomatis tidak mengirim permintaan ganda.
    const cariTerkirim = useRef(filter.cari || "");
    // Elemen yang membuka modal (fokus dikembalikan ke sini saat modal ditutup).
    const pemicuRef = useRef(null);
    const panelRef = useRef(null);
    // Salinan data formulir saat modal dibuka, untuk mendeteksi perubahan.
    const awalRef = useRef({ ...DATA_AWAL });
    const tutupRef = useRef(() => {});

    const form = useForm({ ...DATA_AWAL });

    const rows = daftarPegawai.data ?? [];
    const jumlahTampil = rows.length;
    const total = daftarPegawai.total ?? jumlahTampil;
    const dari = daftarPegawai.from ?? (jumlahTampil ? 1 : 0);
    const sampai = daftarPegawai.to ?? jumlahTampil;
    const adaFilter = Boolean(cari || jk || sort !== "asc");
    const jumlahError = Object.keys(form.errors).length;
    const formBerubah =
        modalBuka && JSON.stringify(form.data) !== JSON.stringify(awalRef.current);

    const opsiRequest = {
        preserveState: true,
        preserveScroll: true,
        replace: true,
        onStart: () => setMemuat(true),
        onFinish: () => setMemuat(false),
    };

    const applyFilter = (next = {}) => {
        const nilai = { cari, jk, sort, ...next };
        cariTerkirim.current = nilai.cari;
        router.get(BASE_URL, bersihkanParams(nilai), opsiRequest);
    };

    // Pindah halaman: filter yang sedang aktif di server ikut dikirim,
    // sehingga tidak hilang walau paginator tidak membawa query string.
    const keHalaman = (url) => {
        if (!url) return;
        let page = 1;
        try {
            page =
                Number(new URL(url, window.location.origin).searchParams.get("page")) || 1;
        } catch {
            page = 1;
        }
        router.get(
            BASE_URL,
            bersihkanParams({
                cari: filter.cari || "",
                jk: filter.jk || "",
                sort: filter.sort || "asc",
                page,
            }),
            opsiRequest
        );
    };

    // Pencarian otomatis setelah pengguna berhenti mengetik.
    useEffect(() => {
        if (cari === cariTerkirim.current) return;
        const timer = setTimeout(() => applyFilter(), 400);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cari]);

    // Skeleton hanya muncul bila pemuatan terasa lama (> 250 ms),
    // supaya tidak berkedip pada permintaan yang cepat.
    useEffect(() => {
        if (!memuat) {
            setTampilSkeleton(false);
            return;
        }
        const timer = setTimeout(() => setTampilSkeleton(true), 250);
        return () => clearTimeout(timer);
    }, [memuat]);

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const resetFilter = () => {
        setCari("");
        setJk("");
        setSort("asc");
        cariTerkirim.current = "";
        router.get(BASE_URL, {}, opsiRequest);
    };

    /* ----------------------------- Modal ---------------------------------- */

    const bukaModalTambah = () => {
        pemicuRef.current = document.activeElement;
        setEditData(null);
        form.reset();
        form.clearErrors();
        awalRef.current = { ...DATA_AWAL };
        setLihatPassword(false);
        setKonfirmasiBuang(false);
        setModalBuka(true);
    };

    const bukaModalEdit = (p) => {
        const dataEdit = {
            nip: p.nip,
            nama_lengkap: p.nama_lengkap || "",
            jabatan: p.jabatan || "",
            jenis_kelamin: p.jenis_kelamin || "L",
            no_hp: p.no_hp || "",
            email: p.email || "",
            password: "",
        };
        pemicuRef.current = document.activeElement;
        setEditData(p);
        form.setData(dataEdit);
        form.clearErrors();
        awalRef.current = dataEdit;
        setLihatPassword(false);
        setKonfirmasiBuang(false);
        setModalBuka(true);
    };

    // Menutup modal dengan aman: bila ada perubahan yang belum disimpan,
    // minta konfirmasi dulu agar data yang sudah diketik tidak hilang.
    const mintaTutup = () => {
        if (form.processing) return;
        if (konfirmasiBuang) {
            setKonfirmasiBuang(false);
            return;
        }
        if (formBerubah) {
            setKonfirmasiBuang(true);
            return;
        }
        setModalBuka(false);
    };
    tutupRef.current = mintaTutup;

    const buangDanTutup = () => {
        if (form.processing) return;
        setKonfirmasiBuang(false);
        setModalBuka(false);
    };

    // Modal: tutup dengan Esc, kunci scroll halaman di belakangnya.
    useEffect(() => {
        if (!modalBuka) return;
        const onKey = (e) => {
            if (e.key === "Escape") tutupRef.current();
        };
        document.addEventListener("keydown", onKey);
        const overflowSebelumnya = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = overflowSebelumnya;
        };
    }, [modalBuka]);

    // Setelah modal tertutup, kembalikan fokus ke tombol yang membukanya.
    useEffect(() => {
        if (modalBuka) return;
        const el = pemicuRef.current;
        if (el && typeof el.focus === "function" && document.contains(el)) {
            el.focus();
        }
    }, [modalBuka]);

    // Fokus tidak boleh keluar dari modal saat menekan Tab.
    const onPanelKeyDown = (e) => {
        if (e.key !== "Tab") return;
        const panel = panelRef.current;
        if (!panel) return;
        const items = Array.from(panel.querySelectorAll(ELEMEN_FOKUS)).filter(
            (el) => el.offsetParent !== null
        );
        if (items.length === 0) return;
        const pertama = items[0];
        const terakhir = items[items.length - 1];
        const aktif = document.activeElement;

        if (!panel.contains(aktif)) {
            e.preventDefault();
            pertama.focus();
        } else if (e.shiftKey && aktif === pertama) {
            e.preventDefault();
            terakhir.focus();
        } else if (!e.shiftKey && aktif === terakhir) {
            e.preventDefault();
            pertama.focus();
        }
    };

    // Setelah gagal menyimpan, pindahkan fokus ke isian bermasalah pertama.
    const fokusKeError = (errors) => {
        const id = URUTAN_FIELD.find((nama) => errors[nama]);
        if (!id) return;
        requestAnimationFrame(() => document.getElementById(id)?.focus());
    };

    const simpan = (e) => {
        e.preventDefault();
        if (editData) {
            form.put(`${BASE_URL}/${editData.nip}`, {
                onSuccess: () => {
                    setModalBuka(false);
                    setKonfirmasiBuang(false);
                    toastSuccess("Data guru berhasil diperbarui.");
                },
                onError: fokusKeError,
            });
        } else {
            form.post(BASE_URL, {
                onSuccess: () => {
                    setModalBuka(false);
                    setKonfirmasiBuang(false);
                    toastSuccess("Guru baru berhasil ditambahkan.");
                },
                onError: fokusKeError,
            });
        }
    };

    const hapus = async (p) => {
        const ok = await confirm({
            title: `Hapus data ${p.nama_lengkap}?`,
            text: `Data guru dengan NIP ${p.nip} beserta seluruh riwayat presensi akan dihapus permanen.`,
            confirmText: "Hapus Guru",
            danger: true,
        });
        if (!ok) return;

        router.delete(`${BASE_URL}/${p.nip}`, {
            preserveScroll: true,
            onSuccess: () => toastSuccess("Data guru berhasil dihapus."),
        });
    };

    const errorProps = (nama) => ({
        "aria-invalid": form.errors[nama] ? true : undefined,
        "aria-describedby": form.errors[nama] ? `${nama}-error` : undefined,
    });

    const durasi = (detik) => (kurangiGerak ? 0 : detik);

    return (
        <AdminLayout title="Kelola Data Guru">
            <Head title="Kelola Guru - SIPRES Admin" />

            <div className="mx-auto max-w-7xl space-y-5">
                {/* Judul + aksi utama */}
                <header className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                    <div>
                        <h2 className="flex flex-wrap items-center gap-2.5 text-xl font-bold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                            Data Guru &amp; Pegawai
                            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                {total} guru
                            </span>
                        </h2>
                        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                            Kelola akun dan profil seluruh staf pengajar sekolah.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={bukaModalTambah}
                        className={`inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 sm:w-auto ${FOCUS_RING}`}
                    >
                        <FiPlus className="h-4 w-4" aria-hidden="true" />
                        Tambah Guru
                    </button>
                </header>

                {/* Pencarian + filter */}
                <div className={`${CARD} p-3 sm:p-4`}>
                    <form
                        onSubmit={handleSearch}
                        role="search"
                        className="flex flex-col gap-2 lg:flex-row"
                    >
                        <div className="relative flex-1">
                            <FiSearch
                                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                aria-hidden="true"
                            />
                            <input
                                type="text"
                                value={cari}
                                onChange={(e) => setCari(e.target.value)}
                                placeholder="Cari nama, NIP, email, atau jabatan..."
                                aria-label="Kata kunci pencarian guru"
                                className={`${inputClass(false)} pl-9 pr-9`}
                            />
                            {cari && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setCari("");
                                        applyFilter({ cari: "" });
                                    }}
                                    aria-label="Hapus kata kunci"
                                    className={`absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200 ${FOCUS_RING}`}
                                >
                                    <FiX className="h-3.5 w-3.5" aria-hidden="true" />
                                </button>
                            )}
                        </div>

                        <div className="grid grid-cols-2 gap-2 sm:flex">
                            <Select
                                value={jk || "all"}
                                onValueChange={(value) => {
                                    const next = value === "all" ? "" : value;
                                    setJk(next);
                                    applyFilter({ jk: next });
                                }}
                            >
                                <SelectTrigger
                                    aria-label="Filter jenis kelamin"
                                    className="h-10 w-full rounded-xl sm:w-48"
                                >
                                    <SelectValue placeholder="Semua Jenis Kelamin" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">Semua Jenis Kelamin</SelectItem>
                                    <SelectItem value="L">Laki-laki</SelectItem>
                                    <SelectItem value="P">Perempuan</SelectItem>
                                </SelectContent>
                            </Select>

                            <Select
                                value={sort}
                                onValueChange={(value) => {
                                    setSort(value);
                                    applyFilter({ sort: value });
                                }}
                            >
                                <SelectTrigger
                                    aria-label="Urutkan nama"
                                    className="h-10 w-full rounded-xl sm:w-36"
                                >
                                    <SelectValue placeholder="Urutkan nama" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="asc">Nama A-Z</SelectItem>
                                    <SelectItem value="desc">Nama Z-A</SelectItem>
                                </SelectContent>
                            </Select>
                        </div>

                        {adaFilter && (
                            <button
                                type="button"
                                onClick={resetFilter}
                                className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-3.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                            >
                                <FiRotateCcw className="h-4 w-4" aria-hidden="true" />
                                Reset
                            </button>
                        )}
                    </form>
                </div>

                {/* Daftar guru: kartu di HP, tabel atau grid sesuai pilihan */}
                <section
                    className={`${CARD} overflow-hidden`}
                    aria-busy={memuat}
                    aria-label="Daftar guru"
                >
                    <div className="flex items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-6 dark:border-slate-800">
                        <p className="text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
                            Daftar Guru
                        </p>
                        <div
                            role="group"
                            aria-label="Mode tampilan daftar guru"
                            className="hidden rounded-xl bg-slate-100 p-1 sm:inline-flex dark:bg-slate-800"
                        >
                            {[
                                { value: "tabel", label: "Tabel", Icon: FiList },
                                { value: "grid", label: "Kartu", Icon: FiGrid },
                            ].map(({ value, label, Icon }) => {
                                const aktif = tampilan === value;
                                return (
                                    <button
                                        key={value}
                                        type="button"
                                        aria-pressed={aktif}
                                        onClick={() => ubahTampilan(value)}
                                        className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition ${FOCUS_RING} ${
                                            aktif
                                                ? "bg-white text-blue-700 shadow-sm dark:bg-slate-700 dark:text-white"
                                                : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                        }`}
                                    >
                                        <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                                        {label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <span className="sr-only" role="status" aria-live="polite">
                        {memuat ? "Memuat data…" : ""}
                    </span>

                    {memuat && tampilSkeleton ? (
                        <DaftarSkeleton tampilan={tampilan} />
                    ) : rows.length === 0 ? (
                        <EmptyState
                            adaFilter={adaFilter}
                            onReset={resetFilter}
                            onTambah={bukaModalTambah}
                        />
                    ) : (
                        <div
                            className={`transition-opacity ${
                                memuat ? "opacity-60" : "opacity-100"
                            }`}
                        >
                            {tampilan === "grid" ? (
                                <div className="grid grid-cols-1 gap-3 p-3 sm:grid-cols-2 sm:p-4 xl:grid-cols-3">
                                    {rows.map((p) => (
                                        <GuruCard
                                            key={p.nip}
                                            p={p}
                                            onEdit={bukaModalEdit}
                                            onHapus={hapus}
                                        />
                                    ))}
                                </div>
                            ) : (
                            <>
                            {/* Mobile: kartu */}
                            <div className="space-y-3 p-3 md:hidden">
                                {rows.map((p) => (
                                    <GuruCard
                                        key={p.nip}
                                        p={p}
                                        onEdit={bukaModalEdit}
                                        onHapus={hapus}
                                    />
                                ))}
                            </div>

                            {/* Tablet/Laptop: tabel */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full min-w-[720px] border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/60 text-[11px] font-semibold tracking-wider text-slate-500 uppercase dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                                            <th scope="col" className="px-6 py-3.5">Guru</th>
                                            <th scope="col" className="px-4 py-3.5">Jabatan</th>
                                            <th scope="col" className="px-4 py-3.5">Kontak</th>
                                            <th scope="col" className="px-4 py-3.5">Jenis Kelamin</th>
                                            <th scope="col" className="px-6 py-3.5 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {rows.map((p) => (
                                            <tr
                                                key={p.nip}
                                                className="transition-colors hover:bg-slate-50/70 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar nama={p.nama_lengkap} />
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                                {p.nama_lengkap}
                                                            </p>
                                                            <p className="flex items-center gap-1 font-mono text-xs text-slate-500 dark:text-slate-400">
                                                                {p.nip}
                                                                <SalinNip nip={p.nip} nama={p.nama_lengkap} />
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-4 text-slate-600 dark:text-slate-300">
                                                    {p.jabatan || "-"}
                                                </td>
                                                <td className="space-y-1 px-4 py-4 text-xs text-slate-600 dark:text-slate-300">
                                                    <KontakEmail email={p.email} />
                                                    <KontakTelepon nomor={p.no_hp} nama={p.nama_lengkap} />
                                                </td>
                                                <td className="px-4 py-4">
                                                    <JenisKelaminBadge nilai={p.jenis_kelamin} />
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center justify-end gap-1">
                                                        <IconButton
                                                            label={`Edit data ${p.nama_lengkap}`}
                                                            onClick={() => bukaModalEdit(p)}
                                                        >
                                                            <FiEdit2 className="h-4 w-4" aria-hidden="true" />
                                                        </IconButton>
                                                        <IconButton
                                                            label={`Hapus data ${p.nama_lengkap}`}
                                                            tone="danger"
                                                            onClick={() => hapus(p)}
                                                        >
                                                            <FiTrash2 className="h-4 w-4" aria-hidden="true" />
                                                        </IconButton>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            </>
                            )}

                            {/* Footer: ringkasan + pagination */}
                            <div className="flex flex-col gap-2 border-t border-slate-100 p-3 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between sm:px-6">
                                <p className="text-center text-xs text-slate-500 dark:text-slate-400 sm:text-left">
                                    Menampilkan{" "}
                                    <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                                        {dari}–{sampai}
                                    </span>{" "}
                                    dari{" "}
                                    <span className="font-semibold tabular-nums text-slate-700 dark:text-slate-200">
                                        {total}
                                    </span>{" "}
                                    guru
                                </p>

                                {daftarPegawai.links && daftarPegawai.links.length > 3 && (
                                    <nav
                                        className="flex flex-wrap items-center justify-center gap-1"
                                        aria-label="Navigasi halaman"
                                    >
                                        {daftarPegawai.links.map((link, idx) => {
                                            const pertama = idx === 0;
                                            const terakhir = idx === daftarPegawai.links.length - 1;
                                            const label = link.label
                                                .replace("&laquo;", "")
                                                .replace("&raquo;", "")
                                                .trim();
                                            // Di HP hanya tombol sebelumnya/berikutnya dan halaman aktif.
                                            const terlihat = pertama || terakhir || link.active;

                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    disabled={!link.url}
                                                    onClick={() => keHalaman(link.url)}
                                                    aria-label={
                                                        pertama
                                                            ? "Halaman sebelumnya"
                                                            : terakhir
                                                              ? "Halaman berikutnya"
                                                              : `Halaman ${label}`
                                                    }
                                                    aria-current={link.active ? "page" : undefined}
                                                    className={`${
                                                        terlihat ? "inline-flex" : "hidden sm:inline-flex"
                                                    } min-h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-xs font-semibold tabular-nums transition disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING} ${
                                                        link.active
                                                            ? "bg-blue-700 text-white"
                                                            : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                                                    }`}
                                                >
                                                    {pertama ? (
                                                        <FiChevronLeft className="h-4 w-4" aria-hidden="true" />
                                                    ) : terakhir ? (
                                                        <FiChevronRight className="h-4 w-4" aria-hidden="true" />
                                                    ) : (
                                                        label
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </nav>
                                )}
                            </div>
                        </div>
                    )}
                </section>
            </div>

            {/* Modal Tambah / Edit Guru */}
            <AnimatePresence>
                {modalBuka && (
                    <motion.div
                        key="modal-guru"
                        className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: durasi(0.15) }}
                        onMouseDown={(e) => {
                            if (e.target === e.currentTarget) mintaTutup();
                        }}
                    >
                        <motion.div
                            ref={panelRef}
                            role="dialog"
                            aria-modal="true"
                            aria-labelledby="judul-modal"
                            onKeyDown={onPanelKeyDown}
                            initial={{
                                opacity: 0,
                                y: kurangiGerak ? 0 : 24,
                                scale: kurangiGerak ? 1 : 0.98,
                            }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{
                                opacity: 0,
                                y: kurangiGerak ? 0 : 16,
                                scale: kurangiGerak ? 1 : 0.98,
                            }}
                            transition={{ duration: durasi(0.2), ease: "easeOut" }}
                            className="flex max-h-[92vh] w-full max-w-lg flex-col overflow-hidden rounded-t-2xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900 sm:rounded-2xl"
                        >
                            <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 dark:border-slate-800">
                                <div className="flex items-center gap-3">
                                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                                        <FiUserCheck className="h-4 w-4" aria-hidden="true" />
                                    </span>
                                    <div>
                                        <h3
                                            id="judul-modal"
                                            className="text-base font-bold text-slate-900 dark:text-white"
                                        >
                                            {editData ? "Edit Data Guru" : "Tambah Guru Baru"}
                                        </h3>
                                        <p className="text-xs text-slate-500 dark:text-slate-400">
                                            {editData
                                                ? "Perbarui profil dan akun guru."
                                                : "Isi data profil dan akun guru."}
                                        </p>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={mintaTutup}
                                    className={`-mr-1 rounded-lg p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200 ${FOCUS_RING}`}
                                    aria-label="Tutup formulir"
                                >
                                    <FiX className="h-4 w-4" aria-hidden="true" />
                                </button>
                            </div>

                            <form onSubmit={simpan} className="flex min-h-0 flex-1 flex-col">
                                <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
                                    <Field
                                        id="nip"
                                        label="NIP (Nomor Induk Pegawai)"
                                        error={form.errors.nip}
                                        hint={editData ? "NIP tidak dapat diubah." : undefined}
                                    >
                                        <input
                                            id="nip"
                                            type="text"
                                            inputMode="numeric"
                                            autoFocus={!editData}
                                            disabled={!!editData}
                                            value={form.data.nip}
                                            onChange={(e) =>
                                                form.setData("nip", e.target.value.replace(/\D/g, ""))
                                            }
                                            placeholder="Contoh: 199002022020011002"
                                            className={inputClass(form.errors.nip)}
                                            {...errorProps("nip")}
                                        />
                                    </Field>

                                    <Field
                                        id="nama_lengkap"
                                        label="Nama Lengkap Beserta Gelar"
                                        error={form.errors.nama_lengkap}
                                    >
                                        <input
                                            id="nama_lengkap"
                                            type="text"
                                            autoFocus={!!editData}
                                            value={form.data.nama_lengkap}
                                            onChange={(e) => form.setData("nama_lengkap", e.target.value)}
                                            placeholder="Contoh: Drs. Surya Sugiri, M.Pd"
                                            className={inputClass(form.errors.nama_lengkap)}
                                            {...errorProps("nama_lengkap")}
                                        />
                                    </Field>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field
                                            id="jabatan"
                                            label="Jabatan / Peran"
                                            error={form.errors.jabatan}
                                        >
                                            <input
                                                id="jabatan"
                                                type="text"
                                                value={form.data.jabatan}
                                                onChange={(e) => form.setData("jabatan", e.target.value)}
                                                placeholder="Guru Produktif TKJ"
                                                className={inputClass(form.errors.jabatan)}
                                                {...errorProps("jabatan")}
                                            />
                                        </Field>

                                        <div>
                                            <span id="label-jk" className={LABEL_CLASS}>
                                                Jenis Kelamin
                                            </span>
                                            <div
                                                role="radiogroup"
                                                aria-labelledby="label-jk"
                                                className="grid h-10 grid-cols-2 gap-1 rounded-xl bg-slate-100 p-1 dark:bg-slate-800"
                                            >
                                                {JENIS_KELAMIN.map((o) => {
                                                    const aktif = form.data.jenis_kelamin === o.value;
                                                    return (
                                                        <button
                                                            key={o.value}
                                                            type="button"
                                                            role="radio"
                                                            aria-checked={aktif}
                                                            onClick={() => form.setData("jenis_kelamin", o.value)}
                                                            className={`rounded-lg text-xs font-semibold transition ${FOCUS_RING} ${
                                                                aktif
                                                                    ? "bg-white text-blue-700 shadow-sm dark:bg-slate-700 dark:text-white"
                                                                    : "text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                                                            }`}
                                                        >
                                                            {o.label}
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                            {form.errors.jenis_kelamin && (
                                                <p role="alert" className="mt-1 text-xs text-rose-600 dark:text-rose-400">
                                                    {form.errors.jenis_kelamin}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                        <Field id="email" label="Alamat Email" error={form.errors.email}>
                                            <input
                                                id="email"
                                                type="email"
                                                value={form.data.email}
                                                onChange={(e) => form.setData("email", e.target.value)}
                                                placeholder="guru@smkpbb.sch.id"
                                                className={inputClass(form.errors.email)}
                                                {...errorProps("email")}
                                            />
                                        </Field>
                                        <Field id="no_hp" label="No. WhatsApp / HP" error={form.errors.no_hp}>
                                            <input
                                                id="no_hp"
                                                type="tel"
                                                inputMode="numeric"
                                                value={form.data.no_hp}
                                                onChange={(e) =>
                                                    form.setData("no_hp", e.target.value.replace(/\D/g, ""))
                                                }
                                                placeholder="081234567890"
                                                className={inputClass(form.errors.no_hp)}
                                                {...errorProps("no_hp")}
                                            />
                                        </Field>
                                    </div>

                                    <Field
                                        id="password"
                                        label={editData ? "Password Baru" : "Password Akun"}
                                        error={form.errors.password}
                                        hint={
                                            editData
                                                ? "Kosongkan bila tidak ingin mengubah password."
                                                : "Minimal 6 karakter."
                                        }
                                    >
                                        <div className="relative">
                                            <input
                                                id="password"
                                                type={lihatPassword ? "text" : "password"}
                                                autoComplete="new-password"
                                                value={form.data.password}
                                                onChange={(e) => form.setData("password", e.target.value)}
                                                placeholder="Minimal 6 karakter"
                                                className={`${inputClass(form.errors.password)} pr-10`}
                                                {...errorProps("password")}
                                            />
                                            <button
                                                type="button"
                                                onClick={() => setLihatPassword((v) => !v)}
                                                aria-label={lihatPassword ? "Sembunyikan password" : "Tampilkan password"}
                                                aria-pressed={lihatPassword}
                                                className={`absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-700 dark:hover:text-slate-200 ${FOCUS_RING}`}
                                            >
                                                {lihatPassword ? (
                                                    <FiEyeOff className="h-4 w-4" aria-hidden="true" />
                                                ) : (
                                                    <FiEye className="h-4 w-4" aria-hidden="true" />
                                                )}
                                            </button>
                                        </div>
                                    </Field>
                                </div>

                                <div className="space-y-3 border-t border-slate-100 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900">
                                    {konfirmasiBuang ? (
                                        <>
                                            <p
                                                role="alert"
                                                className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-200"
                                            >
                                                <FiAlertCircle
                                                    className="mt-0.5 h-4 w-4 flex-shrink-0 text-amber-500"
                                                    aria-hidden="true"
                                                />
                                                Perubahan yang belum disimpan akan hilang. Tutup formulir?
                                            </p>
                                            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                                <button
                                                    type="button"
                                                    onClick={buangDanTutup}
                                                    className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-rose-200 px-4 text-sm font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:hover:bg-rose-950/60 ${FOCUS_RING}`}
                                                >
                                                    Buang &amp; Tutup
                                                </button>
                                                <button
                                                    type="button"
                                                    autoFocus
                                                    onClick={() => setKonfirmasiBuang(false)}
                                                    className={`inline-flex min-h-11 items-center justify-center rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 ${FOCUS_RING}`}
                                                >
                                                    Lanjut Mengisi
                                                </button>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            {jumlahError > 0 && (
                                                <p
                                                    role="alert"
                                                    className="flex items-center gap-2 text-xs font-medium text-rose-600 dark:text-rose-400"
                                                >
                                                    <FiAlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
                                                    Ada {jumlahError} isian yang perlu diperbaiki.
                                                </p>
                                            )}
                                            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                                                <button
                                                    type="button"
                                                    onClick={mintaTutup}
                                                    disabled={form.processing}
                                                    className={`inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-200 px-4 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800 ${FOCUS_RING}`}
                                                >
                                                    Batal
                                                </button>
                                                <button
                                                    type="submit"
                                                    disabled={form.processing}
                                                    className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 text-sm font-semibold text-white transition hover:bg-blue-800 disabled:cursor-wait disabled:opacity-70 ${FOCUS_RING}`}
                                                >
                                                    {form.processing && (
                                                        <FiLoader className="h-4 w-4 animate-spin" aria-hidden="true" />
                                                    )}
                                                    {form.processing ? "Menyimpan..." : "Simpan Data"}
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </AdminLayout>
    );
}