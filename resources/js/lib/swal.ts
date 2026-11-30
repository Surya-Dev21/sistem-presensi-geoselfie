import { toast as sonnerToast } from "sonner";
import Swal from "sweetalert2";

export const toastSuccess = (msg: string) => {
    sonnerToast.success(msg);
};

export const toastError = (msg: string) => {
    sonnerToast.error(msg);
};

export const toastInfo = (msg: string) => {
    sonnerToast.info(msg);
};

type ConfirmOptions = {
    title: string;
    text?: string;
    confirmText?: string;
    danger?: boolean;
};

// Fallback untuk halaman role Guru/Pegawai yang belum dimigrasikan
export async function confirmAction({
    title,
    text,
    confirmText = "Ya, lanjutkan",
    danger = false,
}: ConfirmOptions) {
    const isDark =
        typeof document !== "undefined" &&
        document.documentElement.classList.contains("dark");

    const result = await Swal.fire({
        background: isDark ? "#0f172a" : "#ffffff",
        color: isDark ? "#e2e8f0" : "#0f172a",
        title,
        text,
        icon: danger ? "warning" : "question",
        showCancelButton: true,
        confirmButtonText: confirmText,
        cancelButtonText: "Batal",
        confirmButtonColor: danger ? "#e11d48" : "#1e40af",
        cancelButtonColor: "#64748b",
        reverseButtons: true,
        customClass: { popup: "rounded-2xl" },
    });
    return result.isConfirmed;
}
