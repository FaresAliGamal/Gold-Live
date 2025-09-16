import React from 'react';
import { CurrencySelector } from './CurrencySelector';
import { Currency } from '../types';
import { supportedCurrencies } from '../currencies';


const formatTimestamp = (date: Date | null): string => {
    if (!date) return '';
    return date.toLocaleTimeString('ar-EG', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
    });
};

interface LastUpdatedProps {
    time: string;
    lastFetchTime: Date | null;
    onRefresh: () => void;
    isRefreshing: boolean;
    selectedCurrency: Currency;
    onCurrencyChange: (currency: Currency) => void;
}

export const LastUpdated: React.FC<LastUpdatedProps> = ({ time, lastFetchTime, onRefresh, isRefreshing, selectedCurrency, onCurrencyChange }) => {
    const lastUpdateTime = formatTimestamp(lastFetchTime);

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-sm my-4 p-3 bg-slate-200 dark:bg-zinc-900 border border-slate-300 dark:border-transparent rounded-lg max-w-2xl mx-auto dark:shadow-inner dark:shadow-black/20">
            
            <div className="flex flex-col sm:flex-row items-center gap-4">
                 <CurrencySelector
                    currencies={supportedCurrencies}
                    selectedCurrency={selectedCurrency}
                    onCurrencyChange={onCurrencyChange}
                />
            </div>
            
            <div className="flex items-center gap-4">
                 <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400" title={`آخر تحديث من المصدر: ${time}`}>
                    <span>{lastUpdateTime ? `آخر تحديث ${lastUpdateTime}` : ''}</span>
                </div>
                <button
                    onClick={onRefresh}
                    disabled={isRefreshing}
                    className="flex items-center gap-2 text-amber-500 disabled:text-slate-500 disabled:cursor-not-allowed transition-colors focus:outline-none focus:ring-2 focus:ring-amber-400 rounded-md p-2 font-semibold"
                    aria-label="تحديث الأسعار"
                >
                    <svg 
                        xmlns="http://www.w3.org/2000/svg" 
                        className={`h-5 w-5 ${isRefreshing ? 'animate-spin' : ''}`} 
                        viewBox="0 0 20 20" 
                        fill="currentColor"
                    >
                        <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 110 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.885-.666A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566z" clipRule="evenodd" />
                    </svg>
                    <span>{isRefreshing ? '...' : 'تحديث'}</span>
                </button>
            </div>
        </div>
    );
};