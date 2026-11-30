import React, { useEffect, useState } from "react";
import { usePage } from "@inertiajs/react";
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from "react-icons/fi";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

const JENIS = {
    success: {
        title: "Berhasil",
        icon: FiCheckCircle,
        className:
            "border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-100",
        iconClass: "text-emerald-600 dark:text-emerald-400",
        live: "polite" as const,
    },
    error: {
        title: "Terjadi kesalahan",
        icon: FiAlertCircle,
        className:
            "border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-100",
        iconClass: "text-rose-600 dark:text-rose-400",
        live: "assertive" as const,
    },
    info: {
        title: "Informasi",
        icon: FiInfo,
        className:
            "border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-800 dark:bg-blue-950/60 dark:text-blue-100",
        iconClass: "text-blue-600 dark:text-blue-400",
        live: "polite" as const,
    },
};

export function FlashAlert() {
    const { flash } = usePage().props as {
        flash?: {
            success?: string;
            error?: string;
            status?: string;
            info?: string;
        };
    };

    const [visible, setVisible] = useState(false);
    const [message, setMessage] = useState<{ text: string; type: keyof typeof JENIS } | null>(null);

    useEffect(() => {
        if (flash?.success) {
            setMessage({ text: flash.success, type: "success" });
            setVisible(true);
        } else if (flash?.error) {
            setMessage({ text: flash.error, type: "error" });
            setVisible(true);
        } else if (flash?.status) {
            setMessage({ text: flash.status, type: "info" });
            setVisible(true);
        } else if (flash?.info) {
            setMessage({ text: flash.info, type: "info" });
            setVisible(true);
        }
    }, [flash]);

    useEffect(() => {
        if (!visible) return;
        const timer = setTimeout(() => setVisible(false), 6000);
        return () => clearTimeout(timer);
    }, [visible]);

    if (!visible || !message) return null;

    const jenis = JENIS[message.type];
    const Icon = jenis.icon;

    return (
        <Alert
            role="status"
            aria-live={jenis.live}
            className={`relative mb-6 items-start rounded-2xl pr-12 shadow-sm ${jenis.className}`}
        >
            <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${jenis.iconClass}`} aria-hidden="true" />
            <AlertTitle className="text-sm font-semibold">{jenis.title}</AlertTitle>
            <AlertDescription className="text-sm font-medium leading-relaxed">
                {message.text}
            </AlertDescription>
            <button
                type="button"
                onClick={() => setVisible(false)}
                className="absolute right-3 top-3 rounded-lg p-1 text-current/70 transition-colors hover:text-current"
                aria-label="Tutup notifikasi"
            >
                <FiX className="h-4 w-4" />
            </button>
        </Alert>
    );
}
