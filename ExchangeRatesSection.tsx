import React, { useState, useEffect, useRef } from 'react';
import { LiveExchangeRate, Currency, ExchangeRates } from '../types';
import { convertPrice } from '../utils/priceConverter';
import { PriceDisplay } from './PriceCard';

interface ExchangeRatesSectionProps {
    rates: LiveExchangeRate[];
    lastUpdated: string;
    onSelectCurrency: (currency: LiveExchangeRate) => void;
    selectedCurrency: Currency;
    exchangeRates: ExchangeRates | null;
    notifiedItemIds: Set<string>;
    onNotifyToggle: (rate: LiveExchangeRate) => void;
}

const BellIcon: React.FC<{ isNotified: boolean; className?: string }> = ({ isNotified, className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={`h-6 w-6 ${className}`} viewBox="0 0 24 24" fill="currentColor">
        {isNotified ? (
            <path fillRule="evenodd" d="M11.5 22a2.5 2.5 0 002.5-2.5h-5a2.5 2.5 0 002.5 2.5zM19 16v-6a7 7 0 00-6-6.92V3a1 1 0 00-2 0v.08A7 7 0 005 10v6l-2 2h18l-2-2z" clipRule="evenodd" />
        ) : (
            <path fillRule="evenodd" d="M19 16v-6a7 7 0 00-7-7 7 7 0 00-7 7v6l-2 2h18l-2-2zm-5.5 0h-3v-6a3.5 3.5 0 017 0v6h-3zM11.5 22a2.5 2.5 0 002.5-2.5h-5a2.5 2.5 0 002.5 2.5z" clipRule="evenodd" />
        )}
    </svg>
);


export const ExchangeRatesSection: React.FC<ExchangeRatesSectionProps> = ({ rates, lastUpdated, onSelectCurrency, selectedCurrency, exchangeRates, notifiedItemIds, onNotifyToggle }) => {
    const prevRatesRef = useRef<Map<string, LiveExchangeRate>>(new Map());
    // IDs for flags that need alignment to show key features when cropped.
    const wideFlags = ['currency-AED', 'currency-KWD', 'currency-QAR', 'currency-BHD', 'currency-TRY'];

    useEffect(() => {
        const newRatesMap = new Map<string, LiveExchangeRate>();
        rates.forEach(rate => newRatesMap.set(rate.id, rate));
        prevRatesRef.current = newRatesMap;
    }, [rates]);

    return (
        <div>
            <div className="relative text-center mb-8">
                <h2 id="currency-rates-heading" className="text-3xl sm:text-4xl font-bold text-slate-700 dark:text-slate-200">أسعار العملات</h2>
                <div className="absolute bottom-[-10px] left-1/2 -translate-x-1/2 w-1/2 h-px bg-gradient-to-r from-transparent via-slate-400/50 dark:via-zinc-700/50 to-transparent"></div>
            </div>
            {lastUpdated && lastUpdated !== 'غير متوفر' && (
                <p className="text-center text-slate-500 dark:text-slate-500 text-sm mb-6" dir="ltr">{lastUpdated}</p>
            )}
            <div className="w-full bg-white/70 dark:bg-zinc-900 backdrop-blur-sm border border-slate-200 dark:border-zinc-800 rounded-xl shadow-lg dark:shadow-xl dark:shadow-black/30 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-right">
                        <thead className="border-b border-slate-200 dark:border-zinc-800">
                            <tr>
                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400">العملة</th>
                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-center">السعر ({selectedCurrency.symbol})</th>
                                <th className="p-4 text-sm font-semibold text-slate-600 dark:text-slate-400 text-center">الاشعارات</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rates.map((rate, index) => {
                                const prevRate = prevRatesRef.current.get(rate.id);
                                const isLast = index === rates.length - 1;
                                const objectPositionClass = wideFlags.includes(rate.id) ? 'object-[20%_center]' : '';
                                const isNotified = notifiedItemIds.has(rate.id);

                                const convertedPrice = (exchangeRates && rate.price) ? convertPrice(rate.price, selectedCurrency, exchangeRates) : null;
                                const prevConvertedPrice = (exchangeRates && prevRate?.price) ? convertPrice(prevRate.price, selectedCurrency, exchangeRates) : undefined;

                                return (
                                     <tr 
                                        key={rate.id} 
                                        className={`${!isLast ? 'border-b border-slate-200 dark:border-zinc-800/80' : ''} group hover:bg-slate-100/50 dark:hover:bg-zinc-800 transition-colors cursor-pointer focus-within:bg-slate-100/50 dark:focus-within:bg-zinc-800`}
                                        onClick={() => onSelectCurrency(rate)}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter' || e.key === ' ') {
                                                e.preventDefault();
                                                onSelectCurrency(rate);
                                            }
                                        }}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`عرض تفاصيل ${rate.name}`}
                                    >
                                        <td className="p-4 whitespace-nowrap">
                                            <div className="flex items-center gap-4">
                                                <img src={rate.flagUrl} alt={`${rate.name} flag`} className={`w-10 h-10 rounded-full object-cover shadow-md border-2 border-slate-300 dark:border-zinc-700 ${objectPositionClass}`} />
                                                <span className="font-semibold text-slate-900 dark:text-slate-100">{rate.name}</span>
                                            </div>
                                        </td>
                                        <td className="p-4 text-lg text-slate-800 dark:text-slate-100 text-center">
                                            {convertedPrice !== null ? (
                                                <PriceDisplay price={convertedPrice} prevPrice={prevConvertedPrice} currency={selectedCurrency} />
                                            ) : (
                                                <span className="font-bold tabular-nums tracking-wider">...</span>
                                            )}
                                        </td>
                                        <td className="p-4 text-center">
                                            <div className="flex justify-center items-center">
                                                 <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        onNotifyToggle(rate);
                                                    }}
                                                    className={`p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500 ${
                                                        isNotified
                                                        ? 'text-amber-500'
                                                        : 'text-slate-300 dark:text-zinc-600 group-hover:text-slate-400 dark:group-hover:text-zinc-500'
                                                    }`}
                                                    aria-label={isNotified ? `إلغاء إشعار ${rate.name}` : `تفعيل إشعار لـ ${rate.name}`}
                                                >
                                                    <BellIcon isNotified={isNotified} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};