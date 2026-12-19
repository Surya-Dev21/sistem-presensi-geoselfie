import { useEffect, useRef, useState } from "react";
import { Head, Link, useForm } from "@inertiajs/react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
    FiAlertCircle,
    FiArrowRight,
    FiCheckCircle,
    FiEye,
    FiEyeOff,
    FiLock,
    FiUser,
} from "react-icons/fi";

import { TeacherTeachingAnimation } from "@/components/teacher-teaching-animation";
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
const LOGIN_URL = "/login";
const SCHOOL_NAME = "SMK Pembangunan Bandung Barat";

const EASE_OUT = [0.16, 1, 0.3, 1];

export default function Login({ status }) {
    const { data, setData, post, processing, errors, reset, transform } =
        useForm({
            identity: "",
            password: "",
            remember: false,
        });

    const [showPassword, setShowPassword] = useState(false);
    const identityInputRef = useRef(null);
    const passwordInputRef = useRef(null);
    const shouldReduceMotion = useReducedMotion();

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

    const errorVariants = {
        hidden: { opacity: 0, height: 0, marginTop: 0 },
        show: { opacity: 1, height: "auto", marginTop: 8 },
        exit: { opacity: 0, height: 0, marginTop: 0 },
    };

    // Fokus otomatis ke input pertama jika ada error validasi
    useEffect(() => {
        if (errors.identity && identityInputRef.current) {
            identityInputRef.current.focus();
        } else if (errors.password && passwordInputRef.current) {
            passwordInputRef.current.focus();
        }
    }, [errors]);

    // Hanya untuk membantu pengguna mengenali format input, bukan menentukan role.
    const identity = data.identity.trim();
    const looksLikeEmail = identity.includes("@");
    const looksLikeNip = /^\d+$/.test(identity) && identity.length > 0;

    const handleSubmit = (event) => {
        event.preventDefault();

        // Transform dipasang tepat sebelum submit agar tidak dipanggil saat render.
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
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900 selection:bg-blue-800 selection:text-white lg:grid lg:grid-cols-2">
            <Head title="Masuk - Portal SIPRES Guru" />

            {/* Panel branding desktop dengan animasi guru Indonesia mengajar */}
            <motion.section
                aria-label="Informasi SIPRES Guru"
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="relative hidden h-screen flex-col justify-between overflow-hidden bg-linear-to-br from-blue-950 via-blue-900 to-blue-800 p-6 xl:p-8 lg:flex"
            >
                {/* Dekorasi lingkaran halus */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-blue-500/20 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-sky-400/15 blur-3xl"
                />

                {/* Header Logo Sekolah */}
                <motion.div
                    variants={itemVariants}
                    className="relative z-10 flex items-center gap-3"
                >
                    <img
                        src={SCHOOL_LOGO}
                        alt={`Logo ${SCHOOL_NAME}`}
                        width="48"
                        height="48"
                        className="h-12 w-12 object-contain drop-shadow-md transition-transform duration-300 hover:scale-105"
                    />
                    <div>
                        <p className="text-base font-bold tracking-wide text-white drop-shadow-md">
                            SIPRES GURU
                        </p>
                        <p className="text-[11px] font-medium text-blue-100 drop-shadow-md">
                            {SCHOOL_NAME}
                        </p>
                    </div>
                </motion.div>

                {/* Ilustrasi Foto Guru & Presensi SIPRES */}
                <motion.div
                    variants={itemVariants}
                    className="relative z-10 my-auto flex max-h-[340px] xl:max-h-[380px] justify-center py-2"
                >
                    <img
                        src="/images/guru.png"
                        alt="Ilustrasi Guru dan Sistem Presensi SIPRES"
                        className="max-h-full w-auto object-contain drop-shadow-2xl rounded-2xl"
                    />
                </motion.div>

                {/* Slogan Sekolah */}
                <motion.div
                    variants={itemVariants}
                    className="relative z-10 max-w-xl space-y-2"
                >
                    <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-white drop-shadow-lg xl:text-3xl">
                        <span className="block">Membangun Disiplin,</span>
                        <span className="block text-blue-300">
                            Mencerdaskan Bangsa.
                        </span>
                    </h2>
                    <p className="max-w-lg text-xs font-medium leading-relaxed text-blue-100/90 xl:text-sm">
                        Sistem manajemen kehadiran guru terpadu untuk mendukung
                        produktivitas dan kualitas pendidikan di {SCHOOL_NAME}.
                    </p>
                </motion.div>
            </motion.section>

            {/* Panel form login (menggunakan Card shadcn/ui) */}
            <main className="flex h-screen overflow-y-auto flex-col items-center justify-center bg-slate-50 px-5 py-6 sm:px-8">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="show"
                    className="w-full max-w-md space-y-6"
                >
                    {/* Branding mobile (tampil hanya di bawah layar lg) */}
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
                            <p className="text-base font-bold text-slate-900">
                                SIPRES Guru
                            </p>
                            <p className="text-[11px] text-slate-500">
                                {SCHOOL_NAME}
                            </p>
                        </div>
                    </motion.div>

                    <motion.div variants={itemVariants}>
                        <Card className="w-full rounded-2xl border-slate-200/80 bg-white shadow-xl shadow-slate-200/60">
                            <CardHeader className="items-center space-y-1.5 pb-5 text-center">
                                <CardTitle className="text-2xl font-extrabold tracking-tight text-slate-900">
                                    Selamat Datang Kembali
                                </CardTitle>
                                <CardDescription className="max-w-sm text-sm text-slate-500">
                                    Silakan masuk menggunakan NIP atau email yang
                                    sudah terdaftar.
                                </CardDescription>
                            </CardHeader>

                            <form onSubmit={handleSubmit}>
                                <CardContent className="space-y-5">
                                    <AnimatePresence initial={false}>
                                        {status && (
                                            <motion.div
                                                key="login-status"
                                                role="status"
                                                aria-live="polite"
                                                initial={{ opacity: 0, height: 0 }}
                                                animate={{
                                                    opacity: 1,
                                                    height: "auto",
                                                }}
                                                exit={{ opacity: 0, height: 0 }}
                                                className="flex items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50 p-3.5 text-sm font-medium text-emerald-700"
                                            >
                                                <FiCheckCircle
                                                    aria-hidden="true"
                                                    className="mt-0.5 h-5 w-5 shrink-0"
                                                />
                                                <span>{status}</span>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>

                                    {/* Input NIP / Email */}
                                    <div className="space-y-2">
                                        <div className="flex min-h-5 items-center justify-between gap-2">
                                            <Label
                                                htmlFor="identity"
                                                className="text-xs font-bold uppercase tracking-wide text-slate-700"
                                            >
                                                NIP / Email
                                            </Label>

                                            {looksLikeEmail && (
                                                <Badge className="border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] text-blue-800 shadow-none">
                                                    Login Admin
                                                </Badge>
                                            )}
                                            {looksLikeNip && (
                                                <Badge className="border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] text-blue-700 shadow-none">
                                                    Login Guru
                                                </Badge>
                                            )}
                                        </div>

                                        <div className="relative">
                                            <FiUser
                                                aria-hidden="true"
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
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
                                                    setData(
                                                        "identity",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Masukkan NIP atau email..."
                                                aria-invalid={Boolean(
                                                    errors.identity
                                                )}
                                                aria-describedby={
                                                    errors.identity
                                                        ? "identity-error"
                                                        : undefined
                                                }
                                                className={`h-11 rounded-xl bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-800/20 ${
                                                    errors.identity
                                                        ? "border-rose-500 focus-visible:border-rose-500"
                                                        : "border-slate-300 focus-visible:border-blue-800"
                                                }`}
                                            />
                                        </div>

                                        <AnimatePresence initial={false}>
                                            {errors.identity && (
                                                <motion.p
                                                    key="identity-error"
                                                    id="identity-error"
                                                    role="alert"
                                                    variants={errorVariants}
                                                    initial="hidden"
                                                    animate="show"
                                                    exit="exit"
                                                    className="flex items-start gap-1.5 overflow-hidden text-xs font-medium text-rose-600"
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

                                    {/* Input Kata Sandi */}
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <Label
                                                htmlFor="password"
                                                className="text-xs font-bold uppercase tracking-wide text-slate-700"
                                            >
                                                Kata Sandi
                                            </Label>
                                            <Link
                                                href="/lupa-password"
                                                className="rounded text-xs font-semibold text-blue-800 transition-colors hover:text-blue-900 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-800 focus-visible:ring-offset-2"
                                            >
                                                Lupa password?
                                            </Link>
                                        </div>

                                        <div className="relative">
                                            <FiLock
                                                aria-hidden="true"
                                                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400"
                                            />
                                            <Input
                                                ref={passwordInputRef}
                                                id="password"
                                                name="password"
                                                type={
                                                    showPassword
                                                        ? "text"
                                                        : "password"
                                                }
                                                autoComplete="current-password"
                                                required
                                                value={data.password}
                                                onChange={(event) =>
                                                    setData(
                                                        "password",
                                                        event.target.value
                                                    )
                                                }
                                                placeholder="Masukkan kata sandi..."
                                                aria-invalid={Boolean(
                                                    errors.password
                                                )}
                                                aria-describedby={
                                                    errors.password
                                                        ? "password-error"
                                                        : undefined
                                                }
                                                className={`h-11 rounded-xl bg-white pl-10 pr-11 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:ring-blue-800/20 ${
                                                    errors.password
                                                        ? "border-rose-500 focus-visible:border-rose-500"
                                                        : "border-slate-300 focus-visible:border-blue-800"
                                                }`}
                                            />
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setShowPassword(
                                                        (current) => !current
                                                    )
                                                }
                                                aria-label={
                                                    showPassword
                                                        ? "Sembunyikan kata sandi"
                                                        : "Tampilkan kata sandi"
                                                }
                                                aria-pressed={showPassword}
                                                className="absolute right-0 top-0 flex h-11 items-center rounded-r-xl px-3.5 text-slate-400 transition hover:text-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
                                            >
                                                {showPassword ? (
                                                    <FiEyeOff
                                                        aria-hidden="true"
                                                        className="h-4 w-4"
                                                    />
                                                ) : (
                                                    <FiEye
                                                        aria-hidden="true"
                                                        className="h-4 w-4"
                                                    />
                                                )}
                                            </button>
                                        </div>

                                        <AnimatePresence initial={false}>
                                            {errors.password && (
                                                <motion.p
                                                    key="password-error"
                                                    id="password-error"
                                                    role="alert"
                                                    variants={errorVariants}
                                                    initial="hidden"
                                                    animate="show"
                                                    exit="exit"
                                                    className="flex items-start gap-1.5 overflow-hidden text-xs font-medium text-rose-600"
                                                >
                                                    <FiAlertCircle
                                                        aria-hidden="true"
                                                        className="mt-0.5 h-4 w-4 shrink-0"
                                                    />
                                                    <span>{errors.password}</span>
                                                </motion.p>
                                            )}
                                        </AnimatePresence>
                                    </div>

                                    {/* Ingat Saya */}
                                    <div className="flex items-center gap-2 pt-0.5">
                                        <Checkbox
                                            id="remember"
                                            name="remember"
                                            checked={data.remember}
                                            onCheckedChange={(checked) =>
                                                setData(
                                                    "remember",
                                                    checked === true
                                                )
                                            }
                                            className="rounded border-slate-300 data-[state=checked]:border-blue-800 data-[state=checked]:bg-blue-800"
                                        />
                                        <Label
                                            htmlFor="remember"
                                            className="cursor-pointer select-none text-sm font-medium text-slate-600"
                                        >
                                            Ingat Saya
                                        </Label>
                                    </div>
                                </CardContent>

                                <CardFooter className="flex-col gap-4 pt-2">
                                    <Button
                                        type="submit"
                                        disabled={processing}
                                        aria-busy={processing}
                                        className="h-11 w-full rounded-xl bg-blue-800 text-sm font-bold text-white shadow-md shadow-blue-900/20 hover:bg-blue-900"
                                    >
                                        {processing ? (
                                            <>
                                                <span
                                                    aria-hidden="true"
                                                    className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"
                                                />
                                                <span>Memverifikasi...</span>
                                            </>
                                        ) : (
                                            <>
                                                <span>Masuk</span>
                                                <FiArrowRight
                                                    aria-hidden="true"
                                                    className="h-4 w-4"
                                                />
                                            </>
                                        )}
                                    </Button>

                                    <div className="w-full border-t border-slate-100 pt-4 text-center">
                                        <p className="text-xs leading-relaxed text-slate-500">
                                            Kendala akun atau lupa password?
                                            Hubungi{" "}
                                            <span className="font-semibold text-blue-700">
                                                Tim IT Sekolah
                                            </span>
                                            .
                                        </p>
                                    </div>
                                </CardFooter>
                            </form>
                        </Card>
                    </motion.div>

                    <p className="text-center text-[11px] text-slate-400">
                        © {new Date().getFullYear()} {SCHOOL_NAME}. All rights
                        reserved.
                    </p>
                </motion.div>
            </main>
        </div>
    );
}