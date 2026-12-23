import React from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function TableSkeleton({ rows = 5, cols = 4 }) {
    return (
        <div className="w-full overflow-x-auto p-4 space-y-3" aria-busy="true" aria-label="Memuat data...">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-8 w-24 rounded-xl" />
            </div>
            <div className="space-y-3 pt-2">
                {Array.from({ length: rows }).map((_, i) => (
                    <div key={i} className="flex items-center gap-4 py-3 border-b border-slate-50 dark:border-slate-800/60 last:border-0">
                        {Array.from({ length: cols }).map((_, j) => (
                            <Skeleton
                                key={j}
                                className={`h-4 ${
                                    j === 0 ? "w-48" : j === cols - 1 ? "w-20 ml-auto" : "w-32"
                                }`}
                            />
                        ))}
                    </div>
                ))}
            </div>
        </div>
    );
}

export function CardGridSkeleton({ count = 6 }) {
    return (
        <div className="grid grid-cols-1 gap-4 p-4 sm:grid-cols-2 lg:grid-cols-3" aria-busy="true" aria-label="Memuat kartu...">
            {Array.from({ length: count }).map((_, i) => (
                <div key={i} className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 space-y-4 bg-white dark:bg-slate-900 shadow-xs">
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-10 w-10 rounded-full flex-shrink-0" />
                        <div className="space-y-2 flex-1">
                            <Skeleton className="h-4 w-3/4" />
                            <Skeleton className="h-3 w-1/2" />
                        </div>
                    </div>
                    <Skeleton className="h-3 w-full" />
                    <Skeleton className="h-3 w-5/6" />
                    <div className="pt-2 flex justify-between items-center">
                        <Skeleton className="h-6 w-20 rounded-full" />
                        <Skeleton className="h-8 w-16 rounded-xl" />
                    </div>
                </div>
            ))}
        </div>
    );
}

export function ListSkeleton({ items = 4 }) {
    return (
        <div className="divide-y divide-slate-100 dark:divide-slate-800" aria-busy="true" aria-label="Memuat daftar...">
            {Array.from({ length: items }).map((_, i) => (
                <div key={i} className="space-y-3 p-4">
                    <div className="flex items-start gap-3">
                        <Skeleton className="h-9 w-9 flex-shrink-0 rounded-full" />
                        <div className="flex-1 space-y-2">
                            <Skeleton className="h-4 w-1/2" />
                            <Skeleton className="h-3 w-1/3" />
                        </div>
                        <Skeleton className="h-6 w-20 rounded-full" />
                    </div>
                    <div className="flex gap-2">
                        <Skeleton className="h-5 w-16 rounded-full" />
                        <Skeleton className="h-5 w-20 rounded-full" />
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                        <Skeleton className="h-12 rounded-xl" />
                        <Skeleton className="h-12 rounded-xl" />
                    </div>
                    <Skeleton className="h-3 w-full" />
                </div>
            ))}
        </div>
    );
}

export function ChartSkeleton({ className = "h-64 w-full sm:h-72" }) {
    return (
        <div
            className={`flex items-end gap-2 sm:gap-3 px-2 pt-6 pb-2 ${className}`}
            aria-busy="true"
            aria-label="Memuat grafik..."
        >
            {[40, 70, 45, 90, 60, 80, 50, 65, 85, 55, 75, 95].map((h, i) => (
                <Skeleton key={i} className="w-full rounded-t-lg" style={{ height: `${h}%` }} />
            ))}
        </div>
    );
}
