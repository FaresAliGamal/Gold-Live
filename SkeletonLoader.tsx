import React from 'react';

const Skeleton: React.FC<{ className?: string }> = ({ className }) => {
    return (
        <div className={`bg-slate-200 dark:bg-zinc-800 rounded-md animate-pulse ${className}`}></div>
    );
};

export const PriceCardSkeleton: React.FC<{ 'data-tour-id'?: string }> = (props) => {
    return (
        <div {...props} className="w-full bg-white/70 dark:bg-zinc-900 backdrop-blur-sm rounded-2xl p-6 shadow-xl dark:shadow-black/30">
            <div className="flex justify-between items-start">
                <Skeleton className="h-6 w-32" />
                <Skeleton className="h-6 w-16 rounded-full" />
            </div>
            <div className="mt-8">
                <Skeleton className="h-4 w-24 mb-2" />
                <div className="flex items-center gap-3 mt-1">
                    <Skeleton className="h-10 w-48" />
                    <Skeleton className="h-8 w-12" />
                </div>
            </div>
             <div className="flex justify-end items-center gap-2 mt-6 pt-6 border-t border-slate-200/50 dark:border-zinc-800/50">
                <Skeleton className="h-9 w-24 rounded-lg" />
                <Skeleton className="h-9 w-24 rounded-lg" />
            </div>
        </div>
    );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
    return (
        <div className="w-full bg-white/70 dark:bg-zinc-900 backdrop-blur-sm border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg dark:shadow-xl dark:shadow-black/30 overflow-hidden">
             <div className="p-4 border-b border-slate-200 dark:border-zinc-800 flex justify-between">
                <Skeleton className="h-5 w-20" />
                <Skeleton className="h-5 w-24" />
                <Skeleton className="h-5 w-20" />
            </div>
            <div className="p-4 space-y-4">
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-10 rounded-full" />
                        <Skeleton className="h-5 w-32" />
                    </div>
                    <Skeleton className="h-6 w-28" />
                    <Skeleton className="h-6 w-6 rounded-full" />
                </div>
            ))}
            </div>
        </div>
    );
};

export const NewsSkeleton: React.FC<{ cards?: number }> = ({ cards = 3 }) => {
    return (
        <div className="flex flex-col gap-6 max-w-2xl mx-auto">
            {Array.from({ length: cards }).map((_, i) => (
                 <div key={i} className="w-full bg-white/70 dark:bg-zinc-900 backdrop-blur-sm rounded-2xl p-6 shadow-xl dark:shadow-black/30">
                    <Skeleton className="h-5 w-24 mb-4 rounded-full" />
                    <Skeleton className="h-6 w-full mb-2" />
                    <Skeleton className="h-6 w-3/4 mb-4" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-full mb-1" />
                    <Skeleton className="h-4 w-1/2" />
                </div>
            ))}
        </div>
    );
};
