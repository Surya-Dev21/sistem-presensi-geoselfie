import React, { useEffect, useRef, useState } from "react";
import { Head, router, useForm } from "@inertiajs/react";
import {
    FiChevronLeft,
    FiChevronRight,
    FiEdit2,
    FiEye,
    FiEyeOff,
    FiLoader,
    FiMail,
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

const FOCUS_RING =
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 focus-visible:ring-offset-white dark:focus-visible:ring-offset-slate-950";

const CARD =
    "bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800";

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

/* -------------------------------------------------------------------------- */
/*  Komponen kecil                                                            */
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
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-semibold ring-1 ring-inset ${
                perempuan
                    ? "bg-rose-50 text-rose-700 ring-rose-600/15 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-400/20"
                    : "bg-blue-50 text-blue-700 ring-blue-600/15 dark:bg-blue-950/50 dark:text-blue-300 dark:ring-blue-400/20"
            }`}
        >
            <span
                className={`h-1.5 w-1.5 rounded-full ${
                    perempuan ? "bg-rose-500" : "bg-blue-500"
                }`}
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
    const [cari, setCari] = useState(filter.cari || "");
    const [jk, setJk] = useState(filter.jk || "");
    const [sort, setSort] = useState(filter.sort || "asc");
    const [memuat, setMemuat] = useState(false);
    const [modalBuka, setModalBuka] = useState(false);
    const [editData, setEditData] = useState(null);
    const [lihatPassword, setLihatPassword] = useState(false);

    // Menyimpan kata kunci terakhir yang sudah dikirim ke server,
    // supaya pencarian otomatis tidak mengirim permintaan ganda.
    const cariTerkirim = useRef(filter.cari || "");

    const form = useForm({
        nip: "",
        nama_lengkap: "",
        jabatan: "",
        jenis_kelamin: "L",
        no_hp: "",
        email: "",
        password: "",
    });

    const rows = daftarPegawai.data ?? [];
    const jumlahTampil = rows.length;
    const total = daftarPegawai.total ?? jumlahTampil;
    const dari = daftarPegawai.from ?? (jumlahTampil ? 1 : 0);
    const sampai = daftarPegawai.to ?? jumlahTampil;
    const adaFilter = Boolean(cari || jk || sort !== "asc");

    const applyFilter = (next = {}) => {
        const params = { cari, jk, sort, ...next };
        cariTerkirim.current = params.cari;
        router.get("/admin/pegawai", params, {
            preserveState: true,
            preserveScroll: true,
            replace: true,
            onStart: () => setMemuat(true),
            onFinish: () => setMemuat(false),
        });
    };

    // Pencarian otomatis setelah pengguna berhenti mengetik.
    useEffect(() => {
        if (cari === cariTerkirim.current) return;
        const timer = setTimeout(() => applyFilter(), 400);
        return () => clearTimeout(timer);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [cari]);

    const handleSearch = (e) => {
        e.preventDefault();
        applyFilter();
    };

    const resetFilter = () => {
        setCari("");
        setJk("");
        setSort("asc");
        cariTerkirim.current = "";
        router.get(
            "/admin/pegawai",
            {},
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
                onStart: () => setMemuat(true),
                onFinish: () => setMemuat(false),
            }
        );
    };

    const bukaModalTambah = () => {
        setEditData(null);
        form.reset();
        form.clearErrors();
        setLihatPassword(false);
        setModalBuka(true);
    };

    const bukaModalEdit = (p) => {
        setEditData(p);
        form.setData({
            nip: p.nip,
            nama_lengkap: p.nama_lengkap || "",
            jabatan: p.jabatan || "",
            jenis_kelamin: p.jenis_kelamin || "L",
            no_hp: p.no_hp || "",
            email: p.email || "",
            password: "",
        });
        form.clearErrors();
        setLihatPassword(false);
        setModalBuka(true);
    };

    const tutupModal = () => {
        if (form.processing) return;
        setModalBuka(false);
    };

    // Modal: tutup dengan Esc, kunci scroll halaman di belakangnya.
    useEffect(() => {
        if (!modalBuka) return;
        const onKey = (e) => {
            if (e.key === "Escape" && !form.processing) setModalBuka(false);
        };
        document.addEventListener("keydown", onKey);
        const overflowSebelumnya = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = overflowSebelumnya;
        };
    }, [modalBuka, form.processing]);

    const simpan = (e) => {
        e.preventDefault();
        if (editData) {
            form.put(`/admin/pegawai/${editData.nip}`, {
                onSuccess: () => {
                    setModalBuka(false);
                    toastSuccess("Data guru berhasil diperbarui.");
                },
            });
        } else {
            form.post("/admin/pegawai", {
                onSuccess: () => {
                    setModalBuka(false);
                    toastSuccess("Guru baru berhasil ditambahkan.");
                },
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

        router.delete(`/admin/pegawai/${p.nip}`, {
            preserveScroll: true,
            onSuccess: () => toastSuccess("Data guru berhasil dihapus."),
        });
    };

    const errorProps = (nama) => ({
        "aria-invalid": form.errors[nama] ? true : undefined,
        "aria-describedby": form.errors[nama] ? `${nama}-error` : undefined,
    });

    return (
        <AdminLayout title="Kelola Data Guru">
            <Head title="Kelola Guru - SIPRES Admin" />

            <div className="mx-auto max-w-7xl space-y-5">
                {/* Judul + aksi utama */}
                <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-300">
                            <FiUsers className="h-5 w-5" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="flex flex-wrap items-center gap-2 text-xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-2xl">
                                Data Guru &amp; Pegawai
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold tabular-nums text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                                    {total} guru
                                </span>
                            </h2>
                            <p className="mt-0.5 text-sm text-slate-500 dark:text-slate-400">
                                Kelola akun dan profil seluruh staf pengajar sekolah.
                            </p>
                        </div>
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

                {/* Daftar guru: kartu di HP, tabel di tablet/laptop */}
                <section
                    className={`${CARD} overflow-hidden transition-opacity ${
                        memuat ? "opacity-60" : "opacity-100"
                    }`}
                    aria-busy={memuat}
                    aria-label="Daftar guru"
                >
                    {memuat && (
                        <div
                            className="flex items-center gap-2 border-b border-slate-100 bg-slate-50 px-4 py-2 text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400"
                            role="status"
                        >
                            <FiLoader className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
                            Memuat data…
                        </div>
                    )}

                    {rows.length === 0 ? (
                        <EmptyState
                            adaFilter={adaFilter}
                            onReset={resetFilter}
                            onTambah={bukaModalTambah}
                        />
                    ) : (
                        <>
                            {/* Mobile: kartu */}
                            <ul className="divide-y divide-slate-100 dark:divide-slate-800 md:hidden">
                                {rows.map((p) => (
                                    <li key={p.nip} className="space-y-3 p-4">
                                        <div className="flex items-start gap-3">
                                            <Avatar nama={p.nama_lengkap} />
                                            <div className="min-w-0 flex-1">
                                                <p className="text-sm font-semibold leading-snug text-slate-900 dark:text-white">
                                                    {p.nama_lengkap}
                                                </p>
                                                <p className="mt-0.5 font-mono text-[11px] text-slate-500 dark:text-slate-400">
                                                    NIP {p.nip}
                                                </p>
                                            </div>
                                            <JenisKelaminBadge nilai={p.jenis_kelamin} />
                                        </div>

                                        <div className="space-y-1.5 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/50 dark:text-slate-300">
                                            <p className="font-semibold text-slate-800 dark:text-slate-100">
                                                {p.jabatan || "-"}
                                            </p>
                                            <p className="flex items-center gap-2 break-all">
                                                <FiMail className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
                                                {p.email || "-"}
                                            </p>
                                            <p className="flex items-center gap-2">
                                                <FiPhone className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
                                                {p.no_hp || "-"}
                                            </p>
                                        </div>

                                        <div className="flex gap-2">
                                            <button
                                                type="button"
                                                onClick={() => bukaModalEdit(p)}
                                                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-blue-200 text-sm font-semibold text-blue-700 transition active:bg-blue-50 dark:border-blue-900 dark:text-blue-300 dark:active:bg-blue-950 ${FOCUS_RING}`}
                                            >
                                                <FiEdit2 className="h-4 w-4" aria-hidden="true" />
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => hapus(p)}
                                                className={`inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-xl border border-rose-200 text-sm font-semibold text-rose-600 transition active:bg-rose-50 dark:border-rose-900 dark:text-rose-400 dark:active:bg-rose-950 ${FOCUS_RING}`}
                                            >
                                                <FiTrash2 className="h-4 w-4" aria-hidden="true" />
                                                Hapus
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>

                            {/* Tablet/Laptop: tabel */}
                            <div className="hidden overflow-x-auto md:block">
                                <table className="w-full border-collapse text-left text-sm">
                                    <thead>
                                        <tr className="border-b border-slate-100 bg-slate-50/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-400">
                                            <th scope="col" className="px-6 py-3">Guru</th>
                                            <th scope="col" className="px-4 py-3">Jabatan</th>
                                            <th scope="col" className="px-4 py-3">Kontak</th>
                                            <th scope="col" className="px-4 py-3">Jenis Kelamin</th>
                                            <th scope="col" className="px-6 py-3 text-right">Aksi</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                                        {rows.map((p) => (
                                            <tr
                                                key={p.nip}
                                                className="transition-colors hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                                            >
                                                <td className="px-6 py-3.5">
                                                    <div className="flex items-center gap-3">
                                                        <Avatar nama={p.nama_lengkap} />
                                                        <div className="min-w-0">
                                                            <p className="font-semibold text-slate-900 dark:text-white">
                                                                {p.nama_lengkap}
                                                            </p>
                                                            <p className="font-mono text-xs text-slate-500 dark:text-slate-400">
                                                                {p.nip}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3.5 text-slate-600 dark:text-slate-300">
                                                    {p.jabatan || "-"}
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <p className="flex items-center gap-1.5 break-all text-xs text-slate-600 dark:text-slate-300">
                                                        <FiMail className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
                                                        {p.email || "-"}
                                                    </p>
                                                    <p className="mt-1 flex items-center gap-1.5 whitespace-nowrap font-mono text-xs text-slate-500 dark:text-slate-400">
                                                        <FiPhone className="h-3.5 w-3.5 flex-shrink-0 text-slate-400" aria-hidden="true" />
                                                        {p.no_hp || "-"}
                                                    </p>
                                                </td>
                                                <td className="px-4 py-3.5">
                                                    <JenisKelaminBadge nilai={p.jenis_kelamin} />
                                                </td>
                                                <td className="px-6 py-3.5">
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

                                            return (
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
                                                                replace: true,
                                                                onStart: () => setMemuat(true),
                                                                onFinish: () => setMemuat(false),
                                                            }
                                                        )
                                                    }
                                                    aria-label={
                                                        pertama
                                                            ? "Halaman sebelumnya"
                                                            : terakhir
                                                              ? "Halaman berikutnya"
                                                              : `Halaman ${label}`
                                                    }
                                                    aria-current={link.active ? "page" : undefined}
                                                    className={`inline-flex min-h-9 min-w-9 items-center justify-center rounded-lg px-2.5 text-xs font-semibold tabular-nums transition disabled:cursor-not-allowed disabled:opacity-40 ${FOCUS_RING} ${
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
                        </>
                    )}
                </section>
            </div>

            {/* Modal Tambah / Edit Guru */}
            {modalBuka && (
                <div
                    className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/50 p-0 backdrop-blur-[2px] sm:items-center sm:p-4"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) tutupModal();
                    }}
                >
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="judul-modal"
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
                                onClick={tutupModal}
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

                            <div className="flex flex-col-reverse gap-2 border-t border-slate-100 bg-white px-5 py-3 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={tutupModal}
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
                        </form>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}