import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { FiBookOpen, FiCheckCircle } from "react-icons/fi";

const floatTransition = (delay = 0, duration = 3) => ({
    y: {
        duration,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut",
        delay,
    },
    rotate: {
        duration: duration * 1.2,
        repeat: Infinity,
        repeatType: "reverse" as const,
        ease: "easeInOut",
        delay: delay * 0.5,
    },
});

export function TeacherTeachingAnimation() {
    const shouldReduceMotion = useReducedMotion();

    return (
        <div
            aria-label="Ilustrasi Guru Mengajar di Kelas"
            className="relative mx-auto w-full max-w-md select-none"
            aria-hidden="true"
        >
            {/* Cahaya latar lembut */}
            <div className="pointer-events-none absolute -inset-4 rounded-3xl bg-blue-500/15 blur-2xl" />

            {/* Badge mengambang kanan atas */}
            <motion.div
                animate={shouldReduceMotion ? undefined : { y: [-4, 4] }}
                transition={floatTransition(0, 3.2)}
                className="absolute -right-2 top-3 z-20 flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur-md"
            >
                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>Presensi Aktif</span>
            </motion.div>

            {/* Badge mengambang kiri bawah */}
            <motion.div
                animate={shouldReduceMotion ? undefined : { y: [4, -4] }}
                transition={floatTransition(0.6, 3.6)}
                className="absolute -left-2 bottom-4 z-20 flex items-center gap-2 rounded-xl border border-white/20 bg-blue-950/75 px-3 py-1.5 text-xs font-semibold text-blue-100 shadow-lg backdrop-blur-md"
            >
                <FiBookOpen className="h-3.5 w-3.5 text-amber-300" />
                <span>KBM Berlangsung</span>
                <FiCheckCircle className="h-3.5 w-3.5 text-emerald-400" />
            </motion.div>

            {/* Kanvas SVG Ilustrasi Guru Indonesia Mengajar */}
            <svg
                viewBox="0 0 520 340"
                className="relative z-10 h-auto w-full drop-shadow-2xl"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <defs>
                    {/* Motif Batik Sederhana Khas Indonesia pada Baju Guru */}
                    <pattern
                        id="batikPattern"
                        width="14"
                        height="14"
                        patternUnits="userSpaceOnUse"
                    >
                        <rect width="14" height="14" fill="#1e3a8a" />
                        <path
                            d="M7 1 L13 7 L7 13 L1 7 Z"
                            stroke="#f59e0b"
                            strokeWidth="1"
                            strokeOpacity="0.55"
                            fill="none"
                        />
                        <circle cx="7" cy="7" r="1.6" fill="#93c5fd" fillOpacity="0.6" />
                    </pattern>

                    <linearGradient id="boardBg" x1="0" y1="0" x2="1" y2="1">
                        <stop offset="0%" stopColor="#f8fafc" />
                        <stop offset="100%" stopColor="#e2e8f0" />
                    </linearGradient>

                    <linearGradient id="wallBg" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1e3a8a" stopOpacity="0.55" />
                        <stop offset="100%" stopColor="#0f172a" stopOpacity="0.7" />
                    </linearGradient>
                </defs>

                {/* Bingkai Latar Kelas */}
                <rect
                    x="12"
                    y="12"
                    width="496"
                    height="316"
                    rx="24"
                    fill="url(#wallBg)"
                    stroke="#ffffff"
                    strokeOpacity="0.16"
                    strokeWidth="1.5"
                />

                {/* Bendera Merah Putih di Dinding Atas Papan Tulis */}
                <g transform="translate(238, 22)">
                    <rect
                        x="0"
                        y="0"
                        width="44"
                        height="22"
                        rx="3"
                        fill="#ffffff"
                        stroke="#cbd5e1"
                        strokeWidth="1"
                    />
                    <rect x="1" y="1" width="42" height="10" rx="2" fill="#dc2626" />
                    <rect x="1" y="11" width="42" height="10" rx="2" fill="#ffffff" />
                </g>

                {/* Papan Tulis Kelas */}
                <g transform="translate(135, 52)">
                    {/* Bingkai papan tulis */}
                    <rect
                        x="0"
                        y="0"
                        width="335"
                        height="185"
                        rx="12"
                        fill="#1e293b"
                        stroke="#60a5fa"
                        strokeOpacity="0.45"
                        strokeWidth="2.5"
                    />
                    {/* Area putih papan tulis */}
                    <rect
                        x="8"
                        y="8"
                        width="319"
                        height="169"
                        rx="8"
                        fill="url(#boardBg)"
                    />

                    {/* Header Papan Tulis */}
                    <rect x="24" y="22" width="110" height="10" rx="5" fill="#1e40af" />
                    <rect x="24" y="38" width="70" height="5" rx="2.5" fill="#94a3b8" />

                    {/* Animasi Garis Materi yang Ditulis */}
                    <motion.rect
                        x="24"
                        y="58"
                        width="145"
                        height="7"
                        rx="3.5"
                        fill="#334155"
                        initial={{ scaleX: 0.35 }}
                        animate={
                            shouldReduceMotion ? { scaleX: 1 } : { scaleX: [0.35, 1, 1, 0.35] }
                        }
                        transition={{
                            duration: 5,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: "24px 61px" }}
                    />
                    <motion.rect
                        x="24"
                        y="74"
                        width="118"
                        height="6"
                        rx="3"
                        fill="#64748b"
                        initial={{ scaleX: 0.25 }}
                        animate={
                            shouldReduceMotion ? { scaleX: 1 } : { scaleX: [0.25, 1, 1, 0.25] }
                        }
                        transition={{
                            duration: 5,
                            delay: 0.4,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: "24px 77px" }}
                    />
                    <motion.rect
                        x="24"
                        y="89"
                        width="132"
                        height="6"
                        rx="3"
                        fill="#64748b"
                        initial={{ scaleX: 0.3 }}
                        animate={
                            shouldReduceMotion ? { scaleX: 1 } : { scaleX: [0.3, 1, 1, 0.3] }
                        }
                        transition={{
                            duration: 5,
                            delay: 0.8,
                            repeat: Infinity,
                            ease: "easeInOut",
                        }}
                        style={{ transformOrigin: "24px 92px" }}
                    />

                    {/* Kotak Grafik / Diagram di Papan Tulis */}
                    <rect
                        x="196"
                        y="26"
                        width="112"
                        height="86"
                        rx="8"
                        fill="#eff6ff"
                        stroke="#bfdbfe"
                        strokeWidth="1.5"
                    />
                    {/* Batang Grafik Beranimasi */}
                    <motion.rect
                        x="212"
                        y="64"
                        width="16"
                        height="36"
                        rx="3"
                        fill="#3b82f6"
                        animate={shouldReduceMotion ? undefined : { scaleY: [0.65, 1, 0.75] }}
                        transition={floatTransition(0.1, 2.4)}
                        style={{ transformOrigin: "220px 100px" }}
                    />
                    <motion.rect
                        x="236"
                        y="46"
                        width="16"
                        height="54"
                        rx="3"
                        fill="#1d4ed8"
                        animate={shouldReduceMotion ? undefined : { scaleY: [0.8, 1, 0.7] }}
                        transition={floatTransition(0.4, 2.8)}
                        style={{ transformOrigin: "244px 100px" }}
                    />
                    <motion.rect
                        x="260"
                        y="54"
                        width="16"
                        height="46"
                        rx="3"
                        fill="#10b981"
                        animate={shouldReduceMotion ? undefined : { scaleY: [0.7, 1, 0.85] }}
                        transition={floatTransition(0.7, 2.6)}
                        style={{ transformOrigin: "268px 100px" }}
                    />
                    <motion.rect
                        x="284"
                        y="38"
                        width="16"
                        height="62"
                        rx="3"
                        fill="#1e40af"
                        animate={shouldReduceMotion ? undefined : { scaleY: [0.75, 1, 0.65] }}
                        transition={floatTransition(1.0, 3.0)}
                        style={{ transformOrigin: "292px 100px" }}
                    />

                    {/* Baris Bawah di Papan Tulis (Rumus / Catatan + Checklist) */}
                    <rect x="24" y="122" width="284" height="36" rx="8" fill="#f1f5f9" />
                    <circle cx="44" cy="140" r="10" fill="#10b981" />
                    <path
                        d="M39.5 140 L43 143.5 L49 136.5"
                        stroke="#ffffff"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    <rect x="64" y="133" width="120" height="6" rx="3" fill="#475569" />
                    <rect x="64" y="143" width="85" height="5" rx="2.5" fill="#94a3b8" />

                    {/* Rak Penghapus & Spidol */}
                    <rect x="95" y="177" width="160" height="6" rx="3" fill="#475569" />
                    <rect x="115" y="172" width="26" height="5" rx="1.5" fill="#2563eb" />
                    <rect x="148" y="172" width="20" height="5" rx="1.5" fill="#dc2626" />
                </g>

                {/* Sosok Guru Indonesia Memakai Batik */}
                <motion.g
                    animate={shouldReduceMotion ? undefined : { y: [0, -3, 0] }}
                    transition={floatTransition(0, 3.4)}
                >
                    {/* Bayangan di lantai */}
                    <ellipse cx="105" cy="288" rx="36" ry="7" fill="#0f172a" fillOpacity="0.45" />

                    {/* Celana bahan guru */}
                    <rect x="86" y="218" width="16" height="64" rx="6" fill="#0f172a" />
                    <rect x="106" y="218" width="16" height="64" rx="6" fill="#0f172a" />

                    {/* Sepatu pantofel */}
                    <ellipse cx="93" cy="283" rx="10" ry="5" fill="#020617" />
                    <ellipse cx="115" cy="283" rx="10" ry="5" fill="#020617" />

                    {/* Badan (Kemeja Batik Indonesia) */}
                    <path
                        d="M74 146 C74 134 86 128 104 128 C122 128 134 134 134 146 L138 224 C138 228 134 232 130 232 L78 232 C74 232 70 228 70 224 Z"
                        fill="url(#batikPattern)"
                        stroke="#93c5fd"
                        strokeOpacity="0.35"
                        strokeWidth="1.2"
                    />
                    {/* Kerah kemeja putih & tali ID card guru */}
                    <path d="M92 128 L104 144 L116 128 Z" fill="#f8fafc" />
                    <rect x="109" y="156" width="13" height="17" rx="2.5" fill="#ffffff" />
                    <rect x="111" y="159" width="9" height="4" rx="1" fill="#1d4ed8" />

                    {/* Lengan Kiri (memegang buku ajar) */}
                    <path
                        d="M75 144 L56 178 L72 192"
                        stroke="#1e3a8a"
                        strokeWidth="14"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                    {/* Buku di tangan kiri */}
                    <rect
                        x="54"
                        y="174"
                        width="24"
                        height="30"
                        rx="3"
                        transform="rotate(-10 54 174)"
                        fill="#f59e0b"
                        stroke="#fef3c7"
                        strokeWidth="1"
                    />
                    <circle cx="72" cy="190" r="6" fill="#d99b72" />

                    {/* Lengan Kanan & Pointer Menunjuk ke Papan Tulis (Beranimasi) */}
                    <motion.g
                        animate={
                            shouldReduceMotion
                                ? undefined
                                : { rotate: [-4, 6, -4] }
                        }
                        transition={floatTransition(0.2, 2.8)}
                        style={{ transformOrigin: "128px 145px" }}
                    >
                        <path
                            d="M128 144 L168 128"
                            stroke="#1e3a8a"
                            strokeWidth="14"
                            strokeLinecap="round"
                        />
                        <circle cx="171" cy="127" r="6.5" fill="#d99b72" />
                        {/* Tongkat penunjuk */}
                        <line
                            x1="173"
                            y1="125"
                            x2="220"
                            y2="104"
                            stroke="#fbbf24"
                            strokeWidth="3.5"
                            strokeLinecap="round"
                        />
                    </motion.g>

                    {/* Leher & Kepala Guru */}
                    <rect x="97" y="114" width="14" height="18" rx="6" fill="#d99b72" />
                    <motion.g
                        animate={
                            shouldReduceMotion
                                ? undefined
                                : { rotate: [-1.5, 1.5, -1.5] }
                        }
                        transition={floatTransition(0.3, 4.2)}
                        style={{ transformOrigin: "104px 115px" }}
                    >
                        {/* Rambut & Peci Nasional */}
                        <circle cx="104" cy="96" r="21" fill="#d99b72" />
                        <path
                            d="M84 92 C84 78 93 72 104 72 C115 72 124 78 124 92 C121 86 113 84 104 84 C95 84 87 86 84 92 Z"
                            fill="#0f172a"
                        />
                        {/* Peci Hitam Khas Guru Indonesia */}
                        <path
                            d="M84 82 C85 71 93 67 104 67 C115 67 123 71 124 82 Z"
                            fill="#020617"
                            stroke="#334155"
                            strokeWidth="1"
                        />
                        {/* Mata & Senyum Ramah */}
                        <circle cx="97" cy="96" r="2.2" fill="#1e293b" />
                        <circle cx="111" cy="96" r="2.2" fill="#1e293b" />
                        {/* Kacamata Guru */}
                        <rect
                            x="91"
                            y="92"
                            width="11"
                            height="8"
                            rx="2.5"
                            stroke="#1e293b"
                            strokeWidth="1.4"
                            fill="none"
                        />
                        <rect
                            x="106"
                            y="92"
                            width="11"
                            height="8"
                            rx="2.5"
                            stroke="#1e293b"
                            strokeWidth="1.4"
                            fill="none"
                        />
                        <line
                            x1="102"
                            y1="96"
                            x2="106"
                            y2="96"
                            stroke="#1e293b"
                            strokeWidth="1.4"
                        />
                        <path
                            d="M99 105 Q104 109 109 105"
                            stroke="#7c2d12"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            fill="none"
                        />
                    </motion.g>
                </motion.g>

                {/* Siluet Siswa Duduk Menyimak di Barisan Depan */}
                <g transform="translate(175, 252)">
                    {/* Siswa 1 (Memakai Kerudung Putih Seragam Sekolah) */}
                    <motion.g
                        animate={shouldReduceMotion ? undefined : { y: [0, -2, 0] }}
                        transition={floatTransition(0.2, 3.2)}
                    >
                        <rect x="0" y="34" width="64" height="36" rx="12" fill="#1d4ed8" />
                        <path
                            d="M14 34 C14 14 22 6 32 6 C42 6 50 14 50 34 Z"
                            fill="#f8fafc"
                        />
                        <circle cx="32" cy="20" r="10" fill="#e2b49a" />
                        <rect x="8" y="54" width="48" height="22" rx="4" fill="#0f172a" fillOpacity="0.65" />
                    </motion.g>

                    {/* Siswa 2 (Mengangkat Tangan Bertanya) */}
                    <motion.g
                        transform="translate(95, 0)"
                        animate={shouldReduceMotion ? undefined : { y: [0, -2.5, 0] }}
                        transition={floatTransition(0.8, 3.5)}
                    >
                        <rect x="0" y="34" width="64" height="36" rx="12" fill="#1e40af" />
                        <circle cx="32" cy="18" r="12" fill="#0f172a" />
                        <circle cx="32" cy="21" r="10" fill="#d99b72" />
                        {/* Tangan diangkat halus */}
                        <motion.path
                            d="M54 44 L66 12"
                            stroke="#f8fafc"
                            strokeWidth="8"
                            strokeLinecap="round"
                            animate={shouldReduceMotion ? undefined : { rotate: [-5, 6, -5] }}
                            transition={floatTransition(0.3, 2.5)}
                            style={{ transformOrigin: "54px 44px" }}
                        />
                        <rect x="8" y="54" width="48" height="22" rx="4" fill="#0f172a" fillOpacity="0.65" />
                    </motion.g>

                    {/* Siswa 3 */}
                    <motion.g
                        transform="translate(190, 4)"
                        animate={shouldReduceMotion ? undefined : { y: [0, -2, 0] }}
                        transition={floatTransition(1.2, 3.8)}
                    >
                        <rect x="0" y="34" width="64" height="32" rx="12" fill="#1d4ed8" />
                        <circle cx="32" cy="18" r="12" fill="#1e293b" />
                        <circle cx="32" cy="21" r="10" fill="#e2b49a" />
                        <rect x="8" y="52" width="48" height="20" rx="4" fill="#0f172a" fillOpacity="0.65" />
                    </motion.g>
                </g>
            </svg>
        </div>
    );
}
