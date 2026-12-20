import { useEffect, useRef, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    FiAlertCircle,
    FiAlertTriangle,
    FiArrowRight,
    FiBarChart2,
    FiCheckCircle,
    FiClock,
    FiEye,
    FiEyeOff,
    FiLock,
    FiShield,
    FiUser,
} from "react-icons/fi";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
} from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const SCHOOL_LOGO = "/images/smkpbb.png";
const HERO_IMAGE = "/images/guru.png";
const LOGIN_URL = "/login";
const SCHOOL_NAME = "SMK Pembangunan Bandung Barat";

const EASE_OUT = [0.16, 1, 0.3, 1];

const FEATURES = [
    { icon: FiClock, label: "Presensi Real-time" },
    { icon: FiBarChart2, label: "Laporan Otomatis" },
    { icon: FiShield, label: "Data Aman" },
];

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset, transform } =
        useForm({
            identity: "",
            password: "",
            remember: false,
        });

    const [showPassword, setShowPassword] = useState(false);
    const [capsLockOn, setCapsLockOn] = useState(false);
    const identityInputRef = useRef(null);
    const passwordInputRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

    const containerVariants = {
        hidden: { opacity: 0 },
        show: {
            opacity: 1,
            transition: {
                staggerChildren: shouldReduceMotion ? 0 : 0.07,
                delayChildren: shouldReduceMotion ? 0 : 0.04,
            },
        },
    };

    const itemVariants = {
        hidden: { opacity: 0, y: shouldReduceMotion ? 0 : 14 },
        show: {
            opacity: 1,
            y: 0,
            transition: {
                duration: shouldReduceMotion ? 0 : 0.38,
                ease: EASE_OUT,
            },
        },
    };

    const messageVariants = {
        hidden: { opacity: 0, height: 0, marginTop: 0 },
        show: { opacity: 1, height: "auto", marginTop: 6 },
        exit: { opacity: 0, height: 0, marginTop: 0 },
    };

    // Fokus otomatis ke input yang bermasalah saat ada error validasi
    useEffect(() => {
        if (errors.identity && identityInputRef.current) {
            identityInputRef.current.focus();
        } else if (errors.password && passwordInputRef.current) {
            passwordInputRef.current.focus();
        }
    }, [errors]);

    // Hanya membantu pengguna mengenali format input, bukan menentukan role.
    const identity = data.identity.trim();
    const looksLikeEmail = identity.includes("@");
    const looksLikeNip = identity.length > 0 && /^\d+$/.test(identity);
    const generalError = errors.login || errors.auth || errors.general;

    const handlePasswordKey = (event) => {
        if (typeof event.getModifierState === "function") {
            setCapsLockOn(event.getModifierState("CapsLock"));
        }
    };

    const handleSubmit = (event) => {
        event.preventDefault();

        transform((formData) => ({
            ...formData,
            identity: formData.identity.trim(),
            remember: formData.remember === true,
        }));

        post(LOGIN_URL, {
            onFinish: () => reset("password"),
        });
    };

    return (
        <div className="min-h-dvh bg-slate-50 font-sans text-slate-900 selection:bg-blue-800 selection:text-white dark:bg-slate-950 dark:text-slate-100 lg:grid lg:h-dvh lg:grid-cols-[1.05fr_1fr] lg:overflow-hidden">
            <Head title="Masuk - Portal SIPRES Guru" />

            {/* ================= Panel branding (desktop) ================= */}
            <motion.section
                aria-label="Informasi SIPRES Guru"
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="hidden h-dvh p-3 lg:block xl:p-4"
            >
                <div className="relative flex h-full flex-col overflow-hidden rounded-3xl bg-gradient-to-br from-blue-950 via-blue-900 to-blue-800 p-6 shadow-xl shadow-blue-950/25 xl:p-8">
                    {/* Dekorasi latar */}
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 opacity-[0.07]"
                        style={{
                            backgroundImage:
                                "radial-gradient(circle, #ffffff 1px, transparent 1px)",
                            backgroundSize: "22px 22px",
                        }}
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"
                    />
                    <div
                        aria-hidden="true"
                        className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl"
                    />

                    {/* Header logo sekolah */}
                    <motion.div
                        variants={itemVariants}
                        className="relative z-10 flex shrink-0 items-center gap-3"
                    >
                        <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/10 p-1.5 backdrop-blur-sm">
                            <img
                                src={SCHOOL_LOGO}
                                alt={`Logo ${SCHOOL_NAME}`}
                                width="40"
                                height="40"
                                className="h-full w-full object-contain drop-shadow-md"
                            />
                        </div>
                        <div>
                            <p className="text-base font-extrabold tracking-wide text-white">
                                SIPRES GURU
                            </p>
                            <p className="text-[11px] font-medium text-blue-100/90">
                                {SCHOOL_NAME}
                            </p>
                        </div>
                    </motion.div>

                    {/* Ilustrasi */}
                    <motion.div
                        variants={itemVariants}
                        className="relative z-10 flex min-h-0 flex-1 items-center justify-center py-4"
                    >
                        <div
                            aria-hidden="true"
                            className="absolute h-3/4 w-3/4 rounded-full bg-sky-300/20 blur-3xl"
                        />
                        <img
                            src={HERO_IMAGE}
                            alt="Ilustrasi guru dan sistem presensi SIPRES"
                            className="relative max-h-full max-w-full rounded-2xl object-contain drop-shadow-2xl"
                        />
                    </motion.div>

                    {/* Slogan + fitur */}
                    <motion.div
                        variants={itemVariants}
                        className="relative z-10 shrink-0 space-y-3"
                    >
                        <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-white xl:text-3xl">
                            <span className="block">Membangun Disiplin,</span>
                            <span className="block text-blue-300">
                                Mencerdaskan Bangsa.
                            </span>
                        </h2>

                        <p className="max-w-lg text-xs font-medium leading-relaxed text-blue-100/90 xl:text-sm [@media(max-height:560px)]:hidden">
                            Sistem manajemen kehadiran guru terpadu untuk mendukung
                            produktivitas dan kualitas pendidikan di {SCHOOL_NAME}.
                        </p>

                        <ul className="flex flex-wrap gap-2 [@media(max-height:560px)]:hidden">
                            {FEATURES.map(({ icon: Icon, label }) => (
                                <li
                                    key={label}
                                    className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[11px] font-semibold text-blue-50 backdrop-blur-sm"
                                >
                                    <Icon aria-hidden="true" className="h-3.5 w-3.5 text-sky-300" />
                                    {label}
                                </li>
                            ))}
                        </ul>
                    </motion.div>
                </div>
            </motion.section>

            {/* ================= Panel form login ================= */}
            <main className="flex min-h-dvh flex-col overflow-y-auto px-5 py-6 sm:px-8 lg:h-dvh lg:py-4">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="m-auto w-full max-w-md space-y-4 [@media(max-height:620px)]:space-y-3"
                >
                    {/* Branding mobile */}
                    <motion.div
                        variants={itemVariants}
                        className="flex items-center justify-center gap-3 lg:hidden"
                    >
                        <img
                            src={SCHOOL_LOGO}
                            alt={`Logo ${SCHOOL_NAME}`}
                            width="44"
                            height="44"
                            className="h-11 w-11 object-contain drop-shadow-sm"
                        />
                        <div>
                            <p className="text-base font-extrabold leading-tight text-slate-900 dark:text-white">
                                SIPRES Guru
                            </p>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                {SCHOOL_NAME}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                        <Card className="w-full gap-0 rounded-2xl border-slate-200/80 bg-white py-0 shadow-xl shadow-slate-200/60 dark:border-slate-800 dark:bg-slate-900 dark:shadow-none">
                            <CardHeader className="items-center space-y-1.5 px-6 pb-4 pt-6 text-center [@media(max-height:620px)]:pb-3 [@media(max-height:620px)]:pt-5">
                                <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white [@media(max-height:620px)]:text-xl">
                                    Selamat Datang Kembali
                                </CardTitle>
                                <CardDescription className="max-w-sm text-sm text-slate-500 dark:text-slate-400 [@media(max-height:560px)]:hidden">
                                    Silakan masuk menggunakan NIP atau email yang
                                    sudah terdaftar.
                                </CardDescription>
                            </CardHeader>

                            <form onSubmit={handleSubmit}>
                                <CardContent className="space-y-4 px-6 [@media(max-height:620px)]:space-y-3">
                                    {/* Status sukses (mis. setelah reset password) */}
                                    <AnimatePresence initial={false}>
                                        {status && (
                                            <motion.div
                                                key="login-status"
                                                role="status"
                                                aria-live="polite"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="flex items-start gap-2 overflow-hidden rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm font-medium text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/50 dark:text-emerald-300"
                                            >
                                                <FiCheckCircle
                                                    aria-hidden="true"
                                                    className="mt-0.5 h-5 w-5 shrink-0"
                                                />
                                                <span>{status}</span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Error global (opsional dari backend) */}
                                    <AnimatePresence initial={false}>
                                        {generalError && (
                                            <motion.div
                                                key="login-general-error"
                                                role="alert"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{ opacity: 1, height: "auto" }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="flex items-start gap-2 overflow-hidden rounded-xl border border-rose-200 bg-rose-50 p-3 text-sm font-medium text-rose-700 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                                            >
                                                <FiAlertCircle
                                                    aria-hidden="true"
                                                    className="mt-0.5 h-5 w-5 shrink-0"
                                                />
                                                <span>{generalError}</span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* NIP / Email */}
                                    <div>
                                        <div className="mb-1.5 flex min-h-5 items-center justify-between gap-2">
                                            <Label
                                                htmlFor="identity"
                                                className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300"
                                            >
                                                NIP / Email
                                            </Label>

                                            <AnimatePresence mode="wait">
                                                {looksLikeEmail && (
                                                    <motion.span
                                                        key="badge-email"
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.9 }}
                                                        transition={{ duration: 0.15 }}
                                                    >
                                                        <Badge className="border-indigo-200 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold text-indigo-700 shadow-none dark:border-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-300">
                                                            Login Admin
                                                        </Badge>
                                                    </motion.span>
                                                )}
                                                {looksLikeNip && (
                                                    <motion.span
                                                        key="badge-nip"
                                                        initial={{ opacity: 0, scale: 0.9 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.9 }}
                                                        transition={{ duration: 0.15 }}
                                                    >
                                                        <Badge className="border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-semibold text-blue-700 shadow-none dark:border-blue-900 dark:bg-blue-950/60 dark:text-blue-300">
                                                            Login Guru
                                                        </Badge>
                                                    </motion.span>
                                                )}
                                            </AnimatePresence>
                                        </div>

                                        <div className="group relative">
                                            <FiUser
                                                aria-hidden="true"
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-700 dark:group-focus-within:text-blue-400"
                                            />
                                            <Input
                                                ref={identityInputRef}
                                                id="identity"
                                                name="identity"
                                                type="text"
                                                autoComplete="username"
                                                autoCapitalize="none"
                                                spellCheck={false}
                                                required
                                                value={data.identity}
                                                onChange={(event) =>
                                                    setData("identity", event.target.value)
                                                }
                                                placeholder="Masukkan NIP atau email..."
                                                aria-invalid={Boolean(errors.identity)}
                                                aria-describedby={
                                                    errors.identity ? "identity-error" : undefined
                                                }
                                                className={`h-11 rounded-xl bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-800/20 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-500 [@media(max-height:620px)]:h-10 ${
                                                    errors.identity
                                                        ? "border-rose-500 focus-visible:border-rose-500"
                                                        : "border-slate-300 focus-visible:border-blue-800 dark:border-slate-700 dark:focus-visible:border-blue-500"
                                                }`}
                                            />
                                        </div>

                                        <AnimatePresence initial={false}>
                                            {errors.identity && (
                                                <motion.p
                                                    key="identity-error"
                                                    id="identity-error"
                                                    role="alert"
                                                    variants={messageVariants}
                                                    initial="hidden"
                                                    animate="show"
                                                    exit="exit"
                                                    className="flex items-start gap-1.5 overflow-hidden text-xs font-medium text-rose-600 dark:text-rose-400"
                                                >
                                                    <FiAlertCircle
                                                        aria-hidden="true"
                                                        className="mt-0.5 h-4 w-4 shrink-0"
                                                    />
                                                    <span>{errors.identity}</span>
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Kata sandi */}
                                    <div>
                                        <div className="mb-1.5 flex min-h-5 items-center justify-between gap-2">
                                            <Label
                                                htmlFor="password"
                                                className="text-xs font-bold uppercase tracking-wide text-slate-700 dark:text-slate-300"
                                            >
                                                Kata Sandi
                                            </Label>
                                            <Link
                                                href="/lupa-password"
                                                className="rounded text-xs font-semibold text-blue-800 transition-colors hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2 dark:text-blue-400 dark:hover:text-blue-300"
                                            >
                                                Lupa password?
                                            </Link>
                                        </div>

                                        <div className="group relative">
                                            <FiLock
                                                aria-hidden="true"
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-blue-700 dark:group-focus-within:text-blue-400"
                                            />
                                            <Input
                                                ref={passwordInputRef}
                                                id="password"
                                                name="password"
                                                type={showPassword ? "text" : "password"}
                                                autoComplete="current-password"
                                                required
                                                value={data.password}
                                                onChange={(event) =>
                                                    setData("password", event.target.value)
                                                }
                                                onKeyDown={handlePasswordKey}
                                                onKeyUp={handlePasswordKey}
                                                onBlur={() => setCapsLockOn(false)}
                                                placeholder="Masukkan kata sandi..."
                                                aria-invalid={Boolean(errors.password)}
                                                aria-describedby={
                                                    errors.password ? "password-error" : undefined
                                                }
                                                className={`h-11 rounded-xl bg-white pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-800/20 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-500 [@media(max-height:620px)]:h-10 ${
                                                    errors.password
                                                        ? "border-rose-500 focus-visible:border-rose-500"
                                                        : "border-slate-300 focus-visible:border-blue-800 dark:border-slate-700 dark:focus-visible:border-blue-500"
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword((current) => !current)
                                                }
                                                aria-label={
                                                    showPassword
                                                        ? "Sembunyikan kata sandi"
                                                        : "Tampilkan kata sandi"
                                                }
                                                aria-pressed={showPassword}
                                                className="absolute right-0 top-0 flex h-full items-center rounded-r-xl px-3.5 text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:hover:text-slate-200"
                                            >
                                                {showPassword ? (
                                                    <FiEyeOff aria-hidden="true" className="h-4 w-4" />
                                                ) : (
                                                    <FiEye aria-hidden="true" className="h-4 w-4" />
                                                )}
                                            </button>
                                        </div>

                                        <AnimatePresence initial={false}>
                                            {errors.password ? (
                                                <motion.p
                                                    key="password-error"
                                                    id="password-error"
                                                    role="alert"
                                                    variants={messageVariants}
                                                    initial="hidden"
                                                    animate="show"
                                                    exit="exit"
                                                    className="flex items-start gap-1.5 overflow-hidden text-xs font-medium text-rose-600 dark:text-rose-400"
                                                >
                                                    <FiAlertCircle
                                                        aria-hidden="true"
                                                        className="mt-0.5 h-4 w-4 shrink-0"
                                                    />
                                                    <span>{errors.password}</span>
                                                </motion.p>
                                            ) : (
                                                capsLockOn && (
                                                    <motion.p
                                                        key="caps-lock"
                                                        role="status"
                                                        variants={messageVariants}
                                                        initial="hidden"
                                                        animate="show"
                                                        exit="exit"
                                                        className="flex items-center gap-1.5 overflow-hidden text-xs font-medium text-amber-600 dark:text-amber-400"
                                                    >
                                                        <FiAlertTriangle
                                                            aria-hidden="true"
                                                            className="h-4 w-4 shrink-0"
                                                        />
                                                        <span>Caps Lock sedang aktif.</span>
                                                    </motion.p>
                                                )
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Ingat saya */}
                                    <div className="flex items-center gap-2 pt-0.5">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            checked={data.remember}
                                            onCheckedChange={(checked) =>
                                                setData("remember", checked === true)
                                            }
                                            className="rounded border-slate-300 data-[state=checked]:border-blue-800 data-[state=checked]:bg-blue-800 dark:border-slate-600"
                                        />
                                        <Label
                                            htmlFor="remember"
                                            className="cursor-pointer select-none text-sm font-medium text-slate-600 dark:text-slate-300"
                                        >
                                            Ingat Saya
                                        </Label>
                                    </div>
                                </CardContent>

                                <CardFooter className="flex-col gap-3 px-6 pb-6 pt-4 [@media(max-height:620px)]:pb-5 [@media(max-height:620px)]:pt-3">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        aria-busy={processing}
                                        className="h-11 w-full rounded-xl bg-blue-800 text-sm font-bold text-white shadow-md shadow-blue-900/20 transition hover:bg-blue-900 active:scale-[0.99] [@media(max-height:620px)]:h-10"
                                    >
                                        {processing ? (
                                            <>
                                                <span
                                                    aria-hidden="true"
                                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white motion-reduce:animate-none"
                                                />
                                                <span>Memverifikasi...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Masuk</span>
                                                <FiArrowRight aria-hidden="true" className="h-4 w-4" />
                                            </>
                                        )}
                                    </Button>

                                    <p className="w-full border-t border-slate-100 pt-3 text-center text-xs leading-relaxed text-slate-500 dark:border-slate-800 dark:text-slate-400 [@media(max-height:560px)]:hidden">
                                        Kendala akun atau lupa password? Hubungi{" "}
                                        <span className="font-semibold text-blue-700 dark:text-blue-400">
                                            Tim IT Sekolah
                                        </span>
                                        .
                                    </p>
                                </CardFooter>
                            </form>
                        </Card>
                    </motion.div>

                    <motion.p
                        variants={itemVariants}
                        className="text-center text-[11px] text-slate-400 dark:text-slate-500"
                    >
                        © {new Date().getFullYear()} {SCHOOL_NAME}. All rights reserved.
                    </motion.p>
                </motion.div>
            </main>
        </div>
    );
}